(function () {
  const dropzone = document.getElementById("dropzone");
  const fileInput = document.getElementById("fileInput");
  const fileCount = document.getElementById("fileCount");
  const results = document.getElementById("results");

  // In-memory only — cleared on page reload. Nothing is persisted or sent
  // anywhere; this just aggregates whatever files are dropped in this visit.
  let records = [];

  dropzone.addEventListener("click", () => fileInput.click());
  dropzone.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropzone.classList.add("drag");
  });
  dropzone.addEventListener("dragleave", () => dropzone.classList.remove("drag"));
  dropzone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropzone.classList.remove("drag");
    handleFiles(e.dataTransfer.files);
  });
  fileInput.addEventListener("change", (e) => handleFiles(e.target.files));

  function handleFiles(fileList) {
    const files = Array.from(fileList).filter((f) => f.name.endsWith(".json"));
    if (!files.length) return;

    let loaded = 0;
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const obj = JSON.parse(reader.result);
          obj._source_file = file.name;
          records.push(obj);
        } catch (err) {
          WakeFast.showFlash(`Couldn't parse ${file.name} — skipped.`, "error");
        }
        loaded += 1;
        if (loaded === files.length) render();
      };
      reader.readAsText(file);
    });
  }

  function groupByForm(recs) {
    const groups = {};
    recs.forEach((r) => {
      const key = r.form || "unknown";
      if (!groups[key]) groups[key] = [];
      groups[key].push(r);
    });
    return groups;
  }

  function allKeys(recs) {
    const keys = new Set();
    recs.forEach((r) => Object.keys(r).forEach((k) => keys.add(k)));
    return Array.from(keys);
  }

  function toCsv(recs) {
    const keys = allKeys(recs);
    const escape = (v) => {
      if (v === undefined || v === null) return "";
      const s = Array.isArray(v) ? v.join("; ") : String(v);
      return `"${s.replace(/"/g, '""')}"`;
    };
    const lines = [keys.join(",")];
    recs.forEach((r) => lines.push(keys.map((k) => escape(r[k])).join(",")));
    return lines.join("\n");
  }

  function downloadCsv(recs, filename) {
    const blob = new Blob([toCsv(recs)], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function render() {
    fileCount.textContent = `${records.length} record(s) loaded from ${new Set(records.map(r => r._source_file)).size} file(s).`;
    results.innerHTML = "";

    const groups = groupByForm(records);
    Object.keys(groups).sort().forEach((formName) => {
      const recs = groups[formName];
      const keys = allKeys(recs).filter((k) => k !== "_source_file");

      const card = document.createElement("div");
      card.className = "card";

      const heading = document.createElement("h3");
      heading.style.marginTop = "0";
      heading.textContent = `${formName} (${recs.length})`;
      card.appendChild(heading);

      const exportBtn = document.createElement("button");
      exportBtn.className = "btn secondary";
      exportBtn.style.marginTop = "0";
      exportBtn.style.marginBottom = "14px";
      exportBtn.textContent = `Export ${formName}.csv`;
      exportBtn.addEventListener("click", () => downloadCsv(recs, `${formName}.csv`));
      card.appendChild(exportBtn);

      const table = document.createElement("table");
      const thead = document.createElement("tr");
      keys.forEach((k) => {
        const th = document.createElement("th");
        th.textContent = k;
        thead.appendChild(th);
      });
      table.appendChild(thead);

      recs.forEach((r) => {
        const row = document.createElement("tr");
        keys.forEach((k) => {
          const td = document.createElement("td");
          const v = r[k];
          td.textContent = Array.isArray(v) ? v.join(", ") : (v ?? "");
          row.appendChild(td);
        });
        table.appendChild(row);
      });

      card.appendChild(table);
      results.appendChild(card);
    });
  }
})();
