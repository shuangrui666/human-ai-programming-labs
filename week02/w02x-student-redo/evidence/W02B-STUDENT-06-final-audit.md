# W02B-STUDENT-06：最终状态、证据限制与验收结论

> **记录口径**：本文件根据本次对话中用户提供的终端原始输出整理，并加入 2026-12-23 整理时 WorkBuddy 的只读复核输出；原始回显与说明性文字分别标注。未单独保存 raw 日志文件。**不修改任何实验文件或 Git 状态。**

- **证据编号**：W02B-STUDENT-06
- **对应报告**：`../EXPERIMENT_REPORT_STUDENT.md` §10、§11
- **实验目录**：`E:\W02X-Git-Restore-Redo-Student`
- **整理日期**：2026-12-23

## 1. 最终状态（整理时只读复核，实测输出）

```text
$ git branch --show-current
main

$ git rev-parse HEAD
fee602d8394e81b8ca1fd612074346c127f776d5

$ git log --oneline --decorate -5
fee602d (HEAD -> main) baseline: add pet age classification function

$ git show-ref
fee602d8394e81b8ca1fd612074346c127f776d5 refs/heads/main

$ git remote -v
（空，无远程）

$ git ls-files
pet_age.js

$ git status --short -uall
（整理开始前输出为空，工作区干净；仅跟踪 pet_age.js）
```

> **整理完成后的当前状态补充（实测）**：创建本报告与 `evidence/` 6 份文档后，`git status --short -uall` 显示以下 7 项未跟踪文档：`EXPERIMENT_REPORT_STUDENT.md`、`evidence/W02B-STUDENT-01-environment.md`～`W02B-STUDENT-06-final-audit.md`（`git status -sb` 显示 `?? EXPERIMENT_REPORT_STUDENT.md`、`?? evidence/`）。因未执行 `git add`（任务禁止），这些文档为未跟踪状态；`git diff --stat` 仍为空，`pet_age.js` SHA256 与基线一致，`HEAD` 仍为 `fee602d8394e81b8ca1fd612074346c127f776d5`。

- 工作区状态：**已跟踪源码无未暂存修改**（`git diff --stat` 为空，`git diff HEAD` 无差异），`pet_age.js` 与基线提交 `fee602d8394e81b8ca1fd612074346c127f776d5` 一致；`HEAD` 仍为原始基线提交，无新增提交、无分支/引用变更。**整个 Git 工作区并非完全干净**：本次整理新建的 7 份 Markdown 文档（本文件、`EXPERIMENT_REPORT_STUDENT.md` 与 `evidence/` 其余 5 份）均为未跟踪文件（`git status --short -uall` 列出 7 项 `??`），因任务禁止 `git add`，属预期状态，不得表述为「无未跟踪残留」。
- `pet_age.js` 内容：17 行（工作区 291 字节；HEAD blob 274 字节），`classifyPetAge` 完整，与基线一致（`git diff HEAD --stat` 为空）。

## 2. 实验过程事实汇总（学生本人执行）

| 阶段 | 操作 | 证据来源 |
|---|---|---|
| 环境与目录 | 新建 `E:\W02X-Git-Restore-Redo-Student`；Windows / PowerShell；Git `2.56.1.windows.1`、Node `v24.21.0`（学生本人 PowerShell 原始输出） | W02B-STUDENT-01 |
| 基线 | 创建 `pet_age.js`（17 行）→ `git init` → `git add pet_age.js` → `git diff --cached` 审查 → 提交 `fee602d` | W02B-STUDENT-02 |
| 误删 | 替换为 `module.exports = {};`；`git status` 显示未暂存修改；`git diff -- pet_age.js` 确认核心函数被删 | W02B-STUDENT-03 |
| 恢复 | `git restore --worktree -- pet_age.js`（**回显缺失，exit=NA**）；文件内容恢复完整；`git status --short` 为空 | W02B-STUDENT-04 |
| 验证 | Node.js 四项功能测试全部 PASS（0.5→幼年、3→成年、8→老年、负数→异常） | W02B-STUDENT-05 |

