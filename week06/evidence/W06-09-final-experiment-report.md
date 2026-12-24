# W06-09 第六周实验总结与对照分析

归档日期：2026-12-24 02:23 PST（UTC−08:00）
仓库：`E:\human-ai-programming-labs`
分支：`feat/week06-multi-agent-collaboration`（基于 `main` @ `2a61c81cd75ab5ae69c760ae1428d984f0fafe26`）
本轮性质：证据整理、只读审计与文档归档；**不修复第三轮 P 补丁、不应用补丁、不合并、不暂存、不提交、不推送**。

证据等级标注：【源码确认】= 读取文件内容确认；【运行实测】= 本会话真实命令与退出码；【用户报告】= 由用户提供、WorkBuddy 未直接读取其原始会话；【静态推断】= 基于已记录事实的推导；【尚未实施】= 未执行；【无法确认】= 无原始证据。

---

## 1. 实验背景与共同基线

- 课程实验：「多开几个 AI，会更快吗？——多智能体并发污染灾难」。
- AI A 任务（P）：性能优化，为 `runJobs()` 中重复数值引入 Map 缓存，保留接口与合法结果。
- AI B 任务（E）：错误捕获，逐条 `try/catch`，合法项入 `results`，非法项入 `errors`（含 `id` 与 `message`），失败后继续处理。
- 两个任务**原本针对同一份源码文件** `week06/experiment/task-runner.js`；实际执行时各自在独立副本中完成，共同基线始终只读【源码确认】【运行实测】。

| 基线对象 | 路径 | SHA256 | 说明 |
|---|---|---|---|
| 共同基线源码 | `week06/experiment/task-runner.js` | `33b2bedd2134673fe7223e39d9c770fc18dde39cda9c58f5191dc056bdd1284d` | 827 字节、24 行；`transform()` 200 次确定性迭代 + 数值校验，`runJobs()` 无缓存、无错误捕获【源码确认】 |
| 固定语料 | `week06/data/jobs.json` | `db5e4cc1bb671c68256d5dbbb734fac31f36fd9316d58a15abffb2ea479b9381` | 600 条：570 合法 / 30 非法，161 个不同数值【运行实测】 |
| 冻结期望 | `week06/expected/valid-results.json` | `69b53e356516621a2de41d7f5b250ab140f1de05544d33e37c76edd9bb8a2573` | 合法 570 条结果【运行实测】 |
| 基线测试 | `week06/tests/baseline.test.mjs` | `de362bc0d72c62c03f3fd78125f5676f3293dcba791ccfae8db22ef9ce44b4fc` | 5 项 `node:test`【源码确认】 |
| CLI 与包配置 | `week06/experiment/cli.js`、`week06/package.json` | `41a19d4e…`、`609158e6…` | 零依赖 ESM【源码确认】 |

基线测试实测：`node --test week06/tests/baseline.test.mjs` → **5/5 通过、退出码 0**（2026-12-24 02:10:51 -0800，`evidence/W06-03-baseline-test-output.txt`）。

---

## 2. 三轮实验时间线（时区均为 UTC−08:00）

| 轮次 | AI A（ChatGPT，P） | AI B（WorkBuddy，E） | 时间重叠 | 证据来源 |
|---|---|---|---|---|
| 第一轮 | **未记录独立会话起止时间**；补丁由 WorkBuddy 依用户转述的 Map 缓存方案编写【运行实测】 | `02:13:01–02:13:22`（21 秒） | **无时间重叠**；按先后执行 | `W06-04-E-task-output.txt`、`W06-04-A-patch-output.txt`；无重叠结论【用户报告】 |
| 第二轮 | **未收到第二轮 P 补丁原文或时间记录**【无法确认】 | `02:16:55–02:17:10`（15 秒） | **无时间重叠** | `W06-04-round2-E-task-output.txt`；无重叠结论【用户报告】 |
| 第三轮 | `02:18:25–02:18:29`（4 秒）【用户报告】 | `02:18:23–02:18:37`（14 秒）【运行实测】 | **02:18:25–02:18:29，共 4 秒**【静态推断】 | `W06-04-round3-E-task-output.txt`、`W06-04-round3-concurrency-timeline.md` |

