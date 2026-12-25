# Power List: Improvements from Reference Tool Study

This document ranks improvements that would make the `localhost-security-scanner` stronger than the reference tools studied, ordered by impact and ease of implementation. Each item specifies whether it belongs in version 1 or version 2, the file(s) it would affect, and a testable approach.

## Version 1 Items (local, bounded, offline)

1. **Bounded probe request budget** — Cap concurrent requests and total request count per scan; enforce per-request timeout.  
   *File*: `src/safety/validator.ts` — add `maxRequests` and `maxRequestTime` fields; validate in `validateTarget`.  
   *Test*: Write a fixture that sends a target that would exceed the budget and assert the scan stops with a bounded result.

2. **Redirect and scope enforcement at request boundary** — Refuse any URL that resolves outside `localhost`, `127.0.0.1`, or `::1`, including redirects discovered during crawl.  
   *File*: `src/safety/validator.ts` — add `checkRedirect(url: string): boolean`; call from probe and crawl before each request.  
   *Test*: Provide a fixture URL that redirects to an external host; verify the scanner refuses the redirect without sending a request.

3. **Original rule schema loader with version tag** — Load rule JSON files from `src/rules/`, validate against the finding/rule schema, and tag each rule as `v1` or `v2`.  
   *File*: `src/rules/loader.ts` (new) — read `.json` files, validate with Zod/AJV schema, attach `stage` and `version`.  
   *Test*: Place a rule file in `src/rules/` and run the schema validator; assert it passes for valid rules and rejects malformed ones.

4. **Programmatic API with typed ScanResult** — Expose `scan(options)` that returns `ScanResult` with `findings`, `startTime`, `endTime`, `target`.  
   *File*: `src/index.ts` — ensure the exported `scan` function has the documented shape; add JSDoc types.  
   *Test*: Call `scan({ target: 'http://localhost:3000' })` in a unit test and assert the returned object matches the `ScanResult` interface.

5. **CLI argument parsing with help/usage output** — yargs-based CLI that covers `npx localhost-security-scanner --help` and rejects external targets.  
   *File*: `src/cli.ts` — add `--help` handling and target validation before any probe.  
   *Test*: Run `node dist/cli.js --help` and verify output contains the expected usage text; run with an external hostname and verify refusal.

6. **Passive check: missing security headers** — Rule that flags absent `X-Content-Type-Options`, `X-Frame-Options`, `Strict-Transport-Security` headers.  
   *File*: `src/checks/passive/rules/missing-security-headers.json` (new) — add rule JSON per the rule schema; load in `check-engine`.  
   *Test*: Provide a mock response without those headers; verify the finding is produced with correct evidence, severity, and remediation.

7. **Passive check: exposed .env file detection** — Rule that matches response body containing `DB_PASSWORD=` or `API_KEY=` patterns.  
   *File*: `src/checks/passive/rules/exposed-env.json` (new) — rule with `match.bodyContains` and confidence `high`.  
   *Test*: Mock a response body with `DB_PASSWORD=secret`; assert the finding is generated with the expected evidence and remediation.

8. **Active check: safe SQL injection test with boolean confirmation** — Send a payload `' OR 1=1 --` to a test parameter; confirm injection only when the response differs from baseline (e.g., error-based or boolean). Cap to 1 request per parameter.  
   *File*: `src/checks/active/rules/sql-injection.json` (new) — rule with `stage: 'active'`, `maxRequests: 1`, and evidence extraction.  
   *Test*: Use a local mock server that returns distinct responses based on the payload; assert the check reports a finding only when a difference is observed, and never exceeds 1 request.

9. **Report: JSON and HTML renderers** — Render normalized findings to JSON and HTML formats, preserving severity, title, description, evidence, remediation.  
   *File*: `src/reporter.ts` — add `toJson(findings)` and `toHtml(findings)` functions; update `ScanResult` to include format selection.  
   *Test*: Run the scanner against a fixture that produces findings; assert `toJson` output is valid JSON and `toHtml` produces an HTML string with expected headings.

10. **Unit test harness for every check and the localhost guard** — Jest test suite with fixtures for positive, negative, and ambiguous cases per check; guard tests reject non-localhost targets.  
    *File*: `test/checks/passive/`, `test/checks/active/`, `test/safety/` — one test file per check plus guard tests.  
    *Test*: Run `npm test`; all fixtures must pass and the localhost guard must reject `http://evil.com` before any network activity.

## Version 2 Items (attack-path chaining, source-level)

11. **Attack-path chaining engine** — Link findings into plausible paths (e.g., leaked route → unprotected API → weak session) and rank by ease of follow.  
    *File*: `src/attack/path-engine.ts` (new) — receives findings, applies chain rules, outputs ranked paths.  
    *Test*: Provide a minimal set of findings (e.g., exposed `.env`, missing auth) and verify the engine produces a ranked path with correct linking logic.

12. **Source-code fingerprinting (planned v2)** — Scan the application's source for known insecure patterns (e.g., `eval`, `dangerouslySetInnerHTML`) without executing the app.  
    *File*: `src/checks/source/` (new) — original parsers for JS/TS files; integrate with CLI as an optional stage.  
    *Test*: On a small test codebase, verify the checker reports identified patterns and does not flag safe code.

13. **CORS policy validation with origin whitelist** — Detect overly permissive `Access-Control-Allow-Origin: *` and suggest restricted origins.  
    *File*: `src/checks/passive/rules/cors-policy.json` (new) — rule with `match.header` and confidence.  
    *Test*: Provide a mock response with `Access-Control-Allow-Origin: *`; verify the finding is generated with appropriate remediation.

14. **Session management check: missing anti-CSRF tokens on POST forms** — Flag forms lacking CSRF protection.  
    *File*: `src/checks/passive/rules/missing-csrf.json` (new) — rule with `match.bodyContains` or form field detection.  
    *Test*: Mock a form HTML without a hidden CSRF token; assert the finding appears with expected remediation.

15. **Report: terminal output with severity ranking** — Display findings in terminal ranked by severity, with one-line summary and fix suggestion per finding.  
    *File*: `src/reporter.ts` — add `toTerminal(findings)` function; update CLI to call it.  
    *Test*: Run CLI against a fixture; verify terminal output shows findings ranked and each has a fix line.

---

**Prioritization**: Items 1–10 are version‑1, can be implemented and tested without running the scanner against any external target. Items 11–15 belong to version 2 and require design beyond the v1 scope; they are listed for future planning and owner decision.

*All power‑list items are testable with local fixtures; no binary execution or external target is required.*