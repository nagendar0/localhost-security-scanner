#!/usr/bin/env node
import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';
import * as readline from 'node:readline/promises';
import { scan } from './index.js';
import { renderTerminalReport, renderJsonReport, renderHtmlReport } from './report/reporter.js';

type OutputFormat = 'terminal' | 'json' | 'html';

const OUTPUT_FORMATS: OutputFormat[] = ['terminal', 'json', 'html'];

/** Ask the user which report format to print after the scan completes. */
async function selectOutputFormat(): Promise<OutputFormat> {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const answer = await rl.question('Select output format (terminal/json/html) [terminal]: ');
  await rl.close();
  const choice = answer.trim().toLowerCase();
  if (choice === 'json' || choice === 'html') return choice;
  return 'terminal';
}

async function main() {
  const argv = await yargs(hideBin(process.argv))
    .option('target', {
      alias: 't',
      describe: 'Target localhost URL to scan',
      type: 'string',
      demandOption: true,
    })
    .option('output', {
      alias: 'o',
      describe: 'Output format (asked interactively after the scan if omitted)',
      type: 'string',
      choices: OUTPUT_FORMATS,
    })
    .help()
    .parse();

  try {
    const result = await scan({ target: argv.target });

    const format: OutputFormat = argv.output ?? (await selectOutputFormat());

    switch (format) {
      case 'json':
        console.log(renderJsonReport(result.findings));
        break;
      case 'html':
        console.log(renderHtmlReport(result.findings));
        break;
      default:
        console.log(renderTerminalReport(result.findings));
    }
  } catch (err) {
    console.error(`Scan failed: ${(err as Error).message}`);
    process.exit(1);
  }
}

main();
