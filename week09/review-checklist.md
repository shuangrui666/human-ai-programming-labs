# W09 代码评审清单（针对本次真实静默类型缺陷）

> **用途**：用于评审本仓库 `week09` 的 A/B 分支合并与合并后修复，重点拦截「Git 自动三方合并成功但逻辑错误」的缺陷。
> **性质**：本清单为 AI 辅助整理的评审工具，**不是已发生的同伴评审记录**；真实评审意见与回复须在平台产生后另行填写 `review-record-template.md`。
> **对应缺陷**：B 分支将 `calcFee` 默认参数 `serviceFee = 0` 改为 `''`；A 分支将 `quote` 调用改为 `calcFee(baseFee)` 省略第二实参；合并后 `100 + ''` 静默得到字符串 `'100'`，冻结测试 T1/T2 失败（2 pass / 2 fail，退出码 1）。

## 1. 函数参数类型与默认值是否符合接口契约

- **检查问题**：`calcFee` 的形参类型、默认值与「返回数值」的契约是否一致？默认值是否被当作「无附加服务」的数值 `0` 使用？
- **检查方法**：阅读 `week09/lab/src/fee.js` 的函数签名与默认分支判断（`serviceFee === 0`），对照 `week09/tests/fee.test.mjs` 的 `assert.strictEqual` 与 `typeof` 断言；检查合并提交中 `fee.js` 的 diff。
- **判定标准**：若不传 `serviceFee` 时返回的不是 number，或默认值类型与函数内比较/运算假定类型不一致，则判为不通过。
- **证据位置**：`evidence/W09-B-03-branch-B-diff.txt`、`evidence/W09-C-03-merged-files-and-commit.txt`、`evidence/W09-C-04-frozen-test-output.txt`（T1/T2 `'100' !== 100`）。

## 2. 调用方省略参数时是否正确触发默认值

- **检查问题**：调用方是否省略了第二实参？省略后实际生效的默认值是什么？能否用行为输出证明默认值真的被触发，而不是被显式传参覆盖？
- **检查方法**：对比基线与 A 分支的 `week09/lab/src/quote.js` diff（`return calcFee(baseFee, 0);` → `return calcFee(baseFee);`）；结合合并后 `fee.js:1` 的默认 `''` 逐行代入 `quote(100)`。
- **判定标准**：若默认参数路径未被任何调用或测试覆盖，则跨分支默认值变更会被掩盖；若省略实参后返回值与预期不符，判为不通过。
- **证据位置**：`evidence/W09-B-02-branch-A-diff.txt`、`evidence/W09-C-03-merged-files-and-commit.txt`、`evidence/W09-C-05-review-analysis.md` §1、§2。

## 3. `Number()` 等类型归一化是否覆盖必要路径

- **检查问题**：`Number()` 只归一化 `baseFee` 是否足够？`serviceFee` 走默认分支与显式附加费分支时是否都被归一化？
- **检查方法**：逐行检查 `fee.js` 中每个参与返回运算的形参；核对修复 diff 是否新增 `const normalizedServiceFee = Number(serviceFee);` 并在两处返回路径统一使用。
- **判定标准**：所有参与数值运算的形参在入口统一归一化；`Number('') === 0` 使默认空字符串安全等价于 `0`；否则判为不通过。
- **证据位置**：`evidence/W09-D-01-fix-diff.txt`、`evidence/W09-D-02-regression-test.txt`、`evidence/W09-D-03-extra-checks.txt`。

## 4. 是否存在字符串拼接、隐式类型转换等风险

- **检查问题**：`+` 运算两侧是否存在 string 与 number 混合的可能？`=== 0` 这类严格比较是否对空字符串 `''`、`null`、`undefined` 等产生意外分支？
- **检查方法**：静态追踪 `normalizedBaseFee + serviceFee` 在 `serviceFee = ''` 时的结果类型；用 `assert.strictEqual` 与 `typeof` 而非 `==` 做断言。
- **判定标准**：返回类型必须为 number；任何不抛异常却改变返回类型的隐式转换均判为不通过。
- **证据位置**：`evidence/W09-C-04-frozen-test-output.txt`（`AssertionError: '100' !== 100`，`ERR_ASSERTION`）、`evidence/W09-D-03-extra-checks.txt`（四项 `typeof=number`）。

