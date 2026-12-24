# week04/evidence/ —— 证据目录说明

## 证据规则

1. **不伪造**：任何命令回显、测试结果、耗时数字、学生操作记录、同伴/教师反馈都必须来自真实执行；未执行或未取得的内容标为「计划/待执行」，退出码缺失记 `exit=NA`，不得补造。
2. **角色标注**：每份证据需注明产生方式（学生本人在 PowerShell 实际执行 / 自动化工具输出 / AI 生成且未验证 / WorkBuddy 整理）。AI 生成的代码不得写成「学生编写」或「已运行通过」。
3. **状态图例**：
   - `已完成（有原始输出）`：存在实际运行输出与退出码；
   - `计划/待执行`：尚无任何执行结果；
   - `不适用`。
4. **顺序约束**：清晰度盲评必须在完整基准计时之前完成并冻结；盲评文件冻结后不再修改。
5. **哈希记录**：冻结文件、固定基准数据与 manifest 均记录 SHA256（LF 字节；见 `W04-02-criteria.md` 备注）。

## 文件状态表（2026-12-23 基线阶段）

| 文件 | 用途 | 状态 |
|---|---|---|
| `README.md` | 本文件（证据规则与索引） | 已完成（文档） |
| `W04-00-official-requirements.md` | 官方第四周原文摘录、A3 评分指标、口径疑点 | 已完成（只读核实记录） |
| `W04-02-criteria.md` | 预注册契约、测试清单、哈希、评分矩阵、盲评顺序 | 已完成（基线冻结；分支创建前定稿） |
| `W04-01-baseline.md` | 基线提交 SHA、环境版本、基线测试记录 | 计划/待执行（待基线提交后填写） |
| `W04-03-plan-a.md` | 方案 A 分支、提交、范围检查、测试/基准汇总 | 计划/待执行 |
| `W04-04-plan-b.md` | 方案 B 分支、提交、范围检查、测试/基准汇总 | 计划/待执行 |
| `W04-05-clarity-blind-review.md` | 清晰度盲评（完整计时前冻结，记录 SHA256） | 计划/待执行 |
| `W04-05-performance-comparison.md` | 完整计时结果、中位数与性能得分计算 | 计划/待执行 |
| `W04-06-decision-merge.md` | 引用两份 W04-05、取舍理由、合并提交、落选分支归档处置 | 计划/待执行 |
| `W04-07-final-check.md` | 最终测试、分支/标签/日志/工作区核验 | 计划/待执行 |
| `ai/qwen-plan-a-response.md`、`ai/qwen-plan-b-response.md` | Qwen 原始建议（AI 生成，学生审查后才可入分支） | 计划/待执行 |
| `raw/terminal/` | 学生 PowerShell 实际命令记录 | 计划/待执行 |
| `raw/tool/` | `node --test`、`benchmark.mjs`、CLI 原始输出；含 `clarity-blind-review.sha256.txt` | 计划/待执行 |
| `raw/patches/` | `plan-a-regex.patch`、`plan-b-split.patch`（由 `$env:TEMP\w04-evidence\patches` 复制而来） | 计划/待执行 |

## 基线阶段已产生的原始输出（当前在课程仓库外）

本次基线搭建实际运行并保存于学生临时证据目录（`%TEMP%\w04-evidence`）的文件：`make-fixture.txt`、`baseline-test.txt`、`baseline-check.txt`、`cli-smoke.txt`。它们由学生保留，待证据归档阶段（经授权后）复制进 `raw/tool/` 并提交，**当前尚未在课程仓库内**。
