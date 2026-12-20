import { spawn } from "node:child_process";
import { realpathSync, statSync } from "node:fs";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, isAbsolute, join } from "node:path";
import { fileURLToPath } from "node:url";
import { getSupportedThinkingLevels } from "@earendil-works/pi-ai";
import {
	truncateHead,
	type ExtensionAPI,
	type ExtensionContext,
	type JsonAgentSessionEvent,
} from "@earendil-works/pi-coding-agent";
import { Container, Text, TruncatedText } from "@earendil-works/pi-tui";
import { Type } from "typebox";
import { CHILD_CONFIG_ENV, type ChildConfig } from "./child-guard.ts";

const root = dirname(fileURLToPath(import.meta.url));
const MAX_CONCURRENCY = 6;
const MAX_LOCAL_CONCURRENCY = 1;
const MAX_ANSWER_BYTES = 1_200;
const MAX_ANSWER_LINES = 12;
const SYSTEM_PROMPT = [
	"You are a context-isolated delegate. Follow the task brief and stay within its scope.",
	"Use todo to track delegated work and update the checklist as you progress.",
	"Lead the final answer with the outcome. Include only material findings, verification, or blockers needed by the parent. Do not recap your process or repeat the checklist.",
	`Keep the final answer under ${MAX_ANSWER_BYTES} UTF-8 bytes and ${MAX_ANSWER_LINES} lines.`,
].join("\n");

function findExtensionFile(path: string): string | undefined {
	try {
		if (isAbsolute(path) && statSync(path).isFile()) return realpathSync(path);
	} catch {
		// The source is missing or inaccessible.
	}
}

function extensionFile(path: string, label: string): string {
	const source = findExtensionFile(path);
	if (!source) throw new Error(`${label} is unavailable in a fresh child: ${path}`);
	return source;
}

function resolveTools(pi: ExtensionAPI, requested: string[] | undefined) {
	const active = new Set(pi.getActiveTools());
	const registered = new Map(pi.getAllTools().map(tool => [tool.name, tool.sourceInfo.path]));
	const todo = extensionFile(join(root, "..", "todo.ts"), "todo");
	const tools: ChildConfig["tools"] = [{ name: "todo", source: todo }];
	const extensions = new Set([todo]);

	const inheriting = requested === undefined;
	for (const name of requested ?? active) {
		if (name === "todo") continue;
		if (name === "subagent") {
			if (inheriting) continue;
			throw new Error("Nested subagent calls are not supported");
		}
		if (name.trim() !== name || /^[+-]|[,\x00-\x1f\x7f*]/.test(name)) {
			if (inheriting) continue;
			throw new Error(`Expected an exact tool name, got ${JSON.stringify(name)}`);
		}
		const path = registered.get(name);
		if (!path) {
			if (inheriting) continue;
			throw new Error(`Unknown subagent tool: ${name}`);
		}
		if (!active.has(name)) throw new Error(`Subagent tool is not active in the parent: ${name}`);
		const builtin = path === `builtin:${name}`;
		const source = builtin ? path : findExtensionFile(path);
		if (!source) {
			if (inheriting) continue;
			throw new Error(`Tool ${name} is unavailable in a fresh child: ${path}`);
		}
		tools.push({ name, source });
		if (!builtin) extensions.add(source);
	}

	extensions.add(extensionFile(join(root, "child-guard.ts"), "Child guard"));
	return { tools, extensions };
}

function describeThinking(model: NonNullable<ExtensionContext["model"]>): string {
	return `Model: ${model.provider}/${model.id}\nSupported thinking levels: ${getSupportedThinkingLevels(model).join(", ")}`;
}

const checklistMarker = { pending: "[ ]", in_progress: "[-]", completed: "[x]" } as const;
type ChecklistItem = { subject: string; status: keyof typeof checklistMarker };
type RunDetails = Pick<ChildConfig, "model" | "thinking"> & {
	tools?: string[];
	status?: "queued" | "running";
	checklist?: ChecklistItem[];
};

