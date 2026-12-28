# Gmail

## Search and read

```bash
gwscli gmail search_threads --query 'in:inbox is:unread' --pageSize 10
gwscli gmail get_thread --threadId THREAD_ID
gwscli gmail get_message --messageId MESSAGE_ID
```

Use Gmail operators such as `from:`, `after:`, `label:`, and `has:attachment`. Search results are thread summaries; fetch a thread or message when its body or attachment metadata matters. `{}` from `search_threads` means no matches. Use `--messageFormat FULL_CONTENT` only when HTML is needed.

## Draft, send, reply, and forward

```bash
gwscli gmail create_draft --to person@example.com --subject 'Project update' --body 'Draft text'
gwscli gmail get_draft --draftId DRAFT_ID
gwscli gmail send_message --draftId DRAFT_ID
```

For a draft reply, use `create_draft` with `--replyToMessageId`. Use `reply` only for sending, with `--replyAll` only if the user intends to reply to everyone. Use `forward` for a confirmed send to new recipients; review attachments as well as recipients. If the user asks for a draft and the CLI cannot draft the exact operation, prepare the text without sending.

## Labels and filters

Use `list_labels` to resolve display names into IDs. `label_thread` and `unlabel_thread` act on an entire thread; use `label_message` or `update_message_labels` for one message. Archive by removing `INBOX`; archiving does not trash the message. Preview matches before bulk labeling, archiving, or forwarding.

Use `list_filters` before creating a new filter. Check `create_filter --help` for the JSON shapes of `--criteria` and `--action`; verify the match before asking for confirmation.

For multi-step requests, see [draft an email from a Doc](workflows/draft-email-from-doc.md), [create a task from email](workflows/create-task-from-email.md), or [email or announce a Drive link](workflows/announce-drive-link.md).
