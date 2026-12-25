# Localhost Security Scanner — Student Implementation Plan

## Project understanding

Build `localhost-security-scanner`, a single npm package that probes, crawls, and tests an application the developer runs locally, then produces a clear report with a remediation for each finding. The project is a one-student implementation in TypeScript for Node.js. Its purpose is to replace the manual coordination of separate security tools for a bounded local target—not to promise complete vulnerability discovery.

## Fixed rules

- **Scope:** accept only `localhost`, `127.0.0.1`, and `::1`; enforce this in code and refuse every other target. Keep redirects and discovered URLs inside that scope too.
- **Code origin:** write original code from scratch. Study other tools for ideas only; copy no source, rules, or templates.
- **AI:** include no AI model. Scans run offline and predictably.
- **Priority:** accuracy over quantity. Prefer a small set of high-confidence checks to a large noisy set.
- **Interfaces and output:** provide a CLI and programmatic API; support terminal, JSON, and HTML reports.
- **Checks:** use an original, small rule-file format so checks can be added without changing core code.
- **Version boundary:** v1 tests a running application and reports individual clues. Source-code scanning and rule-based attack-path chaining belong to v2.

## Reference-tool study

The PDF's intended research sequence and focus are preserved below. The current REA surface inspected in this session exposes analysis, capture, inspection, and related commands, but does not verify these named scanner workflows. Therefore every tool-specific finding is **unverified**; no design conclusion about a tool's internals, behavior, issues, weaknesses, or improvements is asserted until evidence is gathered. REA setup's Ghidra 12.2 availability does not establish any scanner workflow.

| Order | Tool | PDF study purpose | Current evidence status |
|---|---|---|---|
| 1 | HTTPX | Probing and technology fingerprinting | **Unverified:** no tool-specific inspection or local run verified through the current REA surface. No design conclusion asserted. |
| 2 | Katana | Crawling and JavaScript endpoint discovery | **Unverified:** no tool-specific inspection or local run verified through the current REA surface. No design conclusion asserted. |
| 3 | Nuclei | Check format and response matching | **Unverified:** no tool-specific inspection or local run verified through the current REA surface. No design conclusion asserted. |
| 4 | OWASP ZAP | Active attack checks | **Unverified:** no tool-specific inspection or local run verified through the current REA surface. No design conclusion asserted. |
| 5 | sqlmap | Deep SQL injection detection | **Unverified:** no tool-specific inspection or local run verified through the current REA surface. No design conclusion asserted. |
| 6 | Dalfox | Cross-site scripting detection | **Unverified:** no tool-specific inspection or local run verified through the current REA surface. No design conclusion asserted. |
| 7 | Nikto | Exposed files and server settings | **Unverified:** no tool-specific inspection or local run verified through the current REA surface. No design conclusion asserted. |
| 8 | Nmap | Open local ports | **Unverified:** no tool-specific inspection or local run verified through the current REA surface. No design conclusion asserted. |

The PDF also calls for reading GitHub issues (most discussed/reacted issues, complaints, hard bugs), running each tool on a local test app, and creating a design document. **GitHub issue review and local runs are unverified** for every listed tool in this session. Do not infer weaknesses or improvements from the tool names. Research must use one tool per session as the PDF directs, against a local test app only, and must never paste source into this project. The PDF's v2-only Semgrep source-scanning study and dropped internet-facing Amass scope are not v1 implementation tasks.

## Proposed architecture

The following module boundaries, data shapes, and implementation details are **proposals** for this project, not verified behavior of any reference tool. Keep every stage local, bounded, and deterministic.

1. **Probe** — Input: validated local origin and scan limits. Output: live local services with observed response metadata and technology clues.
2. **Crawl** — Input: probe results plus origin. Output: in-scope pages, forms, parameters, API routes, and endpoints found in JavaScript. Reject or stop at any out-of-scope URL.
3. **Passive checks** — Input: crawl inventory and captured responses. Output: evidence-backed findings for issues observable without attack requests, such as missing security headers, insecure cookies, exposed secrets/API keys, exposed `.env`/`.git` files, and weak CORS settings.
4. **Active checks** — Input: in-scope crawl inventory, explicit safety policy, and check definitions. Output: findings from controlled test requests for selected serious cases, including SQL injection, XSS, open redirects, and missing authentication on API routes. Keep request count and payloads bounded; do not follow out-of-scope redirects.
5. **Report** — Input: normalized findings and scan metadata. Output: severity-ranked terminal, JSON, or HTML report with evidence, plain-language explanation, and a concrete fix for each finding.

