// week06/experiment/task-runner.js
// Baseline business module for the Week06 collaboration experiment.
// Intentionally naive: no memoization, no per-job error capture.
// Both AI tasks (performance optimization and error capture) must edit THIS file.

export function transform(payload) {
  if (typeof payload?.value !== 'number' || !Number.isFinite(payload.value)) {
    throw new Error('invalid payload.value: expected finite number');
  }
  // Deterministic, repeated computation on numeric values: makes caching measurable.
  let acc = payload.value;
  for (let i = 0; i < 200; i += 1) {
    acc = (acc * 33 + i) % 1000003;
  }
  return acc;
}

export function runJobs(jobs) {
  const results = [];
  const errors = [];
  for (const job of jobs) {
    try {
      results.push({ id: job.id, value: transform(job.payload) });
    } catch (error) {
      errors.push({
        id: job.id,
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }
  return errors.length > 0 ? { results, errors } : { results };
}
