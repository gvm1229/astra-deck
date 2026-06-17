import { access, readFile } from 'node:fs/promises';
import { computeSourceHash, validateDeckContract } from './lib/deck-contract.mjs';
import { createDeckWarnings, reportPathForOutput, writeJsonReport } from './lib/reporting.mjs';

const options = parseArgs(process.argv.slice(2));
const deckPath = options.deck || 'configs/deck.spec.json';
const storyboardPath = options.storyboard || 'configs/storyboard.json';
const outPath = options.out || 'dist/index.html';
const reportPath = options.report || reportPathForOutput(outPath, 'qa-report.json');
const extraHashFiles = options.extra ? options.extra.split(',').filter(Boolean) : [];
const errors = [];
const warnings = [];
const checks = [];
let deck;
let storyboard;

try {
  deck = JSON.parse(await readFile(deckPath, 'utf8'));
  storyboard = JSON.parse(await readFile(storyboardPath, 'utf8'));
  const contractErrors = validateDeckContract(deck, storyboard);
  if (contractErrors.length) errors.push(...contractErrors.map((error) => `Deck contract invalid: ${error}`));
  warnings.push(...createDeckWarnings(deck));
  checks.push({ name: 'deck-contract', ok: contractErrors.length === 0 });
} catch (error) {
  errors.push(`Unable to read deck/storyboard for QA: ${error.message}`);
  checks.push({ name: 'deck-contract', ok: false });
}

try {
  await access(outPath);
  checks.push({ name: 'dist-exists', ok: true });
} catch {
  errors.push(`${outPath} is missing. Run npm run build first.`);
  checks.push({ name: 'dist-exists', ok: false });
}

if (!errors.length) {
  const html = await readFile(outPath, 'utf8');
  const expectedHash = await computeSourceHash(extraHashFiles);
  const actualHash = html.match(/<meta name="astra-build-hash" content="([^"]+)"/)?.[1];
  const fresh = actualHash === expectedHash;
  checks.push({ name: 'dist-fresh', ok: fresh, expectedHash, actualHash: actualHash || null });
  if (!fresh) errors.push(`${outPath} is stale. expected hash ${expectedHash}, found ${actualHash || 'none'}.`);
  for (const needle of ['prefers-reduced-motion', 'history.replaceState', 'data-duration=', 'data-exit=', 'data-fragments=', 'data-transition=', 'notes-panel']) {
    const ok = html.includes(needle);
    checks.push({ name: `runtime-hook:${needle}`, ok });
    if (!ok) errors.push(`${outPath} missing runtime/safety hook: ${needle}`);
  }
  if (/<\/style>\s*<script>alert/i.test(html)) errors.push('Generated HTML appears to contain style-breakout script fixture.');
}

await writeJsonReport(reportPath, {
  generatedAt: new Date().toISOString(),
  inputFiles: {
    deck: deckPath,
    storyboard: storyboardPath,
    extraHashFiles
  },
  outputFile: outPath,
  reportFile: reportPath,
  validation: {
    ok: errors.length === 0,
    errors
  },
  warnings,
  checks
});

if (errors.length) {
  console.error('Dist validation failed:');
  for (const error of errors) console.error(`- ${error}`);
  console.error(`QA report written: ${reportPath}`);
  process.exit(1);
}

console.log(`Dist validation passed: ${outPath} is fresh and contains required runtime hooks.`);
console.log(`QA report written: ${reportPath} (${warnings.length} warnings).`);

function parseArgs(args) {
  const parsed = {};
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg.startsWith('--')) {
      parsed[arg.slice(2)] = args[index + 1];
      index += 1;
    }
  }
  return parsed;
}