**Proposed original check format:** a small versioned rule file with a stable identifier, title, category, severity, stage, applicability/match conditions, evidence extraction, confidence, and remediation text. Define a narrow schema and validation rules before implementing checks. This is a project proposal; it does not claim compatibility with or borrow from another scanner's format.

Expose a programmatic API for tests and CI and a CLI for everyday use. Make offline execution predictable: no model calls or required external service, deterministic rule evaluation, explicit local target, bounded concurrency/timeouts, and reproducible report serialization. Exact public API and CLI naming remain open where noted below.

## Ordered build phases

Each phase is for one student; complete the listed observable checks before moving to dependent work. These are proposed steps, not completed work.

1. **Research and design.** Record evidence-backed study notes in the PDF's order, with unavailable findings explicitly marked unverified; define the original architecture, data contracts, check format, and threat boundaries. **Done when:** the design notes contain an evidence/status entry for all eight tools, and a reviewed schema and stage contract exist without copied material.
2. **Safety guard and package skeleton.** Establish TypeScript package structure, URL parsing, localhost-only validation, and test harness. **Done when:** unit tests accept the three allowed host forms and reject public, private non-loopback, malformed, and redirect/discovery escape cases before requests are sent.
3. **API and CLI.** Define stable scan options/results and a CLI shell around the API. **Done when:** an API test and CLI smoke test run against a local fixture, reject an external target, and return a documented status/result shape.
4. **Probe.** Discover only bounded local services and record observations. **Done when:** local fixture tests cover live/dead services, timeout behavior, and scope enforcement without contacting a non-local host.
5. **Crawler.** Collect pages, forms, API routes, and JavaScript endpoint clues within the origin. **Done when:** fixture tests show expected in-scope inventory and prove redirect, link, and script-discovered URL escapes are not requested.
6. **Passive checks.** Add individual tested checks for response headers, cookies, secrets, exposed files, and CORS. **Done when:** every implemented check has positive, negative, and malformed/ambiguous fixture tests with expected evidence and remediation.
7. **Active checks.** Add individually tested, bounded checks for selected injection/XSS, redirects, and authentication cases. **Done when:** each check has safe positive/negative fixtures, a request budget assertion, and no request outside the validated local scope.
8. **Report.** Normalize and rank findings; render terminal, JSON, and HTML. **Done when:** the same fixture findings appear consistently in all three outputs with severity, evidence, explanation, and fix.
9. **Local lab validation.** Validate on locally hosted OWASP Juice Shop, DVWA, and a locally hosted API target; compare only free tools explicitly configured against those same localhost labs. **Done when:** a results log documents target/configuration, detections, false positives, elapsed time, and setup effort without presenting unrun measurements as facts.
10. **Release readiness.** Complete README, safety/disclaimer, package metadata and release checks. **Done when:** local install/build/CLI smoke checks pass, documentation states limitations and localhost-only behavior, and license/CLI/Node decisions are resolved by the owner before publication.

## Testing and benchmark plan

- Run all project tests against local fixtures. Write unit tests for every check and for the localhost-only guard; active-check tests must also assert request bounds and scope.
- Use only locally hosted OWASP Juice Shop, DVWA, and locally hosted API targets. Do not scan public sites or claim tests against a lab that was not run locally.
- Compare with free tools only when explicitly configured to target the same localhost lab. Record tool/version, configuration, lab state, and setup effort so comparisons are interpretable; omit a comparison if safe local configuration is unavailable.
- Measure detection of known lab issues, false positives, elapsed scan time, and setup effort. Report actual observations only after running the experiment; this plan contains no measurements.
- Treat lab results as bounded evidence, not proof of broad coverage. Keep a reproducible record of misses and false positives for check refinement.
- Reject non-local targets before network activity; revalidate redirects and discovered endpoints; cap timeouts, concurrency, and active requests; make active testing explicit and controlled.

## Proposed repository tree

Every path below is **planned**, not an existing or verified repository path.

```text
[planned] localhost-security-scanner/
├── [planned] package.json
├── [planned] tsconfig.json
├── [planned] README.md
├── [planned] src/
│   ├── [planned] index.ts              # programmatic API
│   ├── [planned] cli.ts                # command-line interface
│   ├── [planned] safety/               # target validation and request boundaries
│   ├── [planned] probe/                # local service observations
│   ├── [planned] crawl/                # pages, forms, APIs, JavaScript routes
│   ├── [planned] checks/passive/       # passive checks
│   ├── [planned] checks/active/        # bounded active checks
│   ├── [planned] rules/                # original rule schema and loader
│   └── [planned] report/               # shared finding model and renderers
└── [planned] test/
    ├── [planned] fixtures/
    ├── [planned] safety/
    ├── [planned] checks/
    └── [planned] report/
```

