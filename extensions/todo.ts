import { StringEnum } from "@earendil-works/pi-ai";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { Type, type Static } from "typebox";
import { Value } from "typebox/value";
import { CHILD_CONFIG_ENV } from "./subagents/child-guard.ts";

const parameters = Type.Object({
  tasks: Type.Array(Type.Object({
    subject: Type.String({
      description: "Short, nonblank task description on one line",
      maxLength: 160,
      pattern: "^(?=.*\\S)[^\\x00-\\x1f\\x7f-\\x9f\\u2028\\u2029]+$",
    }),
    status: StringEnum(["pending", "in_progress", "completed"] as const),
  }), {
    description: "The full ordered checklist. An empty list clears it.",
    maxItems: 9,
  }),
});

type Task = Static<typeof parameters>["tasks"][number];
const marker = { pending: "[ ]", in_progress: "[-]", completed: "[x]" } as const;

function readChecklist(input: unknown): Task[] {
  if (!Value.Check(parameters, input)) throw new Error("Invalid todo checklist.");
  const tasks = input.tasks;
  if (tasks.filter(({ status }) => status === "in_progress").length > 1) {
    throw new Error("Only one todo item may be in progress.");
  }
  return tasks.map(({ subject, status }) => ({ subject: subject.trim(), status }));
}

function formatChecklist(tasks: Task[]): string {
  if (!tasks.length) return "Todo checklist cleared.";
  const completed = tasks.filter(({ status }) => status === "completed").length;
  return [
    `Todo ${completed}/${tasks.length} completed`,
    ...tasks.map(({ subject, status }) => `${marker[status]} ${subject}`),
  ].join("\n");
}

export default function (pi: ExtensionAPI): void {
  // The child loads todo before its guard consumes the config marker.
  const isSubagent = Boolean(process.env[CHILD_CONFIG_ENV]);
  pi.registerTool({
    name: "todo",
    label: "Todo",
    description: "Replace the full task checklist. Only one item may be in progress. An empty list clears it.",
    promptSnippet: "Plan and track progress on multi-step work",
    promptGuidelines: [
      ...(isSubagent ? [] : ["Use todo only when implementing an approved /plan or when the user explicitly asks you to use it."]),
      "Update the full todo checklist as work changes, keep completed items in the checklist, and make sure it reflects actual progress before replying.",
    ],
    parameters,
    executionMode: "sequential",
    async execute(_id, params) {
      const tasks = readChecklist(params);
      return {
        content: [{ type: "text", text: formatChecklist(tasks) }],
        details: { checklist: tasks },
      };
    },
  });
}
