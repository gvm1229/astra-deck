import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { computeSourceHash, sanitizeCssEasing, validateDeckContract, visualRequirements } from './lib/deck-contract.mjs';
import { createDeckWarnings, reportPathForOutput, writeJsonReport } from './lib/reporting.mjs';

const options = parseArgs(process.argv.slice(2));
const deckPath = options.deck || 'configs/deck.spec.json';
const storyboardPath = options.storyboard || 'configs/storyboard.json';
const outPath = options.out || 'dist/index.html';
const reportPath = options.report || reportPathForOutput(outPath, 'build-report.json');
const extraHashFiles = options.extra ? options.extra.split(',').filter(Boolean) : [];

console.log('읽기: deck spec, storyboard, runtime sources');
const deck = JSON.parse(await readFile(deckPath, 'utf8'));
const storyboard = JSON.parse(await readFile(storyboardPath, 'utf8'));
const css = await readFile('src/theme.css', 'utf8');
const runtime = await readFile('src/runtime.js', 'utf8');
const contractErrors = validateDeckContract(deck, storyboard);
const warnings = createDeckWarnings(deck);
const buildHash = await computeSourceHash(extraHashFiles);
const baseReport = {
  generatedAt: new Date().toISOString(),
  inputFiles: {
    deck: deckPath,
    storyboard: storyboardPath,
    extraHashFiles
  },
  outputFile: outPath,
  slideCount: Array.isArray(deck.slides) ? deck.slides.length : 0,
  motionPresets: Array.isArray(storyboard.presets) ? storyboard.presets : [],
  buildHash,
  validation: {
    ok: contractErrors.length === 0,
    errors: contractErrors
  },
  warnings
};

console.log('계약 검증: deck/storyboard 일치 확인');
if (contractErrors.length) {
  await writeJsonReport(reportPath, baseReport);
  throw new Error(`Deck contract invalid:\n- ${contractErrors.join('\n- ')}`);
}
const easing = sanitizeCssEasing(storyboard.global.easing || 'ease');
const fragmentDelayMs = Number(storyboard.global.fragmentDelayMs ?? 90);
const htmlLang = deck.meta.language || (/[가-힣]/.test(`${deck.meta.title} ${deck.meta.subtitle}`) ? 'ko' : 'en');

const escapeHtml = (value = '') => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#39;');

function renderVisual(visual = {}) {
  if (!visualRequirements[visual.type]) throw new Error(`Unknown visual type: ${visual.type}`);
  switch (visual.type) {
    case 'orb':
      return `<div class="orb" data-label="${escapeHtml(visual.label || '')}"></div>`;
    case 'contrast':
      return `<div class="contrast"><div class="contrast-box">${escapeHtml(visual.left)}</div><div class="contrast-box">${escapeHtml(visual.right)}</div></div>`;
    case 'splitBeam':
      return `<div class="split-beam">${(visual.items || []).map((item, i, arr) => `<span class="beam-item">${escapeHtml(item)}</span>${i < arr.length - 1 ? '<span class="beam-arrow">→</span>' : ''}`).join('')}</div>`;
    case 'pipeline':
      return `<div class="pipeline">${(visual.steps || []).map((step, i) => `<div class="pipe-step" style="--i:${i}">${escapeHtml(step)}</div>`).join('')}</div>`;
    case 'agentCards':
      return `<div class="agent-grid">${(visual.agents || []).map((agent) => `<div class="agent-card">${escapeHtml(agent)}</div>`).join('')}</div>`;
    case 'motionRings':
      return `<div class="rings">${(visual.labels || []).map((label) => `<span class="ring-label">${escapeHtml(label)}</span>`).join('')}</div>`;
    case 'document':
      return `<div class="document">${(visual.lines || []).map((line) => `<div class="doc-line">${escapeHtml(line)}</div>`).join('')}</div>`;
    case 'constellation':
      return `<div class="constellation">${(visual.nodes || []).map((node) => `<span class="node">${escapeHtml(node)}</span>`).join('')}</div>`;
    case 'meme':
      return `<figure class="meme-card">
        <div class="meme-top">${escapeHtml(visual.top)}</div>
        <img src="${escapeHtml(visual.src)}" alt="${escapeHtml(visual.alt)}" />
        <figcaption>${escapeHtml(visual.bottom)}</figcaption>
        ${visual.credit ? `<small>${escapeHtml(visual.credit)}</small>` : ''}
      </figure>`;
    default:
      return '<div class="orb" data-label="scene"></div>';
  }
}

function renderSlide(slide) {
  const motion = storyboard.slides[slide.id] || {};
  const fragments = (slide.fragments || []).map((item) => `<li class="fragment">${escapeHtml(item)}</li>`).join('');
  const durationMs = Number(motion.durationMs || 900);
  return `<section id="${escapeHtml(slide.id)}" class="slide ${escapeHtml(slide.layout)}" data-enter="${escapeHtml(motion.enter)}" data-exit="${escapeHtml(motion.exit)}" data-fragments="${escapeHtml(motion.fragments)}" data-duration="${durationMs}" data-notes="${escapeHtml(slide.notes || '')}" style="--slide-duration:${durationMs}ms;--fragment-delay:${fragmentDelayMs}ms">
    <div class="copy">
      <div class="kicker">${escapeHtml(slide.kicker || '')}</div>
      <h1>${escapeHtml(slide.headline || '')}</h1>
      <p class="body">${escapeHtml(slide.body || '')}</p>
      <ul class="fragments">${fragments}</ul>
    </div>
    <div class="visual" aria-hidden="true">${renderVisual(slide.visual)}</div>
  </section>`;
}

const html = `<!doctype html>
<html lang="${escapeHtml(htmlLang)}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="astra-build-hash" content="${buildHash}" />
  <title>${escapeHtml(deck.meta.title)} — ${escapeHtml(deck.meta.subtitle)}</title>
  <style>:root{--ease:${easing};--fragment-delay:${fragmentDelayMs}ms;}
${css}</style>
</head>
<body>
  <main class="deck-shell" aria-label="${escapeHtml(deck.meta.title)} presentation" data-transition="${escapeHtml(storyboard.global.transition)}" data-reduced-motion="${escapeHtml(storyboard.global.reducedMotion)}">
    <div class="stage">
      ${deck.slides.map(renderSlide).join('\n')}
      <aside class="notes-panel" aria-live="polite"></aside>
      <div class="hud"><span class="brand">${escapeHtml(deck.meta.title)}</span><div class="progress"><span></span></div><span class="counter"></span></div>
    </div>
  </main>
  <script>${runtime}</script>
</body>
</html>`;

console.log('렌더링: cinematic HTML 작성');
await mkdir(dirname(outPath), { recursive: true });
await writeFile(outPath, html, 'utf8');
console.log('보고서 작성: build-report.json');
await writeJsonReport(reportPath, {
  ...baseReport,
  reportFile: reportPath
});
console.log(`Built ${outPath} with ${deck.slides.length} cinematic slides.`);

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
