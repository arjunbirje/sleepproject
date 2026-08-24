// Wake/Fast — shared helpers for the static site.
// No server, no localStorage/sessionStorage: the participant ID travels
// between pages as a URL query param (?pid=...), and every form submission
// downloads its own JSON file rather than saving to a database.

(function () {
  function getParam(name) {
    const params = new URLSearchParams(window.location.search);
    return params.get(name) || "";
  }

  function currentPid() {
    return getParam("pid");
  }

  function makeId() {
    const bytes = new Uint8Array(4);
    (window.crypto || window.msCrypto).getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  }

  function nowIso() {
    return new Date().toISOString();
  }

  // Append ?pid=... to every same-site nav link and the "pid badge" text,
  // and pre-fill any input[name=participant_id] on the page.
  function wirePidThroughPage() {
    const pid = currentPid();

    document.querySelectorAll("[data-nav]").forEach((link) => {
      const url = new URL(link.getAttribute("href"), window.location.href);
      if (pid) url.searchParams.set("pid", pid);
      link.setAttribute("href", url.pathname + url.search);
    });

    document.querySelectorAll("[data-pid-badge]").forEach((badge) => {
      badge.textContent = pid ? `Participant ${pid}` : "Not registered";
    });

    document.querySelectorAll('input[name="participant_id"]').forEach((input) => {
      if (pid && !input.value) input.value = pid;
    });
  }

  // Triggers a browser download of `obj` as pretty-printed JSON.
  function downloadJSON(obj, filename) {
    const blob = new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function showFlash(message, kind) {
    const stack = document.getElementById("flashStack");
    if (!stack) return;
    const div = document.createElement("div");
    div.className = `flash flash-${kind || "success"}`;
    div.textContent = message;
    stack.innerHTML = "";
    stack.appendChild(div);
  }

  // Reads all fields in a <form> into a plain object, keyed by name.
  // Checkbox groups (same name, multiple boxes) become arrays.
  function formToObject(form) {
    const data = {};
    new FormData(form).forEach((value, key) => {
      if (key in data) {
        if (Array.isArray(data[key])) data[key].push(value);
        else data[key] = [data[key], value];
      } else {
        data[key] = value;
      }
    });
    return data;
  }

  window.WakeFast = {
    getParam,
    currentPid,
    makeId,
    nowIso,
    wirePidThroughPage,
    downloadJSON,
    showFlash,
    formToObject,
  };

  document.addEventListener("DOMContentLoaded", wirePidThroughPage);
})();
