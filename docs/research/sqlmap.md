# sqlmap research — sqlmapproject/sqlmap

**Status:** Official wiki and a small issue sample inspected. No binary was acquired, no source tree was cloned, and REA was not run because there is no local artifact. No scanner was started and no target was contacted. `where.exe sqlmap` and `where.exe python` returned exit 1 (absent from PATH; this does not prove absence elsewhere). `C:\Windows\py.exe` is present; it was not used to install or run sqlmap.

## Purpose

The official repository describes sqlmap as an automatic SQL injection and database takeover tool (https://github.com/sqlmapproject/sqlmap). The project wiki documents detection of SQL injection and several other server-side injection classes, plus enumeration and exploitation features (https://github.com/sqlmapproject/sqlmap/wiki/Techniques, https://github.com/sqlmapproject/sqlmap/wiki/Dependencies). This project's interest is the detection model only.

## How it works

**Documented:** The Techniques page says sqlmap detects six SQL injection types: boolean-based blind, time-based blind, error-based, UNION query-based, stacked queries, and inline queries. It also documents separate detection paths for NoSQL, GraphQL, LDAP, XPath, server-side template injection, XML external entity injection, and HQL/JPQL. The Dependencies page says the core tool is Python 2.7 or 3.x and needs no third-party libraries for core web detection, enumeration, and exploitation. Optional paths named there include a REST API (`sqlmapapi.py`), a direct database connection (`-d`), a GUI, and operating-system takeover features that depend on Metasploit or Impacket.

**Unverified:** Request scheduling, confirmation thresholds, payload text, and current defaults were not inspected in source or a binary. REA static analysis was not run.

## Scan flow

**Documented/derived, detection only:** the Usage and Techniques pages describe accepting a target request, testing parameters, comparing responses or timing with a baseline, and reporting a parameter as injectable only after a technique-specific confirmation. The closed issue below shows an extra false-positive check that can reject a candidate. No live scan was run. Exploitation, data dumping, file access, and operating-system command features are outside this project's v1 scope and are not reproduced here.

## Errors and weaknesses from issues

Issue review boundary: search for `site:github.com/sqlmapproject/sqlmap/issues` plus false-positive/slow/error terms returned two issue URLs through a fallback search engine after the primary search failed. One issue page was opened. The repository page observed during the Techniques fetch displayed 10 open issues, which is a point-in-time UI count, not a ranking. No frequency or consensus claim follows.

- [#153, "false positive or unexploitable injection point detected"](https://github.com/sqlmapproject/sqlmap/issues/153): closed in 2013, labels `wontfix`, `low`, `detection`. The log shows a time-based candidate later rejected by sqlmap's own false-positive check. The maintainer comment says sqlmap requires parentheses in its techniques and will not mark a point injectable when automated retrieval cannot use them. This is one historical report, not evidence of the current false-positive rate.
- [#5184, "False negative"](https://github.com/sqlmapproject/sqlmap/issues/5184): returned by search with a snippet about a repeated command succeeding the second time. The issue page was not opened, so the cause is **unverified**.

## Our improvements

**Version 1 — project decision, not a measured sqlmap defect:** keep SQL injection checks on localhost only, cap requests per parameter, require a boolean or error confirmation rather than a single timing delay, and store the request/response evidence. Do not dump data or attempt takeover.

## Ideas we will build our own way

- **Version 1:** a small original SQL-injection check that confirms a suspected parameter with bounded true/false or error evidence and reports the evidence. Not a sqlmap-compatible technique set.
- **Version 2:** no sqlmap feature is selected. Broader attack-path chaining stays in the project's existing v2 boundary.

## What we will not build

- **Version 1:** no copied sqlmap payloads, tamper scripts, or detection code; no data dumping; no stacked-query writes; no file or operating-system access; no direct database connection; no claim of sqlmap compatibility.
- **Version 2:** no sqlmap-derived exploitation feature is committed by this record.

## Evidence and limits

Official pages inspected: repository home, Techniques, Dependencies, and issue #153. Issue #5184 was search-snippet only. Installation was not attempted because `python` was absent from PATH and cloning or running the tool is unnecessary for this static study. No files were created outside `docs/research/`.
