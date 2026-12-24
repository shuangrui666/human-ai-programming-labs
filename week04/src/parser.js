// week04/src/parser.js
// Plan B (feat/plan-b-split): manual scanner implementation of the W04 contract.
// Field separators are found with indexOf(), fields are cut with slice(), and
// date/minutes shapes are validated character by character (no regular expressions).

const LF_CODE = 10;
const CR_CODE = 13;
const ASCII_ZERO_CODE = 48;
const ASCII_NINE_CODE = 57;

const MIN_MONTH = 1;
const MAX_MONTH = 12;
const MIN_DAY = 1;
const MAX_DAY = 31;
const MIN_MINUTES = 1;
const MAX_MINUTES = 300;

function splitLines(text) {
  const lines = [];
  let start = 0;

  for (let i = 0; i < text.length; i += 1) {
    if (text.charCodeAt(i) !== LF_CODE) continue;
    const end = i > start && text.charCodeAt(i - 1) === CR_CODE ? i - 1 : i;
    lines.push(text.slice(start, end));
    start = i + 1;
  }
  lines.push(text.slice(start));

  return lines;
}

function isIgnorableLine(line) {
  const trimmed = line.trim();
  return trimmed === '' || trimmed.startsWith('#');
}

function extractFields(line) {
  const separators = [];
  let searchFrom = 0;

  while (separators.length < 3) {
    const pipe = line.indexOf('|', searchFrom);
    if (pipe === -1) return null;
    separators.push(pipe);
    searchFrom = pipe + 1;
  }

  return {
    dateField: line.slice(0, separators[0]).trim(),
    subjectField: line.slice(separators[0] + 1, separators[1]).trim(),
    minutesField: line.slice(separators[1] + 1, separators[2]).trim(),
  };
}

function isAsciiDigit(code) {
  return code >= ASCII_ZERO_CODE && code <= ASCII_NINE_CODE;
}

function isValidDate(field) {
  if (field.length !== 10) return false;
  if (field[4] !== '-' || field[7] !== '-') return false;

  for (let i = 0; i < field.length; i += 1) {
    if (i === 4 || i === 7) continue;
    if (!isAsciiDigit(field.charCodeAt(i))) return false;
  }

  const month =
    (field.charCodeAt(5) - ASCII_ZERO_CODE) * 10 + (field.charCodeAt(6) - ASCII_ZERO_CODE);
  const day =
    (field.charCodeAt(8) - ASCII_ZERO_CODE) * 10 + (field.charCodeAt(9) - ASCII_ZERO_CODE);

  return month >= MIN_MONTH && month <= MAX_MONTH && day >= MIN_DAY && day <= MAX_DAY;
}

function parseMinutes(field) {
  if (field.length === 0) return null;

  let value = 0;
  for (let i = 0; i < field.length; i += 1) {
    const code = field.charCodeAt(i);
    if (!isAsciiDigit(code)) return null;
    value = value * 10 + (code - ASCII_ZERO_CODE);
    if (value > MAX_MINUTES) return null;
  }

  return value >= MIN_MINUTES ? value : null;
}

/**
 * Parse a study-log text and return aggregated statistics.
 *
 * Line format: date|subject|minutes|note
 * - Blank / whitespace-only lines and lines whose trimmed content starts with "#" are ignored.
 * - The first three "|" characters separate date, subject and minutes;
 *   any remaining text is the note (not interpreted here), which may be empty
 *   and may contain further "|".
 * - Date, subject and minutes fields are trimmed of leading/trailing whitespace.
 * - Error priority: BAD_FORMAT > INVALID_DATE > EMPTY_SUBJECT > INVALID_MINUTES.
 * - Date check is format-only: YYYY-MM-DD, month 01-12, day 01-31.
 * - Minutes: ASCII digits (leading zeros allowed), value in 1..300.
 *
 * @param {string} text
 * @returns {{validCount:number, invalidCount:number, totalMinutes:number,
 *            totalsBySubject:Object<string, number>,
 *            errors:Array<{line:number, reason:string}>}}
 */
export function summarize(text) {
  const totals = new Map();
  const errors = [];
  let validCount = 0;
  let invalidCount = 0;
  let totalMinutes = 0;

  const lines = splitLines(String(text));

  for (let index = 0; index < lines.length; index += 1) {
    const lineNumber = index + 1;
    const raw = lines[index];

    if (isIgnorableLine(raw)) continue;

    const fields = extractFields(raw);
    if (fields === null) {
      invalidCount += 1;
      errors.push({ line: lineNumber, reason: 'BAD_FORMAT' });
      continue;
    }

    if (!isValidDate(fields.dateField)) {
      invalidCount += 1;
      errors.push({ line: lineNumber, reason: 'INVALID_DATE' });
      continue;
    }
    if (fields.subjectField === '') {
      invalidCount += 1;
      errors.push({ line: lineNumber, reason: 'EMPTY_SUBJECT' });
      continue;
    }

    const minutes = parseMinutes(fields.minutesField);
    if (minutes === null) {
      invalidCount += 1;
      errors.push({ line: lineNumber, reason: 'INVALID_MINUTES' });
      continue;
    }

    validCount += 1;
    totalMinutes += minutes;
    totals.set(fields.subjectField, (totals.get(fields.subjectField) ?? 0) + minutes);
  }

  const sortedEntries = [...totals.entries()].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  const totalsBySubject = {};
  for (const [subject, minutes] of sortedEntries) {
    totalsBySubject[subject] = minutes;
  }

  return { validCount, invalidCount, totalMinutes, totalsBySubject, errors };
}
