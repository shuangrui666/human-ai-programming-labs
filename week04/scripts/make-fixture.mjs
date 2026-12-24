#!/usr/bin/env node
// week04/scripts/make-fixture.mjs
//
// Generates the fixed benchmark corpus, its independent expected result and the
// manifest that records their SHA256 values. Run this ONCE during baseline
// preparation; feature branches must only read the committed files.
//
// IMPORTANT: this generator never imports src/parser.js and never calls
// summarize(). The expected result is accumulated directly from the generation
// spec, line by line, as the corpus text is built.

import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');

const SEED = 20260404;
const TOTAL_LINES = 20000;
const SPEC = Object.freeze({
  valid: 15000,
  blank: 500,
  comment: 500,
  badFormat: 1000,
  invalidDate: 1000,
  emptySubject: 1000,
  invalidMinutes: 1000,
});

const SUBJECTS = ['数学', '语文', '英语', '物理', '化学', '历史', '地理', '生物', 'C++', 'Math', '算法', '编程'];
const VALID_NOTES = ['', '复习错题', '第3页|重点', '错题|第2遍|已订正', ' 前后空格 ', '重点', '完成|复查|打卡'];
const BLANK_LINES = ['', '   ', '\t', ' \t '];
const COMMENT_LINES = ['# 注释', '#note', '   # 缩进注释', '# 2026-12-23|数学|45|x'];
const BAD_DATES = ['2026-00-10', '2026-13-01', '2026-12-32', '26-12-23', '2026-1-1', '2026/12/23', 'abcd-ef-gh', '2026-12-00'];
const EMPTY_SUBJECTS = ['', '   ', '\t'];
const BAD_MINUTES = ['0', '301', '-5', '12.5', 'abc', '', '+5', '1 0', '999', '000', '1e2'];

