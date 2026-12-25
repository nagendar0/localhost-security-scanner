# Finding and Rule Schema

## Finding Schema

Each finding produced by a check has the following fields:

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Unique identifier for the check that produced this finding |
| `title` | string | Human-readable title describing the issue |
| `severity` | `'low' \| 'medium' \| 'high' \| 'critical'` | Severity level |
| `category` | string | Category of the issue (e.g., "Headers", "Cookies", "Exposed Files") |
| `description` | string | Plain-language explanation of the issue |
| `evidence` | object | Evidence object with `request`, `response`, and `match` fields |
| `evidence.request` | string | Sanitized request details |
| `evidence.response` | string | Sanitized response details |
| `evidence.match` | string | The specific matched content that triggered the finding |
| `confidence` | `'low' \| 'medium' \| 'high'` | Confidence that this is a real issue |
| `remediation` | string | Concrete fix or remediation guidance |
| `stage` | string | Pipeline stage that produced the finding |

## Rule Schema

Check rules are defined in JSON files using this original schema:

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Stable unique identifier for the rule |
| `title` | string | Human-readable rule title |
| `category` | string | Category of the check |
| `severity` | string | Severity level |
| `stage` | `'probe' \| 'crawl' \| 'passive' \| 'active'` | Pipeline stage |
| `match` | object | Conditions under which the rule applies |
| `match.urlPattern` | string \| null | URL pattern to match against |
| `match.header` | object \| null | Header name/value pairs to match |
| `match.bodyContains` | string \| null | Body substring to search for |
| `evidence` | object | How to extract evidence from responses |
| `remediation` | string | Remediation guidance text |
| `confidence` | `'low' \| 'medium' \| 'high'` | Confidence level |

### Example Rule

```json
{
  "id": "missing-x-content-type-options",
  "title": "X-Content-Type-Options header not set",
  "category": "Headers",
  "severity": "low",
  "stage": "passive",
  "match": {
    "header": { "X-Content-Type-Options": null },
    "negate": true
  },
  "evidence": {
    "extract": "headers",
    "field": "X-Content-Type-Options"
  },
  "remediation": "Add 'X-Content-Type-Options: nosniff' header to all responses.",
  "confidence": "high"
}
```
