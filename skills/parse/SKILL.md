---
name: parse
description: "Extract text, tables, or other content from documents. Currently supports PDF only."
disable-model-invocation: false
---

# Parse

Identify the document type from its metadata or extension. If they conflict, inspect the file before choosing a route.

- PDF → Read [references/pdf.md](references/pdf.md).
- Other types → Report that this skill does not support the format yet.

For each document, read only the matching reference. Parse only the requested pages, sections, or fields. Return the extracted content in the requested format. Do not summarize or rewrite it unless asked.
