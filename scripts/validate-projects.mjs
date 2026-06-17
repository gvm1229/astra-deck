import { access, readdir, readFile } from 'node:fs/promises';
import { validateDeckContract } from './lib/deck-contract.mjs';

const projects = await discoverProjects();

if (projects.length === 0) {
  console.log('Project validation skipped: no local project deck specs found.');
  process.exit(0);
}

const errors = [];
for (const project of projects) {
  for (const file of [project.deck, project.storyboard, project.settings, project.content]) {
    try {
      await access(file);
    } catch {
      errors.push(`${project.slug}: missing ${file}`);
    }
  }
  if (errors.some((error) => error.startsWith(`${project.slug}: missing `))) continue;

  const deck = JSON.parse(await readFile(project.deck, 'utf8'));
  const storyboard = JSON.parse(await readFile(project.storyboard, 'utf8'));
  errors.push(...validateDeckContract(deck, storyboard).map((error) => `${project.slug}: ${error}`));

  const deckText = JSON.stringify(deck);
  if (!/[가-힣]/.test(deckText)) errors.push(`${project.slug}: deck must be written in Korean.`);
  for (const forbidden of ['되었습니다', '하십시오']) {
    if (deckText.includes(forbidden)) errors.push(`${project.slug}: avoid overly formal phrase "${forbidden}".`);
  }
}

if (errors.length) {
  console.error('Project validation failed:');
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`Project validation passed: ${projects.length} local Korean presentation decks.`);

async function discoverProjects() {
  const configDir = 'configs/projects';
  let entries = [];
  try {
    entries = await readdir(configDir);
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }

  return entries
    .filter((entry) => entry.endsWith('.deck.json'))
    .map((entry) => {
      const slug = entry.slice(0, -'.deck.json'.length);
      return {
        slug,
        deck: `${configDir}/${entry}`,
        storyboard: `${configDir}/${slug}.storyboard.json`,
        settings: `${configDir}/${slug}.settings.md`,
        content: `content/projects/${slug}.md`,
        out: `dist/projects/${slug}/index.html`
      };
    })
    .sort((a, b) => a.slug.localeCompare(b.slug));
}
