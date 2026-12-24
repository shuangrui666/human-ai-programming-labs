// week04/src/parser.js
// Common baseline reference implementation for the W04 micro experiment.
// This baseline implementation is NOT one of the two compared plans (A/B).
// Plans A (regex) and B (manual split scanner) replace this file on their own branches.

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MINUTES_RE = /^[0-9]+$/;

function isValidDate(field) {
  if (!DATE_RE.test(field)) return false;
  const month = Number(field.slice(5, 7));
  const day = Number(field.slice(8, 10));
  return month >= 1 && month <= 12 && day >= 1 && day <= 31;
}

function isValidMinutes(field) {
  if (!MINUTES_RE.test(field)) return false;
  const value = Number(field);
  return value >= 1 && value <= 300;
}

/**
 * Parse a study-log text and return aggregated statistics.
 *
 * Line format: date|subject|minutes|note
 * - Blank / whitespace-only lines are ignored.
 * - Lines whose trimmed content starts with "#" are ignored.
 * - The first three "|" characters separate date, subject and minutes.
 *   The remaining text is the note; it may be empty and may contain "|".
 * - All fields are trimmed of leading/trailing whitespace.
 * - Error priority: BAD_FORMAT > INVALID_DATE > EMPTY_SUBJECT > INVALID_MINUTES.
 * - Date check is format-only: YYYY-MM-DD, month 01-12, day 01-31
 *   (no real-calendar / leap-year validation).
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

  const lines = String(text).split(/\r?\n/);

  for (let index = 0; index < lines.length; index += 1) {
    const lineNumber = index + 1;
    const raw = lines[index];
    const trimmedLine = raw.trim();
    if (trimmedLine === '' || trimmedLine.startsWith('#')) continue;

    const pipe1 = raw.indexOf('|');
    const pipe2 = pipe1 === -1 ? -1 : raw.indexOf('|', pipe1 + 1);
    const pipe3 = pipe2 === -1 ? -1 : raw.indexOf('|', pipe2 + 1);

    if (pipe3 === -1) {
      invalidCount += 1;
      errors.push({ line: lineNumber, reason: 'BAD_FORMAT' });
      continue;
    }

    const dateField = raw.slice(0, pipe1).trim();
    const subjectField = raw.slice(pipe1 + 1, pipe2).trim();
    const minutesField = raw.slice(pipe2 + 1, pipe3).trim();

    if (!isValidDate(dateField)) {
      invalidCount += 1;
      errors.push({ line: lineNumber, reason: 'INVALID_DATE' });
      continue;
    }
    if (subjectField === '') {
      invalidCount += 1;
      errors.push({ line: lineNumber, reason: 'EMPTY_SUBJECT' });
      continue;
    }
    if (!isValidMinutes(minutesField)) {
      invalidCount += 1;
      errors.push({ line: lineNumber, reason: 'INVALID_MINUTES' });
      continue;
    }

    const minutes = Number(minutesField);
    validCount += 1;
    totalMinutes += minutes;
    totals.set(subjectField, (totals.get(subjectField) ?? 0) + minutes);
  }

  const sortedEntries = [...totals.entries()].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  const totalsBySubject = {};
  for (const [subject, minutes] of sortedEntries) {
    totalsBySubject[subject] = minutes;
  }

  return { validCount, invalidCount, totalMinutes, totalsBySubject, errors };
}
