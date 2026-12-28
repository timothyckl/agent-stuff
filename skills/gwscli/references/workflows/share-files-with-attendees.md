# Share files with meeting attendees

1. Get the event: `gwscli calendar get_event --eventId EVENT_ID`. Pass `--calendarId` for a non-primary calendar. See [find events](../calendar.md#find-events) if the ID is unknown.
2. [Find the exact files](../drive.md#find-and-inspect-files) if their IDs are unknown, then check current access with `gwscli drive get_file_permissions --fileId FILE_ID`.
3. Confirm the guest list and role. Exclude rooms and other resources, and verify any external recipients before sharing.
4. Grant access one recipient at a time, for example `gwscli drive share_file --fileId FILE_ID --emailAddress person@example.com --role reader`. Verify permissions afterward. See [Drive sharing](../drive.md#share) for details.
