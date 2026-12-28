# Shared CLI guidance

## Setup and authentication

Run `gwscli version` to identify the installed binary. Follow the [official Google Workspace CLI guide](https://developers.google.com/workspace/guides/workspace-cli) if installation or OAuth client setup is needed. These references were checked against `gwscli` version `1.0.24.1047115588`.

If access fails, pause and ask the user to run the narrowest required login in their local terminal. Browser-based login should not run inside a background task or an agent's non-interactive shell. For example, the user can authorize Gmail search only with `gwscli auth login gmail search_threads`, or read-only Drive operations with `gwscli auth login drive --bundle=readonly`. Use `gwscli auth status` to inspect cached authorization when needed. Don't sign out, reset credentials, or grant broad scopes on the user's behalf.

If the environment already supplies an authorized access token, prefer `GWSCLI_OAUTH_TOKEN`. Keep tokens out of shell arguments and logs.

## Discover commands

```bash
gwscli --help
gwscli commands gmail drive
gwscli gmail search_threads --help
gwscli gmail search_threads --schema
gwscli gmail search_threads --show-scopes
```

`--help` shows action flags, including exact spelling and case. `--schema` describes the response without making the Workspace request. `--show-scopes` reports required OAuth scopes. `gwscli commands` lists `readOnlyHint` annotations; treat commands without `readOnlyHint: true` as writes. This inventory does not replace the CLI's own approvals.

Pass each input as its action-specific flag. Quote shell values, JSON objects, and ranges such as `Sheet1!A1:D10`. Use `--pageToken` with the returned `nextPageToken` where supported, keeping the other filters unchanged. Check the output format in help before parsing stdout.

## Confirm changes

Before any write, review the account, target, and effects with the user. This includes creating drafts and changing file access. If the CLI separately requests human approval, stop and relay that prompt. Do not prefill or persist an approval. If the tool cannot safely hand off the prompt, ask the user to run the command in an interactive terminal.
