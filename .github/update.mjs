// Takes the finished lists and writes them into this repository.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const res = await fetch('https://api.apify.com/v2/key-value-stores/RRljQft1xY2tPOg0A/records/list', { signal: AbortSignal.timeout(60_000) });
if (!res.ok) throw new Error(`The lists answered HTTP ${res.status}`);
const { collectedAt, jobs, files } = await res.json();
const hours = (Date.now() - Date.parse(collectedAt)) / 3_600_000;
if (!(hours < 48)) throw new Error(`The lists of ${collectedAt} are too old, nothing was changed`);
const names = Object.keys(files);
if (!files['README.md'] || names.length < 10) throw new Error('The lists are incomplete, nothing was changed');
const wrong = names.find((name) => !/^(README|fields\/[a-z0-9-]+|countries\/[a-z0-9-]+)\.md$/.test(name));
if (wrong) throw new Error(`Unexpected file name: ${wrong}`);

for (const dir of ['fields', 'countries']) rmSync(dir, { recursive: true, force: true });
for (const [name, text] of Object.entries(files)) {
    mkdirSync(dirname(name), { recursive: true });
    writeFileSync(name, text);
}
console.log(`${jobs} jobs, ${names.length} files, data of ${collectedAt}`);
