# Spec Grid

Build a manual QA checklist from combinations of parameter values. Open `spec-grid.html` in a modern browser. It works offline and starts with a fictional checkout flow.

## Try it

Three browsers, three locales and two payment methods make 18 combinations. In this example the product disables Express checkout on Firefox. One rule removes those three cases, leaving 15 to test.

1. Remove the example rule to see all 18 cases.
2. Select **Browser / Chrome** and **Payment / Card**, then choose **Exclude pair**.
3. Add a parameter named **Session** with the values `Guest, Signed in`. The table now has 30 cases across two pages.
4. Choose **Export CSV** to download every valid case, including those on other pages.

## Rules and limits

- Each parameter has a unique name and 1 to 20 comma-separated values. Values are case-sensitive. Leading and trailing spaces are trimmed. Individual values cannot contain commas.
- Use 2 to 6 parameters and up to 30 exclusions. The full matrix cannot exceed 1,000 combinations before exclusions. This is exhaustive enumeration, with no sampling.
- Removing a parameter also removes its rules. If a value disappears, restore it or delete the affected rule before exporting.
- Case IDs follow row order and can change after edits. CSV cells starting with a spreadsheet formula marker receive a leading apostrophe.
- All work stays in the current tab. Refreshing reloads the demo. There is no CSV import or saved history.

## Development

Edit the separate files and open `index.html`. Use Node.js 20 or later to run tests and rebuild the standalone page. No packages are required.

```sh
node --test core.test.js
node build.mjs
```

AI assistance was used to develop this portfolio demo, its tests and documentation.
