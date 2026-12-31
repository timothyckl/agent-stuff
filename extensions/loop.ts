import { StringEnum } from "@earendil-works/pi-ai";
import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";
import { getKeybindings } from "@earendil-works/pi-tui";
import { Type } from "typebox";
import { SUBAGENT_EVENTS, type SubagentClaim, type SubagentCompletion } from "./subagents/events.ts";

const usage = "/loop [<interval>] <prompt> | /loop stop | /loop status (interval units: s, m, h)";
const units = { s: 1_000, m: 60_000, h: 3_600_000 };
const maxInterval = 2_147_483_647;
const wakePrefix = "\0wake:";
const handle = Type.String({ minLength: 1, description: "Background subagent handle (watch only)" });
const startOptions = Type.Object({
	goal: Type.String({ pattern: "\\S", description: "What to work toward (start only)" }),
	until: Type.String({ pattern: "\\S", description: "Explicit completion condition and any required evidence (start only)" }),
	interval: Type.Optional(Type.Integer({ minimum: 0, maximum: maxInterval, description: "Milliseconds to wait after an iteration (start only, defaults to 0)" })),
});
const parameters = Type.Union([
	Type.Object({ action: Type.Literal("start"), ...startOptions.properties }, { additionalProperties: false }),
	Type.Object({ action: Type.Literal("stop") }, { additionalProperties: false }),
	Type.Object({ action: Type.Literal("status") }, { additionalProperties: false }),
	Type.Object({ action: Type.Literal("watch"), handle }, { additionalProperties: false }),
	Type.Object({ action: Type.Literal("unwatch") }, { additionalProperties: false }),
], {
	// Some providers only use the root object fields when presenting the schema to the model.
	type: "object",
	properties: {
		action: StringEnum(["start", "stop", "status", "watch", "unwatch"] as const),
		...Type.Partial(startOptions).properties,
		handle: Type.Optional(handle),
	},
	required: ["action"],
	additionalProperties: false,
});

type WatchOutcome = Exclude<SubagentCompletion, { status: "cancelled" }>;
type Watcher = { id: string; ctx: ExtensionContext; outcome?: WatchOutcome };
type Loop = { goal: string; until?: string; intervalMs: number; iteration: number; nextAt?: number; watcher?: Watcher };

function prompt(loop: Loop): string {
	return [
		`Loop iteration ${loop.iteration}. Continue from the work already in this session.`,
		`Goal: ${loop.goal}`,
		loop.until === undefined
			? "Use the completion condition described in the prompt above. If it is unclear, stop and ask for clarification."
			: `Completion condition: ${loop.until}`,
		'Call loop with action "stop" when the condition is met or you encounter a blocker, then report the outcome. Ending a reply alone does not stop the loop.',
	].join("\n");
}

