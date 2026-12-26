# Visual checks

## Example: Capture a narrow product page

User: “Take a screenshot of the product page at 390 px wide and check
whether the Add to cart button is clipped.”

```sh
agent-browser --session pi-product-mobile open http://localhost:3000/products/42
agent-browser --session pi-product-mobile set viewport 390 844
agent-browser --session pi-product-mobile wait --text "Add to cart"
agent-browser --session pi-product-mobile screenshot /tmp/pi-product-mobile.png
```

Open the PNG with Pi's `read` tool and inspect the button. If it's below
the fold, scroll it into view and capture again. Report what you could see,
the viewport size, and the screenshot path.

**Counterexample:** Calling the button visible because it appears in the
accessibility tree. A button can be present there and still be clipped.
Also, a narrow Chrome viewport checks responsive layout, not Safari
compatibility.

## Example: When to skip the browser

User: “What does this public changelog say about the new export format?”
Fetch the page and answer from the text if it's available.

**Counterexample:** “Does the export button overlap the menu at 390 px?”
Fetching the HTML can't answer that. Render the page and inspect it.
