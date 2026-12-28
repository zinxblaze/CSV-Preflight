# CSV Preflight

[Open app](https://csv-preflight-orq.pages.dev/) · [Download ZIP](https://github.com/zinxblaze/csv-preflight/archive/refs/heads/main.zip)

Check a CSV before importing it. Your browser reads the file locally and leaves the original untouched.

1. Choose a UTF-8 file up to 20 MB. If the columns look wrong, switch from automatic detection to comma, semicolon, tab or pipe.
2. Review flagged lines for missing or duplicate headings, uneven columns, blank records, repeated rows and broken quotes.
3. Use **Copy JSON** or **Download report** to share the findings.

Quoted separators, escaped quotes and multiline cells are supported. The report checks structure only. It won't catch a valid-looking but incorrect price or date.

**Offline** · Extract the ZIP and open `index.html`. Keep the folder intact.

**Tests** · `npm test` with Node.js 18+ · [MIT license](LICENSE)
