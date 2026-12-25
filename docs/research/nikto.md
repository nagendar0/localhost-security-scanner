# Nikto research — Chris Sullo/Nikto

**Status:** Official documentation, man page, and GitHub issue tracker inspected. Binary analysis unavailable. No scanner was started, and no target was contacted. `where.exe` checks verified Nikto is not in PATH. No files were downloaded or installed beyond the documented docs and man page.

## Purpose

The official documentation describes Nikto as an open-source web server scanner that performs comprehensive tests against web servers for multiple items generally considered dangerous, including server and software misconfigurations, default files and programs, insecure files and programs, outdated servers and programs, and dangerous files (man page). It is built on LibWhisker2 (LW2).

## How it works

**Documented:** Nikto is a Perl-based scanner that uses a database of test files and plugins to probe web servers (man page). It supports SSL, proxies, host authentication, attack encoding, and database-driven testing (man page). It can be updated automatically from the command line. Options allow configuration of display output, tuning of test types, database checks, and platform specification (man page).

**Unverified:** Runtime behavior, exact LibWhisker2 integration details, and performance under load were not inspected in source or a binary. REA artifact analysis was not run because no local binary was located and no artifact was acquired.

## Scan flow

**Documented/derived from official man page:** accept host/target input; load configuration (`nikto.conf`) and databases; apply tuning options (Tuning/Plugins); apply host authentication (`-id`); initiate connection (handle SSL, proxies); cycle through loaded plugins and test database; issue requests using configured evasion/encoding techniques; match response codes/content/headers using Nikto's internal DSL; output results in specified formats (CSV, JSON, HTM, SQL, TXT, XML). Redirect following is configurable. No live scan was run.

## Errors and weaknesses from issues

Issue review boundary: GitHub repository `sullo/nikto`, query-based search on `site:github.com/sullo/nikto/issues` for errors, false positives, speed, and setup; top discussed issues were sampled. This is a small topical sample, not a ranked or exhaustive search; no frequency or consensus claim follows.

- [#469, "ETag leaking inodes false positive"](https://github.com/sullo/nikto/issues/469): reported false positive where Nikto flags ETag headers containing `-` as leaking inodes regardless of server configuration.
- [#770, "Bug: false positive 'The X-Content-Type-Options header is not set'"](https://github.com/sullo/nikto/issues/770): reported false positive for a header check.
- [#728, "False Positive/Negative: Potentially interesting backup/cert file found"](https://github.com/sullo/nikto/issues/728): reported high rate of false positives regarding backup files (e.g., .tar, .pem, .cer).
- [#733, "Bug: 2.5.0 taking 10 seconds between duplicate requests"](https://github.com/sullo/nikto/issues/733): reported performance regression (10s delay between requests).
- [#501, "Scanning an HTTPS target doesn't work when using a HTTP proxy"](https://github.com/sullo/nikto/issues/501): reported connection error when using an HTTP proxy to scan HTTPS targets.
- [#489, "IPv6"](https://github.com/sullo/nikto/issues/489): historical report of lacking IPv6 support.

Most-discussed issue ranking, current false-positive prevalence, and broad setup/speed issues: **unverified**.

## Our improvements

**Version 1 — project proposal, not a demonstrated Nikto deficiency:** enforce localhost-only scope at every request and redirect boundary; keep checks bounded with timeouts/retries; avoid hardcoded assumptions about server behavior (like ETag formats); prioritize high-confidence checks over large, noisy databases; retain response evidence with findings. Nikto's design as a database-driven scanner using LibWhisker2 and Perl contrasts with our proposed deterministic TypeScript architecture.

## Ideas we will build our own way

- **Version 1 — proposal:** a bounded local probe stage and passive/active checks based on our original rule schema.
- **Version 2 — proposal:** no Nikto-specific v2 feature selected; the project's broader v2 boundary remains source scanning and rule-based attack-path chaining.

## What we will not build

- **Version 1:** no copied Nikto source, Perl code, LibWhisker logic, vulnerability database, plugins, or template parsers; no non-local requests; no claim of Nikto compatibility.
- **Version 2:** no Nikto-derived feature is committed by this research record.

## Evidence and limits

Official sources inspected: `nikto-man.1` man page and `nikto-readme.md` README. GitHub issues #489, #733, #469, #770, #728, #501 inspected. Local installation checks: `where.exe nikto` returned exit 1. No download, installation, binary analysis, scanner execution, app test, or target request occurred.
