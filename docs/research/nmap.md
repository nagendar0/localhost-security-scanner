# Nmap research — Nmap Project/Nmap

**Status:** Official documentation and GitHub issue tracker inspected. Binary analysis unavailable. No scanner was started, and no target was contacted. `where.exe` checks verified Nmap is not in PATH. No files were downloaded or installed beyond the documented docs.

## Purpose

Nmap ("Network Mapper") is an open-source tool for network exploration and security auditing. It was designed to rapidly scan large networks, although it works fine against single hosts. It uses raw IP packets in novel ways to determine available hosts, offered services (application name and version), operating systems (and versions), packet filters/firewalls, and other characteristics (Reference Guide).

## How it works

**Documented:** Nmap determines host availability, service information, OS versioning, and other network attributes using raw IP packets. It outputs a list of scanned targets with an "interesting ports table" (port number, protocol, service name, state). State can be `open`, `filtered`, `closed`, or `unfiltered`. It supports OS detection, script scanning (NSE), and traceroute.

**Unverified:** Runtime behavior, exact raw packet construction, performance under load, and comprehensive script-engine internals were not inspected in source or a binary. REA artifact analysis was not run because no local binary was located and no artifact was acquired.

## Scan flow

**Documented/derived from Reference Guide:** accept target specification; optionally apply scan type (`-sS`, `-sT`, etc.); apply port specification; optionally enable advanced detection (OS, version, script, traceroute with `-A`); optionally apply timing/concurrency (`-T<0-5>`); output results to terminal/file in formats including XML (`-oX`), grepable (`-oG`), and normal. No live scan was run.

## Errors and weaknesses from issues

Issue review boundary: GitHub repository `nmap/nmap`, query-based search on `site:github.com/nmap/nmap/issues` for errors, false positives, speed, and setup; top discussed issues were sampled. This is a small topical sample, not a ranked or exhaustive search; no frequency or consensus claim follows.

- [#1764, "Nmap 7.8 Assertion failed: htn.toclock_running == true"](https://github.com/nmap/nmap/issues/1764): assertion failure in `Target.cc` occurring during large discovery sweeps; workaround included adjusting `max-parallelism`.
- [#1026, "ncat transfer rate incredibly slow"](https://github.com/nmap/nmap/issues/1026): performance regression in `ncat` transfer speed between versions.
- [#1176, "Zenmap and Ndiff are python2 only"](https://github.com/nmap/nmap/issues/1176): dependency issue due to Python 2 EOL.
- [#2199, "NPSL License Improvements"](https://github.com/nmap/nmap/issues/2199): licensing discussion regarding Nmap Public Source License (NPSL).

Most-discussed issue ranking, current false-positive prevalence, and broad setup/speed issues: **unverified**.

## Our improvements

**Version 1 — project proposal, not a demonstrated Nmap deficiency:** enforce localhost-only scope at every request and redirect boundary; keep discovery bounded with timeouts; prefer deterministic, offline-capable probes; prioritize high-confidence local service detection over raw network packet analysis. Nmap's reliance on raw IP packets for remote network discovery contrasts with our project's localhost-only, non-privileged requirement.

## Ideas we will build our own way

- **Version 1 — proposal:** a bounded local probe stage based on standard network sockets, not raw packet injection, to inventory local services and their metadata.
- **Version 2 — proposal:** no Nmap-specific v2 feature selected; the project's broader v2 boundary remains source scanning and rule-based attack-path chaining.

## What we will not build

- **Version 1:** no raw packet manipulation; no non-local requests; no port-scan engine or OS-fingerprinting engine derived from Nmap; no claim of Nmap compatibility.
- **Version 2:** no Nmap-derived feature is committed by this research record.

## Evidence and limits

Official sources inspected: Reference Guide (`nmap-man.html`). GitHub issues #1764, #1026, #1176, #2199 inspected. Local installation checks: `where.exe nmap` returned exit 1. No download, installation, binary analysis, scanner execution, app test, or target request occurred.
