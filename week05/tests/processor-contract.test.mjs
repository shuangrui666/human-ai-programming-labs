// week05/tests/processor-contract.test.mjs
// Post-fix contract tests: processor.js must validate against contracts/schema.json
// with AJV Draft 2020-12 before reading nested fields.
// The pre-fix baseline assertions remain untouched in baseline-failure.test.mjs.

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { collect } from '../src/collector.js';
import { processRecord, main, ContractValidationError } from '../src/processor.js';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const processorPath = resolve(repoRoot, 'week05/src/processor.js');

function nestedFixture() {
  return {
    student: {
      name: '小红',
      age: 20,
      courses: [
        { title: '语文', minutes: 60 },
        { title: '数学', minutes: 80 },
      ],
    },
    metadata: {
      source: 'processor-contract-fixture',
      collectedAt: '2026-12-24',
    },
  };
}

test('01 collect() output is processed successfully', () => {
  const data = collect();
  assert.deepEqual(processRecord(data), {
    displayName: data.student.name.trim(),
    age: data.student.age,
    courses: data.student.courses,
  });
});

test('02 normal nested data reads name, age and courses correctly', () => {
  const data = nestedFixture();
  const snapshot = structuredClone(data);
  assert.deepEqual(processRecord(data), {
    displayName: '小红',
    age: 20,
    courses: [
      { title: '语文', minutes: 60 },
      { title: '数学', minutes: 80 },
    ],
  });
  assert.deepEqual(data, snapshot, 'processing must not mutate the input');
});

test('03 missing student.name fails validation with field path', () => {
  const data = nestedFixture();
  delete data.student.name;
  assert.throws(
    () => processRecord(data),
    (error) => {
      assert.ok(error instanceof ContractValidationError);
      assert.match(error.message, /\/student:.*missing property: name/);
      return true;
    },
  );
});

test('04 wrong age type fails validation with field path', () => {
  const data = nestedFixture();
  data.student.age = '20';
  assert.throws(
    () => processRecord(data),
    (error) => {
      assert.ok(error instanceof ContractValidationError);
      assert.match(error.message, /\/student\/age:.*must be integer/);
      return true;
    },
  );
});

test('05 top-level extra property fails validation with field path', () => {
  const data = nestedFixture();
  data.unexpected = 'value';
  assert.throws(
    () => processRecord(data),
    (error) => {
      assert.ok(error instanceof ContractValidationError);
      assert.match(error.message, /\/:.*additional property: unexpected/);
      return true;
    },
  );
});

test('06 transform handler is not called when validation fails', () => {
  const invalid = nestedFixture();
  invalid.student.age = '20';
  let called = false;
  assert.throws(
    () => processRecord(invalid, () => { called = true; }),
    ContractValidationError,
  );
  assert.equal(called, false);

  let validCalled = false;
  processRecord(nestedFixture(), (data) => { validCalled = true; return data; });
  assert.equal(validCalled, true);
});

test('07 invalid data never produces the original undefined.trim() TypeError', () => {
  const invalid = nestedFixture();
  delete invalid.student.name;
  assert.throws(
    () => processRecord(invalid),
    (error) => {
      assert.ok(error instanceof ContractValidationError);
      assert.equal(error instanceof TypeError, false);
      assert.doesNotMatch(error.message, /undefined \(reading 'trim'\)/);
      return true;
    },
  );
  assert.throws(() => main(invalid), ContractValidationError);
});

test('08 CLI with normal collector data exits 0 and outputs processed record', () => {
  const result = spawnSync(process.execPath, [processorPath], {
    cwd: repoRoot,
    encoding: 'utf8',
  });
  assert.equal(result.status, 0, result.stderr);
  const data = collect();
  assert.deepEqual(JSON.parse(result.stdout), {
    displayName: data.student.name.trim(),
    age: data.student.age,
    courses: data.student.courses,
  });
});

test('09 CLI with invalid data exits non-zero and prints a clear contract error', () => {
  const invalid = nestedFixture();
  delete invalid.student.name;
  const result = spawnSync(process.execPath, [processorPath, '--stdin'], {
    cwd: repoRoot,
    input: JSON.stringify(invalid),
    encoding: 'utf8',
  });
  assert.notEqual(result.status, 0);
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /Contract validation failed/);
  assert.match(result.stderr, /\/student:.*missing property: name/);
  assert.doesNotMatch(result.stderr, /TypeError: Cannot read properties of undefined/);
});

test('10 CLI with malformed JSON input exits non-zero without TypeError', () => {
  const result = spawnSync(process.execPath, [processorPath, '--stdin'], {
    cwd: repoRoot,
    input: '{not-json',
    encoding: 'utf8',
  });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Invalid JSON input/);
  assert.doesNotMatch(result.stderr, /TypeError: Cannot read properties of undefined/);
});
