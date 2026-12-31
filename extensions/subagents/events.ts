// Session-local protocol between subagent and extensions that consume background results.
export const SUBAGENT_EVENTS = {
	finished: "subagent:finished",
	claim: "subagent:claim",
	cancel: "subagent:cancel",
} as const;

export type SubagentOutcome =
	| { status: "completed"; result: string }
	| { status: "failed"; error: string }
	| { status: "cancelled" };

export type SubagentCompletion = { id: string } & SubagentOutcome;
// Claims are synchronous and single-use. A fast child can return its outcome here.
export type SubagentClaim = {
	id: string;
	reply: (state: { status: "running" } | SubagentOutcome) => void;
};
