import { mkdir, readFile, writeFile } from 'node:fs/promises';

const source = await readFile('content/foundation.md', 'utf8');
const title = source.match(/^#\s+(.+)$/m)?.[1] || 'Untitled Deck';
const bullets = [...source.matchAll(/^[-*]\s+(.+)$/gm)].map((match) => match[1]);
const draft = {
  meta: { title, subtitle: 'Draft generated from foundation.md', theme: 'cinematic-dark' },
  slides: [
    {
      id: 'draft-hero',
      layout: 'hero',
      kicker: 'DRAFT',
      headline: title,
      body: bullets[0] || 'Generated from foundation markdown.',
      visual: { type: 'orb', label: 'draft' },
      fragments: bullets.slice(1, 4),
      notes: 'Review and refine this generated draft.'
    },
    ...bullets.slice(4, 10).map((bullet, index) => ({
      id: `draft-${index + 1}`,
      layout: 'statement',
      kicker: 'SOURCE BEAT',
      headline: bullet,
      body: 'Expand this beat into a cinematic scene.',
      visual: { type: 'document', lines: ['source', 'spec', 'scene'] },
      fragments: [],
      notes: 'Generated from a foundation bullet.'
    }))
  ]
};

await mkdir('configs', { recursive: true });
await writeFile('configs/draft.from-foundation.json', JSON.stringify(draft, null, 2), 'utf8');
console.log('Generated configs/draft.from-foundation.json');
