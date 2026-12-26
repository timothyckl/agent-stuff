# UI workflows

## Example: Verify a price filter on a local app

User: “On localhost:3000, check that setting the maximum price to $50
removes the $79 Desk Lamp but keeps the $35 Notebook Set.”

```sh
agent-browser --session pi-price-check open http://localhost:3000/products
agent-browser --session pi-price-check snapshot -i
```

Suppose the snapshot shows `textbox "Maximum price" [ref=e4]` and
`button "Apply filters" [ref=e5]`. Use the refs actually returned:

```sh
agent-browser --session pi-price-check fill @e4 "50"
agent-browser --session pi-price-check click @e5
```

Take a new snapshot to check the filter controls, then inspect the product
list. If it updates asynchronously, wait for a result condition the app
exposes, such as an updated count or a loading indicator disappearing.
Verify that the Notebook Set remains and the Desk Lamp is gone.

**Counterexample:** Reporting “the filter works” because the click
succeeded. That confirms the interaction, not the result. Also, the lamp
being absent from `snapshot -i` isn't enough if product names are plain
text. Use a full `snapshot` or inspect the rendered product list.

## Example: Check validation in a blank draft

User: “Check whether the title is required when saving a blank draft
on staging.”

Before clicking, verify that you're on staging and that the action is
**Save draft**, not **Publish**. After clicking with the title blank,
look for the title-specific error and check whether a draft was created.
If one was created, report it; don't silently delete it.

**Counterexample:** Switching to production because staging is down, or
clicking **Publish** because **Save draft** is absent. Report the blocker
instead.
