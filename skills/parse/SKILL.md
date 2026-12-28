---
name: parse
description: Use when you need to read a local file. Do not use for content accessed online.
disable-model-invocation: false
---

# Parse

Identify the document type from its metadata or extension. If they conflict, inspect the file before choosing a route.

- PDF → Read [references/pdf.md](references/pdf.md).
- Other types → Report that this skill does not support the format yet.

For each document, read only the matching reference. Keep only the requested pages, sections, or fields.

After parsing, fix clear formatting errors such as broken line wraps or malformed Markdown. Preserve the original content. Do not rewrite, summarize, or guess at missing text.

Return the cleaned extraction in the requested format.
