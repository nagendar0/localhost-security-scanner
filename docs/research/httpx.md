# HTTPX research — ProjectDiscovery HTTPX v1.13.1

**Status — Verified (official release and repository):** The official Windows amd64 release archive was fetched into `research-tmp/downloads/`, but Windows Security quarantined/blocked it before it could be inspected: a local hash command failed with OS error 225 (“file contains a virus or potentially unwanted software”). No antivirus setting was changed and no workaround was attempted. The archive digest is therefore **unverified**. The official checksum manifest was retrieved; it lists SHA-256 `fcc86df0f8d72e98c9e14f2c43f8022f947edf08e90885124b1af04add69605e` for `httpx_1.13.1_windows_amd64.zip`, but the downloaded archive could not be compared. The official repository was shallow-cloned at tag `v1.13.1`, commit `ac49362e697d1fee1da9f800d5506ff9b4ce159b`.

**REA availability — Verified (session/tool inventory):** REA is connected in this session (285 tools). However, REA offers no Go source-tree analysis tool; its Go-specific `inspect_go_binary` applies to a compiled Go binary. REA did not analyze the source checkout. The executable was unavailable to REA because Windows Security blocked access. Thus this document contains source inspection findings, not REA findings. No HTTPX scan or target request was performed.

## Artifact and source evidence

- **Verified (release metadata):** The official release is [ProjectDiscovery HTTPX v1.13.1](https://github.com/projectdiscovery/httpx/releases/tag/v1.13.1). The [official expanded asset list](https://github.com/projectdiscovery/httpx/releases/expanded_assets/v1.13.1) includes `httpx_1.13.1_windows_amd64.zip` and `httpx_1.13.1_checksums.txt`.
- **Verified (manifest):** Official checksum manifest states SHA-256 `fcc86df0f8d72e98c9e14f2c43f8022f947edf08e90885124b1af04add69605e` for the Windows amd64 archive.
- **Unverified (artifact):** Downloaded archive’s complete bytes, digest match, internal executable identity/architecture, version output, and runtime behavior. Windows Security blocked local access before checksum verification or extraction. The version command was skipped.
- **Verified (source checkout):** Shallow clone is the official `projectdiscovery/httpx` repository at `v1.13.1`, commit `ac49362e697d1fee1da9f800d5506ff9b4ce159b` (tag reference in the shallow clone).
- **Verified (REA scope):** REA connected, but no Go-source analyzer was available. The `inspect_go_binary` REA operation is for compiled Go binaries, not Go source trees. Neither binary nor source received REA analysis. Accordingly there are no REA Evidence IDs or REA-derived findings to report.

## Source structure and scan flow

All bullets below are **Verified (source inspection)** of the cloned `v1.13.1` source; they are static source findings, not runtime observations.

- `cmd/httpx/httpx.go:main` calls `runner.ParseOptions()`, handles optional profiling and asset/database setup, constructs the runner with `runner.New(options)`, calls `RunEnumeration()`, saves resume state if interrupted and configured, then closes the runner. Its first Ctrl+C interrupts dispatch and its second forces exit.
- `runner/options.go:ParseOptions` defines grouped input options (`-list`, `-request`, `-target`, input mode), probe settings (status, title, response time, technology detection, TLS/protocol-related options, among others), and matchers/filters/output controls. These are parsed configuration, not proof of their behavior on a live target.
- `runner/runner.go:RunEnumeration` prepares inputs or stream input, starts an output goroutine consuming `Result` values, and dispatches work. The function includes selection of plain, JSON, CSV and Markdown output files according to options.
- `Runner.process` resizes the adaptive workgroup to the configured thread count when applicable, then dispatches each unit of work in a goroutine. `processWith` iterates targets, methods, protocols and optional custom ports, calls `analyze`, sends results to the output channel, and conditionally triggers TLS-name or CSP-domain follow-up probes. For `NoFallback` or combined HTTP/HTTPS protocols it creates HTTP and HTTPS attempts.
- `Runner.targets` handles wildcard/domain input, ASN and CIDR expansion, optional per-IP probing, virtual-host input, and ordinary targets. A target pinned to an IP is represented separately by `targetsOf`.
- `Runner.analyze` parses each target URL, checks prior host-error suppression and skip rules, applies the selected scheme, creates a request through `hp.NewRequestWithContext`, configures host/header/auth/body options, applies rate limiting if configured, and calls `hp.Do`. It has scheme-retry logic for `HTTPorHTTPS`, including retaining/restoring a prior response in a retry case and trying HTTPS after a plaintext HTTP 400; on request failure it can switch protocols once. This is source control flow only; retryable HTTP client behavior is delegated to `hp.Do` and dependencies.
- After a response, `analyze` constructs a `Result` containing request/response details and selected extracted fields (including status, headers, title, technology, timing, TLS/CSP and other optional probe data), then returns it to the output channel. Serialization/output behavior is handled by the output routine in `RunEnumeration` and the `Result` output methods.

**Unverified:** Actual requests, redirect results, retry timing, response contents, scanner output on any target, and runtime defaults in an executing build. None was observed.

## Issues

The following are **Verified (direct issue pages inspected in the previous research pass; anecdotal reports, not reproduced)**. Each claim is confined to its cited issue:

- Reporter described intermittent hangs and slow runs on v1.7.0 in [#2202, “HTTPx Slow and hanging on banner in newest versions”](https://github.com/projectdiscovery/httpx/issues/2202). A commenter said streaming helped their large input; another maintainer could not reproduce and suggested reducing timeout for mostly unresponsive hosts. Not a general performance result.
- Reporter described a Go 1.19.2 dependency compilation failure in [#2022, “Error while installing httpx on Ubuntu”](https://github.com/projectdiscovery/httpx/issues/2022); a maintainer advised upgrading Go or using a release binary. This does not establish a current installation failure.
- Reporter alleged fewer results when comparing v1.3.3 and v1.6.10 in [#2137, “getting less result when running in latest version”](https://github.com/projectdiscovery/httpx/issues/2137); a maintainer could not reproduce and asked for an update. Cause remains **Unverified**.

No prevalence, ranking, error rate, or consensus claim is made from these reports.

## Project proposals (not observed HTTPX behavior)

- **Version 1 — proposal:** Enforce localhost-only scope at every request and redirect boundary; use bounded concurrency/timeouts; retain response evidence with findings and favor high-confidence checks. This research does not establish whether HTTPX has or lacks these properties.
- **Version 1 — proposal:** A small bounded local probe stage could record observed response metadata and technology clues. This is not a compatibility claim or conclusion about HTTPX internals.
- **Version 2 — proposal:** No HTTPX-specific v2 feature selected; the broader v2 boundary remains source scanning and rule-based attack-path chaining.

## Limits and safety

- **Verified (scope):** No HTTPX executable was run, no scan was started, and no target request occurred. No Go installation or source build was attempted.
- **Verified (handling):** Windows Security’s block was respected. No antivirus disablement or quarantine workaround was attempted.
- **Unverified:** Release archive checksum, binary structure/internals, source REA analysis, runtime scan flow, and all target-dependent behavior.
