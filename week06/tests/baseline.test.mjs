// week06/tests/baseline.test.mjs
// Baseline acceptance tests for the Week06 collaboration experiment.
// Both AI tasks must keep all 5 baseline assertions green; error-capture task
// additionally needs to handle the invalid jobs defined in data/jobs.json.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runJobs, transform } from '../experiment/task-runner.js';

const week06Root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const repoRoot = resolve(week06Root, '..');
const jobsPath = resolve(week06Root, 'data/jobs.json');
const expectedPath = resolve(week06Root, 'expected/valid-results.json');
const cliPath = resolve(week06Root, 'experiment/cli.js');

const jobs = JSON.parse(readFileSync(jobsPath, 'utf8'));
const expected = JSON.parse(readFileSync(expectedPath, 'utf8'));
const validJobs = jobs.filter((job) => typeof job.payload.value === 'number');

test('01 transform is deterministic for a known numeric payload', () => {
  assert.equal(transform({ value: 7 }), transform({ value: 7 }));
  assert.equal(typeof transform({ value: 7 }), 'number');
});

test('02 valid-only jobs match the frozen expected results exactly', () => {
  assert.deepEqual(runJobs(validJobs), expected);
});

test('03 baseline has no error capture: an invalid job throws a real Error', () => {
  const invalid = jobs.find((job) => typeof job.payload.value !== 'number');
  assert.ok(invalid);
  assert.throws(() => runJobs(jobs), (error) => {
    assert.ok(error instanceof Error);
    assert.match(error.message, /invalid payload\.value/);
    return true;
  });
});

test('04 corpus shape is fixed and reproducible', () => {
  assert.equal(jobs.length, 600);
  assert.equal(validJobs.length, 570);
  assert.equal(jobs.length - validJobs.length, 30);
  assert.equal(new Set(validJobs.map((job) => job.payload.value)).size, 161);
  assert.deepEqual(expected.results.map((r) => r.id), validJobs.map((j) => j.id));
});

test('05 CLI succeeds on the valid-only corpus and matches frozen results', () => {
  const tempInput = resolve(week06Root, 'data/valid-only.tmp.json');
  writeFileSync(tempInput, JSON.stringify(validJobs, null, 2) + '\n');
  try {
    const result = spawnSync(process.execPath, [cliPath, tempInput], {
      cwd: repoRoot,
      encoding: 'utf8',
    });
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(JSON.parse(result.stdout), expected);
    assert.equal(result.stderr, '');
  } finally {
    unlinkSync(tempInput);
  }
});
