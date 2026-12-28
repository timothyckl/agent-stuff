# Google Chat

## Find conversations and read messages

```bash
gwscli chat search_conversations --spaceNameQuery 'Project X'
gwscli chat list_messages --conversationId CONVERSATION_ID --pageSize 10
```

Use the returned conversation ID rather than a display name. Search by participant emails for DMs or group conversations.

## Send a message

```bash
gwscli chat send_message --conversationId CONVERSATION_ID --messageText 'Project update'
```

Add `--threadId` to reply in a specific thread. Confirm the conversation and text before posting. Chat writes may require a Workspace account and a configured Chat app.

To announce a Drive file, follow [email or announce a Drive link](workflows/announce-drive-link.md).
