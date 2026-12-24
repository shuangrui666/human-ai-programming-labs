// week05/src/collector.js
// Data collection module: emits the REAL nested structure produced by the source.
// This is the common baseline; the nested/flat contract mismatch is intentional
// and is NOT fixed here.

export function collect() {
  return {
    student: {
      name: '小明',
      age: 18,
      courses: [
        { title: '程序设计', minutes: 90 },
        { title: '数据结构', minutes: 120 },
      ],
    },
    metadata: {
      source: 'week05-baseline-collector',
      collectedAt: '2026-12-24',
    },
  };
}
