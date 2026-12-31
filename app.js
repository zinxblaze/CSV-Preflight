(function () {
  "use strict";
// Reveal once, including rows inserted after the initial render.
function reveal(scope = document) {
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const observer = new IntersectionObserver(entries => {
    let order = 0;
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el = entry.target;
      el.style.setProperty("--delay", Math.min(3, order++) * 90 + "ms");
      el.classList.add("shown");
      observer.unobserve(el);
    }
  }, { threshold: [0, .12], rootMargin: "0px 0px -3% 0px" });
  scope.querySelectorAll("[data-rise]:not(.rise)").forEach(el => {
    el.classList.add("rise");
    observer.observe(el);
  });
}
  const $ = (selector) => document.querySelector(selector);
  const fileInput = $("#file");
  const delimiterInput = $("#delimiter");
  const dropzone = $("#dropzone");
  const reportArea = $("#report");
  const status = $("#status");
  const MAX_BYTES = 20 * 1024 * 1024;
  let lastFile, readId = 0;
  let currentReport = null;
  let currentFileName = "report";

  function setStatus(message, bad) {
    status.textContent = message;
    status.dataset.state = bad ? "error" : "ok";
  }

  function el(tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = value;
    return node;
  }

  function showReport(report, fileName) {
    $("#report-section").hidden = false;
    $("#filename").textContent = fileName;
    currentReport = report;
    currentFileName = fileName.replace(/\.[^.]*$/, "") || "report";
    reportArea.replaceChildren();
    const summary = el("div", "summary-grid");
    const cards = [
      ["Records", report.recordCount],
      ["Columns", report.headers.length],
      ["Errors", report.errors],
      ["Warnings", report.warnings],
    ];
    for (const [label, value] of cards) {
      const card = el("div", "summary-card");
      card.append(el("span", "summary-label", label), el("strong", "summary-value", String(value)));
      summary.append(card);
    }
    reportArea.append(summary);

    const detail = el("div", "detail-line");
    detail.append(
      el("span", "detail-pill", `Delimiter: ${report.delimiter === "TAB" ? "tab" : report.delimiter}`),
      el("span", "detail-pill", `${report.nonBlankRows} non-blank data rows`),
      el("span", "detail-pill", `${report.blankRows} blank rows`),
      el("span", "detail-pill", `${report.duplicateRows} exact duplicates`),
    );
    reportArea.append(detail);

    const heading = el("h3", "subheading", "Findings");
    reportArea.append(heading);
    if (!report.diagnostics.length) {
      reportArea.append(el("p", "success-note", "No structural problems found. Check the values before importing."));
    } else {
      const list = el("ul", "findings");
      for (const item of report.diagnostics) {
        const li = el("li", `finding ${item.severity}`);
        const meta = el("span", "finding-meta", [item.severity.toUpperCase(), item.row ? `row ${item.row}` : "", item.line ? `line ${item.line}` : ""].filter(Boolean).join(" · "));
        li.append(meta, el("span", "finding-message", item.message));
        list.append(li);
      }
      reportArea.append(list);
    }

    if (report.preview.length) {
      reportArea.append(el("h3", "subheading", "First records"));
      const wrap = el("div", "table-wrap");
      const table = el("table");
      const tbody = el("tbody");
      report.preview.forEach((row) => {
        const tr = el("tr");
        row.forEach((cell) => tr.append(el("td", "", cell)));
        tbody.append(tr);
      });
      table.append(tbody);
      wrap.append(table);
      reportArea.append(wrap);
    }
    for (const section of reportArea.querySelectorAll(".summary-grid, .detail-line, h3, .table-wrap, .success-note, .findings")) section.dataset.rise = "";
    reveal($("#report-section"));
    $("#download-report").disabled = false;
    $("#copy-report").disabled = false;
    setStatus(report.ok ? "Check complete. No structural errors found." : "Review the errors below before importing this file.", !report.ok);
  }

  async function inspect(file) {
    if (!file) return;
    const id = ++readId;
    lastFile = file;
    currentReport = null;
    $("#report-section").hidden = true;
    $("#download-report").disabled = $("#copy-report").disabled = true;
    if (file.size > MAX_BYTES) {
      setStatus("This browser tool accepts files up to 20 MB.", true);
      return;
    }
    try {
      const buffer = await file.arrayBuffer();
      if (id !== readId) return;
      let text;
      try {
        text = new TextDecoder("utf-8", { fatal: true }).decode(buffer);
      } catch (_) {
        throw new Error("The file is not valid UTF-8. Re-save it as UTF-8 CSV and try again.");
      }
      const selectedDelimiter = delimiterInput.value === "tab" ? "\t" : delimiterInput.value;
      const report = CsvPreflight.analyzeCsv(text, selectedDelimiter);
      showReport(report, file.name);
      $("#report-section").scrollIntoView({ block: "start" });
    } catch (error) {
      if (id !== readId) return;
      setStatus(error.message, true);
      reportArea.replaceChildren();
      currentReport = null;
      $("#download-report").disabled = true;
      $("#copy-report").disabled = true;
    }
  }

  fileInput.addEventListener("change", () => { inspect(fileInput.files[0]); fileInput.value = ""; });
  delimiterInput.addEventListener("change", () => inspect(lastFile));
  $("#example").addEventListener("click", () => {
    delimiterInput.value = "auto";
    inspect(new File(["flight,from,to,seats\nAC114,YVR,YYZ,82\nSK009,OSL,ARN,74\nAC114,YVR,YYZ,82\nUA912,SFO,ORD\n\nJL011,HND,SYD,122"], "departures.csv"));
  });
  dropzone.addEventListener("click", () => fileInput.click());
  for (const name of ["dragenter", "dragover"]) {
    dropzone.addEventListener(name, (event) => { event.preventDefault(); dropzone.classList.add("dragging"); });
  }
  for (const name of ["dragleave", "drop"]) {
    dropzone.addEventListener(name, (event) => { event.preventDefault(); dropzone.classList.remove("dragging"); });
  }
  dropzone.addEventListener("drop", (event) => {
    const file = event.dataTransfer.files[0];
    if (file) {
      inspect(file);
    }
  });
  $("#download-report").addEventListener("click", () => {
    if (!currentReport) return;
    const blob = new Blob([JSON.stringify(currentReport, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${currentFileName}-preflight.json`;
    link.click();
    URL.revokeObjectURL(url);
  });
  $("#copy-report").addEventListener("click", async () => {
    if (!currentReport) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(currentReport, null, 2));
      setStatus("JSON report copied.", false);
    } catch (_) {
      setStatus("Clipboard permission was blocked. Use Download report instead.", true);
    }
  });
  reveal();
})();
