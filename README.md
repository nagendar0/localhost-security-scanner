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

The package currently does not declare an npm `bin` executable, so invoke its CLI file with Node after installing it:

```sh
node ./node_modules/localhost-security-scanner/dist/cli.js --help
```

## CLI usage

After installing the package, invoke the CLI with Node:

```sh
node ./node_modules/localhost-security-scanner/dist/cli.js --target http://localhost:3000
```

Options:

| Option | Alias | Values | Default | Description |
| --- | --- | --- | --- | --- |
| `--target` | `-t` | URL | Required | Localhost URL to scan, such as `http://127.0.0.1:3000` |
| `--output` | `-o` | `terminal`, `json`, `html` | `terminal` | Report output format |
| `--help` | | | | Show CLI help |

Examples:

```sh
# Human-readable terminal report
npx localhost-security-scanner --target http://localhost:3000

# JSON report
node ./node_modules/localhost-security-scanner/dist/cli.js -t http://127.0.0.1:3000 -o json

# HTML report written to a file (PowerShell)
node ./node_modules/localhost-security-scanner/dist/cli.js -t http://localhost:3000 -o html > report.html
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
