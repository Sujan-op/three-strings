// Frame range of one part: node tools/range.mjs <index> <parts>
import fs from 'fs';
const T = JSON.parse(fs.readFileSync(new URL('../src/story/timeline.json', import.meta.url)));
const total = Math.ceil(T.duration * 30);
const [i, n] = process.argv.slice(2).map(Number);
console.log(`${Math.floor((total * i) / n)}-${Math.floor((total * (i + 1)) / n) - 1}`);