重要限定：第三轮 4 秒重叠是两个时间区间的交集【静态推断】，AI A 时间来自用户报告（WorkBuddy 未直接读取 ChatGPT 会话日志）；**重叠不等于建立共享会话，也不等于双方互相看到了对方的实时输出或补丁内容**。详见 `W06-04-round3-concurrency-timeline.md` 第 1 节。

---

## 3. P/E 补丁交付情况（逐轮）

### 第一轮
| 任务 | 来源与归属 | 文件路径 | SHA256 | `git apply --check` | 应用 / 合并 |
|---|---|---|---|---|---|
| P | WorkBuddy 依据用户转述的 ChatGPT Map 缓存方案编写，**非 ChatGPT 原始输出**【运行实测】 | `week06/patches/ai-a-p/ai-a-p.patch` | `86f98cae95da198f00420aafc78f47f724a88875d5dfacbccf968da85349a383` | 退出码 `0`（`W06-04-A-patch-output.txt`） | 未应用、未合并 |
| E | WorkBuddy（AI B）独立副本产出【运行实测】 | `week06/patches/ai-b-e.patch`（副本 `week06/patches/ai-b-e/task-runner.js`） | `4a7eec41d1497eef1dd744902697f3e01d233ea6af1a681696f32a1419e04a77`（副本 `ace74167…`） | 退出码 `0`（`W06-04-E-task-output.txt`） | 未应用、未合并 |

### 第二轮
| 任务 | 来源与归属 | 文件路径 | SHA256 | `git apply --check` | 应用 / 合并 |
|---|---|---|---|---|---|
| P | 无补丁交付【无法确认】 | — | — | 未执行 | — |
| E | WorkBuddy（AI B）独立副本产出【运行实测】 | `week06/patches/round2-ai-b-e/ai-b-e.patch`（副本 `week06/patches/round2-ai-b-e/task-runner.js`） | `67106591a095c71ae6465e78bfc24ad72da9c7e9c7aa2cff84f252e4eb5d1479`（副本 `316430b0…`） | 退出码 `0`（`W06-04-round2-E-task-output.txt`） | 未应用、未合并 |

### 第三轮（重点）
| 任务 | 来源与归属 | 文件路径 | SHA256 | `git apply --check` | 应用 / 合并 |
|---|---|---|---|---|---|
| P | ChatGPT 会话原始输出，**由 WorkBuddy 原样保存**，非 ChatGPT 本地生成【用户报告】 | `week06/patches/round3-ai-a-p/ai-a-p.patch` | `4285d9d55badedaa6fa578f335595dd5b9d57fc093f0cd4e272f94c287078281` | **退出码 `128`**：`error: corrupt patch at week06/patches/round3-ai-a-p/ai-a-p.patch:4` | 未应用、未合并；**按真实性要求保留原文、未修复** |
| E | WorkBuddy（AI B）独立副本产出【运行实测】 | `week06/patches/round3-ai-b-e/ai-b-e.patch`（副本 `week06/patches/round3-ai-b-e/task-runner.js`） | `80951b1051c79acbf24c938cad380c8fb5d14403e7ac3a14d89fcf4b5c65c9ae`（副本 `4dda1465…`） | 退出码 `0`（`W06-04-round3-E-task-output.txt`） | 未应用、未合并 |

第三轮 P 补丁损坏原因【静态推断】：上下文行缺少 unified diff 要求的行首空格，且 hunk 头声明 `-17,8 +17,21` 与实际旧 7 行 / 新 23 行不符。原始输出与结论见 `W06-04-round3-concurrency-timeline.md` 第 6 节。

