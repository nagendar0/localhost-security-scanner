# Scanner Stage Contracts

This document defines the data interfaces between the stages of the `localhost-security-scanner` pipeline.

## 1. Probe
*   **Input**: `URL` (validated localhost/127.0.0.1/::1)
*   **Output**: `ProbeResult`
    ```typescript
    interface ProbeResult {
      target: URL;
      isUp: boolean;
      serverMetadata?: {
        header: Record<string, string>;
        technologyFingerprints: string[];
      };
      error?: string;
    }
    ```

## 2. Crawl
*   **Input**: `ProbeResult[]`
*   **Output**: `CrawlInventory`
    ```typescript
    interface CrawlInventory {
      pages: Set<URL>;
      forms: { url: URL; fields: string[] }[];
      apiRoutes: { url: URL; method: string }[];
      endpointClues: string[];
    }
    ```

## 3. Passive Checks
*   **Input**: `CrawlInventory`, `CapturedResponse[]`
*   **Output**: `Finding[]`
    ```typescript
    interface Finding {
      id: string;
      title: string;
      severity: 'low' | 'medium' | 'high' | 'critical';
      description: string;
      evidence: { request: string; response: string; match: string };
      remediation: string;
      confidence: 'low' | 'medium' | 'high';
    }
    ```

## 4. Active Checks
*   **Input**: `CrawlInventory`, `CheckDefinition[]`
*   **Output**: `Finding[]` (same shape as Passive Checks)

## 5. Report
*   **Input**: `Finding[]`, `ScanMetadata`
*   **Output**: `Report` (Terminal | JSON | HTML)
    ```typescript
    interface ScanMetadata {
      startTime: Date;
      endTime: Date;
      target: URL;
      findingsCount: number;
    }
    ```
