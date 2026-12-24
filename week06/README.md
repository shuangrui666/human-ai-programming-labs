# 第 6 周：多开几个 AI，会更快吗？——多智能体并发污染灾难

## 当前状态：证据整理阶段（未提交、未推送）

- 独立分支：`feat/week06-multi-agent-collaboration`，基于 `main` @ `2a61c81cd75ab5ae69c760ae1428d984f0fafe26`。
- **尚未提交、尚未推送**；`main` 与 `origin/main` 均未变化。
- 历史阻断记录：最初因 WorkBuddy 会话无法自行连接第二个独立 AI 而停止，见 `evidence/W06-04-capability-block.md`；随后用户以 ChatGPT + WorkBuddy 两个独立会话继续推进三轮实验，第三轮存在 4 秒执行区间重叠。
- 现状：已完成三轮 E 独立补丁、第一轮 P 等价补丁、第三轮 P 原文保存与检查；**P/E 未合并、串行对照与集成测试尚未实施，第六周未达到完整通过标准**。完整事实与证据索引见 `evidence/W06-09-final-experiment-report.md`。

## 已完成：阶段一至三（真实基线）

- 起点与远程核验：`evidence/W06-01-start-verification.txt`
- 基线源码：`experiment/task-runner.js`（`transform` + `runJobs`）、`experiment/cli.js`、`package.json`
- 固定语料与期望：`data/jobs.json`（600 条，570 合法 / 30 非法，161 个不同数值）、`expected/valid-results.json`
- 基线测试：`tests/baseline.test.mjs`（5 项，真实结果 5/5 通过，退出码 0）
- 基线哈希与测试原始输出：`evidence/W06-03-baseline-hashes.txt`、`evidence/W06-03-baseline-test-output.txt`

## 复现命令（在仓库根目录 `E:\human-ai-programming-labs`）

```powershell
node --test week06/tests/baseline.test.mjs
node week06/experiment/cli.js
```

`node week06/experiment/cli.js` 对完整 600 条语料运行时，因基线无错误捕获将在非法条目处真实抛出 `Error: invalid payload.value: expected finite number`（这是任务 E 要修复的场景，不是缺陷伪造）。

## 两个 AI 任务的设计目标与实验执行记录

- AI A（性能优化）：仅修改 `experiment/task-runner.js`，为重复数值引入缓存，保留 `runJobs` 接口与合法结果。
- AI B（错误捕获）：仅修改 `experiment/task-runner.js`，逐条捕获非法条目错误并汇总，保留 `runJobs` 接口与合法结果。
- 验收标准：基线 5 项测试全通过 + 两类新能力同时存在 + 真实冲突与返工记录 + `git diff --check` 通过。

## 目录结构

```text
week06/
├── README.md
├── package.json
├── experiment/
│   ├── task-runner.js
│   └── cli.js
├── data/jobs.json
├── expected/valid-results.json
├── tests/baseline.test.mjs
├── evidence/      （完整索引见 evidence/W06-09-final-experiment-report.md 第 7 节）
├── patches/       （三轮 P/E 独立补丁与独立副本）
└── reports/       （空，待完整实验后归档）
```

## 证据索引（补充）

- 起点与能力边界：`evidence/W06-01-start-verification.txt`、`evidence/W06-04-capability-block.md`、`evidence/W06-04-E-task-brief.md`
- 基线与测试：`evidence/W06-03-baseline-hashes.txt`、`evidence/W06-03-baseline-test-output.txt`
- 第一轮：`evidence/W06-04-A-patch-output.txt`、`evidence/W06-04-E-task-output.txt`
- 第二轮：`evidence/W06-04-round2-E-task-output.txt`
- 第三轮与时间线：`evidence/W06-04-round3-E-task-output.txt`、`evidence/W06-04-round3-concurrency-timeline.md`
- 总结与对照分析：`evidence/W06-09-final-experiment-report.md`
