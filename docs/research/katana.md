# Katana research — ProjectDiscovery Katana v1.9.0

**Status — Verified (source checkout):** Shallow clone of the official `projectdiscovery/katana` repository at tag `v1.9.0`, commit `886ef331c50a312f4494e4835aa5acf3614986c4`. No binary was downloaded or run, no tool was installed, and no scan was performed. Findings below are static source inspection; issue reports are separately attributed to their direct pages.

## Source structure and components

- **Verified (source):** `cmd/katana/main.go` is the command entrypoint. It reads flags, handles version/health-check-only paths, constructs the runner, installs close/resume handling, invokes `ExecuteCrawling`, and deduplicates stored field output before removing its resume file.
- **Verified (source):** `internal/runner` owns option validation and orchestration (`runner.go`, `options.go`, `executer.go`). `pkg/engine` contains crawler-engine implementations, while `pkg/navigation` models requests/responses and crawl navigation; `pkg/output` handles output. `pkg/types` supplies crawler options and shared types. Repository directories also include knowledge-base, decider, similarity, and utility packages.
- **Verified (source):** Runner construction converts CLI options to `CrawlerOptions` and selects a standard, headless, or hybrid engine according to headless flags or browser WebSocket configuration. It also builds network-policy deny rules from configured exclusions.

## How one crawl runs

- **Verified (source):** `Runner.ExecuteCrawling` rejects an uninitialized crawler or missing inputs, parses inputs, seeds in-flight URL state, and creates a sized wait group bounded by configured parallelism. Each input is handed to the crawler, and the wait group is joined before completion statistics are reported.
- **Verified (source):** The CLI `main` invokes `ExecuteCrawling` after runner creation, handles close/resume behavior, and closes the runner on exit. The source shows orchestration, not actual requests or target-dependent results.
- **Verified (official README, not source observation):** The project documents standard and headless modes, JavaScript parsing/crawling, automatic form filling, scope controls, and configurable output. Its source tree has distinct engine and navigation components consistent with those documented areas; do not infer browser runtime behavior solely from package names.
- **Unverified:** Runtime scheduling, browser behavior, crawl coverage, memory/CPU use, output accuracy, and actual filter behavior on any target. No crawl was run.

## GitHub issue review

**Verified (direct issue pages; bounded sample, reports not reproduced):** Reviewed selected `projectdiscovery/katana` issues concerning performance/memory, filtering, and headless concurrency. This is not exhaustive or ranked; anecdotes do not establish prevalence.

- In [#1106, “katana has consistently high cpu and memory usage”](https://github.com/projectdiscovery/katana/issues/1106), the reporter said a run on a large list used high CPU/memory and ended in OOM. The issue was closed with a `Status: Completed` label; the viewed issue body did not explain a fix. This is a report, not an independently confirmed current defect.
- In [#1190, “-ef parameter only filters at the output level, increasing memory usage”](https://github.com/projectdiscovery/katana/issues/1190), the reporter said excluded CSS URLs still received requests although absent from JSON output, and reported memory impact. The inspected issue page showed no substantive maintainer resolution. Not independently reproduced.
- In [#1215, “Hybrid crawler: the concurrency doesn't work the way we think it does”](https://github.com/projectdiscovery/katana/issues/1215), a reporter described a hybrid browser concurrency problem and timeouts for pages they believed were inactive in the browser context. A maintainer replied that the issue was known and solutions were being tested; later the issue was marked stale. This remains a reported behavior, not a result reproduced here or a claim about v1.9.0.

**Unverified:** Issue prevalence, false-positive rate, most-discussed issue ranking, and general setup or performance pain. No quantitative comparison is asserted.

## Pipeline implications (proposals, not observed Katana behavior)

- **Version 1 — proposal:** Keep crawling HTTP-only and localhost-bounded, with explicit depth/page/time/request budgets. Reject out-of-scope URLs before queueing and again at the request boundary. Filter disallowed URL classes before fetching where feasible. These are design choices, not claims that Katana lacks the capabilities.
- **Version 1 — proposal:** Preserve request/response evidence and stable URL provenance for checks and reports; use bounded concurrency rather than optimizing for maximum throughput.
- **Version 2 — proposal:** Consider optional headless crawling only after browser lifetime, concurrency, redirect scope, and request accounting are specified and tested.

## Limits

- **Verified (scope):** No Katana binary was downloaded or executed, no tool was installed, and no scan or target request was made. The source clone is not retained after this study.
- **Verified (evidence distinction):** Structural and crawl-flow claims above come from the `v1.9.0` source checkout; the feature overview is explicitly attributed to the official README; issue statements are attributed to linked issue pages. No REA analysis was used.
- **Unverified:** Runtime results, target-dependent behavior, current issue prevalence, and whether issue-reported defects remain in the studied release.
