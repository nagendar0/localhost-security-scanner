# Nuclei research — ProjectDiscovery Nuclei

**Status:** Official source and documentation study completed; no binary was acquired or run, and no target was contacted. The official source was shallow-cloned at release tag `v3.4.9`, commit `a00b24d2c3a099633619239377b64f9bb0fabbe1`, for static reading only. `where.exe nuclei` and `where.exe go` returned exit 1 (not found on PATH; this does not establish absence elsewhere). REA binary analysis was unavailable without a local binary and is not claimed.

## Source structure and scan flow

**Verified from source at the tag above:** the executable entry point is `cmd/nuclei/main.go`. It configures options, initializes the runner, calls `RunEnumeration`, then closes resources. `internal/runner.RunEnumeration` builds protocol executor options and a core engine, creates a workflow/template loader, loads templates, optionally probes non-HTTP inputs when HTTP-based protocols are present, then calls standard enumeration. `pkg/templates` parses and compiles request definitions into executors; protocol packages implement requests; `pkg/operators` provides match/extract logic. The architecture guide describes result events flowing through output writers, with reporting exporters/trackers as separate components. The same source runner includes optional template updates/cloud integrations; these are observed scope in the reference tool, not project recommendations.

**Verified from source and docs:** Nuclei's documented template model describes requests, match conditions, and extracted values. No Nuclei template or implementation is copied into this project.

#### What REA added beyond web documentation

**REA-derived findings: unverified.** REA was not used to analyze a Nuclei binary; the evidence here comes from reading the official source tree, not REA. No reverse-engineering-only behavior is claimed.

## Purpose

Official ProjectDiscovery docs describe Nuclei as a fast, template-based vulnerability scanner powered by YAML DSL that can probe modern applications, infrastructure, cloud platforms, and networks (https://docs.projectdiscovery.io/opensource/nuclei/overview). Nuclei uses templates contributed by the global security community; templates target protocols including TCP, DNS, HTTP, file, headless, SSL, websocket, whois, code, and javascript (overview docs, https://docs.projectdiscovery.io/tools/nuclei/overview).

## How it works

**Documented:** The official README and usage reference expose target/URL/list input, template selection (-t/-templates/-turl), protocol filters (-pt/-ept), severity filters (-s/-es), tag filters (-tags/-etags), author filters (-a/-eid), template conditions (-tc), and output formats (-o/-json/-j/-markdown/-sarif/-pe). Configurable rate-limit, concurrency, timeout, retries, follow-redirects, and default-port controls are also documented. Input modes (list, burp, jsonl, yaml, openapi, swagger) are documented. These describe documented options, not independently verified internals.

**Unverified:** Runtime behavior, exact template matching, false-positive rates beyond those captured in issue reports, and binary internals were not inspected. REA artifact analysis was not run because no local binary was located and no artifact was acquired.

## Scan flow

**Documented/derived from official usage docs:** accept target/list input; load selected templates; resolve targets with chosen input mode; execute template checks with configured concurrency/rate-limit/timeouts; apply matchers (status, regex, DSL conditions); output results to terminal/file in JSONL, CSV, markdown, SARIF, PDF; optionally store request/response pairs; apply severity, tag, and author filters. Redirect following is configurable (`-fr`/`-dr`); the default allows follow. No live scan was run.

## Errors and weaknesses from issues

Issue review boundary: GitHub repository `projectdiscovery/nuclei`, query-based search on `site:github.com/projectdiscovery/nuclei/issues` for errors, false positives, speed, and setup; three returned issue pages were opened. This is a small topical sample, not a ranked or exhaustive search; no frequency or consensus claim follows.

- [#6613, "[BUG] external-service-interaction false positive"](https://github.com/projectdiscovery/nuclei/issues/6613): reporter described false positive when using the external-service-interaction template; the template tested Nuclei's own connectivity to interactsh rather than the target's outbound connectivity. The template made Nuclei send its own request to an interactsh domain and reported `[info] external-service-interaction` as if the target were vulnerable; PR #6614 fixed this. Establishes a reported false-positive mechanism; fix exists in later release.
- [#6414, "[BUG] Bunch of false positives when updating to Nuclei V3.4.8"](https://github.com/projectdiscovery/nuclei/issues/6414): reporter described false positives when targeting an unresolvable/inaccessible site in v3.4.8; maintainer confirmed and fix released in v3.4.9. Shows a documented version-specific bug.
- [#6662, "Template exclusion logic incorrectly filters paths containing known directory names"](https://github.com/projectdiscovery/nuclei/issues/6662): reporter described path-exclusion logic incorrectly matching directory names. Anecdotal; status not explicitly reported in the body inspected.
- [#9004, "[FALSE-POSITIVE] Multiple suspected CVE false positives across critical, high and medium severity findings with Global Matchers"](https://github.com/projectdiscovery/nuclei/issues/9004): reporter described an unusually high number of suspected false positives across severity levels. Cause not identified in the body inspected.
- [#5546, "[BUG] Template scans user-specified port"](https://github.com/projectdiscovery/nuclei/issues/5546): reporter described templates scanning a user-specified port despite the port already being set in the template. Anecdotal; fix availability not claimed.

Most-discussed issue ranking, false-positive prevalence, and broad setup/speed issues: **unverified**.

## Our improvements

**Version 1 — project proposal, not a demonstrated Nuclei deficiency:** enforce localhost-only scope at every request and redirect boundary; keep scoped checks bounded with timeouts/retries; prefer bounded concurrency and document each check's request budget; retain response evidence with findings. Nuclei's documented options and issue reports do not prove it lacks these properties.

## Ideas we will build our own way

- **Version 1 — proposal:** a bounded local probe stage that records observed response metadata and technology clues, templated in the project's own rule format. This is not a claim of Nuclei compatibility or a conclusion about its internals.
- **Version 2 — proposal:** no Nuclei-specific v2 feature selected; the project's broader v2 boundary remains source scanning and rule-based attack-path chaining.

## What we will not build

- **Version 1:** no copied Nuclei source, template YAML, fingerprint database, rules, or implementation; no non-local requests; no claim of Nuclei compatibility.
- **Version 2:** no Nuclei-derived feature is committed by this research record.

## Evidence and limits

Official sources inspected: release-tag source `https://github.com/projectdiscovery/nuclei/tree/v3.4.9` (commit `a00b24d2c3a099633619239377b64f9bb0fabbe1`), its `DESIGN.md`, `cmd/nuclei/main.go`, and `internal/runner/runner.go`; official overview docs at https://docs.projectdiscovery.io/opensource/nuclei/overview. GitHub issues #6613, #6414, #6662, #9004, and #5546 inspected. `where.exe nuclei` and `where.exe go` both returned exit 1. No binary was downloaded or run; no scanner, app test, or target request occurred. REA-specific findings remain **unverified**.
