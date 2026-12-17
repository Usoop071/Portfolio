/**
 * Refresh the GitHub contribution snapshot used by the portfolio.
 * Source: https://github.com/vemel/github-contributions-api (jogruber)
 * Usage: npm run refresh:contributions
 */
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const USERNAME = 'Usoop071';
const ENDPOINT = `https://github-contributions-api.jogruber.de/v4/${USERNAME}?y=last`;
const outFile = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'data', 'contributions.json');

const response = await fetch(ENDPOINT, {
  headers: { 'User-Agent': 'usoop-portfolio-refresh', Accept: 'application/json' },
});
if (!response.ok) {
  throw new Error(`GitHub contributions request failed: ${response.status} ${response.statusText}`);
}

const raw = await response.json();
if (!Array.isArray(raw.contributions) || raw.contributions.length === 0) {
  throw new Error('Unexpected response shape from contributions API');
}

const contributions = raw.contributions.map((day) => ({
  date: day.date,
  count: Number(day.count) || 0,
  level: Math.min(4, Math.max(0, Number(day.level) || 0)),
}));

const snapshot = {
  username: USERNAME,
  source: ENDPOINT,
  fetchedAt: new Date().toISOString().slice(0, 10),
  totalLastYear: contributions.reduce((sum, day) => sum + day.count, 0),
  contributions,
};

await writeFile(outFile, `${JSON.stringify(snapshot, null, 2)}\n`, 'utf8');
console.log(`Wrote ${contributions.length} days (${snapshot.totalLastYear} contributions) to ${outFile}`);
