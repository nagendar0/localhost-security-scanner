# Katana research — ProjectDiscovery Katana

**Status:** Source and documentation research completed; installed binary and REA static artifact analysis unavailable. No scanner was started, and no target was contacted. Shell `where.exe` checks returned exit 1 for both `katana` and `go` (not found on PATH; this does not establish absence outside PATH). No files were downloaded or installed.

## Purpose

Official ProjectDiscovery repository and docs describe Katana as a web crawling and spidering framework supporting standard (HTTP-only) and headless (browser-based) crawling, JavaScript parsing/crawling, automatic form filling, and scope control (https://github.com/projectdiscovery/katana, https://docs.projectdiscovery.io/tools/katana/overview).

## How it works

**Documented:** The official README and usage reference expose URL/list/stdin input, configurable crawl depth (default 3), visit strategy (depth-first, breadth-first, priority), JavaScript endpoint crawling, headless hybrid mode using Chrome, form extraction and experimental automatic form fill, scope control via in-scope/out-of-scope regex or predefined scope fields (dn/rdn/fqdn), known-files crawling (robots.txt/sitemap.xml), matchers/filters/DSL conditions, concurrency/parallelism/rate-limit controls, retry/timeout/response-size settings, JSONL/file/stdout output, and optional ML-based knowledge base classification with secrets/endpoints extractors. These describe documented options, not independently verified internals.

**Unverified:** Runtime behavior, exact browser automation details, actual memory profile, fingerprint accuracy, and binary internals were not inspected. REA artifact analysis was not run because no local binary was located and no artifact was acquired.

## Scan flow

**Documented/derived from official README and usage docs:** accept URL/list/stdin; apply scope rules (default `rdn` field-scope; can be disabled with `-no-scope`); crawl up to a depth or duration budget using the selected strategy; parse pages, JavaScript, forms, and (in headless mode) XHR requests; optionally filter/match URLs and responses; deduplicate content; write results to stdout, file, or JSONL, optionally storing full request/response pairs. Redirect following is configurable (`-dr` disables it). No live scan was run, and this flow is a documented option-level description, not an observed execution.

## Errors and weaknesses from issues

Issue review boundary: GitHub repository `projectdiscovery/katana`, query-based search on `site:github.com/projectdiscovery/katana/issues` for errors, speed, memory, and setup; a small sample of returned issue pages was opened. This is not a ranked or exhaustive search; no frequency or consensus claim follows.

- [#1106, "katana has consistently high cpu and memory usage"](https://github.com/projectdiscovery/katana/issues/1106): reporter described high CPU/memory and eventual OOM when running on a large list. Closed with `Status: Completed` label. Anecdotal; the fix is not documented in the issue body inspected.
- [#742, "Katana high memory usage when running with high concurrency and large lists"](https://github.com/projectdiscovery/katana/issues/742): reporter described memory growth when crawling a large repository with high concurrency. Anecdotal.
- [#1190, "-ef parameter only filters at the output level, increasing memory usage"](https://github.com/projectdiscovery/katana/issues/1190): reporter observed that extension-filtered URLs are still requested (seen in Wireshark) and only filtered at output, increasing memory usage. Establishes a reported filter-timing concern; not independently reproduced.
- [#658, "Out of Memory"](https://github.com/projectdiscovery/katana/issues/658): reporter described OOM with an 18,000-URL list using `-xhr-extraction -kf all -depth 3 -aff`. Anecdotal.
- [#1698, "Concurrent crawler/output initialization can crash with fatal error: concurrent map writes"](https://github.com/projectdiscovery/katana/issues/1698): reporter described a race in concurrent crawler/output initialization. Anecdotal.
- [#1215, "Hybrid crawler: the concurrency doesn't work the way we think it does"](https://github.com/projectdiscovery/katana/issues/1215): reporter described headless-mode concurrency not behaving as documented. Anecdotal; not independently reproduced.
- [#1324, "Crawling issue"](https://github.com/projectdiscovery/katana/issues/1324): reporter described a macOS ARM segmentation fault when using hybrid engine with `-jc`. Anecdotal.

Most-discussed issue ranking, false-positive rates, and broad setup/speed prevalence: **unverified**.

## Our improvements

**Version 1 — project proposal, not a demonstrated Katana deficiency:** hard-bound memory by default (fixed page budget, no unbounded queue), filter URLs before fetch rather than after, keep scope validation at every enqueue and fetch step, keep the default crawler HTTP-only (no browser), and record per-check evidence. Katana's documented options and individual issue reports do not prove it lacks all of these.

## Ideas we will build our own way

- **Version 1 — proposal:** a bounded HTTP-only crawler that collects pages, forms, parameters, API routes, and JavaScript-embedded endpoint clues within the localhost origin, with a fixed page/depth/time budget and URL-level scope checks at enqueue time. This is not a claim of Katana compatibility or a conclusion about its internals.
- **Version 2 — proposal:** optional headless crawling using the owner's installed browser is a possible v2 feature, pending safety and scope review; no Katana-derived implementation is planned.

## What we will not build

- **Version 1:** no copied Katana source, page-parsing rules, scope regex defaults, or implementation; no headless browser mode in v1; no non-local requests; no claim of Katana compatibility.
- **Version 2:** no Katana-derived feature is committed by this research record.

## Evidence and limits

Official sources inspected: repository README at https://github.com/projectdiscovery/katana/blob/main/README.md and usage docs at https://docs.projectdiscovery.io/opensource/katana/usage. GitHub issues #1106, #742, #1190, #658, #1698, #1215, #1324 inspected. Local installation checks: `where.exe katana` and `where.exe go` both returned exit 1. No download, installation, binary analysis, scanner execution, app test, or target request occurred.
