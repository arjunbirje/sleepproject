# Wake/Fast — static HTML version

A pure HTML/CSS/JS version of the study site — no Python, no server, no
install. Every page works by just opening the `.html` file in a browser.

## How it works (since there's no backend)

- **Participant ID** travels between pages as a URL parameter (`?pid=...`),
  not a database. Register once, and every link on the site carries your ID
  forward automatically.
- **Every form submission downloads a small `.json` file** to your device
  instead of saving to a server — e.g. `a1b2c3d4_kss_1729791234567.json`.
- Participants send their downloaded files to the study coordinator (email,
  shared drive, USB stick, whatever's easiest).
- The coordinator opens **`admin.html`**, drags in every file everyone sent,
  and it aggregates them into tables in the browser — grouped by form type
  (registration, screening, baseline, checkin, kss, pvt, symptoms) — with a
  one-click **CSV export** per group. This also runs with no server; it just
  reads the files locally.

## Running it

Nothing to install. Two options:

**Simplest:** double-click `index.html` and it opens in your default browser.

**Slightly more robust** (recommended, avoids some browsers' quirks with
`file://` URLs and downloads): serve the folder locally.

```bash
cd wake-fast-static
python -m http.server 8000
```

Then open **http://127.0.0.1:8000**.

## Project structure

```
index.html         Overview + the three groups
protocol.html       Full written protocol + sources
register.html       Generates a participant ID, downloads a registration file
dashboard.html       Hub linking to every form
screening.html       Health screening / exclusion checklist
baseline.html         Baseline sleep/food log
checkin.html          Bed/wake check-in
kss.html               Karolinska Sleepiness Scale (1–9)
pvt.html                Reaction-time test (dark focus screen, precise JS timing)
symptoms.html            "Feel" symptom checklist
admin.html                 Drag-and-drop aggregator + CSV export
css/style.css       Shared design system
js/common.js         Shared helpers (pid handling, JSON download, form parsing)
js/pvt.js             Reaction-time test logic
js/admin.js            File aggregation + CSV export logic
```

## Limitations vs. the Flask version

- No central database — data collection depends on participants actually
  sending their downloaded files back to you.
- No auto-balanced group assignment — participants pick their own group on
  the register page (or you tell them which to pick).
- No login/eligibility gating — anyone can technically visit any form
  directly; there's nothing stopping someone from skipping the screening.

If you want automatic group balancing, centralized storage, or gated access,
the Flask version from earlier in this conversation handles all of that —
this static version trades that for "no install, runs anywhere."
