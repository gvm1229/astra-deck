import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

export const allowedLayouts = new Set([
  'hero',
  'contrast',
  'statement',
  'pipeline',
  'cards',
  'cinematic',
  'document',
  'finale',
  'meme',
  'apple-hero',
  'browser-cli',
  'harness-stage',
  'wiring-map',
  'loop-stack',
  'adapter-hub',
  'model-lab',
  'constitution',
  'rulebook',
  'token-meter',
  'language-split',
  'before-after',
  'model-choice',
  'price-ladder',
  'human-growth',
  'apple-finale'
]);

export const visualRequirements = {
  orb: ['label'],
  contrast: ['left', 'right'],
  splitBeam: ['items'],
  pipeline: ['steps'],
  agentCards: ['agents'],
  motionRings: ['labels'],
  document: ['lines'],
  constellation: ['nodes'],
  meme: ['src', 'alt', 'top', 'bottom']
};

export const implementedMotionPresets = new Set([
  'aura-rise',
  'stagger-up',
  'camera-push',
  'luminous-split',
  'pipeline-flow',
  'constellation-form',
  'quiet-fade'
]);

export const enterPresets = new Set([
  'aura-rise',
  'stagger-up',
  'camera-push',
  'luminous-split',
  'pipeline-flow',
  'constellation-form',
  'quiet-fade'
]);

export const exitPresets = new Set([
  'camera-push',
  'luminous-split',
  'quiet-fade'
]);

export const fragmentPresets = new Set([
  'stagger-up',
  'camera-push',
  'quiet-fade'
]);

export const transitionPresets = new Set([
  'camera-push'
]);

export const idPattern = /^[a-z][a-z0-9-]*$/;
export const easingPattern = /^(ease|ease-in|ease-out|ease-in-out|linear|cubic-bezier\(\s*-?\d*\.?\d+\s*,\s*-?\d*\.?\d+\s*,\s*-?\d*\.?\d+\s*,\s*-?\d*\.?\d+\s*\))$/;

export const sourceFiles = [
  'AGENTS.md',
  '.agents/directives/01-behavior.md',
  '.agents/directives/02-code.md',
  '.agents/directives/03-workflow.md',
  '.agents/directives/04-reference-sources.md',
  '.agents/directives/05-architecture-and-files.md',
  '.agents/directives/06-security-safety.md',
  '.agents/directives/07-external-knowledge.md',
  '.agents/directives/08-tools.md',
  '.agents/directives/09-session-coordination.md',
  '.agents/directives/10-documentation-style.md',
  '.agents/directives/11-large-assets.md',
  '.agents/directives/12-astra-deck.md',
  '.agents/directives/13-apple-design-principles.md',
  'content/foundation.md',
  'configs/deck.spec.json',
  'configs/storyboard.json',
  'src/theme.css',
  'src/runtime.js',
  'scripts/generate-deck.mjs',
  'scripts/build-projects.mjs',
  'scripts/create-project.mjs',
  'scripts/lib/deck-contract.mjs',
  'scripts/lib/reporting.mjs'
];

export function sanitizeCssEasing(value = 'ease') {
  const easing = String(value).trim();
  if (!easingPattern.test(easing)) {
    throw new Error(`Invalid CSS easing value: ${value}`);
  }
  return easing;
}

