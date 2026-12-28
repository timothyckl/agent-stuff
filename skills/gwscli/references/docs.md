# Google Docs

## Read a document

```bash
gwscli docs read_doc --documentId DOC_ID
```

Use `read_doc` to inspect document structure, tabs, and current text. Use Drive search to find the ID if needed.

## Edit a document

`update_doc` accepts batch edit requests; use `replaceAllText` for a deliberate replacement, or `insertText` with `endOfSegmentLocation` to append. Check the action help for the `--requests` payload. When an edit depends on the current content, check whether write control can guard against editing a changed revision.

## Create or share a document

Use [Drive](drive.md) to create a blank Doc (`application/vnd.google-apps.document`) or share a document. For a multi-step request, see [create a Doc from a template](workflows/create-doc-from-template.md), [draft an email from a Doc](workflows/draft-email-from-doc.md), or [generate a report from a Sheet](workflows/generate-report-from-sheet.md).
