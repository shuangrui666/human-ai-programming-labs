// week06/experiment/cli.js
// CLI entry point. Usage: node week06/experiment/cli.js [jobs-json-path]

import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runJobs } from './task-runner.js';

const defaultInput = resolve(dirname(fileURLToPath(import.meta.url)), '../data/jobs.json');
const inputPath = process.argv[2] ? resolve(process.argv[2]) : defaultInput;
const jobs = JSON.parse(readFileSync(inputPath, 'utf8'));
const output = runJobs(jobs);
console.log(JSON.stringify(output, null, 2));
