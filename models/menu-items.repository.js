'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');

const FILE = process.env.DATA_FILE || path.join(__dirname, '..', 'data', 'menu-items.json');
let queue = Promise.resolve();

async function readAll() {
  try {
    return JSON.parse(await fs.readFile(FILE, 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err; // corrupted file -> 500, never overwritten
  }
}

// Read, change and write as one queued step, so parallel requests cannot lose data
function change(mutate) {
  const run = queue.then(async () => {
    const items = await readAll();
    const result = mutate(items);
    await fs.writeFile(FILE, JSON.stringify(items, null, 2) + '\n');
    return result;
  });
  queue = run.catch(() => {});
  return run;
}

module.exports = { readAll, change };
