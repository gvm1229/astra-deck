import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

export function createDeckWarnings(deck, options = {}) {
  const warnings = [];
  const koreanProject = options.koreanProject ?? looksLikeKoreanDeck(deck);
  const slides = Array.isArray(deck?.slides) ? deck.slides : [];

  for (const slide of slides) {
    const slideId = slide?.id || 'unknown';
    if (stringLength(slide?.headline) > 58) {
      warnings.push(warning('headline-long', `Slide ${slideId} headline may be too long for presenter-scale type.`, slideId));
    }
    if (stringLength(slide?.body) > 210) {
      warnings.push(warning('body-long', `Slide ${slideId} body is long; consider tightening to one cinematic beat.`, slideId));
    }
    if (!String(slide?.notes || '').trim()) {
      warnings.push(warning('notes-empty', `Slide ${slideId} has empty speaker notes.`, slideId));
    }
    const fragments = Array.isArray(slide?.fragments) ? slide.fragments : [];
    if (fragments.length > 5) {
      warnings.push(warning('too-many-fragments', `Slide ${slideId} has more than five fragments.`, slideId));
    }
    fragments.forEach((fragment, index) => {
      if (stringLength(fragment) > 72) {
        warnings.push(warning('fragment-long', `Slide ${slideId} fragment ${index + 1} may be too long.`, slideId));
      }
    });
  }

  if (koreanProject) {
    const fields = [
      deck?.meta?.title,
      deck?.meta?.subtitle,
      deck?.meta?.audience,
      ...slides.flatMap((slide) => [slide?.kicker, slide?.headline, slide?.body, ...(slide?.fragments || [])])
    ].filter(Boolean);
    const latinHeavy = fields.filter((value) => latinRatio(value) > 0.55 && !/[가-힣]/.test(value));
    if (latinHeavy.length >= Math.max(3, Math.ceil(fields.length * 0.18))) {
      warnings.push(warning('korean-project-english-heavy', 'Korean deck appears to contain a high share of English-only copy.'));
    }
  }

  return warnings;
}

export function looksLikeKoreanDeck(deck) {
  if (deck?.meta?.language === 'ko') return true;
  const sample = [
    deck?.meta?.title,
    deck?.meta?.subtitle,
    ...(Array.isArray(deck?.slides) ? deck.slides.flatMap((slide) => [slide?.headline, slide?.body]) : [])
  ].filter(Boolean).join('\n');
  return /[가-힣]/.test(sample);
}

export async function writeJsonReport(path, report) {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
}

export function reportPathForOutput(outPath, filename) {
  return `${dirname(outPath)}/${filename}`.replaceAll('\\', '/');
}

function warning(code, message, slideId) {
  return { code, message, ...(slideId ? { slideId } : {}) };
}

function stringLength(value) {
  return String(value || '').trim().length;
}

function latinRatio(value) {
  const text = String(value || '').replace(/\s+/g, '');
  if (!text) return 0;
  const latin = (text.match(/[A-Za-z]/g) || []).length;
  return latin / text.length;
}