function sha256(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

function parseArgs(argv) {
  const options = {
    seed: SEED,
    lines: TOTAL_LINES,
    outText: path.join(ROOT, 'data', 'benchmark-fixture.txt'),
    outExpected: path.join(ROOT, 'data', 'benchmark-expected.json'),
    outManifest: path.join(ROOT, 'data', 'benchmark-manifest.json'),
  };
  for (let i = 0; i < argv.length; i += 1) {
    const key = argv[i];
    const value = argv[i + 1];
    if (key === '--seed') { options.seed = Number.parseInt(value, 10); i += 1; }
    else if (key === '--lines') { options.lines = Number.parseInt(value, 10); i += 1; }
    else if (key === '--out-text') { options.outText = path.resolve(value); i += 1; }
    else if (key === '--out-expected') { options.outExpected = path.resolve(value); i += 1; }
    else if (key === '--out-manifest') { options.outManifest = path.resolve(value); i += 1; }
    else throw new Error(`unknown argument: ${key}`);
  }
  if (options.seed !== SEED) throw new Error(`--seed is frozen at ${SEED}`);
  if (options.lines !== TOTAL_LINES) throw new Error(`--lines is frozen at ${TOTAL_LINES}`);
  return options;
}

function mulberry32(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randInt(rand, min, max) {
  return min + Math.floor(rand() * (max - min + 1));
}

function pick(rand, list) {
  return list[randInt(rand, 0, list.length - 1)];
}

function makeDate(rand) {
  const year = 2025 + randInt(rand, 0, 1);
  const month = randInt(rand, 1, 12);
  const day = randInt(rand, 1, 31);
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function makeValidLine(rand) {
  const date = makeDate(rand);
  const subject = pick(rand, SUBJECTS);
  const minutes = randInt(rand, 1, 300);
  const note = pick(rand, VALID_NOTES);
  const style = randInt(rand, 0, 3);
  let line;
  if (style === 0) line = `${date}|${subject}|${minutes}|${note}`;
  else if (style === 1) line = ` ${date} | ${subject} | ${minutes} | ${note}`;
  else if (style === 2) line = `${date}|${subject}|${minutes}|`;
  else line = `\t${date}|${subject}\t|${minutes}|${note}`;
  return { line, subject, minutes };
}

function makeBadFormatLine(rand) {
  const date = makeDate(rand);
  const subject = pick(rand, SUBJECTS);
  const minutes = randInt(rand, 1, 300);
  const style = randInt(rand, 0, 3);
  if (style === 0) return `${date}`;
  if (style === 1) return `${date}|${subject}`;
  if (style === 2) return `${date}|${subject}|${minutes}`;
  return 'no-separator-at-all';
}

function makeInvalidDateLine(rand) {
  const badDate = pick(rand, BAD_DATES);
  const subject = pick(rand, SUBJECTS);
  const minutes = randInt(rand, 1, 300);
  return `${badDate}|${subject}|${minutes}|备注`;
}

function makeEmptySubjectLine(rand) {
  const date = makeDate(rand);
  const minutes = randInt(rand, 1, 300);
  return `${date}|${pick(rand, EMPTY_SUBJECTS)}|${minutes}|备注`;
}

function makeInvalidMinutesLine(rand) {
  const date = makeDate(rand);
  const subject = pick(rand, SUBJECTS);
  const badMinutes = pick(rand, BAD_MINUTES);
  return `${date}|${subject}|${badMinutes}|备注`;
}

function main() {
  const options = parseArgs(process.argv.slice(2));

  const kinds = [];
  for (const [kind, count] of Object.entries(SPEC)) {
    for (let i = 0; i < count; i += 1) kinds.push(kind);
  }
  if (kinds.length !== TOTAL_LINES) {
    throw new Error(`spec totals ${kinds.length} lines, expected ${TOTAL_LINES}`);
  }

  const rand = mulberry32(options.seed);
  for (let i = kinds.length - 1; i > 0; i -= 1) {
    const j = randInt(rand, 0, i);
    [kinds[i], kinds[j]] = [kinds[j], kinds[i]];
  }

  const linesOut = [];
  const errors = [];
  const totals = new Map();
  let validCount = 0;
  let invalidCount = 0;
  let totalMinutes = 0;

  for (let i = 0; i < kinds.length; i += 1) {
    const lineNo = i + 1;
    const kind = kinds[i];

    if (kind === 'blank') {
      linesOut.push(pick(rand, BLANK_LINES));
    } else if (kind === 'comment') {
      linesOut.push(pick(rand, COMMENT_LINES));
    } else if (kind === 'valid') {
      const item = makeValidLine(rand);
      linesOut.push(item.line);
      validCount += 1;
      totalMinutes += item.minutes;
      totals.set(item.subject, (totals.get(item.subject) ?? 0) + item.minutes);
    } else if (kind === 'badFormat') {
      linesOut.push(makeBadFormatLine(rand));
      invalidCount += 1;
      errors.push({ line: lineNo, reason: 'BAD_FORMAT' });
    } else if (kind === 'invalidDate') {
      linesOut.push(makeInvalidDateLine(rand));
      invalidCount += 1;
      errors.push({ line: lineNo, reason: 'INVALID_DATE' });
    } else if (kind === 'emptySubject') {
      linesOut.push(makeEmptySubjectLine(rand));
      invalidCount += 1;
      errors.push({ line: lineNo, reason: 'EMPTY_SUBJECT' });
    } else if (kind === 'invalidMinutes') {
      linesOut.push(makeInvalidMinutesLine(rand));
      invalidCount += 1;
      errors.push({ line: lineNo, reason: 'INVALID_MINUTES' });
    } else {
      throw new Error(`unexpected kind: ${kind}`);
    }
  }

  if (validCount !== SPEC.valid) throw new Error(`validCount ${validCount} != ${SPEC.valid}`);
  const invalidSpec = SPEC.badFormat + SPEC.invalidDate + SPEC.emptySubject + SPEC.invalidMinutes;
  if (invalidCount !== invalidSpec || errors.length !== invalidSpec) {
    throw new Error(`invalidCount ${invalidCount} != ${invalidSpec}`);
  }

  const sortedEntries = [...totals.entries()].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  const totalsBySubject = Object.fromEntries(sortedEntries);

  const fixtureText = `${linesOut.join('\n')}\n`;
  const fixtureBuf = Buffer.from(fixtureText, 'utf8');

  const expected = { validCount, invalidCount, totalMinutes, totalsBySubject, errors };
  const expectedBuf = Buffer.from(`${JSON.stringify(expected)}\n`, 'utf8');

  const generatorBuf = readFileSync(fileURLToPath(import.meta.url));

  const manifest = {
    schema: 'w04-benchmark-manifest/v1',
    seed: options.seed,
    lines: TOTAL_LINES,
    spec: { ...SPEC },
    fixture: {
      path: 'data/benchmark-fixture.txt',
      sha256: sha256(fixtureBuf),
      bytes: fixtureBuf.length,
      lines: TOTAL_LINES,
    },
    expected: {
      path: 'data/benchmark-expected.json',
      sha256: sha256(expectedBuf),
      bytes: expectedBuf.length,
    },
    generator: {
      path: 'scripts/make-fixture.mjs',
      sha256: sha256(generatorBuf),
    },
  };
  const manifestBuf = Buffer.from(`${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

  mkdirSync(path.dirname(options.outText), { recursive: true });
  mkdirSync(path.dirname(options.outExpected), { recursive: true });
  mkdirSync(path.dirname(options.outManifest), { recursive: true });
  writeFileSync(options.outText, fixtureBuf);
  writeFileSync(options.outExpected, expectedBuf);
  writeFileSync(options.outManifest, manifestBuf);

  console.log('== make-fixture (independent; does not import or call summarize) ==');
  console.log(`seed: ${options.seed}`);
  console.log(`lines.total: ${TOTAL_LINES}`);
  console.log(`lines.valid: ${validCount}`);
  console.log(`lines.blank: ${SPEC.blank}`);
  console.log(`lines.comment: ${SPEC.comment}`);
  console.log(`lines.badFormat: ${SPEC.badFormat}`);
  console.log(`lines.invalidDate: ${SPEC.invalidDate}`);
  console.log(`lines.emptySubject: ${SPEC.emptySubject}`);
  console.log(`lines.invalidMinutes: ${SPEC.invalidMinutes}`);
  console.log(`expected.validCount: ${expected.validCount}`);
  console.log(`expected.invalidCount: ${expected.invalidCount}`);
  console.log(`expected.totalMinutes: ${expected.totalMinutes}`);
  console.log(`expected.subjects: ${Object.keys(totalsBySubject).length}`);
  console.log(`fixture: ${options.outText}`);
  console.log(`fixture.bytes: ${fixtureBuf.length}`);
  console.log(`fixture.sha256: ${sha256(fixtureBuf)}`);
  console.log(`expected: ${options.outExpected}`);
  console.log(`expected.bytes: ${expectedBuf.length}`);
  console.log(`expected.sha256: ${sha256(expectedBuf)}`);
  console.log(`manifest: ${options.outManifest}`);
  console.log(`manifest.bytes: ${manifestBuf.length}`);
  console.log(`manifest.sha256: ${sha256(manifestBuf)}`);
}

main();
