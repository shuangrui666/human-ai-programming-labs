// week04/src/cli.mjs
// Minimal CLI wrapper: read a UTF-8 text file, call summarize(), print JSON.

import { readFileSync } from 'node:fs';
import { summarize } from './parser.js';

const filePath = process.argv[2];

if (!filePath) {
  console.error('usage: node week04/src/cli.mjs <input-file>');
  process.exit(2);
}

let text;
try {
  text = readFileSync(filePath, 'utf8');
} catch (error) {
  console.error(`failed to read input file: ${error.message}`);
  process.exit(1);
}

const result = summarize(text);
process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
