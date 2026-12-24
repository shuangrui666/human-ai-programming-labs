# W09 阶段总结报告（2026-12-24）

> **状态**：本地 Git 合并实验、冻结测试复现与修复回归已完成；评审材料与证据索引已整理。**未提交修复、未推送 GitHub、未创建平台 PR/MR、未获得真实同伴评审、不代表教师评分通过或 A5 全部要求已完成。**

## 1. 已完成的本地 Git 合并实验

- 起点：分支 `main` @ `a572a0b4ca030ac9a328668696ae4ea719f15330`，工作区干净，Node `v22.23.4`。
- 共同基线提交 `07b777f66acc24c8575698a1d771d053722f6757`：零依赖原生 ESM 小程序 `calcFee` / `quote` 与冻结测试 T1–T4。
- A 分支 `feat/w09-arg-type` @ `4db9aa9513752062303d9e0a8ffb0ae328bfd159`：仅改 `quote.js`，实参类型改为字符串并省略第二实参。
- B 分支 `feat/w09-default-param` @ `44b2a870ba2de7daa94b9e0fa65776d7a926fe92`：仅改 `fee.js`，默认参数 `0` → `''`。
- 以 B 为目标执行 `git merge feat/w09-arg-type`：`Merge made by the 'ort' strategy.`，退出码 0，无冲突；合并提交 `68bf68d6102c243efe4cf5bba69f3566395206e5`，双父 `44b2a870...`、`4db9aa95...`，未 squash、未重写历史。
- **这是本地 Git 合并实验，不是 GitHub PR 或校内 GitLab MR。**

## 2. 已完成的测试与修复

| 阶段 | 冻结测试 T1–T4 | 退出码 | 证据 |
|---|---|---|---|
| 共同基线 | 4/4 通过 | 0 | `evidence/W09-B-01-baseline-test.txt` |
| A 分支独立 | 4/4 通过 | 0 | `evidence/W09-B-02-branch-A-test.txt` |
| B 分支独立 | 4/4 通过 | 0 | `evidence/W09-B-03-branch-B-test.txt` |
| A+B 合并后 | **2 pass / 2 fail**（T1/T2 `'100' !== 100`） | 1 | `evidence/W09-C-04-frozen-test-output.txt` |
| 修复后 | 4/4 通过 | 0 | `evidence/W09-D-02-regression-test.txt` |

合并后故障为**真实复现的静默类型错误**：`'' === 0` 为 false，`100 + ''` 返回字符串 `'100'`，程序未抛异常。修复仅改 `week09/lab/src/fee.js`：新增 `const normalizedServiceFee = Number(serviceFee);` 并统一在两处返回路径使用（`Number('') === 0`）。冻结测试 SHA256 全程保持 `21d83e2d462942d89812aac75dae0442e32afe3a25f9ae9ed5ed3400d0af5fae`，未修改任何断言；四项内联补充检查均返回正确 number（`evidence/W09-D-03-extra-checks.txt`）。修复当前**仅在工作区，尚未提交**。

## 3. AI 辅助评审（不等于同伴评审）

`evidence/W09-C-05-review-analysis.md` 为 **AI 辅助静态分析**，逐行解释了 T1/T2 失败原因及四项评审问题（默认参数类型破坏数值契约、A 省略实参真正触发默认值、单分支绿灯掩盖组合缺陷、Git 自动合并成功不证明逻辑正确）。`review-checklist.md` 为 AI 辅助整理的 8 项可执行评审清单。以上**均不是 WorkBuddy 或 ChatGPT 之外的真实同伴意见，也不得标成同伴评审**。

## 4. 尚未完成的真实同伴评审

- **未创建**任何 GitHub PR 或校内 GitLab MR，无平台链接/编号。
- **未获得**任何真实同伴评审意见、作者回复、评审日期或平台评论记录。`review-record-template.md` 全部字段为「待真实评审」，无任何虚构内容。
- 官方自选作品实践要求「至少一次规范 MR、至少两处有实质内容的评审意见回复与代码合入」：本轮**尚未满足**，不能用 AI 分析或本地合并替代。

## 5. 平台口径与官方要求缺口

- 当前仓库 `origin` 为 GitHub（`git@github.com:shuangrui666/human-ai-programming-labs.git`），无校内 GitLab 远程；**教师是否认可以 GitHub PR 替代校内 GitLab MR 尚未确认**。
- 本轮**不声称 W09 已完全满足官方 A5 评审要求**，不声称教师已认可或评分通过。
- 修复提交、证据归档提交、push 与后续真实平台评审，均等待下一步明确授权。

## 6. 关联文件

- [week09/README.md](README.md)
- [review-checklist.md](review-checklist.md)
- [review-record-template.md](review-record-template.md)
- [evidence/README.md](evidence/README.md)
