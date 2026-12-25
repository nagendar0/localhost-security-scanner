# Localhost Security Scanner Architecture

This document describes the proposed module boundaries, data contracts, and data flow for the `localhost-security-scanner` project. All stages are designed to operate exclusively on localhost targets (`localhost`, `127.0.0.1`, `::1`) and to enforce strict scope validation at every request boundary.

## Module Overview

```
src/
├── safety/               # Target validation and request boundaries
│   ├── validator.ts      # localhost enforcement, redirect validation, request budget
│   └── index.ts          # Exported functions for external use
├── probe/                # Live service discovery and metadata collection
│   ├── probe.ts          # Returns ProbeResult (isUp, metadata)
│   └── probe.test.ts     # Fixtures for live/dead services, timeout, scope enforcement
├── crawl/                # Page, form, API route, and endpoint discovery
│   ├── crawler.ts        # Returns CrawlInventory (pages, forms, apiRoutes, clues)
│   └── crawler.test.ts   # Fixtures for in-scope inventory, redirect rejection
├── checks/               # Detection logic (passive and active)
│   ├── passive/
│   │   ├── check-engine.ts    # Evaluates passive rules against captured responses
│   │   ├── rules/          # Original JSON rule files (missing-headers, exposed-env, etc.)
│   │   └── engine.test.ts  # Fixtures for positive/negative/ambiguous cases
│   └── active/
│       ├── check-engine.ts   # Bounded active checks with request budget enforcement
│       └── active.test.ts    # Safe active checks with bounded request budget
│   └── rules/            # Original rule schema loader (JSON) and loader.ts
│       ├── loader.ts        # Validates rule JSON against schema, attaches stage/version
│       └── loader.test.ts  # Validates schema compliance
└── report/               # Output formatting and API
    ├── reporter.ts         # Render terminal, JSON, HTML; expose ScanResult API
    └── reporter.test.ts    # Fixtures for consistent output across formats
```

## Data Flow

1. **Probe** → validates target via `safety/validator.ts`; returns `ProbeResult` with live/dead status and server metadata.
2. **Crawl** → consumes `ProbeResult`; uses `crawl/crawler.ts` to collect pages, forms, API routes, and endpoint clues, enforcing redirect and scope validation.
3. **Passive Checks** → consumes `CrawlInventory` + captured responses; loads rules from `src/checks/passive/rules/` via `checks/passive/check-engine.ts`; returns `Finding[]`.
4. **Active Checks** → consumes `CrawlInventory` + explicit safety policy; runs bounded checks via `checks/active/check-engine.ts`; enforces request budget and scope.
5. **Report** → consumes `Finding[]` + `ScanMetadata`; renders terminal, JSON, or HTML via `src/report/reporter.ts`; exposes `scan()` API.

## Data Contracts

- **ProbeResult**: `{ target: URL, isUp: boolean, serverMetadata?: { header: Record, technologyFingerprints: string[] }, error?: string }`
- **CrawlInventory**: `{ pages: Set<URL>, forms: {url: URL; fields: string[]}[], apiRoutes: {url: URL; method: string}[], endpointClues: string[] }`
- **Finding**: `{ id: string, title: string, severity: 'low'|'medium'|'high'|'critical', category: string, description: string, evidence: {request:string; response:string; match:string}, remediation:string, confidence:'low'|'medium'|'high', stage:string }`
- **ScanResult**: `{ target:string, startTime:Date, endTime:Date, findings:Finding[] }`

## Stage Contracts (as defined in docs/stage-contracts.md)

- **Probe**: Input `URL` (validated localhost); Output `ProbeResult`.
- **Crawl**: Input `ProbeResult[]`; Output `CrawlInventory`.
- **Passive Checks**: Input `CrawlInventory` + captured responses; Output `Finding[]`.
- **Active Checks**: Input `CrawlInventory` + `CheckDefinition[]`; Output `Finding[]`.
- **Report**: Input `Finding[]` + `ScanMetadata`; Output `Report` (Terminal | JSON | HTML).

All stages are deterministic, offline, and scoped to localhost. No external network calls are made beyond the validated target.