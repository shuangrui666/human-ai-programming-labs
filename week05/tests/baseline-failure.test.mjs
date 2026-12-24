// week05/tests/baseline-failure.test.mjs
// Baseline tests: prove the collector's nested output, the processor's flat-key
// expectation, and the real TypeError caused by the contract mismatch.
// No fix and no error suppression are applied.

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { collect } from '../src/collector.js';
import { processRecord, main } from '../src/processor.js';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const processorPath = resolve(repoRoot, 'week05/src/processor.js');

test('01 collector emits a real nested object, not flat keys', () => {
  const data = collect();
  assert.equal(typeof data, 'object');
  assert.equal(typeof data.student, 'object');
  assert.equal(data.student.name, '小明');
  assert.equal(data.student.age, 18);
  assert.equal(Array.isArray(data.student.courses), true);
  assert.equal(Object.prototype.hasOwnProperty.call(data, 'studentName'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(data, 'studentAge'), false);
});

test('02 processor expects flat keys: flat fixture succeeds', () => {
  assert.deepEqual(processRecord({ studentName: '小明', studentAge: 18 }), {
    displayName: '小明',
    age: 18,
  });
});

test('03 processRecord(collect()) throws a real TypeError from contract mismatch', () => {
  assert.throws(
    () => processRecord(collect()),
    (error) => {
      assert.ok(error instanceof TypeError);
      assert.match(error.message, /trim/);
      assert.match(error.stack, /processor\.js:11:40/);
      return true;
    },
  );
});

test('04 main() reproduces the baseline failure', () => {
  assert.throws(() => main(), TypeError);
});

test('05 CLI run exits 1 with raw TypeError stack and no syntax/module error', () => {
  const result = spawnSync(process.execPath, [processorPath], {
    cwd: repoRoot,
    encoding: 'utf8',
  });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /TypeError: Cannot read properties of undefined \(reading 'trim'\)/);
  assert.match(result.stderr, /studentName\.trim\(\)/);
  assert.match(result.stderr, /processor\.js:11/);
  assert.doesNotMatch(result.stderr, /SyntaxError|Cannot find module|ERR_MODULE_NOT_FOUND/);
});
