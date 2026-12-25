import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';
import { scan } from './index.js';
import { renderTerminalReport, renderJsonReport, renderHtmlReport } from './report/reporter.js';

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
      describe: 'Output format',
      type: 'string',
      choices: ['terminal', 'json', 'html'],
      default: 'terminal',
    })
    .help()
    .parse();

  try {
    const result = await scan({ target: argv.target });
    
    switch (argv.output) {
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
