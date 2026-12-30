// Refreshes src/data/githubContributions.json with the last year of GitHub
// contributions. Runs before every build (see "prebuild" in package.json).
//
// If the fetch fails or the response looks wrong, the existing file is kept
// and the script still exits 0, so the build (and the site) carries on with
// the last good data.

import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const GITHUB_USER = 'azariak';
const SOURCE_URL = `https://github-contributions-api.jogruber.de/v4/${GITHUB_USER}?y=last`;

const here = path.dirname(fileURLToPath(import.meta.url));
const OUTPUT = path.join(here, '..', 'src', 'data', 'githubContributions.json');

const log = (msg) => console.log(`[contributions] ${msg}`);

const isValid = (data) => {
  if (!data || !Array.isArray(data.contributions)) return false;
  const days = data.contributions;
  // A full year is ~365 days; anything much shorter is a truncated response.
  if (days.length < 300) return false;
  return days.every(
    (d) =>
      typeof d.date === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(d.date) &&
      Number.isInteger(d.count) &&
      Number.isInteger(d.level) &&
      d.level >= 0 &&
      d.level <= 4
  );
};

const main = async () => {
  let fresh;
  try {
    const res = await fetch(SOURCE_URL, { signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    fresh = await res.json();
  } catch (err) {
    log(`fetch failed (${err.message}); keeping existing data.`);
    return;
  }

  if (!isValid(fresh)) {
    log('response failed validation; keeping existing data.');
    return;
  }

  // Skip the write when nothing changed, so the repo only gets a commit
  // when the graph really moved.
  let current = null;
  try {
    current = JSON.parse(await readFile(OUTPUT, 'utf8'));
  } catch {
    // No existing file yet; write the fresh one.
  }
  if (JSON.stringify(current) === JSON.stringify(fresh)) {
    log('no change.');
    return;
  }

  await writeFile(OUTPUT, JSON.stringify(fresh, null, 2) + '\n');
  const total = fresh.contributions.reduce((sum, d) => sum + d.count, 0);
  log(`updated: ${fresh.contributions.length} days, ${total} contributions.`);
};

main();
