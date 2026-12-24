# 第 9 周：大家都说做完了，为什么还不能交付？——静默类型冲突与代码评审材料

> **当前状态（2026-12-24）**：本地 Git 分支合并实验与缺陷修复已完成；评审清单、空白评审记录模板与证据索引已建立。**未提交修复、未 push、未创建 GitHub PR 或校内 GitLab MR、未获得真实同伴评审、未声称教师评分通过或 A5 要求已满足。**
> **工作范围**：仅 `E:\human-ai-programming-labs\week09\`；未修改 `week01`–`week08`，未访问 PetHome 原始项目或 SmartFan。

## 1. 本周目标与已完成内容

依据官网第 9 周主题（「大家都说做完了，为什么还不能交付？」）核心实验：两个分支分别修改同一函数调用的实参类型与默认参数，Git 自动三方合并成功，自动化测试揭露静默逻辑错误，再以代码评审清单拦截并记录评审意见与修复。

已真实完成：
1. 共同基线 `07b777f` 与冻结测试 T1–T4（预期手写，不调用实现生成），基线 `4/4` 通过；
2. A 分支 `feat/w09-arg-type`（`4db9aa9`）：`quote.js` 传字符串 `baseFee` 并省略第二实参，独立 `4/4` 通过；
3. B 分支 `feat/w09-default-param`（`44b2a87`）：`fee.js` 默认参数 `0` → `''`，独立 `4/4` 通过；
4. 以 B 为目标正常合并 A，产生双父合并提交 `68bf68d`（`ort` 策略，无冲突）；
5. 合并后同一冻结测试 `2 pass / 2 fail`（T1/T2：`'100' !== 100`，退出码 1），真实复现静默类型错误；
6. 仅修改 `fee.js` 增加 `Number(serviceFee)` 归一化，回归 `4/4` 通过且冻结测试 SHA256 未变；四项补充检查均为 number 且值正确；
7. 建立针对该缺陷的 8 项评审清单、空白真实评审记录模板与完整证据索引。

## 2. 目录结构

```text
week09/
├── README.md                      本文件：状态、目标与导航
├── final-report.md                阶段总结、边界与未完成事项
├── review-checklist.md            针对本次真实缺陷的 8 项代码评审清单
├── review-record-template.md      真实评审记录空白模板（待真实评审）
├── package.json                   { "private": true, "type": "module" }，零第三方依赖
├── lab/src/
│   ├── fee.js                     calcFee：含工作区修复，尚未提交
│   └── quote.js                   quote：保留 A 分支改动
├── tests/
│   └── fee.test.mjs               冻结断言 T1–T4（SHA256 全程未变）
└── evidence/
    ├── README.md                  证据索引与类型标注
    ├── W09-B-*.txt               起点、基线、A/B diff 与测试、分支关系（7 份）
    ├── W09-C-*.txt / .md          合并前、合并输出、失败测试、AI 辅助分析、最终状态（6 份）
    └── W09-D-*.txt                修复 diff、回归测试、补充检查、最终状态（4 份）
```

## 3. 关键事实与边界

| 项目 | 事实 |
|---|---|
| 共同祖先 | `07b777f66acc24c8575698a1d771d053722f6757` |
| A / B 提交 | `4db9aa9513752062303d9e0a8ffb0ae328bfd159` / `44b2a870ba2de7daa94b9e0fa65776d7a926fe92` |
| 合并提交 | `68bf68d6102c243efe4cf5bba69f3566395206e5`（双父，无 squash、无历史重写） |
| 冻结测试 SHA256 | `21d83e2d462942d89812aac75dae0442e32afe3a25f9ae9ed5ed3400d0af5fae` |
| 自动合并成功 | 是（`Merge made by the 'ort' strategy.`，退出码 0） |
| 合并后测试 | 2 pass / 2 fail（退出码 1），真实复现静默类型错误 |
| 修复后测试 | 4/4 通过（退出码 0），测试断言未修改 |
| 评审性质 | `W09-C-05-review-analysis.md` 为 **AI 辅助静态分析**，不是同伴评审 |
| 平台状态 | 本地 Git 实验；未创建 PR/MR；`origin` 为 GitHub，官方指定校内 GitLab，替代方案**待教师确认** |

## 4. 复现命令（只读或本地实验，未在本次整理阶段重跑）

```powershell
Set-Location E:\human-ai-programming-labs
git show -s --format='%H%n%P%n%s' HEAD
node --test week09/tests/fee.test.mjs
git diff -- week09/lab/src/fee.js
```

## 5. 未完成事项

修复尚未提交；真实同伴评审（至少一次规范 MR、至少两处实质评审意见回复与代码合入）尚未发生；GitHub 替代校内 GitLab 尚未获教师认可；未做最终归档 push。详见 [final-report.md](final-report.md)。
