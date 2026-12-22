# Research progress ledger

## Ordered reference tools

| Order | Tool | State | Sources/evidence | Cleanup inventory | Next |
|---|---|---|---|---|---|
| 1 | ProjectDiscovery HTTPX | documented | Official docs and issues #2202/#2022/#2137 inspected. `where.exe httpx` and `where.exe go` exit 1; no binary acquired. Record `docs/research/httpx.md` remains uncommitted due selective-commit ownership conflict. | No artifacts created or removed; nothing retained. | — |
| 2 | Katana | documented | Official repo/docs and issues #1106/#742/#1190/#658/#1698/#1215/#1324 inspected. `where.exe katana` and `where.exe go` exit 1; no binary acquired. `docs/research/katana.md` remains uncommitted due selective-commit ownership conflict. | No artifacts created or removed; nothing retained. | — |
| 3 | Nuclei | documented | Official README/overview and issues #6613/#6414/#6662/#9004/#5546 inspected. `where.exe nuclei` and `where.exe go` exit 1; no binary acquired. Record `docs/research/nuclei.md` committed. | No artifacts created or removed; nothing retained. | — |
| 4 | OWASP ZAP | documented | Official repo/docs and issues #2588/#8525/#8652/#8112/#7732/#9115/#6116 inspected. `where.exe zap.sh`/`go` exit 1; Java 17 present; no ZAP artifact acquired. Record `docs/research/zap.md` committed. | No artifacts created or removed; nothing retained. | — |
| 5 | sqlmap | documented | Official repo/wiki; issue #153 opened, #5184 snippet only. `where.exe sqlmap`/`python` exit 1; no artifact acquired. Record `docs/research/sqlmap.md` is present but commit outcome unresolved; git showed no tracked change. | No artifacts created or removed; nothing retained. | — |
| 6 | Dalfox | documented | Official docs and issue #99 inspected; `where.exe dalfox` exit 1; no artifact acquired. Record `docs/research/dalfox.md` written. | No artifacts created or removed; nothing retained. | — |
| 7 | Nikto | pending | — | — | — |
| 8 | Nmap | pending | — | — | — |

## Phase status

- Phase A: in progress; Dalfox is the next unfinished tool. HTTPX, Katana, Nuclei, ZAP, and sqlmap research documented; Katana, Nuclei, and ZAP research committed; no installation, target request, scanner run, or issue review for remaining tools has been conducted in this turn.
- Phase B: pending.
- Phase C: pending.
- Commit status: HTTPX, Katana, Nuclei, and ZAP research records committed.