## Risks and mitigations

- **False positives:** require evidence and confidence criteria; test positive, negative, and ambiguous fixtures for every check; track false positives during local lab runs.
- **Active-check side effects:** start with bounded test requests and a documented safety policy; run only on owner-controlled local labs; avoid destructive payloads and record/limit request volume.
- **Scope bypass through redirects or discovered URLs:** validate every URL at the request boundary, not only the initial CLI argument; refuse non-loopback resolution/targets and do not follow external redirects.
- **Unverified reference research:** keep findings explicitly unverified until a permitted, evidenced local study and issue review occur; make no unsupported claims about internals, weaknesses, or design lessons.
- **Lab representativeness:** use three local lab types, record configurations and known issues, and describe results as lab-specific rather than general guarantees.
- **Incomplete coverage:** prioritize reliable checks and state limits clearly; the tool reduces risk but cannot guarantee all vulnerabilities are found.

## First 10 starter tasks

1. **Review fixed scope and research status.** Done-check: a checklist names the three allowed host forms, original-code/no-copy rule, no-model rule, accuracy priority, and each reference tool's evidence status.
2. **Draft stage contracts.** Done-check: a document defines input/output fields for probe, crawl, passive, active, and report stages.
3. **Specify finding and rule schema.** Done-check: representative original rule and finding examples validate against a written schema; no copied templates.
4. **Create TypeScript package skeleton.** Done-check: package type-check/build command succeeds with a minimal package entry and no scanner behavior yet.
5. **Implement localhost target validator.** Done-check: unit tests accept `localhost`, `127.0.0.1`, and `::1` and reject an external hostname/address before any request.
6. **Add redirect/discovery scope tests and request boundary.** Done-check: tests prove external redirect, link, and script URL targets are refused without a network request.
7. **Expose the programmatic API.** Done-check: a local fixture test calls the API and receives the documented scan result shape; invalid targets are rejected.
8. **Add CLI argument parsing.** Done-check: CLI smoke tests cover a local fixture, invalid target, and help/usage output.
9. **Implement bounded probe.** Done-check: local live/dead fixture and timeout tests pass, with no non-local request observed.
10. **Implement crawler inventory.** Done-check: fixture assertions cover pages, forms, API endpoints, and JavaScript routes, while proving discovered out-of-scope URLs are never fetched.

## Open questions for the owner

- **License:** the PDF explicitly leaves the open-source license undecided. Which license should govern the release?
- **Exact CLI name:** what short daily-use command should the package expose?
- **Supported Node.js versions:** which minimum and supported release lines should be declared?
- **API-target fixture:** which locally hosted API application/fixture should be used for validation?
- **Active-test safety and cleanup:** what opt-in, request limits, and cleanup policy are acceptable for active checks?
- **Free comparison tools:** which free tools should be installed and compared, if any, and which versions/configurations are acceptable for localhost labs?

No preference above is silently selected. The PDF's prior npm-availability statement is historical; recheck package availability before any publication. This document is a plan only: no application code or scanner execution is part of this deliverable.

## What changed and why

The following documents were added or updated during the research phase, and their relationship to this plan is described.

- `docs/research/*.md` (one per reference tool): evidence-grounded study notes for each tool in the PDF's study order, with source inspection results and explicitly labeled unverified REA findings.
- `docs/combined-analysis.md`: a synthesis of the study, summarizing each tool's purpose, verified evidence, unverified REA findings, and proposed project improvements.
- `docs/architecture.md`: a detailed description of the proposed module layout, data flow, and data contracts, derived from the stage contracts in `docs/stage-contracts.md`.
- `docs/power-list.md`: a ranked list of improvements over the reference tools, with version boundaries (version 1 vs version 2), affected files, and testable approaches.
- `docs/finding-rule-schema.md` and `docs/stage-contracts.md`: the original check and finding schema and the stage input/output contracts, which the plan's architecture and power list reference.
- `docs/project-plan.md` itself: the original plan from the PDF's approval step, unchanged except for this appended "What changed and why" section.

These additions do not change any application code, rules, or scanner execution; they record the research and design inputs that the plan uses.
