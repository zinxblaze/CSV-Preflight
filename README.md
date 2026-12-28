# CSV Preflight

[Open app](https://csv-preflight-orq.pages.dev/) · [Download ZIP](https://github.com/zinxblaze/CSV-Preflight/archive/refs/heads/main.zip)

Check a CSV before importing it. Your browser reads the file locally and leaves the original untouched.

## Inspect a file

1. Choose a UTF-8 file up to 20 MB. If the columns look wrong, switch from automatic detection to comma, semicolon, tab or pipe.
2. Review flagged lines for missing or duplicate headings, uneven columns, blank records, repeated rows and broken quotes.
3. Use **Copy JSON** or **Download report** to share the findings.

Quoted separators, escaped quotes and multiline cells are supported. The report checks structure only. It won't catch a valid-looking but incorrect price or date.

## Example report

```csv
name,city
Ava,"Paris, France"
Milo
Ava,"Paris, France"
```

The comma inside quotes belongs to the city. Line 3 is missing a field and line 4 repeats line 2. A quoted value can span several physical lines, so use the reported line number when locating a record in an editor.

The first row supplies the headings. Header comparisons ignore case. An initial UTF-8 byte-order mark is reported and removed before parsing.

## Local development

[app.js](app.js) handles drag and drop, file selection and report export. [csv.js](src/csv.js) detects delimiters, parses rows and builds diagnostics. Add new examples to [csv.test.js](test/csv.test.js).

**Offline** · Extract the ZIP and open `index.html`. Keep the folder intact.

**Tests** · `npm test` with Node.js 18+ · [MIT license](LICENSE)