export function validateDeckContract(deck, storyboard) {
  const errors = [];
  const ids = new Set();
  if (!isPlainObject(deck)) errors.push('deck must be an object.');
  if (!isPlainObject(storyboard)) errors.push('storyboard must be an object.');
  if (errors.length) return errors;
  if (!isPlainObject(storyboard.global)) errors.push('storyboard.global must be an object.');
  if (!isPlainObject(storyboard.slides)) errors.push('storyboard.slides must be an object.');
  if (errors.length) return errors;
  const declaredPresets = new Set(Array.isArray(storyboard.presets) ? storyboard.presets : []);

  if (!deck.meta || typeof deck.meta !== 'object') errors.push('deck.meta must be an object.');
  if (typeof deck.meta?.title !== 'string' || !deck.meta.title.trim()) errors.push('deck.meta.title must be a non-empty string.');
  if (typeof deck.meta?.subtitle !== 'string' || !deck.meta.subtitle.trim()) errors.push('deck.meta.subtitle must be a non-empty string.');
  if (deck.meta?.aspectRatio !== '16:9') errors.push('deck.meta.aspectRatio must be "16:9" for this prototype.');
  const slides = Array.isArray(deck.slides) ? deck.slides : [];
  if (!Array.isArray(deck.slides) || deck.slides.length < 7) errors.push('Deck must contain at least 7 slides.');
  if (!Array.isArray(storyboard.presets)) errors.push('storyboard.presets must be an array.');
  for (const preset of Array.isArray(storyboard.presets) ? storyboard.presets : []) {
    if (!implementedMotionPresets.has(preset)) errors.push(`Declared preset is not implemented by renderer: ${preset}`);
  }
  if (!transitionPresets.has(storyboard.global?.transition)) errors.push(`storyboard.global.transition is not implemented for transition slot: ${storyboard.global?.transition}`);
  if (!sanitizeable(storyboard.global?.easing)) errors.push(`Invalid storyboard.global.easing: ${storyboard.global?.easing}`);
  if (!Number.isFinite(storyboard.global?.fragmentDelayMs) || storyboard.global.fragmentDelayMs < 0) {
    errors.push('storyboard.global.fragmentDelayMs must be a non-negative number.');
  }

  for (const slide of slides) {
    if (!slide || typeof slide !== 'object' || Array.isArray(slide)) {
      errors.push('Every slide must be an object.');
      continue;
    }
    if (!idPattern.test(slide.id || '')) errors.push(`Invalid slide id: ${slide.id}`);
    if (ids.has(slide.id)) errors.push(`Duplicate slide id: ${slide.id}`);
    ids.add(slide.id);
    if (!allowedLayouts.has(slide.layout)) errors.push(`Unknown layout "${slide.layout}" on ${slide.id}.`);
    for (const field of ['headline', 'body', 'visual', 'notes']) {
      if (!slide[field]) errors.push(`Slide ${slide.id} missing ${field}.`);
    }
    if (!Array.isArray(slide.fragments)) errors.push(`Slide ${slide.id} fragments must be an array.`);
    for (const fragment of Array.isArray(slide.fragments) ? slide.fragments : []) {
      if (typeof fragment !== 'string') errors.push(`Slide ${slide.id} has a non-string fragment.`);
    }
    const visualType = slide.visual?.type;
    const requirements = visualRequirements[visualType];
    if (!requirements) {
      errors.push(`Unknown visual.type "${visualType}" on ${slide.id}.`);
    } else {
      for (const field of requirements) {
        const value = slide.visual[field];
        if (Array.isArray(value) ? value.length === 0 : !value) errors.push(`Visual ${visualType} on ${slide.id} missing ${field}.`);
        if (['items', 'steps', 'agents', 'labels', 'lines', 'nodes'].includes(field)) {
          if (!Array.isArray(value)) errors.push(`Visual ${visualType} on ${slide.id} field ${field} must be an array.`);
          for (const entry of Array.isArray(value) ? value : []) {
            if (typeof entry !== 'string') errors.push(`Visual ${visualType} on ${slide.id} field ${field} must contain only strings.`);
          }
        } else if (typeof value !== 'string') {
          errors.push(`Visual ${visualType} on ${slide.id} field ${field} must be a string.`);
        }
      }
    }
    const motion = storyboard.slides?.[slide.id];
    if (!motion) {
      errors.push(`Storyboard missing slide: ${slide.id}`);
    } else {
      validateMotionSlot({ errors, declaredPresets, slideId: slide.id, slot: 'enter', value: motion.enter, allowed: enterPresets });
      validateMotionSlot({ errors, declaredPresets, slideId: slide.id, slot: 'fragments', value: motion.fragments, allowed: fragmentPresets });
      validateMotionSlot({ errors, declaredPresets, slideId: slide.id, slot: 'exit', value: motion.exit, allowed: exitPresets });
      if (!Number.isFinite(motion.durationMs) || motion.durationMs < 100 || motion.durationMs > 10000) {
        errors.push(`Invalid durationMs on ${slide.id}.`);
      }
    }
  }

  for (const id of Object.keys(storyboard.slides || {})) {
    if (!ids.has(id)) errors.push(`Storyboard references unknown slide: ${id}`);
  }

  return errors;
}

export async function computeSourceHash(extraFiles = []) {
  const hash = createHash('sha256');
  for (const file of [...sourceFiles, ...extraFiles].sort()) {
    hash.update(file);
    hash.update('\0');
    hash.update(await readFile(file));
    hash.update('\0');
  }
  return hash.digest('hex').slice(0, 16);
}

function sanitizeable(value) {
  try {
    sanitizeCssEasing(value);
    return true;
  } catch {
    return false;
  }
}

function validateMotionSlot({ errors, declaredPresets, slideId, slot, value, allowed }) {
  if (typeof value !== 'string' || !value.trim()) {
    errors.push(`Storyboard motion ${slideId}.${slot} must be a non-empty string.`);
    return;
  }
  if (!declaredPresets.has(value)) errors.push(`Motion preset ${value} on ${slideId}.${slot} is not declared.`);
  if (!allowed.has(value)) errors.push(`Motion preset ${value} on ${slideId}.${slot} is not implemented for ${slot} slot.`);
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}