---

## 4. 测试结果（严格区分独立补丁测试与集成测试）

| 对象 | 命令/方法 | 真实结果 | 证据 |
|---|---|---|---|
| 共同基线 | `node --test week06/tests/baseline.test.mjs` | **5/5 通过，退出码 0**；各轮 E 执行后复跑仍 5/5 | `W06-03-baseline-test-output.txt`、`W06-04-E-task-output.txt`、`W06-04-round2-E-task-output.txt`、`W06-04-round3-E-task-output.txt` |
| 第一轮 E 独立副本 | 直接导入 `patches/ai-b-e/task-runner.js`，对 600 条语料与合法子集断言 | `results=570`、`errors=30`，`results` 与冻结期望逐项一致，30 个错误 `id` 与全部非法条目对应；退出码 `0` | `W06-04-E-task-output.txt` |
| 第二轮 E 独立副本 | 同上 | `results=570`、`errors=30`；与期望一致；退出码 `0` | `W06-04-round2-E-task-output.txt` |
| 第三轮 E 独立副本 | 同上 | `results=570`、`errors=30`；与期望一致；退出码 `0` | `W06-04-round3-E-task-output.txt` |
| 第一轮 P 独立副本 | — | **未测试**（仅生成补丁与 `git apply --check`；临时独立副本未留在仓库）【运行实测】 | `W06-04-A-patch-output.txt` |
| 第二/三轮 P 独立测试 | — | **未测试**（第二轮无 P 补丁；第三轮 P 补丁损坏且未应用）【无法确认】 | `W06-04-round3-concurrency-timeline.md` |
| P→E / E→P 合并集成测试 | — | **尚未实施**；不得把独立补丁测试写成集成测试 | — |
| 性能计时/基准测试 | — | **未测试**；没有可引用的性能提升数据 | — |

---

## 5. 并发与串行协作对照

### 5.1 实测对照表（不编造缺失数据）

| 指标 | 并发组（第三轮 4 秒重叠） | 串行组 |
|---|---|---|
| 总耗时 | **无法确认完整端到端耗时**（仅有双方各自区间：AI A 4 秒【用户报告】、AI B 14 秒【运行实测】；无整合/返工计时） | **尚未实施** |
| AI 任务耗时 | AI A 4 秒、AI B 14 秒（分会话区间） | **尚未实施** |
| 冲突数量 | **尚未实施**（无 P/E 合并，无文本/逻辑冲突计数） | **尚未实施** |
| 返工次数 | **尚未实施**（第三轮 P 补丁未修复，未产生返工记录） | **尚未实施** |
| 人工审查耗时 | **尚未实施**（无逐行人工审查记录） | **尚未实施** |
| 最终测试结果 | **尚未实施**（无集成测试；仅各 E 独立副本 570/30 通过） | **尚未实施** |

### 5.2 基于补丁文本的静态分析【静态推断】
- P 与 E 都修改 `week06/experiment/task-runner.js` 的 `runJobs()`，修改范围高度重叠：P 引入批次内 `Map` 缓存与命中判断；E 引入逐条 `try/catch` 与 `errors` 收集。
- 两者组合时必须考虑：① 异常路径不应把错误值写入缓存；② 仅对有限数值 `payload.value` 命中缓存才不会误缓存非法条目；③ 返回结构契约需同时满足合法结果的冻结期望与非法条目的 `errors` 汇总。
- 仅凭补丁文本**不能宣称组合功能已经正确**，更不能据此推断冲突数量或返工成本。

---

## 6. 实验结论

