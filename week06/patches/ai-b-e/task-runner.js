// week06/experiment/task-runner.js
// AI B (WorkBuddy) E-task independent copy: per-job error capture.
// Common baseline SHA256: 33b2bedd2134673fe7223e39d9c770fc18dde39cda9c58f5191dc056bdd1284d
// transform() computation unchanged; runJobs() adds try/catch and an errors list
// while preserving the exact { results } shape when no errors occur.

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
