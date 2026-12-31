# Interactive CLI and TUI

Use the installed `herdr` CLI through `bash` to interact with applications that require a terminal.

## Setup

Check that Herdr is available and its server is reachable:

```sh
herdr --version
herdr status
```

Create a dedicated pane from the current pane:

```sh
herdr pane split --current --direction right --cwd "$PWD" --no-focus
```

Record the new pane ID from `.result.pane.pane_id` in the JSON response. Use that ID explicitly for every subsequent command.

If running outside a Herdr pane, identify an appropriate source pane with `herdr pane list` before splitting. Never implicitly target the focused pane.

Inspect the new pane before launching the application. Use separate data directories and configuration when the application modifies state. A separate pane does not isolate application data.

If Herdr or a required command is unavailable, report the blocker rather than installing or updating it.

## Controls

Use these commands with the recorded pane ID:

```sh
herdr pane run "$pane" "$command"
herdr pane read "$pane" --source visible
herdr pane read "$pane" --source recent-unwrapped --lines 120
herdr pane send-text "$pane" "$text"
herdr pane send-keys "$pane" enter
herdr pane wait-output "$pane" --match "$expected" --source visible --timeout 10000
herdr pane process-info --pane "$pane"
herdr pane close "$pane"
```

- `run`: Submit a command to a ready shell.
- `read`: Inspect current terminal contents or recent output.
- `send-text`: Enter literal text without submitting it.
- `send-keys`: Send keys or shortcuts such as `enter`, `tab`, `esc`, `up`, and `ctrl+c`.
- `wait-output`: Wait for an expected terminal state with a bounded timeout.
- `process-info`: Inspect the processes associated with the pane.
- `close`: Close the pane.

Consult `herdr <command> --help` or the [CLI reference](https://herdr.dev/tui/docs/cli-reference/) when additional syntax is needed.

## Workflow

1. Launch the application in the dedicated pane.
2. Read the terminal contents and identify the current state and available controls.
3. Send the input required for the intended user action.
4. Wait for an observable state change and read the resulting terminal contents.
5. Compare the resulting state with the expected behavior. Repeat for subsequent actions.

Inspect the current state before sending input. Refresh the inspection after navigation, prompts, or other state changes.

Prefer observable conditions over fixed delays. Output waits can match text already present in the terminal, so establish that the expected result belongs to the current action.

If an action times out, inspect the pane before retrying. Do not assume the input was never delivered.

## Evidence

Capture the user action and resulting terminal state. Use visible output for TUI layout and recent output for command history.

When formatting matters, capture ANSI output:

```sh
herdr pane read "$pane" --source visible --ansi
```

Verify side effects independently. When an exit status matters, capture the application's exit status from the target shell rather than the status of the Herdr command.

Terminal captures establish textual content and layout, not pixel-level rendering.

Save requested evidence outside disposable application state before cleanup.

## Cleanup

Exit the application through its normal controls where possible. Stop any background processes started by the run, then close only the pane you created.

Never send input to unrelated panes, terminate the Herdr server, or close existing user sessions.

Confirm saved evidence survives cleanup.

**Reply:** the actions performed, resulting terminal state, verification evidence, and any unverified behavior.
