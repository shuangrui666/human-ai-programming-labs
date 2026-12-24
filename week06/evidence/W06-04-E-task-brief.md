# W06-04 AI B（WorkBuddy）错误捕获 E 任务说明（待启动）

## 状态
- **仅任务准备，尚未启动 E 任务**；等待用户确认 ChatGPT（AI A）已取得相同共同基线并明确发出启动指令。
- 共同基线：`week06/experiment/task-runner.js`（SHA256 `33b2bedd2134673fe7223e39d9c770fc18dde39cda9c58f5191dc056bdd1284d`，827 字节，24 行）。
- 分支：`feat/week06-multi-agent-collaboration`，HEAD `2a61c81cd75ab5ae69c760ae1428d984f0fafe26`；不提交、不推送。

## AI B 任务目标（错误捕获与异常处理）
仅修改 `task-runner.js` 的错误处理路径，使批量任务在遇到非法条目时**不中断整批执行**：
1. 保留 `transform(payload)` 与 `runJobs(jobs)` 的函数名与参数接口；不改动 `transform` 的数值计算逻辑。
2. 在 `runJobs` 内逐条 `try/catch`，合法条目照常进入 `results`，非法条目记录到新增的 `errors` 数组（至少含 `id` 与 `message`），并返回 `{ results, errors }`。
3. 不得吞掉异常类型信息或把非法条目静默跳过；不得对输入做自动类型转换或填充默认值。
4. 对固定语料 `week06/data/jobs.json`（600 条：570 合法 + 30 非法）执行后，合法 570 条结果必须与 `week06/expected/valid-results.json` 完全一致，且 `errors.length === 30`。
5. 不修改任何其他文件；不做性能优化（那是 AI A 的任务）。

## 隔离工作方式（不覆盖共同基线）
- 独立副本路径：`week06/patches/ai-b-e/task-runner.js`（E 任务启动时从共同基线复制后再编辑）。
- 独立补丁文件：`week06/patches/ai-b-e.patch`（由 `diff -u` 或 `git diff --no-index` 生成，供真实整合阶段使用）。
- 共同基线 `week06/experiment/task-runner.js` 在 E 任务期间保持只读；整合阶段由学生本人决定合入顺序并执行。
- 启动前先记录真实开始时间（`date '+%Y-%m-%d %H:%M:%S %z'`），完成时记录真实结束时间、终端原始输出、补丁与文件哈希。

## 验收标准（与 AI A 使用同一套）
- `node --test week06/tests/baseline.test.mjs` 中 02（合法结果冻结期望）与 04（语料形状）必须通过；基线 03（无错误捕获会抛错）在 E 补丁生效后应失效，属预期变化，须如实记录，不得改写旧测试。
- 错误捕获验收：600 条语料返回 `{ results, errors }`，`results` 与冻结期望一致，`errors` 覆盖全部 30 个非法 id。
- 不新增依赖；`git diff --check` 通过。

## 启动前置条件
- 用户明确确认 ChatGPT（AI A）已取得上述相同共同基线（含 SHA256 核对），并发出「启动 E 任务」指令。
- 启动后记录真实开始/结束时间；不得虚构 AI A 输出、并发时间或实验结果。
