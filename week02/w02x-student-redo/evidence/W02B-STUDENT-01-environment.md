# W02B-STUDENT-01：环境与实验目录证据

> **记录口径**：本文件根据本次对话中用户提供的终端原始输出整理，**原始回显**与**说明性文字**已分别标注；未单独保存 raw 日志文件，不伪造 raw 输出。关键操作执行者＝**学生本人**；本文件整理＝WorkBuddy（只读核对）。

- **证据编号**：W02B-STUDENT-01
- **对应报告**：`../EXPERIMENT_REPORT_STUDENT.md` §2、§3
- **执行端 / 实际执行者**：学生本人 Windows PowerShell 终端 / **学生本人**
- **采集日期**：2026-12-23

## 1. 学生本人记录的实验环境（依据用户提供）

| 项 | 值 |
|---|---|
| 操作系统 / 终端 | Windows / PowerShell |
| Git 版本 | `2.56.1.windows.1` |
| Node.js 版本 | `v24.21.0` |
| 实验目录 | `E:\W02X-Git-Restore-Redo-Student` |
| 实验目录性质 | 全新独立目录，由学生本人创建 |

> 说明：以上 Git / Node 版本号来自学生本人实验记录（B 级：用户提供记录，AI 未直接观察该终端会话）；原始 `git --version` / `node --version` 的逐字输出未单独另存 raw 文件。

## 2. 整理时只读复核（AI 直接观测，2026-12-23）

以下为 WorkBuddy 在实验目录内执行只读查询所得实际输出：

```text
git --version    -> git version 2.55.0.windows.3
node --version   -> v22.23.4
git branch --show-current -> main
git rev-parse HEAD -> fee602d8394e81b8ca1fd612074346c127f776d5
git remote -v    -> （空，无远程）
git ls-files     -> pet_age.js
git status --short -uall -> （空，工作区干净）
```

**版本差异登记（待学生确认）**：学生本人记录为 Git `2.56.1.windows.1`、Node `v24.21.0`；AI 只读环境观察到 Git `2.55.0.windows.3`、Node `v22.23.4`。两者不一致，可能因不同终端加载了不同安装路径，**未核实原因**；报告以学生本人记录作为实验环境值，并将此差异列为证据限制，不擅自改写任一方。

## 3. 实验目录与隔离边界

- 实验目录路径：`E:\W02X-Git-Restore-Redo-Student`
- 目录内容（整理前只读观察）：仅 `.git/` 目录与 `pet_age.js`（291 字节，17 行）；随后新增 `evidence/` 目录与本报告文档，不改动 `pet_age.js`。
- 独立 Git 仓库：存在 `.git/`，分支 `main`，无远程（`git remote -v` 为空），说明这是独立本地实验，不连接课程仓库或任何远程。
- 隔离确认：本次实验未使用、未修改以下目录：
  - `E:\W02-Git-Restore-Deletion-Lab`（旧实验 B，AI 执行）
  - `E:\human-ai-programming-labs`（课程仓库）
  - `E:\Pethome-GitHub`、`E:\Pethome-Course-Work`（PetHome）
  - `E:\client`、`E:\server`
- 与课程仓库关系：本目录位于课程仓库工作树之外，不属于 `human-ai-programming-labs` 的文件。

## 4. 证据等级与限制

- 环境版本记录：**B 级**（学生本人提供的执行记录，AI 未直接观察其终端）；其中 AI 只读查询结果（当前分支、HEAD、远程、跟踪文件、干净状态）为整理时实测（A 级，仅证明整理时仓库状态）。
- 限制：无 raw 终端日志、无截图；版本差异未核实。
