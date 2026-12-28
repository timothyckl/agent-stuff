# Google Sheets

## Read and compare ranges

```bash
gwscli sheets get_spreadsheet --spreadsheetId SHEET_ID
gwscli sheets get_values --spreadsheetId SHEET_ID --range 'Sheet1!A1:D10'
```

Read the relevant ranges and verify the tab name. To compare tabs, fetch the same range from each.

## Write values

Use `append_values` to add rows, `update_values` to overwrite an existing range, and `update_formulas` for formulas. Check the current help for the values payload; append and update require a two-dimensional array of rows. Confirm the target ranges before writes or clears.

## Change sheet structure

Use `copy_sheet_to_another_spreadsheet` for copying a tab and `update_spreadsheet` for structural edits such as renaming it.

## Use sheet data in a workflow

Choose [export a Sheet to CSV](workflows/export-sheet-csv.md), [track expenses or log a deal](workflows/track-expenses-or-deals.md), [generate a report](workflows/generate-report-from-sheet.md), or [create calendar events](workflows/create-events-from-sheet.md).
