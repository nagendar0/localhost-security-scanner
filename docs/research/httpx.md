# HTTPX research — ProjectDiscovery HTTPX

**Status:** Source and documentation research completed; installed binary and REA static artifact analysis unavailable. No scanner was started, and no target was contacted. Shell `where.exe` checks returned exit 1 for both `httpx` and `go` (not found on PATH; this does not establish absence outside PATH). No files were downloaded or installed.

## Purpose

Official ProjectDiscovery docs describe HTTPX as an HTTP toolkit for probing services, web servers, and metadata; they distinguish it from the Python package with the same name. It supports multiple probes and technology detection based on a Wappalyzer dataset (official overview and usage, https://docs.projectdiscovery.io/opensource/httpx/overview and https://docs.projectdiscovery.io/opensource/httpx/usage).

## How it works

**Documented:** The official usage reference exposes target/list/raw-request inputs, probe selections (including status, title, response time, server, technology detection, TLS and protocol properties), matchers, filters, extractors, output formats, thread/rate controls, timeouts, retries, and redirect flags. The overview documents HTTPS-to-HTTP fallback, retries/backoffs, hosts/URLs/CIDR input. These describe documented options, not independently verified internals. The official repository identifies the implementation as Go and says it uses retryablehttp (https://github.com/projectdiscovery/httpx).

**Unverified:** Runtime behavior, exact request scheduling, defaults beyond those shown in retrieved usage docs, fingerprint accuracy, and binary internals were not inspected. REA artifact analysis was not run because no local binary was located and no artifact was acquired.

## Scan flow

**Documented/derived from official usage docs:** accept target(s), list input, or raw request; select probes; optionally filter/match/extract; apply thread/rate and timeout controls; optionally follow redirects; serialize results to terminal/file/JSONL/CSV or store responses. This is a documented option-level flow, not a live observation. The redirect flags demonstrate that redirect following is configurable; safe localhost-only policy is not established by these references. No live scan was run.

## Errors and weaknesses from issues

Issue review boundary: GitHub repository `projectdiscovery/httpx`, query-based search on `site:github.com/projectdiscovery/httpx/issues` for errors, speed, false results and setup; three returned issue pages were opened. This is a small topical sample, not a ranked or exhaustive search; no frequency or consensus claim follows.

- [#2202, “HTTPx Slow and hanging on banner in newest versions”](https://github.com/projectdiscovery/httpx/issues/2202): reporter using v1.7.0 described intermittent hangs and slow runs. A commenter said streaming helped their large input; another maintainer could not reproduce and suggested reducing timeout for mostly unresponsive hosts. Anecdotal report, not a general performance result.
- [#2022, “Error while installing httpx on Ubuntu”](https://github.com/projectdiscovery/httpx/issues/2022): Go 1.19.2 failed compiling newer dependencies; maintainer comment advised upgrading Go or using a release binary. Establishes a reported prerequisite/version mismatch, not current install failure.
- [#2137, “getting less result when running in latest version”](https://github.com/projectdiscovery/httpx/issues/2137): reporter alleged fewer results comparing v1.3.3 and v1.6.10; maintainer could not reproduce and asked them to update. Cause remains **unverified**.

Most-discussed issue ranking, false-positive rates, and broad setup/speed prevalence: **unverified**.

## Our improvements

**Version 1 — project proposal, not a demonstrated HTTPX deficiency:** enforce localhost-only scope at every request and redirect boundary; use bounded concurrency/timeouts; retain response evidence with findings and favor high-confidence checks. HTTPX's documented options and individual issue reports do not prove it lacks these properties.

## Ideas we will build our own way

- **Version 1 — proposal:** a small bounded local probe stage that records observed response metadata and technology clues. Keep outputs evidence-backed and integrate them into the scanner pipeline. This is not a claim of HTTPX compatibility or a conclusion about its internals.
- **Version 2 — proposal:** no HTTPX-specific v2 feature selected; the project's broader v2 boundary remains source scanning and rule-based attack-path chaining.

## What we will not build

- **Version 1:** no copied HTTPX source, fingerprints, rules, templates, or implementation; no non-local requests; no claim of HTTPX compatibility.
- **Version 2:** no HTTPX-derived feature is committed by this research record.

## Evidence and limits

Official sources inspected: documentation overview and usage pages above; repository README and metadata at https://github.com/projectdiscovery/httpx. GitHub issues #2202, #2022, #2137 inspected. Local installation checks: `where.exe httpx` and `where.exe go` both returned exit 1. No download, installation, binary analysis, scanner execution, app test, or target request occurred. The explicit earlier authorization for `127.0.0.1:3000` does not authorize a scan under this research plan.
