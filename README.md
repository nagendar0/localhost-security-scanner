# Localhost Security Scanner

A TypeScript/Node.js scanner for inspecting web applications running on your own machine. It accepts localhost targets only, crawls same-origin pages within configured internal limits, and reports findings in terminal, JSON, or HTML format.

> **Use only on applications you own or are authorized to test.** This package refuses targets outside localhost (`localhost`, `127.0.0.1`, or `::1`). Its crawler inventories forms but does not submit them.

## Requirements

- Node.js 20 or newer
- npm
- A web application running locally to scan

## Install from npm

```sh
npm install localhost-security-scanner
```

The npm package includes an executable via the `bin` field, so you can run the CLI directly after installing:

```sh
npx localhost-security-scanner --help
```

or with a script:

```sh
npm run localhost-security-scanner -- --target http://localhost:3000
```

## CLI usage

After installing the package, run the CLI with `npx`:

```sh
npx localhost-security-scanner --target http://localhost:3000
```

Options:

| Option | Alias | Values | Description |
| --- | --- | --- | --- |
| `--target` | `-t` | URL | Required; localhost URL to scan, such as `http://127.0.0.1:3000` |
| `--output` | `-o` | `terminal`, `json`, `html` | Optional; output format. If omitted, you will be asked to choose after the scan completes |
| `--help` | | | Show CLI help |

Examples:

```sh
# Run the CLI; it will ask for the output format after the scan completes
npx localhost-security-scanner --target http://localhost:3000

# Choose JSON immediately
npx localhost-security-scanner -t http://localhost:3000 -o json

# Choose HTML immediately
npx localhost-security-scanner -t http://localhost:3000 -o html
```

The scanner currently runs its scan pipeline and emits findings. The implementation has fixed internal crawl limits; CLI flags for changing those limits are not currently provided.

## JavaScript API

The package exports `scan` from its main entry point:

```js
import { scan } from 'localhost-security-scanner';

const result = await scan({ target: 'http://localhost:3000' });
console.log(result.findings);
```

`scan()` returns an object with `target`, `startTime`, `endTime`, and `findings`. Each finding includes an identifier, title, severity, category, description, request/response evidence, remediation, and confidence.

## Development

```sh
git clone https://github.com/nagendar0/localhost-security-scanner.git
cd localhost-security-scanner
npm install
npm run build
npm test
```

## Limitations

- Only localhost targets are accepted.
- The crawler stays on the target origin and applies internal page, depth, time, and concurrency limits.
- Forms are recorded for inventory; they are not submitted.
- Detection coverage depends on the scanner's included checks and rules; a clean report is not proof that an application is secure.

## License

MIT license.

## Links

- [GitHub repository](https://github.com/nagendar0/localhost-security-scanner)
- [npm package](https://www.npmjs.com/package/localhost-security-scanner)
