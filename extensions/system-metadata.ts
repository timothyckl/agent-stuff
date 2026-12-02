import { arch, type } from "node:os";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

export default function (pi: ExtensionAPI) {
	pi.on("before_agent_start", (event) => {
		event.systemPromptOptions.sections.system_metadata = [
			`OS: ${type()}`,
			`Architecture: ${arch()}`,
			`Shell: ${process.env.SHELL ?? "unknown"}`,
			`Timezone: ${Intl.DateTimeFormat().resolvedOptions().timeZone}`,
		].join("\n");
	});
}