export default function (pi: ExtensionAPI) {
	let active: Loop | undefined;
	let timer: ReturnType<typeof setTimeout> | undefined;
	let wakeTicket: { id: number; loop: Loop } | undefined;
	let lastWakeId = 0;
	let unsubscribeInput: (() => void) | undefined;

	function label(loop: Loop): string {
		return `Loop #${loop.iteration} (${loop.nextAt === undefined ? "running" : "waiting"})`;
	}

	function updateStatus(ctx: ExtensionContext) {
		if (ctx.hasUI) ctx.ui.setStatus("loop", active && label(active));
	}

	function status(): string {
		if (!active) return "No active loop.";
		const watcher = active.watcher;
		return `${label(active)}\nGoal: ${active.goal}\nCompletion condition: ${active.until ?? "As stated in the prompt"}\nInterval: ${active.intervalMs} ms`
			+ (watcher ? `\nWatcher: ${watcher.id} (${watcher.outcome?.status ?? "pending"})` : "");
	}

	function clearTimer() {
		clearTimeout(timer);
		timer = undefined;
	}

	function removeWatcher(loop: Loop) {
		const watcher = loop.watcher;
		loop.watcher = undefined;
		if (watcher && !watcher.outcome) pi.events.emit(SUBAGENT_EVENTS.cancel, { id: watcher.id });
	}

	function stop(ctx: ExtensionContext, reason?: string): string {
		const loop = active;
		if (!loop) return "No active loop.";
		active = undefined;
		clearTimer();
		wakeTicket = undefined;
		removeWatcher(loop);
		updateStatus(ctx);
		return `Loop stopped at iteration ${loop.iteration}.${reason ? ` ${reason}` : ""}`;
	}

	function scheduleWake(ctx: ExtensionContext, retryDelay = 0) {
		const loop = active;
		if (loop?.nextAt === undefined || wakeTicket) return;
		clearTimer();
		const delay = loop.watcher?.outcome ? 0 : Math.ceil(loop.nextAt - performance.now());
		timer = setTimeout(() => {
			timer = undefined;
			if (active !== loop) return;
			if (!ctx.isIdle()) {
				// Manual compaction can be busy without an agent_start event.
				scheduleWake(ctx, 100);
				return;
			}
			const ticket = { id: ++lastWakeId, loop };
			wakeTicket = ticket;
			// Coalesce completions ready in this event-loop turn. Use command dispatch so Pi can
			// defer until settled handlers finish, then recheck the ticket before starting a run.
			setImmediate(() => {
				if (wakeTicket === ticket) {
					pi.sendUserMessage(`/loop ${wakePrefix}${ticket.id}`, { expandPromptTemplates: true });
				}
			});
		}, Math.max(retryDelay, delay));
	}

	function resume(ctx: ExtensionContext, loop: Loop) {
		if (active !== loop || loop.nextAt === undefined) return;
		const outcome = loop.watcher?.outcome;
		const idle = ctx.isIdle();
		if (!idle || (!outcome && performance.now() < loop.nextAt)) {
			scheduleWake(ctx, idle ? 0 : 100);
			return;
		}
		clearTimer();
		loop.nextAt = undefined;
		if (outcome) loop.watcher = undefined;
		loop.iteration++;
		updateStatus(ctx);
		let reason = "heartbeat";
		if (outcome?.status === "completed") {
			reason = `watcher ${outcome.id} completed. Check the result against the event you asked it to watch for.\n\nWatcher result:\n${outcome.result}`;
		} else if (outcome?.status === "failed") {
			reason = `watcher ${outcome.id} failed. This does not mean the watched event occurred.\n\nWatcher error:\n${outcome.error}`;
		}
		pi.sendMessage({ customType: "loop", content: `${prompt(loop)}\n\nWake reason: ${reason}`, display: false }, { triggerTurn: true });
	}

	function watch(ctx: ExtensionContext, id: string) {
		const loop = active;
		if (!loop?.intervalMs) throw new Error("Start a loop with a positive heartbeat interval before attaching a watcher.");
		if (loop.watcher) throw new Error("This loop already has a watcher. Use unwatch before replacing it.");
		const lookup: { state?: Parameters<SubagentClaim["reply"]>[0] } = {};
		pi.events.emit(SUBAGENT_EVENTS.claim, { id, reply: (state) => { lookup.state = state; } } satisfies SubagentClaim);
		const state = lookup.state;
		if (!state) throw new Error("Unknown, already watched, or expired background subagent handle.");
		if (state.status === "cancelled") throw new Error("This background subagent was cancelled.");
		loop.watcher = { id, ctx, outcome: state.status === "running" ? undefined : { id, ...state } };
		scheduleWake(ctx);
		return `Watching background subagent ${id}.`;
	}

	pi.events.on(SUBAGENT_EVENTS.finished, data => {
		const outcome = data as SubagentCompletion;
		const watcher = active?.watcher;
		if (!active || !watcher || watcher.id !== outcome.id || watcher.outcome) return;
		if (outcome.status === "cancelled") active.watcher = undefined;
		else watcher.outcome = outcome;
		scheduleWake(watcher.ctx);
	});

	function start(ctx: ExtensionContext, goal: string, until?: string, intervalMs = 0): Loop {
		if (active) throw new Error("A loop is already active. Stop it before starting another.");
		if (!Number.isInteger(intervalMs) || intervalMs < 0 || intervalMs > maxInterval) {
			throw new Error(`Loop interval must be between 0 and ${maxInterval} milliseconds.`);
		}
		if (intervalMs > 0 && (ctx.mode === "print" || ctx.mode === "json")) {
			throw new Error("Delayed loops require an interactive or RPC session; single-shot modes exit when idle.");
		}
		if (!ctx.model || !pi.getActiveTools().includes("loop")) {
			throw new Error("A model and the active loop tool are required to start a loop.");
		}
		active = { goal: goal.trim(), until: until?.trim(), intervalMs, iteration: 1 };
		updateStatus(ctx);
		return active;
	}

	pi.registerCommand("loop", {
		description: `Start, inspect, or stop a session loop. Usage: ${usage}`,
		handler: async (args, ctx) => {
			args = args.trim();
			if (args.startsWith(wakePrefix)) {
				const ticket = wakeTicket;
				if (ticket && args === `${wakePrefix}${ticket.id}`) {
					wakeTicket = undefined;
					resume(ctx, ticket.loop);
				}
				return;
			}
			if (args === "status") {
				ctx.ui.notify(status(), "info");
				return;
			}
			if (args === "stop") {
				const abortIteration = active && active.nextAt === undefined && !ctx.isIdle();
				ctx.ui.notify(stop(ctx), "info");
				if (abortIteration) ctx.abort();
				return;
			}
			try {
				const prefix = /^(\d+)([smh])(?:\s+|$)/.exec(args);
				const goal = prefix ? args.slice(prefix[0].length) : args;
				if (!goal) throw new Error(`Usage: ${usage}`);
				if (!ctx.isIdle()) throw new Error("Wait for the agent to settle before starting a loop with /loop.");
				const interval = prefix ? Number(prefix[1]) * units[prefix[2] as keyof typeof units] : 0;
				const loop = start(ctx, goal, undefined, interval);
				pi.sendMessage({ customType: "loop", content: prompt(loop), display: true }, { triggerTurn: true });
				if (!ctx.hasUI) await ctx.waitForIdle();
			} catch (error) {
				if (!ctx.hasUI) throw error;
				ctx.ui.notify(error instanceof Error ? error.message : String(error), "warning");
			}
		},
	});

	pi.registerTool({
		name: "loop",
		label: "Loop",
		description: 'Start, inspect, or stop a session loop. Use "start" only at the user\'s request with goal, until, and an optional interval in milliseconds. Use "watch" with a background subagent handle to wake a delayed loop on completion, or "unwatch" to cancel its watcher and keep the heartbeat. Watchers are one-shot. Stop when the condition is met or work is blocked, then report the outcome.',
		parameters,
		executionMode: "sequential",
		async execute(_id, params, signal, _update, ctx) {
			signal?.throwIfAborted();
			let text: string;
			if (params.action === "start") text = prompt(start(ctx, params.goal, params.until, params.interval));
			else if (params.action === "stop") text = stop(ctx);
			else if (params.action === "watch") text = watch(ctx, params.handle);
			else if (params.action === "unwatch") {
				if (!active?.watcher) text = "No loop watcher.";
				else {
					removeWatcher(active);
					scheduleWake(ctx);
					text = "Loop watcher cancelled. The heartbeat is still active.";
				}
			} else text = status();
			return { content: [{ type: "text", text }], details: undefined };
		},
	});

	pi.on("agent_before_settle", (event, ctx) => {
		if (!active) return;
		const keepWaiting = event.outcome === "error" && active.nextAt !== undefined && active.watcher !== undefined;
		if ((event.outcome !== "completed" && !keepWaiting) || !pi.getActiveTools().includes("loop")) {
			const reason = event.outcome === "completed" ? "The loop tool is inactive." : `Agent run ended with outcome: ${event.outcome}.`;
			ctx.ui.notify(stop(ctx, reason), "warning");
			return;
		}
		if (active.intervalMs > 0 || event.continue) return;

		// Pi is done with tools, retries, and queued follow-ups. Request one more run on this branch.
		active.iteration++;
		updateStatus(ctx);
		return {
			entries: [...event.entries, { type: "custom_message", customType: "loop", content: prompt(active), display: false }],
			continue: true,
		};
	});

	// Suspend the wake-up during unrelated runs without resetting its deadline.
	pi.on("agent_start", clearTimer);
	pi.on("agent_settled", (event, ctx) => {
		const loop = active;
		if (!loop) return;
		if (event.aborted) {
			ctx.ui.notify(stop(ctx, "Cancelled."), "info");
			return;
		}
		if (!loop.intervalMs) return;

		loop.nextAt ??= performance.now() + loop.intervalMs;
		updateStatus(ctx);
		scheduleWake(ctx);
	});

	pi.on("session_start", (_event, ctx) => {
		if (ctx.mode !== "tui") return;
		unsubscribeInput = ctx.ui.onTerminalInput(data => {
			if (active?.nextAt !== undefined && getKeybindings().matches(data, "app.interrupt")) {
				ctx.ui.notify(stop(ctx, "Cancelled."), "info");
			}
		});
	});
	pi.on("session_tree", (_event, ctx) => { stop(ctx); });
	pi.on("session_shutdown", (_event, ctx) => {
		unsubscribeInput?.();
		stop(ctx);
	});
}