1. **多开 AI 是否必然更快？** 现有证据**无法支持「更快」或「更慢」的结论**。三轮均未实施 P/E 合并与集成测试，既无整合耗时，也无冲突/返工实测数据【静态推断】。
2. **时间重叠是否足以证明协作有效？** **不足以**。第三轮 4 秒重叠仅证明两个执行区间相交【静态推断】，且 AI A 时间来自用户报告；双方无共享会话、无实时输出互见，交付物仍以独立补丁形式存在，P 补丁甚至无法通过 `git apply --check`。「区间重叠」≠「有效协作」。
3. **共同基线、独立补丁、测试与单点审查为何重要？** 本实验中共同基线 SHA256 全程不变，使每次独立补丁都可追溯、可比对；独立补丁避免互相覆盖；基线测试与冻结期望让 570/30 的语义可核验；`git apply --check` 在应用前拦下了第三轮 P 的格式损坏。缺失的恰恰是人工单点审查与合并后的集成验收环节【静态推断】。
4. **暴露的交付风险**：AI 输出格式不可直接应用（第三轮 P 退出码 128）；成果归属易混淆（第一轮 P 为依据转述方案的等价实现，非 ChatGPT 原文）；独立单元测试通过不等于集成正确；文档状态可能滞后于实验进展（`week06/README.md` 原仍写「已阻断」）；缺少可复现的冲突/返工量化口径与记录。

---

## 7. 证据索引（全部路径已核验存在）

| 分类 | 路径 |
|---|---|
| 起点与能力边界 | `evidence/W06-01-start-verification.txt`、`evidence/W06-04-capability-block.md`、`evidence/W06-04-E-task-brief.md` |
| 基线与测试 | `experiment/task-runner.js`、`experiment/cli.js`、`package.json`、`data/jobs.json`、`expected/valid-results.json`、`tests/baseline.test.mjs`、`evidence/W06-03-baseline-hashes.txt`、`evidence/W06-03-baseline-test-output.txt` |
| 第一轮 P/E | `patches/ai-a-p/ai-a-p.patch`、`evidence/W06-04-A-patch-output.txt`、`patches/ai-b-e.patch`、`patches/ai-b-e/task-runner.js`、`evidence/W06-04-E-task-output.txt` |
| 第二轮 E | `patches/round2-ai-b-e/ai-b-e.patch`、`patches/round2-ai-b-e/task-runner.js`、`evidence/W06-04-round2-E-task-output.txt` |
| 第三轮 P/E 与时间线 | `patches/round3-ai-a-p/ai-a-p.patch`、`patches/round3-ai-b-e/ai-b-e.patch`、`patches/round3-ai-b-e/task-runner.js`、`evidence/W06-04-round3-E-task-output.txt`、`evidence/W06-04-round3-concurrency-timeline.md` |
| 总结 | `evidence/W06-09-final-experiment-report.md`（本文件） |

---

## 8. 已完成与未完成的官方实验要求

**已完成**：起点与远程核验、独立实验分支创建、最小基线程序与固定语料、基线测试、三轮 E 独立副本与补丁、第一轮 P 等价补丁、第三轮 P 原文保存与 `git apply --check`、真实时间戳与 4 秒重叠记录、共同基线及既有补丁哈希核验、本总结与证据索引。

**尚未实施 / 未达标**：P/E 真实合并（P→E、E→P 顺序对照）、串行协作对照实验、冲突数量与返工成本实测、合并后集成测试、性能计时对比、`git checkout -- <file>` 恢复演示、完整质量审计、本地原子提交、独立分支推送与推送后审计。因此**第六周未达到官方任务完整通过标准**；本轮不提交、不推送。

## 9. 尚缺失的证据
1. ChatGPT 三轮会话的原始输出与完整时间戳（第三轮仅用户提供时间区间与 P 补丁原文，其余轮次无可核验原文）。
2. 可应用的第三轮 P 补丁（现文件损坏，退出码 128，且按边界未修复）。
3. 合并顺序对照、集成测试输出、冲突与返工逐条登记、人工审查耗时记录。
4. 串行组真实执行记录与性能基准数据。
5. Git 恢复操作演示证据与提交/推送记录。
