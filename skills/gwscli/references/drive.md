# Google Drive

## Find and inspect files

```bash
gwscli drive search_files --query "title contains 'Quarterly Report'"
gwscli drive get_file_metadata --fileId FILE_ID
gwscli drive get_file_permissions --fileId FILE_ID
```

Use `search_files --help` for supported query terms; the name field in these queries is `title`. List direct children with `--query "parentId = 'FOLDER_ID'"` or nested files with `--query "'FOLDER_ID' in ancestors"`. Follow pagination for folder inventories. Use `list_shared_drives` for shared drives. For a readable preview of a known file, use `read_file_content`.

## Transfer and organize files

```bash
gwscli drive create_file --filePath ./report.pdf --title 'Quarterly report' --parentId FOLDER_ID
gwscli drive download_file_content --fileId FILE_ID --destinationPath ./report.pdf --exportMimeType application/pdf
```

Choose an explicit local destination for downloads. `--exportMimeType` applies to native Workspace files, not uploaded binaries. Use `create_file` with `--contentMimeType application/vnd.google-apps.folder` for a folder and `update_file --parentId` to move a file. Use `copy_file` to copy an existing template. To create a blank Doc, Sheet, or presentation, use `create_file` with the corresponding native MIME type.

## Share

```bash
gwscli drive share_file --fileId FILE_ID --emailAddress person@example.com --role reader
```

Check current permissions and confirm the recipient and minimum role before sharing. `share_file` grants access or raises a recipient's existing role; using it with a lower role does not revoke or downgrade access. Use public link sharing only when the user explicitly confirms that scope. For multi-step requests, see [share files with meeting attendees](workflows/share-files-with-attendees.md) or [email or announce a Drive link](workflows/announce-drive-link.md).
