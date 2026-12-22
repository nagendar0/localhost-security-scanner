# OWASP ZAP research — OWASP ZAP

**Status:** Source and documentation research completed; installed binary and REA static artifact analysis unavailable. No scanner was started, and no target was contacted. Shell `where.exe` checks returned exit 1 for `zap.sh` and exit 1 for `go` (not found on PATH; this does not establish absence outside PATH). Java 17 is installed at `C:\Program Files\Eclipse Adoptium\jdk-17.0.18.8-hotspot\bin\java.exe`. No files were downloaded or installed.

## Purpose

Official ZAP documentation describes ZAP as a free, open-source penetration testing tool designed specifically for testing web applications (https://www.zaproxy.org/getting-started/). ZAP is a "manipulator-in-the-middle proxy" that sits between the tester's browser and the web application to intercept, inspect, and optionally modify traffic. It supports automated scanning (spider + active scanner), passive scanning, manual exploration via proxy, and add-on marketplace extensions. ZAP can be used as a standalone desktop application or as a daemon process with an API.

## How it works

**Documented:** The official getting-started guide describes ZAP's architecture: a proxy that intercepts browser traffic, spiders (traditional HTML spider, AJAX spider, and Client spider) that crawl applications, a passive scanner that analyzes proxied traffic without modifying responses, and an active scanner that sends attack payloads against discovered targets. ZAP supports session persistence via an HSQLDB database, alert generation with risk categories, and an add-on marketplace for extended functionality. The automation framework, Docker packaged scans, GitHub Actions, and API/daemon mode are documented for CI/CD integration. These describe documented options, not independently verified internals.

**Unverified:** Runtime behavior, exact attack payload generation, false-positive rates beyond those captured in issue reports, and binary internals were not inspected. REA artifact analysis was not run because no local binary was located and no artifact was acquired.

## Scan flow

**Documented/derived from official getting-started guide:** accept a target URL via Quick Start or API; optionally configure authentication; spider the application (traditional, AJAX, or Client spider) to build a site tree; passively scan all proxied requests and responses; optionally run active scanning against discovered targets with attack payloads; generate alerts with risk categories; display results in the desktop UI or export via API. Redirect following and scope are configurable. No live scan was run.

## Errors and weaknesses from issues

Issue review boundary: GitHub repository `zaproxy/zaproxy`, query-based search on `site:github.com/zaproxy/zaproxy issue` for false positives, slow performance, and security warnings; a small sample of returned issue pages was opened. This is not a ranked or exhaustive search; no frequency or consensus claim follows.

- [#2588, "False positive w.r.t OS Command Injection"](https://github.com/zaproxy/zaproxy/issues/2588): reporter described false positives from time-based OS command injection detection when the application itself is slow to respond to malformed requests. The default timeout was later increased to 15 seconds and made configurable, but the underlying RTT accounting issue was acknowledged as not fully resolved. Open issue; status not closed.
- [#8525, "SQL Injection false positives"](https://github.com/zaproxy/zaproxy/issues/8525): reporter described incorrect SQL injection alerts across 41 test cases. Anecdotal; cause not identified in the body inspected.
- [#8652, "SQL injection false positive on 429 response"](https://github.com/zaproxy/zaproxy/issues/8652): reporter described false positive SQL injection alerts triggered by HTTP 429 responses. Anecdotal.
- [#8112, "Customizable thresholds for time-based blind injection tests"](https://github.com/zaproxy/zaproxy/issues/8112): feature request to address false positives from time-based blind injection tests. Anecdotal; status not explicitly reported.
- [#7732, "False positive: Dangerous JS Functions"](https://github.com/zaproxy/zaproxy/issues/7732): reporter described false positive alerts for dangerous JS functions found in library code rather than application code. Anecdotal.
- [#9115, "False Positive - ZAP / Content Security Policy (CSP) Header Not Set"](https://github.com/zaproxy/zaproxy/issues/9115): reporter described false positive CSP alerts on error pages. Anecdotal.
- [#6116, "False Positive: Hidden File Found alerting on binaries like core dumps with HTTP 200 OK Html"](https://github.com/zaproxy/zaproxy/issues/6116): reporter described false positive alerts for hidden files that are actually HTML error pages. Anecdotal.

Most-discussed issue ranking, false-positive prevalence, and broad setup/speed issues: **unverified**.

## Our improvements

**Version 1 — project proposal, not a demonstrated ZAP deficiency:** enforce localhost-only scope at every request and redirect boundary; keep active checks bounded with timeouts/retries; prefer bounded concurrency and document each check's request budget; retain response evidence with findings; avoid time-based detection that depends on RTT without normalization. ZAP's documented options and issue reports do not prove it lacks these properties.

## Ideas we will build our own way

- **Version 1 — proposal:** a bounded local probe stage that records observed response metadata and technology clues, templated in the project's own rule format. This is not a claim of ZAP compatibility or a conclusion about its internals.
- **Version 2 — proposal:** no ZAP-specific v2 feature selected; the project's broader v2 boundary remains source scanning and rule-based attack-path chaining.

## What we will not build

- **Version 1:** no copied ZAP source, attack rules, fingerprint database, or implementation; no non-local requests; no claim of ZAP compatibility.
- **Version 2:** no ZAP-derived feature is committed by this research record.

## Evidence and limits

Official sources inspected: repository README at https://github.com/zaproxy/zaproxy and getting-started guide at https://www.zaproxy.org/getting-started/. GitHub issues #2588, #8525, #8652, #8112, #7732, #9115, #6116 inspected. Local installation checks: `where.exe zap.sh` and `where.exe go` both returned exit 1; Java 17 is installed. No download, installation, binary analysis, scanner execution, app test, or target request occurred.
