import { spawnSync } from 'node:child_process';
import { access, readdir, readFile } from 'node:fs/promises';
import { writeJsonReport } from './lib/reporting.mjs';

const projects = await discoverProjects();

if (projects.length === 0) {
  console.log('Project build skipped: no local project deck specs found.');
  await writeJsonReport('dist/projects/build-report.json', {
    generatedAt: new Date().toISOString(),
    projectCount: 0,
    projects: []
  });
  process.exit(0);
}

const reports = [];
for (const project of projects) {
  const extra = (await existingFiles([
    project.deck,
    project.storyboard,
    project.settings,
    project.content,
    ...project.drafts
  ])).join(',');
  const result = spawnSync(process.execPath, [
    'scripts/generate-deck.mjs',
    '--deck', project.deck,
    '--storyboard', project.storyboard,
    '--out', project.out,
    '--extra', extra,
    '--report', project.report
  ], { stdio: 'inherit' });
  if (result.status !== 0) process.exit(result.status ?? 1);
  reports.push(JSON.parse(await readFile(project.report, 'utf8')));
}

await writeJsonReport('dist/projects/build-report.json', {
  generatedAt: new Date().toISOString(),
  projectCount: projects.length,
  projects: reports
});
console.log(`Built ${projects.length} local Korean project presentations.`);

async function discoverProjects() {
  const configDir = 'configs/projects';
  let entries = [];
  try {
    entries = await readdir(configDir);
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }

  const contentEntries = await readOptionalDir('content/projects');
  return entries
    .filter((entry) => entry.endsWith('.deck.json'))
    .map((entry) => {
      const slug = entry.slice(0, -'.deck.json'.length);
      const drafts = contentEntries
        .filter((contentEntry) => contentEntry.startsWith(`${slug}.user-draft`) && contentEntry.endsWith('.md'))
        .map((contentEntry) => `content/projects/${contentEntry}`);
      return {
        slug,
        deck: `${configDir}/${entry}`,
        storyboard: `${configDir}/${slug}.storyboard.json`,
        settings: `${configDir}/${slug}.settings.md`,
        content: `content/projects/${slug}.md`,
        drafts,
        out: `dist/projects/${slug}/index.html`,
        report: `dist/projects/${slug}/build-report.json`
      };
    })
    .sort((a, b) => a.slug.localeCompare(b.slug));
}

async function readOptionalDir(path) {
  try {
    return await readdir(path);
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

async function existingFiles(paths) {
  const files = [];
  for (const path of paths) {
    try {
      await access(path);
      files.push(path);
    } catch {
      // Missing local project sidecars are reported by validate:projects.
    }
  }
  return files;
}