function renderConfig(details: RunDetails | undefined): string {
	if (details?.thinking === undefined) return "";
	const model = details.model?.replace(/^[^/]+\//, "") ?? "Pi default model";
	const tools = details.tools ? ` · tools: ${details.tools.join(", ") || "none"}` : "";
	return `model: ${model} · thinking: ${details.thinking}${tools}`;
}

function boundAnswer(text: string, modelLimit: boolean): string {
	text = text.trim();
	if (!text) return "";
	const limit = { maxBytes: MAX_ANSWER_BYTES, maxLines: MAX_ANSWER_LINES };
	if (!truncateHead(text, limit).truncated && !modelLimit) return text;

	const notice = modelLimit ? "[Model output limit reached]" : "[Output truncated]";
	const maxBytes = limit.maxBytes - Buffer.byteLength(`\n${notice}`);
	const out = truncateHead(text, { maxBytes, maxLines: limit.maxLines - 1 });
	let head = out.content;
	if (out.firstLineExceedsLimit) {
		// truncateHead keeps whole lines; keep a Unicode-safe prefix if the first line is too long.
		let bytes = 0;
		let end = 0;
		for (const character of text) {
			bytes += Buffer.byteLength(character);
			if (bytes > maxBytes) break;
			end += character.length;
		}
		head = text.slice(0, end);
	}
	return `${head.trimEnd()}\n${notice}`;
}

function readChecklist(details: unknown): ChecklistItem[] | undefined {
	if (!details || typeof details !== "object" || !("checklist" in details)) return;
	const items = details.checklist;
	if (!Array.isArray(items) || items.length > 9) return;

	const checklist: ChecklistItem[] = [];
	let hasInProgress = false;
	for (const item of items) {
		const { subject, status } = item ?? {};
		if (typeof subject !== "string" || subject.length > 160 || !subject.trim()
			|| /[\x00-\x1f\x7f-\x9f\u2028\u2029]/.test(subject)) return;
		if (status !== "pending" && status !== "in_progress" && status !== "completed") return;
		if (status === "in_progress") {
			if (hasInProgress) return;
			hasInProgress = true;
		}
		checklist.push({ subject, status });
	}
	return checklist;
}

function limiter(max: number) {
	let active = 0;
	const queue: Array<() => void> = [];

	return async function run<T>(signal: AbortSignal | undefined, work: () => Promise<T>): Promise<T> {
		signal?.throwIfAborted();
		await new Promise<void>((resolve, reject) => {
			if (active < max) {
				active++;
				resolve();
				return;
			}
			const start = () => {
				signal?.removeEventListener("abort", cancel);
				resolve();
			};
			const cancel = () => {
				queue.splice(queue.indexOf(start), 1);
				reject(signal?.reason ?? new Error("Cancelled"));
			};
			queue.push(start);
			signal?.addEventListener("abort", cancel, { once: true });
		});

		try {
			signal?.throwIfAborted();
			return await work();
		} finally {
			// Hand off the slot without letting a new call jump the queue.
			const next = queue.shift();
			if (next) next();
			else active--;
		}
	};
}

async function runPi(
	args: string[],
	cwd: string,
	configPath: string,
	signal: AbortSignal | undefined,
	progress: (text: string, checklist: ChecklistItem[] | undefined) => void,
) {
	signal?.throwIfAborted();
	const child = spawn("pi", args, {
		cwd,
		env: { ...process.env, [CHILD_CONFIG_ENV]: configPath },
		stdio: ["ignore", "pipe", "pipe"],
	});
	let killTimer: ReturnType<typeof setTimeout> | undefined;
	let stderr = "";
	let answer = "";
	let failure = "";
	let calls = 0;
	const recent: string[] = [];
	let checklist: ChecklistItem[] | undefined;
	const reportProgress = () => progress(`${calls} tool calls · ${recent.join(", ")}`, checklist);

	const finished = new Promise<{ code: number | null; termination: NodeJS.Signals | null }>((resolve, reject) => {
		child.once("error", reject);
		child.once("close", (code, termination) => resolve({ code, termination }));
	});
	const alive = () => child.exitCode === null && child.signalCode === null;
	const cancel = () => {
		if (!alive() || killTimer) return;
		child.kill("SIGTERM");
		killTimer = setTimeout(() => {
			if (alive()) child.kill("SIGKILL");
		}, 2_000);
	};

	function handle(line: string) {
		let event: JsonAgentSessionEvent;
		try {
			event = JSON.parse(line);
		} catch {
			return;
		}
		if (!event) return;
		if (event.type === "tool_execution_start") {
			calls++;
			recent.push(event.toolName.slice(0, 64));
			if (recent.length > 4) recent.shift();
			reportProgress();
		} else if (event.type === "tool_execution_end" && event.toolName === "todo" && !event.isError) {
			const updated = readChecklist(event.result?.details);
			if (updated !== undefined) {
				checklist = updated;
				reportProgress();
			}
		} else if (event.type === "turn_start") {
			answer = failure = "";
		} else if (event.type === "message_end" && event.message.role === "assistant") {
			const message = event.message;
			if (message.stopReason === "error" || message.stopReason === "aborted") {
				failure = (message.errorMessage || message.stopReason).slice(0, 4096);
			} else if (message.stopReason === "stop" || message.stopReason === "length") {
				const text = message.content.flatMap(block => block.type === "text" ? [block.text] : []).join("\n");
				answer = boundAnswer(text, message.stopReason === "length");
			}
		}
	}

	// Drain both streams. Skip oversized JSONL records through the next LF.
	let line: string | undefined = "";
	child.stdout.setEncoding("utf8").on("data", (chunk: string) => {
		const parts = chunk.split("\n");
		for (let i = 0; i < parts.length; i++) {
			if (line !== undefined) {
				line = line.length + parts[i].length <= 1_000_000 ? line + parts[i] : undefined;
			}
			if (i < parts.length - 1) {
				if (line) handle(line);
				line = "";
			}
		}
	});
	child.stderr.setEncoding("utf8").on("data", (chunk: string) => {
		stderr = (stderr + chunk).slice(-4096);
	});

	signal?.addEventListener("abort", cancel, { once: true });
	if (signal?.aborted) cancel();
	try {
		const { code, termination } = await finished;
		signal?.throwIfAborted();
		if (line) handle(line);
		if (failure || code !== 0) {
			throw new Error(failure || stderr.trim() || `Child Pi exited with ${termination ?? `code ${code}`}`);
		}
		if (!answer.trim()) throw new Error("Child Pi returned no usable final answer");
		return { answer, checklist };
	} finally {
		clearTimeout(killTimer);
		signal?.removeEventListener("abort", cancel);
	}
}

export default function (pi: ExtensionAPI) {
	const slot = limiter(MAX_CONCURRENCY);
	const localSlot = limiter(MAX_LOCAL_CONCURRENCY);

	pi.on("before_agent_start", ({ systemPromptOptions: options }, ctx) => {
		const visible = options.selectedTools?.includes("subagent") && !options.hiddenTools?.includes("subagent");
		if (visible && ctx.model) {
			options.sections.subagent_thinking = describeThinking(ctx.model);
		} else {
			delete options.sections.subagent_thinking;
		}
	});

	pi.registerTool({
		name: "subagent",
		label: "Subagent",
		description: "Delegate a task to a fresh, context-isolated subagent.",
		renderShell: "self",
		promptGuidelines: [
			"Write a self-contained task brief. Define the delegate's role, objective, context, scope, methodology, constraints, and expected deliverables. Scale the detail to the task.",
			"For the inherited model, choose thinking from the subagent_thinking section. When the user supplies an exact model override, call subagent directly. If the user requests an override without an exact provider/modelId, ask for it rather than running model discovery.",
			"Subagents do not inherit conversation context or active skills. Include relevant instructions from active skills and tell the subagent to track its work with todo.",
			"Pass an explicit list containing only the tools the task needs. Use an empty list when only todo is needed. Omit tools only if the task needs the full set of eligible parent tools.",
			"Parallel calls share the working directory; keep their edits from overlapping.",
		],
		parameters: Type.Object({
			task: Type.String({ minLength: 1, maxLength: 32_000 }),
			tools: Type.Optional(Type.Array(Type.String({ minLength: 1 }), {
				uniqueItems: true,
				description: "Exact names of the active parent tools needed for the task. Omit to inherit eligible parent tools. An empty list grants only todo.",
			})),
			model: Type.Optional(Type.String({ minLength: 1, description: "Exact provider/modelId. Defaults to the parent model." })),
			thinking: Type.Optional(Type.String({ minLength: 1, description: "A level supported by the selected model. For the parent model, see subagent_thinking. Defaults to the parent's level, adjusted if needed." })),
			summary: Type.Optional(Type.String({
				minLength: 1,
				maxLength: 48,
				description: 'Short phrase for the chat header, e.g. "mapping render path".',
			})),
		}),
		renderCall(args, theme) {
			const summary = typeof args?.summary === "string"
				? args.summary.replace(/\s+/g, " ").trim()
				: "";
			const header = theme.fg("toolTitle", theme.bold("↳ Subagent"))
				+ (summary ? theme.fg("muted", ` (${summary})`) : "");
			return new Text(header, 0, 0);
		},
		renderResult(result, { expanded, isPartial }, theme, context) {
			const text = result.content
				.flatMap(block => block.type === "text" ? [block.text] : [])
				.join("\n");

			const details: RunDetails | undefined = result.details;
			const config = renderConfig(details);
			const checklist = details?.checklist;
			const checklistText = expanded && checklist?.length
				? checklist.map(({ subject, status }) => `  ${checklistMarker[status]} ${subject}`).join("\n")
				: "";

			if (isPartial) {
				const status = details?.status === "queued" ? "◌ Queued" : "◌ In progress";
				const progress = checklist?.length
					? `${checklist.filter(item => item.status === "completed").length}/${checklist.length} complete`
					: text;
				const line = `  ${[status, progress, config].filter(Boolean).join(" · ")}`;
				if (checklistText) return new Text(theme.fg("muted", `${line}\n${checklistText}`), 0, 0);
				return new TruncatedText(theme.fg("muted", line), 0, 0);
			}

			const status = context.isError
				? theme.fg("error", "✗ Failed")
				: theme.fg("success", "✓ Done");
			const line = `  ${status}${config ? theme.fg("muted", ` · ${config}`) : ""}`;
			if (expanded) {
				const output = [line, checklistText && theme.fg("muted", checklistText), text && theme.fg("muted", text)]
					.filter(Boolean).join("\n\n");
				return new Text(output, 0, 0);
			}

			const container = new Container();
			container.addChild(new TruncatedText(line, 0, 0));
			container.addChild(new TruncatedText(`  ${context.keyHint("app.tools.expand", "to expand")}`, 0, 0));
			return container;
		},
		async execute(_id, { task, tools: requested, model: modelOverride, thinking: thinkingOverride }, signal, onUpdate, ctx) {
			const model = modelOverride ?? (ctx.model ? `${ctx.model.provider}/${ctx.model.id}` : null);
			const isLocal = model?.startsWith("llama.cpp/") ?? false;
			const thinking = thinkingOverride ?? ctx.thinkingLevel;
			let delegated: string[] | undefined;
			let checklist: ChecklistItem[] | undefined;
			const result = (text: string, status?: RunDetails["status"], isError = false) => ({
				content: [{ type: "text" as const, text }],
				details: { model, thinking, tools: delegated, status, checklist } satisfies RunDetails,
				isError,
			});
			const fail = (error: unknown) => {
				signal?.throwIfAborted();
				return result(error instanceof Error ? error.message : String(error), undefined, true);
			};

			let loadout: ReturnType<typeof resolveTools>;
			try {
				loadout = resolveTools(pi, requested);
			} catch (error) {
				return fail(error);
			}
			const { tools, extensions } = loadout;
			delegated = tools.map(({ name }) => name).filter(name => name !== "todo");
			const config: ChildConfig = { model, thinking, tools };
			onUpdate?.(result("", "queued"));

			const run = () => slot(signal, async () => {
				const dir = await mkdtemp(join(tmpdir(), "pi-subagent-"));
				try {
					const prompt = join(dir, "system.md");
					const input = join(dir, "task.md");
					const configPath = join(dir, "child.json");
					await writeFile(prompt, SYSTEM_PROMPT, { mode: 0o600 });
					await writeFile(input, `Task:\n${task}`, { mode: 0o600 });
					await writeFile(configPath, JSON.stringify(config), { mode: 0o600 });
					const args = [
						"-p", "--mode", "json", "--no-session", "--no-approve",
						"--no-extensions", "--no-skills", "--no-prompt-templates", "--no-context-files",
						"--tools", tools.map(({ name }) => name).join(","),
						...(isLocal ? ["--extension", "builtin:llama.cpp"] : []),
						...[...extensions].flatMap(path => ["--extension", path]),
						...(model === null ? [] : ["--model", model]),
						"--thinking", thinking, "--append-system-prompt", prompt, `@${input}`,
					];
					onUpdate?.(result("", "running"));
					const finished = await runPi(args, ctx.cwd, configPath, signal, (text, tasks) => {
						checklist = tasks;
						onUpdate?.(result(text, "running"));
					});
					checklist = finished.checklist;
					return result(finished.answer);
				} finally {
					await rm(dir, { recursive: true, force: true });
				}
			});
			return (isLocal ? localSlot(signal, run) : run()).catch(fail);
		},
	});
}
