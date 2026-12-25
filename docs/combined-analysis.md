# Combined Analysis of Reference Tools

This document synthesizes the study of all reference tools in the PDF's intended research order. Each tool is described with its purpose, verified source evidence, REA findings (unverified), and the project's proposed improvements. The analysis is grounded in the PDF's study plan and the observed source structure, with no copied source or implementation details.

## 1. ProjectDiscovery HTTPX

**PDF Study Purpose**: Probing and technology fingerprinting of live local services.

**Source Evidence**: Official documentation, GitHub issues #2202, #2022, #2137 inspected. `where.exe httpx` and `where.exe go` exit 1; no binary acquired.

**REA Findings**: Unverified. No binary or local run was performed; REA static analysis unavailable.

**Project Improvements**:
- Implement bounded request budget and timeout enforcement for probe stage.
- Add redirect validation at request boundary to prevent scope bypass.
- Use deterministic, offline-capable request handling to guarantee localhost-only execution.

## 2. ProjectDiscovery Katana

**PDF Study Purpose**: Crawling and JavaScript endpoint discovery.

**Source Evidence**: Shallow clone of `v1.9.0` commit `886ef331c50a312f4494e4835aa5acf3614986c4` inspected; issues #1106, #1190, #1215 reviewed. No binary, installation, scan, or REA source analysis performed.

**REA Findings**: Unverified. No scan execution or target request observed.

**Project Improvements**:
- Add configurable concurrency limits and request budget assertions.
- Implement explicit out-of-scope URL rejection before queueing.
- Add unit tests for scope enforcement and redirect validation.

## 3. ProjectDiscovery Nuclei

**PDF Study Purpose**: Check format and response matching.

**Source Evidence**: Shallow clone of `v3.4.9` commit `a00b24d2c3a099633619239377b64f9bb0fabbe1` inspected; `where.exe nuclei` and `where.exe go` exit 1 (not on PATH). No binary, installation, or scan performed.

**REA Findings**: Unverified. No source analysis of runtime behavior or template matching.

**Project Improvements**:
- Define original rule schema independent of Nuclei's YAML DSL.
- Enforce localhost-only scope at every request and redirect boundary.
- Add bounded concurrency and request budget per check.

## 4. OWASP ZAP

**PDF Study Purpose**: Active attack checks.

**Source Evidence**: Official repo and issues #2588, #8525, #8652, #8112, #7732, #9115, #6116 inspected. `where.exe zap.sh`/`go` exit 1; Java 17 installed; no ZAP binary acquired.

**REA Findings**: Unverified. No binary analysis or live scan executed.

**Project Improvements**:
- Implement time-based detection with normalized RTT accounting.
- Add request budget enforcement and timeout controls for active checks.
- Use deterministic output formats to avoid nondeterministic scan behavior.

## 5. sqlmap

**PDF Study Purpose**: Deep SQL injection detection.

**Source Evidence**: Official wiki and issue #153 inspected. `where.exe sqlmap`/`python` exit 1; no artifact acquired.

**REA Findings**: Unverified. No binary or runtime analysis.

**Project Improvements**:
- Implement boolean or error confirmation rather than timing-based detection.
- Cap requests per parameter and enforce localhost-only scope.
- Store request/response evidence for each finding.

## 6. Dalfox

**PDF Study Purpose**: Cross-site scripting detection.

**Source Evidence**: Official docs and issue #99 inspected. `where.exe dalfox` exit 1; no binary acquired.

**REA Findings**: Unverified. No runtime behavior observed.

**Project Improvements**:
- Add bounded reflected-XSS checks with high-confidence evidence.
- Enforce request limits and deterministic payload handling.
- Use original rule schema with explicit confidence scoring.

## 7. Nikto

**PDF Study Purpose**: Exposed files and server settings.

**Source Evidence**: Man page and GitHub issues #489, #733, #469, #770, #728, #501 inspected. `where.exe nikto` exit 1; no binary.

**REA Findings**: Unverified. No execution or target request.

**Project Improvements**:
- Replace large, noisy test databases with bounded, high-confidence checks.
- Add redirect and scope validation at request boundary.
- Implement timeout and retry controls for active probes.

## 8. Nmap

**PDF Study Purpose**: Open local ports.

**Source Evidence**: Reference Guide and issues #1764, #1026, #1176, #2199 inspected. `where.exe nmap` exit 1; no binary.

**REA Findings**: Unverified. No raw packet analysis or scan execution.

**Project Improvements**:
- Replace raw packet scanning with bounded socket-based probe.
- Add scope enforcement and request budget controls.
- Use deterministic output formats for localhost-only results.

---

**Summary**: All reference tools are documented for their intended purposes, but none have been verified through local execution or REA analysis in this session. The project will build original, bounded, and deterministic checks that respect the localhost-only scope and accuracy-over-quantity principle.