## 5. 两个分支单独通过是否掩盖组合缺陷

- **检查问题**：A、B 各自 4/4 通过，是否仅因对方的触发条件尚未同时存在？是否存在跨文件、跨分支的语义依赖？
- **检查方法**：逐分支对照源码与测试输出：A 单独时 `fee.js` 默认仍为 `0` 命中 `if` 分支；B 单独时 `quote.js` 仍显式传 `0` 使默认值不生效。再在合并后重跑同一套测试。
- **判定标准**：若单分支绿灯仅由「缺陷路径未被激活」造成，则必须执行合并后全量测试，不得以单分支通过作为交付依据。
- **证据位置**：`evidence/W09-B-01-baseline-test.txt`、`evidence/W09-B-02-branch-A-test.txt`、`evidence/W09-B-03-branch-B-test.txt`、`evidence/W09-C-04-frozen-test-output.txt`、`evidence/W09-C-05-review-analysis.md` §2 第 3 条。

## 6. 合并后是否执行完整冻结测试

- **检查问题**：合并提交产生后，是否运行了分支创建前冻结的 T1–T4 全套断言？是否记录了完整原始输出与退出码？
- **检查方法**：核对 `W09-C-04` 的 TAP 输出是否包含 4 项、逐项 ok/not ok 与退出码；核对 `W09-D-02` 修复后是否同样 4/4 且退出码 0；核对冻结测试 SHA256 前后一致。
- **判定标准**：冻结测试必须完整执行且结果如实归档；未运行或只跑局部用例判为不通过。
- **证据位置**：`evidence/W09-C-02-merge-output.txt`、`evidence/W09-C-04-frozen-test-output.txt`（2 pass / 2 fail，`EXIT_CODE:1`）、`evidence/W09-D-02-regression-test.txt`（4/4，`TEST_EXIT_CODE:0`）。

## 7. 修复是否保留原有测试断言

- **检查问题**：修复是否只改实现、未改冻结测试断言或删减用例？补充检查是否独立于 T1–T4？
- **检查方法**：比对冻结测试 SHA256 `21d83e2d462942d89812aac75dae0442e32afe3a25f9ae9ed5ed3400d0af5fae`；检查 `git diff --stat` 是否仅含 `fee.js`（3+/2−）；核对 `W09-D-03` 为内联脚本而非测试文件改动。
- **判定标准**：测试文件哈希不变、断言未调整、修复后同一套断言全绿；否则判为不通过。
- **证据位置**：`evidence/W09-D-01-fix-diff.txt`、`evidence/W09-D-02-regression-test.txt`、`evidence/W09-D-03-extra-checks.txt`、`evidence/W09-D-04-final-state.txt`。

## 8. 是否检查分支差异、提交父节点和回滚点

- **检查问题**：合并提交是否有两个父节点、是否未 squash/未重写历史？每个分支的改动范围与可回滚的回滚点是否明确？
- **检查方法**：运行 `git show -s --format='%P%n%s' HEAD`、`git log --graph --oneline --decorate --all`、`git merge-base` 与各分支 `git diff-tree --name-only -r`。
- **判定标准**：合并提交双父为 `44b2a870...`（B）与 `4db9aa95...`（A），共同祖先 `07b777f...`；A 仅改 `quote.js`、B 仅改 `fee.js`；修复未提交前工作区差异可单独回退。
- **证据位置**：`evidence/W09-C-01-pre-merge-relations.txt`、`evidence/W09-C-02-merge-output.txt`、`evidence/W09-C-03-merged-files-and-commit.txt`、`evidence/W09-D-04-final-state.txt`。

## 使用说明

本清单用于**人工逐项复核**及后续真实平台评审。当前仅完成 AI 辅助静态分析与本地 Git 实验，尚无真实同伴按本清单评审；评审记录须在真实平台产生后写入 `review-record-template.md`。
