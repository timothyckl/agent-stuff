# Google Calendar

## Find events

```bash
gwscli calendar list_calendars
gwscli calendar list_events --calendarId primary
gwscli calendar search_events --query 'project review'
gwscli calendar get_event --eventId EVENT_ID
```

Use `list_events` for a specified date range and `search_events` for open-ended keyword search on the primary calendar. For other calendars, first resolve the calendar ID. Set time bounds only when the user requests a timeframe. Use local timestamps without an offset or `Z` unless the user specified an offset. If the user names a time zone instead, pass its IANA name in `--timeZone`. Replace the sample dates with the requested dates.

## Check availability

```bash
gwscli calendar suggest_time --attendeeEmails person@example.com --startTime '2027-01-11T09:00:00' --endTime '2027-01-15T17:00:00' --durationMinutes 30
```

For suggested slots, use the same timestamp rules as [event search](#find-events) and repeat `--attendeeEmails` as needed. To check only the requester's calendar, pass their email as the sole attendee. Check `omittedAttendees` and report whose availability could not be checked. Suggesting a slot does not book it.

## Create or update events

```bash
gwscli calendar create_event --summary 'Project review' --startTime '2027-01-11T10:00:00' --endTime '2027-01-11T10:30:00'
```

Confirm time, attendees, and notifications before creating or updating. Use `--attendees` for invitations and `--addGoogleMeetUrl` if requested. Check `--recurrenceData` for recurrence rules and `--availability` when blocking focus time. For rescheduling or adding guests, fetch the current event and inspect `update_event --help`; change only the requested fields. Verify the saved event after writing.

For multi-step requests, see [create events from a Sheet](workflows/create-events-from-sheet.md) or [share files with meeting attendees](workflows/share-files-with-attendees.md).
