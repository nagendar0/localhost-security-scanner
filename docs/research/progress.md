# Research progress ledger

## Ordered reference tools

| Order | Tool | State | Sources/evidence | Cleanup inventory | Next |
|---|---|---|---|---|---|
| 1 | ProjectDiscovery HTTPX | documented | Official docs and issues #2202/#2022/#2137 inspected. `where.exe httpx` and `where.exe go` exit 1; no binary acquired. Record `docs/research/httpx.md` remains uncommitted due selective-commit ownership conflict. | No artifacts created or removed; nothing retained. | — |
| 2 | Katana | committed | Official source at v1.9.0, commit `886ef331c50a312f4494e4835aa5acf3614986c4`, inspected; issues #1106/#1190/#1215 opened. No binary, installation, scan, or REA source analysis. `docs/research/katana.md` committed. | Removed `research-tmp/katana` source clone. | Nuclei |
| 3 | Nuclei | documented | Official README/overview and issues #6613/#6414/#6662/#9004/#5546 inspected. `where.exe nuclei` and `where.exe go` exit 1; no binary acquired. Record `docs/research/nuclei.md` committed. | No artifacts created or removed; nothing retained. | — |
| 4 | OWASP ZAP | documented | Official repo/docs and issues #2588/#8525/#8652/#8112/#7732/#9115/#6116 inspected. `where.exe zap.sh`/`go` exit 1; Java 17 present; no ZAP artifact acquired. Record `docs/research/zap.md` committed. | No artifacts created or removed; nothing retained. | — |
| 5 | sqlmap | documented | Official repo/wiki; issue #153 opened, #5184 snippet only. `where.exe sqlmap`/`python` exit 1; no artifact acquired. Record `docs/research/sqlmap.md` is present but commit outcome unresolved; git showed no tracked change. | No artifacts created or removed; nothing retained. | — |
| 6 | Dalfox | documented | Official docs and issue #99 inspected; `where.exe dalfox` exit 1; no artifact acquired. Record `docs/research/dalfox.md` written. | No artifacts created or removed; nothing retained. | — |
| 7 | Nikto | documented | Official man page/README and issues #489/#733/#469/#770/#728/#501 inspected; `where.exe nikto` exit 1. Record `docs/research/nikto.md` written. | No artifacts created or removed; nothing retained. | Nmap |
| 8 | Nmap | documented | Official Reference Guide and issues #1764/#1026/#1176/#2199 inspected; `where.exe nmap` exit 1. Record `docs/research/nmap.md` written. | No artifacts created or removed; nothing retained. | — |

## Phase status

- Phase A: in progress; Nuclei is next. Katana v1.9.0 source and a bounded issue sample were inspected and documented; its clone was removed. Other status rows include earlier research history and are not new work in this run.
- Phase B: pending.
- Phase C: pending.
- Commit status: HTTPX, Katana, Nuclei, and ZAP research records committed.

## Doc basis

Taken from each record's own evidence section. A clone sitting in `research-tmp/` does not upgrade a record that says it was written from web pages only.

| Tool | Basis of `docs/research/<tool>.md` |
|---|---|
| HTTPX | Source reading of the v1.13.1 checkout, plus official docs and issue pages. |
| Katana | Source reading of the v1.9.0 checkout, plus the official README and issue pages. |
| Nuclei | Source reading of the v3.4.9 checkout, plus official overview docs and issue pages. |
| ZAP | Web pages only: official docs and issue pages. The record does not claim source reading. |
| sqlmap | Web pages only: official wiki and issue pages. The record says no source tree was cloned. |
| Dalfox | Web pages only: official docs and issue #99. |
| Nikto | Web pages only: official man page, README, and issue pages. |
| Nmap | Web pages only: official Reference Guide and issue pages. |
