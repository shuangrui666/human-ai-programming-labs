#!/usr/bin/env node
// week04/scripts/benchmark.mjs
//
// Reads the fixed, committed benchmark data, verifies it against the manifest,
// checks the current branch's summarize() output against the independent
// expected result, and only then (full mode) warms up and times summarize().
//
// Order (contract, see week04/evidence/W04-02-criteria.md):
//   1. read manifest + fixed fixture + expected result
//   2. verify fixture/expected SHA256 against manifest (mismatch => exit 1)
//   3. validate expected summary against manifest spec counts
//   4. call summarize(fixtureText) once and deep-compare with expected
//      (mismatch or exception => exit 1; NO timing is performed or printed)
//   5. --check-only: print pass/fail only and exit (never prints ms)
//   6. full mode: warm up 2 calls, then time 5 calls (only summarize() is inside
//      the timer), print every run in ms and the unrounded median.
//
// This script never writes to the repo and never modifies the data files.
// Hash expectations come ONLY from data/benchmark-manifest.json; no hashes are
// hardcoded here.

import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { summarize } from '../src/parser.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const WARMUP_RUNS = 2;
const TIMED_RUNS = 5;
const SHA256_RE = /^[0-9a-f]{64}$/;
const ALLOWED_ARGS = new Set(['--check-only']);

function fail(message) {
  console.error(`BENCHMARK FAIL: ${message}`);
  process.exit(1);
}

function sha256(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

function readJsonFile(filePath, label) {
  let raw;
  try {
    raw = readFileSync(filePath, 'utf8');
  } catch (error) {
    fail(`cannot read ${label} (${filePath}): ${error.message}`);
  }
  try {
    return JSON.parse(raw);
  } catch (error) {
    fail(`invalid JSON in ${label} (${filePath}): ${error.message}`);
  }
}

function requireSha(value, name) {
  if (typeof value !== 'string' || !SHA256_RE.test(value)) {
    fail(`${name} must be a 64-char lowercase sha256 hex string`);
  }
  return value;
}

function requireNumber(value, name) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    fail(`${name} must be a finite number`);
  }
  return value;
}

function compareResult(actual, expected) {
  const diffs = [];
  if (actual === null || typeof actual !== 'object' || Array.isArray(actual)) {
    return ['result is not a plain object'];
  }
  for (const field of ['validCount', 'invalidCount', 'totalMinutes']) {
    if (actual[field] !== expected[field]) {
      diffs.push(`${field}: actual=${actual[field]} expected=${expected[field]}`);
    }
  }

  const actualTotals = actual.totalsBySubject;
  const expectedTotals = expected.totalsBySubject;
  if (actualTotals === null || typeof actualTotals !== 'object' || Array.isArray(actualTotals)) {
    diffs.push('totalsBySubject: actual is not a plain object');
  } else {
    const actualKeys = Object.keys(actualTotals);
    const expectedKeys = Object.keys(expectedTotals);
    if (actualKeys.length !== expectedKeys.length) {
      diffs.push(`totalsBySubject: key count actual=${actualKeys.length} expected=${expectedKeys.length}`);
    }
    for (const key of expectedKeys) {
      if (!Object.prototype.hasOwnProperty.call(actualTotals, key)) {
        diffs.push(`totalsBySubject: missing subject ${JSON.stringify(key)}`);
      } else if (actualTotals[key] !== expectedTotals[key]) {
        diffs.push(`totalsBySubject[${JSON.stringify(key)}]: actual=${actualTotals[key]} expected=${expectedTotals[key]}`);
      }
    }
    for (const key of actualKeys) {
      if (!Object.prototype.hasOwnProperty.call(expectedTotals, key)) {
        diffs.push(`totalsBySubject: unexpected subject ${JSON.stringify(key)}`);
      }
    }
  }

  if (!Array.isArray(actual.errors)) {
    diffs.push('errors: actual is not an array');
  } else {
    if (actual.errors.length !== expected.errors.length) {
      diffs.push(`errors.length: actual=${actual.errors.length} expected=${expected.errors.length}`);
    }
    const limit = Math.min(actual.errors.length, expected.errors.length);
    for (let i = 0; i < limit; i += 1) {
      const got = actual.errors[i];
      const want = expected.errors[i];
      if (got === null || typeof got !== 'object' || got.line !== want.line || got.reason !== want.reason) {
        diffs.push(`errors[${i}]: actual=${JSON.stringify(got)} expected=${JSON.stringify(want)}`);
        if (diffs.length >= 25) break;
      }
    }
  }
  return diffs;
}

