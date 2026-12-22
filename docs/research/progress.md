# Research progress ledger

## Ordered reference tools

| Order | Tool | State | Sources/evidence | Cleanup inventory | Next |
|---|---|---|---|---|---|
| 1 | ProjectDiscovery HTTPX | documented | Official docs, GitHub issues #2202/#2022/#2137 inspected; no binary/source verified; `where.exe httpx` and `where.exe go` exit 1; no install or scan performed. Record documented at `docs/research/httpx.md`. | No artifacts created or removed by this work observed; none retained. | Commit HTTPX research |
| 2 | Katana | committed | Official repo, usage and overview docs; GitHub issues #1106/#742/#1190/#658/#1698/#1215/#1324 inspected; `where.exe katana` and `where.exe go` exit 1; no install or scan performed. Record documented at `docs/research/katana.md`. | No artifacts created or removed by this work observed; none retained. | Commit Katana research |
| 3 | Nuclei | committed | Official README and overview docs; GitHub issues #6613/#6414/#6662/#9004/#5546 inspected; `where.exe nuclei` and `where.exe go` exit 1; no install or scan performed. Record documented at `docs/research/nuclei.md`. | No artifacts created or removed by this work observed; none retained. | Commit Nuclei research |
| 4 | OWASP ZAP | committed | Official repo and getting-started guide; GitHub issues #2588/#8525/#8652/#8112/#7732/#9115/#6116 inspected; `where.exe zap.sh` and `where.exe go` exit 1; Java 17 installed; no install or scan performed. Record documented at `docs/research/zap.md`. | No artifacts created or removed by this work observed; none retained. | Commit ZAP research |
| 5 | sqlmap | documented | Official repo and wiki; GitHub issues #153/#5184 inspected; `where.exe sqlmap` and `where.exe python` exit 1; no install or scan performed. Record documented at `docs/research/sqlmap.md`. | No artifacts created or removed by this work observed; none retained. | Commit sqlmap research |
| 6 | Dalfox | pending | — | — | — |
| 7 | Nikto | pending | — | — | — |
| 8 | Nmap | pending | — | — | — |

## Phase status

- Phase A: in progress; Dalfox is the next unfinished tool. HTTPX, Katana, Nuclei, ZAP, and sqlmap research documented; Katana, Nuclei, and ZAP research committed; no installation, target request, scanner run, or issue review for remaining tools has been conducted in this turn.
- Phase B: pending.
- Phase C: pending.
- Commit status: HTTPX, Katana, Nuclei, and ZAP research records committed.
