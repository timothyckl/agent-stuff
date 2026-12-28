# Google Tasks

## Find tasks and lists

```bash
gwscli tasks list_task_lists
gwscli tasks list_tasks --filter '{"taskListId":"TASK_LIST_ID","state":"UNCOMPLETED"}'
```

Use `list_task_lists` to resolve the list ID. For `list_tasks`, the ID goes inside `--filter`, not in a top-level flag. Review returned dates when summarizing overdue tasks.

## Create or update tasks

```bash
gwscli tasks create_task --taskListId TASK_LIST_ID --title 'Review Q1 metrics'
```

Use `create_task_list` if the user requests a new list, and pass that returned ID to `create_task`. Confirm before creating, moving, completing, or deleting tasks.
