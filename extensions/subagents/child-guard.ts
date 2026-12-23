import { readFileSync, realpathSync, writeSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { withFileMutationQueue, type ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { Type } from "typebox";

export const CHILD_CONFIG_ENV = "PI_SUBAGENT_CHILD_CONFIG";
export const REPORT_TOOL = "write_report";

export type ChildConfig = {
	model: string | null;
	thinking: string;
	tools: Array<{ name: string; source: string }>;
	reportPath: string;
};

function failStartup(message: string): never {
	// Pi logs exceptions from extension hooks and continues. Stop this child
	// explicitly so it cannot issue a request with a different configuration.
	writeSync(2, `Subagent: ${message}\n`);
	process.exit(1);
}

function canonicalSource(path: string): string {
	try {
		return realpathSync(path);
	} catch {
		return path;
	}
}

export default function (pi: ExtensionAPI) {
	const path = process.env[CHILD_CONFIG_ENV];
	if (!path) return;
	delete process.env[CHILD_CONFIG_ENV];

	let config: ChildConfig;
	try {
		config = JSON.parse(readFileSync(path, "utf8"));
	} catch {
		failStartup("could not read the child configuration");
	}
	const names = config.tools.map(({ name }) => name);
	const allowed = new Set(names);

	pi.registerTool({
		name: REPORT_TOOL,
		label: "Write report",
		description: "Save a lengthy Markdown report for the parent at the assigned temporary path. Call once with the completed report.",
		parameters: Type.Object({ markdown: Type.String({ minLength: 1 }) }),
		async execute(_id, { markdown }, signal) {
			await withFileMutationQueue(config.reportPath, async () => {
				signal?.throwIfAborted();
				await writeFile(config.reportPath, markdown, { mode: 0o600, flag: "wx", signal });
			});
			return { content: [{ type: "text", text: config.reportPath }], details: {} };
		},
	});

	function verifyTools() {
		const registered = new Map(pi.getAllTools().map(tool => [tool.name, tool.sourceInfo.path]));
		for (const { name, source } of config.tools) {
			const actual = registered.get(name);
			if (actual === undefined) failStartup(`tool ${name} did not load`);
			if (canonicalSource(actual) !== source) failStartup(`tool ${name} loaded from an unexpected source: ${actual}`);
		}

		// Keep a tool disabled if its own extension disabled it during startup.
		const active = new Set(pi.getActiveTools());
		const unavailable = names.filter(name => !active.has(name));
		if (unavailable.length) failStartup(`tools not active: ${unavailable.join(", ")}`);
		if (active.size !== allowed.size) pi.setActiveTools(names);
	}

	pi.on("session_start", verifyTools);
	pi.on("before_agent_start", verifyTools);
	pi.on("tool_call", event => {
		if (!allowed.has(event.toolName)) {
			return { block: true, reason: `${event.toolName} was not selected for this subagent` };
		}
	});
}
