# W09-C 合并后评审分析（AI 辅助静态分析，非平台评审）

> **性质声明**：本文为 **AI 辅助的静态评审分析**，依据真实合并输出、冻结测试原始输出与合并后源码撰写；**不是同伴评审，不是 GitHub PR 评论，也不是校内 GitLab MR 评审记录**。本轮未创建任何 PR/MR，未收到任何人工评审意见或回复。
> **真实证据**：`W09-C-01-pre-merge-relations.txt`、`W09-C-02-merge-output.txt`、`W09-C-03-merged-files-and-commit.txt`、`W09-C-04-frozen-test-output.txt`。
> **合并提交**：`68bf68d6102c243efe4cf5bba69f3566395206e5`，父 1 `44b2a870ba2de7daa94b9e0fa65776d7a926fe92`（B），父 2 `4db9aa9513752062303d9e0a8ffb0ae328bfd159`（A），共同祖先 `07b777f66acc24c8575698a1d771d053722f6757`。

## 1. T1、T2 失败原因（逐行代入，与真实 TAP 输出一致）

合并后源码：
- `week09/lab/src/fee.js:1`：`export function calcFee(baseFee, serviceFee = '')`（B 分支改动）
- `week09/lab/src/fee.js:2`：`const normalizedBaseFee = Number(baseFee);`
- `week09/lab/src/fee.js:3`：`if (serviceFee === 0) return normalizedBaseFee;`
- `week09/lab/src/fee.js:4`：`return normalizedBaseFee + serviceFee;`
- `week09/lab/src/quote.js:3`：`const baseFee = rawBaseFee;`（A 分支改动）
- `week09/lab/src/quote.js:4`：`return calcFee(baseFee);`（A 分支省略第二实参）

代入 T1 `quote(100)`：`baseFee = 100` → `calcFee(100)` → 第二形参取默认值 `''` → `normalizedBaseFee = 100` → `'' === 0` 为 false → 执行 `100 + ''` → 返回字符串 `'100'`。`fee.test.mjs:9` 的 `assert.strictEqual(r, 100)` 报 `AssertionError: '100' !== 100`（`expected: 100`，`actual: '100'`，`ERR_ASSERTION`）。

代入 T2 `quote('100')`：`baseFee = '100'` → `calcFee('100')` → `Number('100') = 100` → 同样走 `100 + ''` → `'100'`，`fee.test.mjs:15` 失败。程序未抛异常，属纯静默类型错误；T3/T4 显式传入数字 `10`，正常返回 `110` 并通过。

## 2. 四项评审问题

1. **B 分支改变默认参数类型，是否破坏数值契约？** 是。`serviceFee` 的默认从数值 `0` 改为空字符串 `''`，但 `calcFee` 的契约返回 number，且函数仅对 `baseFee` 归一化、未对 `serviceFee` 归一化，也没有把 `''` 解释为 `0`。`if (serviceFee === 0)` 对 `''` 为 false，使流程落入未归一化的 `normalizedBaseFee + serviceFee` 字符串拼接分支，破坏了「无附加服务时返回原数值」的语义。
2. **A 分支省略第二个实参后，是否真正触发默认参数？** 是。基线 `quote.js` 显式传 `0`，默认参数从未生效；A 分支改为 `calcFee(baseFee)` 后，按 ECMAScript 默认参数规则，省略的 `serviceFee` 必取声明默认值。合并后的实际返回值 `'100'` 正是默认参数 `''` 生效的行为证据。
3. **为什么两个分支单独通过，合并后却失败？** 单独状态下缺陷被「短路」：A 分支单独运行时 `fee.js` 默认仍为 `0`，`calcFee(baseFee)` 命中 `if (serviceFee === 0)` 返回 `Number(baseFee)`，字符串实参被归一化 → 4/4；B 分支单独运行时 `quote.js` 仍显式传 `0`，`serviceFee = ''` 默认值不生效 → 4/4。合并使 A 的「省略实参」与 B 的「默认值改类型」同时成立，两个各自无害的改动叠加后才激活未归一化拼接路径 → T1/T2 失败。
4. **为什么 Git 自动合并成功不能证明逻辑正确？** Git 三方合并只依据行级文本差异与共同祖先做自动合并，A 改 `quote.js`、B 改 `fee.js`，文件与 hunk 均不重叠，故 `ort` 策略可无冲突生成双父合并提交 `68bf68d`（退出码 0）。Git 不理解 `serviceFee` 的数值契约，也不追踪默认参数与调用点之间的跨文件语义依赖；文本无冲突 ≠ 语义无冲突，必须由冻结的自动化测试与代码评审拦截此类静默逻辑错误。

## 3. 建议修复方向（本轮不执行）

在 `calcFee` 入口统一归一化附加费（如 `const normalizedServiceFee = Number(serviceFee);`，利用 `Number('') === 0`），或将 B 的默认参数改回数值 `0`；两者均可使冻结的 T1–T4 无需修改断言而通过。实际修复须等待后续授权。
