// week05/src/processor.js
// Data processing module: validates the collector's nested record against the
// formal JSON Schema (Draft 2020-12) via AJV before reading nested fields.
// The pre-fix contract mismatch and its TypeError are preserved as historical
// baseline evidence in week05/evidence/ and week05/tests/baseline-failure.test.mjs.

import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import Ajv2020 from 'ajv/dist/2020.js';
import { collect } from './collector.js';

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

export class ContractValidationError extends Error {
  constructor(errors) {
    super(formatSchemaErrors(errors));
    this.name = 'ContractValidationError';
    this.errors = errors;
  }
}

export function formatSchemaError(error) {
  const path = error.instancePath || '/';
  const missing = error.params?.missingProperty;
  const additional = error.params?.additionalProperty;
  const extras = [
    missing ? `missing property: ${missing}` : '',
    additional ? `additional property: ${additional}` : '',
  ].filter(Boolean);
  return `${path}: ${error.message}${extras.length ? ` (${extras.join('; ')})` : ''}`;
}

export function formatSchemaErrors(errors) {
  const lines = (errors || []).map(formatSchemaError);
  return `Contract validation failed (JSON Schema Draft 2020-12):\n${lines.join('\n')}`;
}

export function validateRecord(data) {
  if (!validate(data)) {
    throw new ContractValidationError(validate.errors);
  }
  return data;
}

// Only called after validateRecord succeeds, so nested paths are guaranteed.
export function transformRecord(data) {
  const displayName = data.student.name.trim();
  const age = data.student.age;
  const courses = data.student.courses;
  return { displayName, age, courses };
}

export function processRecord(data, transform = transformRecord) {
  validateRecord(data);
  return transform(data);
}

export function main(data = collect()) {
  return processRecord(data);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const input = process.argv.includes('--stdin')
      ? JSON.parse(readFileSync(0, 'utf8'))
      : collect();
    console.log(JSON.stringify(main(input), null, 2));
  } catch (error) {
    if (error instanceof ContractValidationError) {
      console.error(error.message);
    } else if (error instanceof SyntaxError) {
      console.error(`Invalid JSON input: ${error.message}`);
    } else {
      console.error(`Unexpected error: ${error.message}`);
    }
    process.exitCode = 1;
  }
}