## 3. 证据限制与缺口（完整清单）

1. **恢复命令回显缺失**：`git restore --worktree -- pet_age.js` 的终端输出与退出码未单独保存，记为 `exit=NA`，不补造、不推断为 0（主要缺口）。
2. **无独立 raw 日志文件**：所有证据文件均为根据本次对话中用户提供的终端原始输出整理成文；未创建伪造的 raw 文件。
3. **无截图**：无屏幕截图类原始取证。
4. **部分命令退出码未逐条记录**：`git init`、`git add`、`git diff --cached`、`git commit`、`git status`、`git diff`、恢复后内容检查、Node 测试等仅保留执行事实与结果，未逐条保留退出码。
5. **环境版本依据与整理环境说明**：实验环境以**学生本人当时提供的 PowerShell 原始输出**为依据——Git `2.56.1.windows.1`、Node.js `v24.21.0`。WorkBuddy 整理时只读读取到的 Git `2.55.0.windows.3`、Node.js `v22.23.4` 仅标注为**整理环境版本**（整理时所处环境的版本，可能因安装路径不同而与学生终端不同），不作为实验环境依据，不再称为「实验环境版本待确认」。
6. **测试覆盖有限**：仅 4 组输入（0.5 / 3 / 8 / 负数），未含非数字、字符串、缺参、边界值（如 1、7 本身）等，也未包含旧 W02-X 的 15 项自动化测试。
7. **PowerShell 误粘贴说明**：曾误把预期输出文字粘贴进 PowerShell 导致若干「无法识别为 cmdlet……」错误，属命令解析错误而非程序测试失败，已如实说明。
8. **非公开评分**：教师评分未取得，本证据不用于声称已得分或已通过。

## 4. 证据等级说明

- 学生本人终端操作与结果的记录：属于**用户提供记录**（AI 未直接观测其终端会话），按本课程惯例不标为 AI 直接实测的 A 级；其中整理**开始前**只读查询到的仓库状态（分支、HEAD、跟踪文件、工作区干净、文件内容）为 AI 整理时实测，仅证明整理时点（新建文档之前）状态；整理后 7 份新增文档为未跟踪文件的情形见 §1。
- 明确不将未逐字提供的终端输出、未记录的退出码标为 A 级，不用示意文本冒充原始终端输出。

## 5. 验收结论

- **结论：本次学生本人重做实验的记录整理完成，实验事实成立，存在已披露证据缺口。**
- 支撑：学生本人在独立隔离目录完成「基线 → 误删 → 差异审查 → 恢复 → 状态确认 → 功能测试」全过程；整理时仓库实际状态与所述一致（`main`、HEAD `fee602d`、已跟踪源码无改动、仅 `pet_age.js` 被跟踪、无远程、文件内容与基线一致；本次整理的 7 份 Markdown 文档为未跟踪文件）。
- 待补充项（需学生本人）：
  1. 若仍能找到恢复命令当时的终端记录，可追加归档；若找不到，则保留 `exit=NA` 缺口说明，不得补造；
  2. 决定是否将本目录报告与证据归档至课程仓库（本轮未归档、未提交、未推送）。
- 已澄清事项（环境版本）：实验环境版本以学生本人当时提供的 PowerShell 原始输出为准——Git `2.56.1.windows.1`、Node.js `v24.21.0`；整理时只读读取到的 Git `2.55.0.windows.3`、Node.js `v22.23.4` 仅为**整理环境版本**，不作为实验环境依据，不再列为待确认项。
- 边界声明：本次记录为**本人重做的实验 B**，与旧 AI 执行实验 B（`E:\W02-Git-Restore-Deletion-Lab`，提交 `0165145`）及此前本人补充实验 A（`week02/experiment/main.py`，提交 `427427e`）严格区分，未合并、未覆盖、未改写旧记录。
