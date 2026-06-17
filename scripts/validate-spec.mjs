import { access, readFile } from 'node:fs/promises';
import { sourceFiles, validateDeckContract } from './lib/deck-contract.mjs';

const requiredFiles = [...new Set([
  ...sourceFiles,
  'configs/deck.spec.json',
  'configs/storyboard.json',
  'scripts/lib/deck-contract.mjs'
])];

const errors = [];
for (const file of requiredFiles) {
  try {
    await access(file);
  } catch {
    errors.push(`Missing required file: ${file}`);
  }
}

const deck = JSON.parse(await readFile('configs/deck.spec.json', 'utf8'));
const storyboard = JSON.parse(await readFile('configs/storyboard.json', 'utf8'));
const agents = await readFile('AGENTS.md', 'utf8');
const astraDirective = await readFile('.agents/directives/12-astra-deck.md', 'utf8');
const css = await readFile('src/theme.css', 'utf8');
const runtime = await readFile('src/runtime.js', 'utf8');

if (!agents.includes('.agents/directives/12-astra-deck.md')) errors.push('AGENTS.md must link the Astra Deck directive.');
if (!astraDirective.includes('Answer users in Korean by default')) errors.push('Astra Deck directive must preserve Korean default directive.');
if (!astraDirective.includes('## Prime Directive')) errors.push('Astra Deck directive must include the Astra Deck prime directive.');
errors.push(...validateDeckContract(deck, storyboard));

if (!css.includes('prefers-reduced-motion')) errors.push('CSS must include prefers-reduced-motion fallback.');
if (!runtime.includes('ArrowRight') || !runtime.includes('notesPanel') || !runtime.includes('dataset.duration')) {
  errors.push('Runtime must include keyboard navigation, speaker notes, and storyboard duration consumption.');
}

if (errors.length) {
  console.error('Validation failed:');
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`Validation passed: ${deck.slides.length} slides, ${(storyboard.presets || []).length} motion presets, ${requiredFiles.length} required files.`);
