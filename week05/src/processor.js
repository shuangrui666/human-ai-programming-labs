// week05/src/processor.js
// Data processing module: consumes a FLAT student-record contract.
// The mismatch with collector.js's nested output is intentional for the W05
// baseline failure and is NOT fixed here.

import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { collect } from './collector.js';

export function processRecord(data) {
  const displayName = data.studentName.trim();
  const age = Number(data.studentAge);
  return { displayName, age };
}

export function main() {
  const data = collect();
  return processRecord(data);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main();
}