function main() {
  const args = process.argv.slice(2);
  for (const arg of args) {
    if (!ALLOWED_ARGS.has(arg)) fail(`unsupported argument: ${arg}`);
  }
  const checkOnly = args.includes('--check-only');

  const manifestPath = path.join(ROOT, 'data', 'benchmark-manifest.json');
  let manifestBuf;
  try {
    manifestBuf = readFileSync(manifestPath);
  } catch (error) {
    fail(`cannot read manifest (${manifestPath}): ${error.message}`);
  }
  let manifest;
  try {
    manifest = JSON.parse(manifestBuf.toString('utf8'));
  } catch (error) {
    fail(`invalid JSON in manifest: ${error.message}`);
  }

  if (!manifest || manifest.schema !== 'w04-benchmark-manifest/v1') {
    fail(`unsupported manifest schema: ${JSON.stringify(manifest && manifest.schema)}`);
  }
  if (!manifest.fixture || !manifest.expected || !manifest.spec) {
    fail('manifest is missing fixture/expected/spec sections');
  }
  requireSha(manifest.fixture.sha256, 'manifest.fixture.sha256');
  requireSha(manifest.expected.sha256, 'manifest.expected.sha256');
  if (typeof manifest.fixture.path !== 'string' || typeof manifest.expected.path !== 'string') {
    fail('manifest fixture/expected path must be strings');
  }
  if (typeof manifest.fixture.lines !== 'number' || typeof manifest.lines !== 'number') {
    fail('manifest line counts must be numbers');
  }
  const spec = manifest.spec;
  for (const key of ['valid', 'badFormat', 'invalidDate', 'emptySubject', 'invalidMinutes']) {
    requireNumber(spec[key], `manifest.spec.${key}`);
  }

  const fixturePath = path.resolve(ROOT, manifest.fixture.path);
  const expectedPath = path.resolve(ROOT, manifest.expected.path);
  if (!fixturePath.startsWith(ROOT + path.sep) || !expectedPath.startsWith(ROOT + path.sep)) {
    fail('manifest data paths must stay inside the week04 directory');
  }

  let fixtureBuf;
  let expectedBuf;
  try {
    fixtureBuf = readFileSync(fixturePath);
  } catch (error) {
    fail(`cannot read fixture (${fixturePath}): ${error.message}`);
  }
  try {
    expectedBuf = readFileSync(expectedPath);
  } catch (error) {
    fail(`cannot read expected result (${expectedPath}): ${error.message}`);
  }

  const manifestHash = sha256(manifestBuf);
  const fixtureHash = sha256(fixtureBuf);
  const expectedHash = sha256(expectedBuf);

  console.log('== W04 benchmark ==');
  console.log(`mode: ${checkOnly ? 'check-only' : 'full'}`);
  console.log(`manifest: data/benchmark-manifest.json sha256=${manifestHash}`);
  console.log(`manifest-schema: ${manifest.schema}`);
  console.log(`fixture: ${manifest.fixture.path} bytes=${fixtureBuf.length} sha256=${fixtureHash}`);
  console.log(`expected: ${manifest.expected.path} bytes=${expectedBuf.length} sha256=${expectedHash}`);

  if (fixtureHash !== manifest.fixture.sha256) {
    fail(`fixture sha256 mismatch: actual=${fixtureHash} manifest=${manifest.fixture.sha256}`);
  }
  if (expectedHash !== manifest.expected.sha256) {
    fail(`expected sha256 mismatch: actual=${expectedHash} manifest=${manifest.expected.sha256}`);
  }
  if (typeof manifest.fixture.bytes === 'number' && manifest.fixture.bytes !== fixtureBuf.length) {
    fail(`fixture byte length mismatch: actual=${fixtureBuf.length} manifest=${manifest.fixture.bytes}`);
  }
  if (typeof manifest.expected.bytes === 'number' && manifest.expected.bytes !== expectedBuf.length) {
    fail(`expected byte length mismatch: actual=${expectedBuf.length} manifest=${manifest.expected.bytes}`);
  }

  const fixtureText = fixtureBuf.toString('utf8');
  if (fixtureText.endsWith('\n')) {
    const physicalLines = fixtureText.split('\n').length - 1;
    if (physicalLines !== manifest.fixture.lines || physicalLines !== manifest.lines) {
      fail(`fixture line count mismatch: actual=${physicalLines} manifest=${manifest.fixture.lines}/${manifest.lines}`);
    }
  } else {
    fail('fixture must end with a newline (LF)');
  }

  let expected;
  try {
    expected = JSON.parse(expectedBuf.toString('utf8'));
  } catch (error) {
    fail(`invalid JSON in expected result: ${error.message}`);
  }
  const invalidSpec = spec.badFormat + spec.invalidDate + spec.emptySubject + spec.invalidMinutes;
  if (expected.validCount !== spec.valid) {
    fail(`expected.validCount=${expected.validCount} does not match manifest.spec.valid=${spec.valid}`);
  }
  if (expected.invalidCount !== invalidSpec) {
    fail(`expected.invalidCount=${expected.invalidCount} does not match manifest invalid total=${invalidSpec}`);
  }
  if (!Array.isArray(expected.errors) || expected.errors.length !== expected.invalidCount) {
    fail('expected.errors length does not match expected.invalidCount');
  }
  console.log('hash-check: OK');

  let result;
  try {
    result = summarize(fixtureText);
  } catch (error) {
    fail(`summarize() threw: ${error && error.stack ? error.stack : error}`);
  }
  const diffs = compareResult(result, expected);
  if (diffs.length > 0) {
    console.error('correctness: FAIL');
    for (const line of diffs) console.error(`  - ${line}`);
    fail('summarize() output does not match the independent expected result');
  }
  console.log(
    `correctness: OK (validCount=${result.validCount}, invalidCount=${result.invalidCount}, ` +
    `totalMinutes=${result.totalMinutes}, subjects=${Object.keys(result.totalsBySubject).length}, ` +
    `errors=${result.errors.length})`
  );
  console.log(`node: ${process.version} platform: ${process.platform} arch: ${process.arch}`);

  if (checkOnly) {
    console.log('timing: skipped (check-only mode; no timing performed)');
    return;
  }

  for (let i = 0; i < WARMUP_RUNS; i += 1) {
    summarize(fixtureText);
  }
  console.log(`warmup: ${WARMUP_RUNS}`);

  const times = [];
  for (let i = 0; i < TIMED_RUNS; i += 1) {
    const start = performance.now();
    const runResult = summarize(fixtureText);
    const elapsed = performance.now() - start;
    const runDiffs = compareResult(runResult, expected);
    if (runDiffs.length > 0) {
      fail(`timed run ${i + 1} produced an incorrect result: ${runDiffs[0]}`);
    }
    times.push(elapsed);
  }

  console.log(`timed-runs: ${TIMED_RUNS}`);
  for (let i = 0; i < times.length; i += 1) {
    console.log(`run ${i + 1}: ${times[i]} ms`);
  }
  const sorted = [...times].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  console.log(`median: ${median} ms`);
  console.log('result-check: OK (all timed runs matched the independent expected result)');
}

main();
