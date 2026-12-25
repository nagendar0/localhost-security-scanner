# Dalfox research — hahwul/dalfox

**Status:** Official documentation and issue #99 inspected. `where.exe dalfox` returned exit 1 (not on PATH; not proof absent elsewhere). No binary was acquired, no REA artifact analysis was run, and no scanner or target was used.

## Purpose

The official Dalfox docs describe it as an open-source XSS scanner and automation utility (https://dalfox.hahwul.com/getting-started/). Its documented CLI accepts URLs, files, piped input, raw HTTP captures, HAR, OpenAPI, and Postman inputs; output formats include plain, JSON, JSONL, Markdown, SARIF, and TOML (https://dalfox.hahwul.com/reference/cli/).

## How it works

**Documented:** The Getting Started guide describes discovering parameters in query, body, headers, cookies, path, and page input fields; probing contexts; sending payloads; verifying response positions with an HTML parser or JavaScript AST; and reporting findings. The detection-model guide separates confidence from detection method, describes reflection and DOM-verification evidence, static AST source-to-sink analysis, and OOB callbacks. It explicitly says normal request-based `V` findings do not prove browser execution. Current docs also describe confidence filtering and report formats. These are documented capabilities, not independent runtime observations.

**Unverified:** Current runtime behavior, exact implementation details and true false-positive rates were not inspected in source or a binary. The modern docs change frequently; no version-matched local package was available.

## Scan flow

**Documented/derived from official docs:** accept one of the supported request/URL input formats; discover or select parameters; optionally mine names; issue context-aware checks; analyze response markup and scripts; optionally inspect same-origin external scripts; classify findings by method and confidence; serialize the report. CLI docs expose request-rate, worker, target concurrency, request timeout, per-target timeout, retries and redirects. No scan was run. This is a documented flow, not an observed scan.

## Errors and weaknesses from issues

Issue search boundary: `site:github.com/hahwul/dalfox/issues false positive bug error slow memory` returned issue #99 and the issues listing. One issue was opened; this is not a ranked or exhaustive sample.

- [#99, "False positives"](https://github.com/hahwul/dalfox/issues/99): in 2020, the reporter questioned whether a DOM-object finding was exploitable because it did not trigger in Chromium. Maintainer discussed missing response headers and the need for tighter verification; after reviewing a sample, the maintainer described it as a likely reflected-XSS vector and later said the page appeared patched and Dalfox no longer detected it. The thread shows a report needing context/verification, but does not establish a confirmed false positive. Current behavior cannot be inferred from this historical issue.

Most-discussed issue ranking, current false-positive prevalence, and performance/setup complaints: **unverified**.

## Our improvements

**Version 1 — project proposal, not a demonstrated Dalfox deficiency:** enforce localhost-only scope before each request, cap parameters and request counts, use consistent evidence-backed confidence, and make checks deterministic/offline. Current Dalfox docs already describe configurable scope, limits, confidence and evidence, so these requirements are not claimed as unique advantages.

## Ideas we will build our own way

- **Version 1 — proposal:** a single bounded reflected-XSS check that records response context and evidence, and avoids treating raw reflection as a vulnerability without a high-confidence executable position. Original rule and parser logic only; no Dalfox templates or payloads.
- **Version 2 — proposal:** no Dalfox-specific v2 feature selected; source scanning remains outside v1 under the project plan's existing v2 boundary.

## What we will not build

- **Version 1:** no copied Dalfox source, payloads, parsers, rules, WAF-bypass logic, or integrations; no OOB callback service; no remote or non-local requests; no claim of Dalfox compatibility.
- **Version 2:** no Dalfox-derived feature is committed by this record.

## Evidence and limits

Official sources inspected: https://dalfox.hahwul.com/getting-started/, https://dalfox.hahwul.com/reference/cli/, and https://dalfox.hahwul.com/guide/detection-model/. GitHub issue #99 inspected. Installation not attempted; no files created outside `docs/research/`. No scanner execution, app test, binary analysis, or target request occurred.
