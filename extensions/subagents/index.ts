import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { StringEnum } from "@earendil-works/pi-ai";
import {
	getAgentDir,
	parseFrontmatter,
	truncateHead,
	type ExtensionAPI,
	type JsonAgentSessionEvent,
} from "@earendil-works/pi-coding-agent";
import { Text, TruncatedText } from "@earendil-works/pi-tui";
import { Type } from "typebox";

const root = dirname(fileURLToPath(import.meta.url));
const baseTools: readonly string[] = ["read", "grep", "find", "ls", "bash", "todo"];

const allowed = {
    reviewer: baseTools,
    researcher: [...baseTools, "web_search_exa", "web_fetch_exa"],
    worker: [...baseTools, "write", "edit"],
};
type Agent = keyof typeof allowed;

const checklistMarker = { pending: "[ ]", in_progress: "[-]", completed: "[x]" } as const;
type ChecklistItem = { subject: string; status: keyof typeof checklistMarker };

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
	signal: AbortSignal | undefined,
	progress: (text: string, checklist: ChecklistItem[] | undefined) => void,
) {
	signal?.throwIfAborted();
	const child = spawn("pi", args, { cwd, stdio: ["ignore", "pipe", "pipe"] });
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
				const out = truncateHead(text, { maxBytes: 15_900, maxLines: 400 });
				answer = out.content + (out.truncated ? "\n[Output truncated]" : "");
				if (message.stopReason === "length") answer += "\n[Model output limit reached]";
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
	const configPath = join(root, "config.json");
	const config = existsSync(configPath) ? JSON.parse(readFileSync(configPath, "utf8")) : {};
	if (!config || typeof config !== "object" || Array.isArray(config)) {
		throw new Error("config.json: expected an object");
	}
	const max = config.maxConcurrency === undefined ? 4 : config.maxConcurrency;
	if (!Number.isSafeInteger(max) || max < 1) {
		throw new Error("config.json: maxConcurrency must be a positive integer");
	}

	const agents: Agent[] = config.allowWorker === true
		? ["reviewer", "researcher", "worker"]
		: ["reviewer", "researcher"];
	const slot = limiter(max);
	const workerSlot = limiter(1);

	pi.registerTool({
		name: "subagent",
		label: "Subagent",
		description: "Delegate a task to a fresh, context-isolated subagent.",
		renderShell: "self",
    promptGuidelines: [
        "When invoking subagent, construct a self-contained task brief. Subagents do not inherit conversation context or active skills.",

        `Every subagent task brief must include:
        - Objective: What the subagent must accomplish.
        - Context: Relevant background, decisions, findings, and source references.
        - Scope: What to investigate, modify, or exclude.
        - Methodology: Required approach and applicable engineering principles, if any.
        - Constraints: Requirements, restrictions, and assumptions.
        - Output contract: Expected deliverables, format, and completion criteria.`,

        "When invoking subagent, incorporate relevant instructions from active skills into the task brief.",

        "In every subagent task brief, tell the subagent to use todo to track its work and update the checklist as it progresses. Include specific checklist items or structure when needed; otherwise tell the subagent to build its own checklist from the brief.",

        "Scale the detail of each subagent task brief to the complexity of the assigned task. Omit inapplicable information."
    ],
		parameters: Type.Object({
			agent: StringEnum(agents),
			task: Type.String({ minLength: 1, maxLength: 32_000 }),
			summary: Type.Optional(Type.String({
				minLength: 1,
				maxLength: 48,
				description: 'Short phrase for the chat header, e.g. "mapping render path".',
			})),
		}),
		renderCall(args, theme) {
			const role = typeof args?.agent === "string" ? args.agent : "subagent";
			const summary = typeof args?.summary === "string"
				? args.summary.replace(/\s+/g, " ").trim()
				: "";
			const header = theme.fg("toolTitle", theme.bold(`↳ ${role}`))
				+ (summary ? theme.fg("muted", ` (${summary})`) : "");
			return new Text(header, 0, 0);
		},
		renderResult(result, { expanded, isPartial }, theme, context) {
			const text = result.content
				.flatMap(block => block.type === "text" ? [block.text] : [])
				.join("\n");

			const checklist = result.details?.checklist;
			const checklistText = expanded && checklist?.length
				? checklist.map(({ subject, status }) => `  ${checklistMarker[status]} ${subject}`).join("\n")
				: "";

			if (isPartial) {
				if (checklistText) return new Text(theme.fg("muted", checklistText), 0, 0);

				// Progress updates are emitted as `${agent}: ${status}`.
				const prefix = `${context.args?.agent}: `;
				const progress = text.startsWith(prefix) ? text.slice(prefix.length) : text;
				const status = progress === "queued" ? "◌ Queued" : "◌ In progress";
				const detail = checklist?.length
					? `${checklist.filter(item => item.status === "completed").length}/${checklist.length} complete`
					: progress === "queued" || progress === "running" ? "" : progress;
				const line = `  ${theme.fg("muted", status)}${detail ? theme.fg("muted", ` · ${detail}`) : ""}`;
				return new TruncatedText(line, 0, 0);
			}

			if (expanded) {
				const output = checklistText ? `${checklistText}\n\n${text}` : text;
				return new Text(theme.fg("muted", output), 0, 0);
			}

			const status = context.isError
				? theme.fg("error", "✗ Failed")
				: theme.fg("success", "✓ Done");
			const hint = context.keyHint("app.tools.expand", "to expand");

			return new TruncatedText(`  ${status} · ${hint}`, 0, 0);
		},
		async execute(_id, { agent, task }, signal, onUpdate, ctx) {
			if (!agents.includes(agent)) throw new Error(`Agent unavailable: ${agent}`);
			const { frontmatter: fm, body } = parseFrontmatter(
				readFileSync(join(root, "profiles", `${agent}.md`), "utf8"),
			);
			const tools = typeof fm.tools === "string" ? fm.tools.split(",").map(t => t.trim()).filter(Boolean) : [];
			if (fm.name !== agent || !tools.length || tools.some(t => !allowed[agent].includes(t))) {
				throw new Error(`profiles/${agent}.md: invalid name or tool list`);
			}

			const extensions: string[] = [];
			if (tools.includes("todo")) {
				const todo = join(root, "..", "todo.ts");
				if (!existsSync(todo)) throw new Error(`${agent} requires todo: missing ${todo}`);
				extensions.push("--extension", todo);
			}
			if (agent === "researcher") {
				const exa = join(getAgentDir(), "npm", "node_modules", "pi-exa", "src", "index.ts");
				if (!existsSync(exa)) throw new Error(`researcher requires pi-exa: missing ${exa}`);
				extensions.push("--extension", exa);
			}

			const result = (text: string, checklist?: ChecklistItem[]) => ({
				content: [{ type: "text" as const, text }],
				details: checklist === undefined ? undefined : { checklist },
			});
			onUpdate?.(result(`${agent}: queued`));

			const run = () => slot(signal, async () => {
				const dir = await mkdtemp(join(tmpdir(), "pi-subagent-"));
				try {
					const prompt = join(dir, "system.md");
					const input = join(dir, "task.md");
					await writeFile(prompt, body, { mode: 0o600 });
					await writeFile(input, `Task:\n${task}`, { mode: 0o600 });
					const args = [
						"-p", "--mode", "json", "--no-session", "--no-approve",
						"--no-extensions", "--no-skills", "--no-prompt-templates",
						"--no-context-files", "--tools", tools.join(","), ...extensions,
						"--model", typeof fm.model === "string" && fm.model || "anthropic/claude-sonnet-4-6",
						"--thinking", typeof fm.thinking === "string" && fm.thinking || "medium",
						"--append-system-prompt", prompt, `@${input}`,
					];
					onUpdate?.(result(`${agent}: running`));
					const { answer, checklist } = await runPi(args, ctx.cwd, signal, (text, tasks) => {
						onUpdate?.(result(`${agent}: ${text}`, tasks));
					});
					return result(answer, checklist);
				} finally {
					await rm(dir, { recursive: true, force: true });
				}
			});

			// Waiting workers don't occupy a general concurrency slot.
			return agent === "worker" ? workerSlot(signal, run) : run();
		},
	});
}
