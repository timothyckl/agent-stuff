# Google Slides

## Read slides

```bash
gwscli slides read_presentation --presentationId PRESENTATION_ID
gwscli slides read_slide_page --presentationId PRESENTATION_ID --pageId PAGE_ID
```

Use the returned page ID for page actions. Use `read_slide_page_thumbnail` if a thumbnail is needed.

## Edit a deck

Use the page and object IDs returned by `read_presentation` to prepare batch edits. Check `gwscli slides update_presentation --help` for the current flags.

## Create or share a presentation

To create a blank deck, use [Drive](drive.md) `create_file` with `application/vnd.google-apps.presentation`. Share the result with Drive only after confirming access.
