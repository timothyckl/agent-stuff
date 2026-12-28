# Export a Sheet to CSV

- **First tab:** Use [Drive `download_file_content`](../drive.md#transfer-and-organize-files) with `--exportMimeType text/csv` and the requested local destination.
- **Another tab or specific range:** [Read the values](../sheets.md#read-and-compare-ranges), then write the CSV locally with a CSV formatter so commas, quotes, and line breaks are escaped correctly.
