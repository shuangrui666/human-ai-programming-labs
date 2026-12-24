// week05/tests/schema-validation.test.mjs
// Independent JSON Schema Draft 2020-12 validation tests for the collector contract.
// This file only validates data against contracts/schema.json; it does NOT modify
// collector.js, processor.js, or the baseline failure evidence.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020.js';
import { collect } from '../src/collector.js';

const schemaPath = resolve(dirname(fileURLToPath(import.meta.url)), '../contracts/schema.json');
const schema = JSON.parse(readFileSync(schemaPath, 'utf8'));

const ajv = new Ajv2020({
  allErrors: true,
  removeAdditional: false,
  coerceTypes: false,
  useDefaults: false,
  strict: true,
});
const validate = ajv.compile(schema);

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
      source: 'schema-validation-fixture',
      collectedAt: '2026-12-24',
    },
  };
}

function assertValid(data) {
  const snapshot = structuredClone(data);
  const valid = validate(data);
  assert.equal(valid, true, JSON.stringify(validate.errors, null, 2));
  assert.deepEqual(data, snapshot, 'validator must not mutate the input');
}

function assertRejected(data, expectedKeyword) {
  const snapshot = structuredClone(data);
  const valid = validate(data);
  assert.equal(valid, false, 'expected validation to reject the input');
  assert.deepEqual(data, snapshot, 'validator must not mutate the input');
  assert.ok(
    validate.errors?.some((error) => error.keyword === expectedKeyword),
    `expected keyword "${expectedKeyword}", got ${JSON.stringify(validate.errors, null, 2)}`,
  );
}

test('01 validator uses AJV Draft 2020-12 implementation with mutation disabled', () => {
  assert.equal(schema.$schema, 'https://json-schema.org/draft/2020-12/schema');
  assert.ok(ajv.getSchema('https://json-schema.org/draft/2020-12/schema'));
  assert.equal(ajv.opts.removeAdditional, false);
  assert.equal(ajv.opts.coerceTypes, false);
  assert.equal(ajv.opts.useDefaults, false);
});

test('02 current collect() output passes the schema', () => {
  assertValid(collect());
});

test('03 independent nested record passes the schema', () => {
  assertValid(nestedFixture());
});

test('04 missing top-level student is rejected', () => {
  const data = nestedFixture();
  delete data.student;
  assertRejected(data, 'required');
});

test('05 missing student.name is rejected', () => {
  const data = nestedFixture();
  delete data.student.name;
  assertRejected(data, 'required');
});

test('06 student.age as string is rejected', () => {
  const data = nestedFixture();
  data.student.age = '20';
  assertRejected(data, 'type');
});

test('07 student.courses not as array is rejected', () => {
  const data = nestedFixture();
  data.student.courses = { title: '语文', minutes: 60 };
  assertRejected(data, 'type');
});

test('08 course minutes as string is rejected', () => {
  const data = nestedFixture();
  data.student.courses[0].minutes = '60';
  assertRejected(data, 'type');
});

test('09 metadata missing source is rejected', () => {
  const data = nestedFixture();
  delete data.metadata.source;
  assertRejected(data, 'required');
});

test('10 metadata missing collectedAt is rejected', () => {
  const data = nestedFixture();
  delete data.metadata.collectedAt;
  assertRejected(data, 'required');
});

test('11 top-level extra property is rejected', () => {
  const data = nestedFixture();
  data.extraTopLevel = 'unexpected';
  assertRejected(data, 'additionalProperties');
});

test('12 extra property inside student is rejected', () => {
  const data = nestedFixture();
  data.student.extraStudentField = 'unexpected';
  assertRejected(data, 'additionalProperties');
});

test('13 extra property inside a course item is rejected', () => {
  const data = nestedFixture();
  data.student.courses[1].extraCourseField = 'unexpected';
  assertRejected(data, 'additionalProperties');
});

test('14 extra property inside metadata is rejected', () => {
  const data = nestedFixture();
  data.metadata.extraMetadataField = 'unexpected';
  assertRejected(data, 'additionalProperties');
});
