---
name: gwscli
description: Use Google's Workspace CLI (`gwscli`) to work with Gmail, Calendar, Drive, Docs, Sheets, Slides, Chat, Contacts, and Tasks. Use for inbox triage, scheduling, file sharing, document and spreadsheet edits, and workflows that combine these services.
compatibility: Requires the official `gwscli` executable on PATH and authorized access for Workspace requests.
---

# Google Workspace CLI

Use `gwscli` to work with Workspace. Check the installed commands with `gwscli --help`, then inspect the action with `gwscli <service> <action> --help` before running it. The CLI discovers commands and flags dynamically; the installed help takes priority over examples.

## Route by product, then action

Choose the product first, then use the matching action section in its reference. For a repeatable procedure, choose Workflows, select a single procedure from its index, and read product references only as needed. If a request has separate actions in several products but needs no workflow, route each action to its product.

| Product or workflow | Actions |
| --- | --- |
| [Gmail](references/gmail.md) | Search and read; draft, send, reply, or forward; manage labels and filters |
| [Calendar](references/calendar.md) | Find events; check availability; create or update events |
| [Drive](references/drive.md) | Find and inspect files; transfer and organize files; share |
| [Docs](references/docs.md) | Read, edit, create, or share documents |
| [Sheets](references/sheets.md) | Read and compare ranges; write values; change sheet structure |
| [Slides](references/slides.md) | Read slides; edit a deck; create or share a presentation |
| [Chat](references/chat.md) | Find conversations; read or send messages |
| [People](references/people.md) | Search personal contacts or the Workspace directory |
| [Tasks](references/tasks.md) | Find tasks and lists; create or update tasks |
| [Workflows](references/workflows.md) | Meeting prep, attendee file sharing, email drafts from Docs, tasks from email, reports, and other repeatable procedures |

For setup, authentication, or command discovery, read [shared CLI guidance](references/shared.md).

If the installed CLI lacks the requested action, say so rather than inventing syntax. The verified version has no standalone Forms, Meet, Keep, Classroom, Apps Script, Admin Reports, Workspace Events, or Model Armor service. Calendar can create a Meet link; Drive can create a blank Form.

Confirm with the user before writes, deletes, or external sends. Never bypass the CLI's own approval prompts. If authorization is missing, ask the user to sign in with only the scopes needed. Never print credentials or tokens.
