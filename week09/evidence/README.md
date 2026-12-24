# W09 证据索引

> **类型图例**：
> - **真实终端输出**：命令实际运行后采集的原始回显与退出码（含 `git diff` 真实输出）。
> - **AI 辅助静态分析**：基于真实输出进行的语义/评审分析，不是运行实测，也不是人工评审。
> - **人工评审**：待真实平台产生，**当前尚未发生**。
> **平台边界**：本轮为本地 Git 分支合并实验；未创建 GitHub PR 或校内 GitLab MR，未获得同伴评审意见或回复，未获教师认可 GitHub 替代校内 GitLab。

## W09-B：实验准备与分支建立（7 份）

| 文件 | 内容 | 类型 |
|---|---|---|
| `W09-B-00-start-verification.txt` | 起点核验：路径、分支、HEAD `a572a0b4...`、Node `v22.23.4`、`week09` 创建前不存在（该项为创建前真实回显转录，文件内已注明） | 真实终端输出（含一项起点回显转录说明） |
| `W09-B-01-baseline-test.txt` | 共同基线冻结测试 T1–T4：`4/4` 通过，`EXIT_CODE:0` | 真实终端输出 |
| `W09-B-02-branch-A-diff.txt` | A 分支 `quote.js` 真实 diff（实参类型改为字符串、省略第二实参） | 真实终端输出 |
| `W09-B-02-branch-A-test.txt` | A 分支冻结测试：`4/4` 通过，`EXIT_CODE:0` | 真实终端输出 |
| `W09-B-03-branch-B-diff.txt` | B 分支 `fee.js` 真实 diff（`serviceFee = 0` → `''`） | 真实终端输出 |
| `W09-B-03-branch-B-test.txt` | B 分支冻结测试：`4/4` 通过，`EXIT_CODE:0` | 真实终端输出 |
| `W09-B-04-branch-relations.txt` | 两分支 HEAD、共同祖先 `07b777f...`、提交图、冻结测试哈希与状态 | 真实终端输出 |

## W09-C：A+B 合并与静默逻辑错误复现（6 份）

| 文件 | 内容 | 类型 |
|---|---|---|
| `W09-C-01-pre-merge-relations.txt` | 合并前分支关系、A/B 提交与共同祖先、冻结测试哈希 | 真实终端输出 |
| `W09-C-02-merge-output.txt` | `git merge feat/w09-arg-type` 原始输出：`Merge made by the 'ort' strategy.`，`EXIT_CODE:0`，无冲突 | 真实终端输出 |
| `W09-C-03-merged-files-and-commit.txt` | 合并提交 `68bf68d...`、双父 `44b2a870...` / `4db9aa95...`、提交图、合并后 `fee.js` 与 `quote.js` 内容 | 真实终端输出 |
| `W09-C-04-frozen-test-output.txt` | 合并后冻结测试：`2 pass / 2 fail`，T1/T2 报 `'100' !== 100`（`ERR_ASSERTION`），`EXIT_CODE:1` | 真实终端输出 |
| `W09-C-05-review-analysis.md` | T1/T2 逐行代入原因分析，以及四项评审问题（契约、默认参数触发、单分支绿灯掩盖、Git 合并≠逻辑正确） | AI 辅助静态分析（非同伴评审） |
| `W09-C-06-final-state.txt` | W09-C 结束时分支、HEAD、工作区、暂存区与证据清单 | 真实终端输出 |

## W09-D：合并后缺陷修复与回归测试（4 份）

| 文件 | 内容 | 类型 |
|---|---|---|
| `W09-D-01-fix-diff.txt` | `fee.js` 修复 diff（新增 `Number(serviceFee)` 归一化）与修复前后源码 | 真实终端输出 |
| `W09-D-02-regression-test.txt` | 修复后冻结测试：`4/4` 通过，`TEST_EXIT_CODE:0`，冻结测试 SHA256 不变 | 真实终端输出 |
| `W09-D-03-extra-checks.txt` | 四项内联补充检查（`calcFee(100)`、`calcFee('100')`、`calcFee(100,10)`、`calcFee('100',10)` 均为 number），`EXTRA_CHECK_EXIT_CODE:0` | 真实终端输出 |
| `W09-D-04-final-state.txt` | W09-D 结束时状态：` M week09/lab/src/fee.js`、`?? week09/evidence/`、暂存区空 | 真实终端输出 |

## W09-E：评审材料与证据整理（5 份，位于 `week09/` 及其 `evidence/`）

| 文件 | 内容 | 类型 |
|---|---|---|
| `../review-checklist.md` | 针对本次真实缺陷的 8 项代码评审清单（含检查问题、方法、判定标准、证据位置） | AI 辅助整理的可执行评审工具；**人工评审待完成** |
| `../review-record-template.md` | 真实评审记录空白模板，所有未发生字段标记「待真实评审」 | 空白模板；**人工评审待完成** |
| `README.md`（本文件） | W09 全部证据索引与类型标注 | AI 辅助整理（基于真实证据清单） |
| `../README.md` | 第 9 周导航、目标、目录结构与状态 | AI 辅助整理（基于真实证据） |
| `../final-report.md` | 阶段总结、边界与未完成事项 | AI 辅助整理（基于真实证据） |

## 人工评审状态

- **人工评审**：**待完成**。无真实同伴评审人、无评审意见原文、无作者回复、无平台链接/编号、无评审日期；`review-record-template.md` 全部留空待填。
