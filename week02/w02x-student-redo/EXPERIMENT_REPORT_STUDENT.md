# 第二周官方实验 B（W02-X）学生本人重做实验报告

> **性质声明（记录口径）**：本报告记录的是**学生本人亲自操作**的第二周官方指定终端微实验 B「Git 误删恢复」重做过程，实验目录为 `E:\W02X-Git-Restore-Redo-Student`（独立 Git 仓库，分支 `main`）。本报告由 WorkBuddy 根据本次对话中用户提供的终端原始输出整理，**关键操作均由学生本人执行，AI 未代执行任何命令，未补造终端输出、截图或退出码**。凡未取得逐字回显的内容，均在文中明确标注为证据缺口。

- **报告整理日期**：2026-12-23
- **实验目录**：`E:\W02X-Git-Restore-Redo-Student`
- **基线提交**：`fee602d8394e81b8ca1fd612074346c127f776d5`（`baseline: add pet age classification function`）
- **Git 版本（学生本人终端原始输出）**：`2.56.1.windows.1`
- **Node.js 版本（学生本人终端原始输出）**：`v24.21.0`

---

## 1. 实验目的与官方任务对应关系

- 本实验对应 **OpenKUB Human-AI Programming 第二周官方指定终端微实验 B（W02-X）**，主题为「**核心函数被误删后的找回**」：在独立 Git 仓库中建立正确基线后，通过删除源码中的核心函数制造事故，用 `git status` / `git diff` 确认删除范围，再用 `git restore --worktree` 从基线快照恢复文件，最后用功能测试验证恢复正确。
- 本次为**学生本人重新执行**的官方实验 B，用于以**本人亲自执行并留存的终端证据**补齐此前第二周实验 B 由 AI 执行造成的控制面合规差距。本次重做记录与原 W02-X 旧记录（AI 执行）并列，不覆盖、不改写旧记录。
- 官方第 2 周 AI 参与控制面要求：AI 可协助审查差异并生成提交信息草稿，但**学生必须逐行审查 `git diff` 并确认提交意图**。本次重做中，提交前有 `git diff --cached` 审查、恢复前有 `git diff -- pet_age.js` 审查，均由学生本人执行。

## 2. 实验环境

| 项 | 记录值 | 说明 |
|---|---|---|
| 操作系统 / 终端 | Windows / PowerShell | 学生本人终端；具体 PowerShell 窗口信息未单独记录 |
| Git | `2.56.1.windows.1` | 学生本人终端原始输出值（实验环境依据） |
| Node.js | `v24.21.0` | 学生本人终端原始输出值（实验环境依据） |
| 仓库位置 | `E:\W02X-Git-Restore-Redo-Student` | 独立目录、独立 Git 仓库 |
| 分支 | `main` | 无远程仓库（`git remote -v` 为空） |

> **整理环境版本说明**：本实验环境以**学生本人当时提供的 PowerShell 原始输出**为唯一依据：Git `2.56.1.windows.1`、Node.js `v24.21.0`。WorkBuddy 于 2026-12-23 整理时在本机只读读取到的 Git `2.55.0.windows.3`、Node.js `v22.23.4` 仅标注为**整理环境版本**（整理时所处环境的版本，可能因安装路径不同而与学生终端不同），不作为实验环境依据，也不再标注为「待学生本人确认」；另见第 10 节与 `evidence/W02B-STUDENT-06-final-audit.md`。

## 3. 实验目录和隔离边界

- 实验目录：`E:\W02X-Git-Restore-Redo-Student`，由学生本人新建，为**全新独立仓库**（`git init` 生成，分支 `main`，无任何远程）。
- 目录内仅 `pet_age.js` 一个被跟踪文件；本报告与 `evidence/` 文档为此次整理新增，不属于实验基线代码。
- 隔离边界：本重做**完全不使用**旧实验目录 `E:\W02-Git-Restore-Deletion-Lab`、课程仓库 `E:\human-ai-programming-labs`、PetHome（`E:\Pethome-GitHub`、`E:\Pethome-Course-Work`）与 `E:\client` / `E:\server`；上述目录本轮均未触碰。

## 4. 基线提交信息

- 提交哈希：`fee602d8394e81b8ca1fd612074346c127f776d5`
- 提交说明：`baseline: add pet age classification function`
- 作者 / 提交者：`shuangrui`（邮箱从略）；提交时间（Git 元数据）：`Wed Dec 23 20:01:53 2026 -0800`
- 父提交：无（根提交/初始提交）
- 基线文件：`pet_age.js`，共 **17 行**（工作区 291 字节；HEAD blob 274 字节，差异来自换行/编码规范化，见证据 02、06）
- 基线功能（按文件实际内容）：
  - 函数 `classifyPetAge(age)`，`age < 0` 时 `throw new Error("Age cannot be negative")`（负数年龄异常校验）；
  - `age < 1` 返回「幼年」；
  - `age < 7` 返回「成年」；
  - 其余（`age >= 7`）返回「老年」；
  - 文件末尾 `module.exports = { classifyPetAge };`。
- 提交过程（学生本人执行）：`git init` → 创建 `pet_age.js` → `git add pet_age.js` → `git diff --cached` 审查待提交代码 → 提交得到 `fee602d`。
- 提交后仅 `pet_age.js` 被跟踪；`evidence/` 与本报告为后续新增文档，不在基线提交中。

## 5. 误删事故及 `git diff` 分析

- **事故制造**（学生本人）：将 `pet_age.js` 内容替换为单行 `module.exports = {};`，使核心函数 `classifyPetAge` 被整段删除。程序导出对象为空，原本提供的年龄分类能力完全丢失。
- **状态确认**（学生本人）：`git status` 显示 `pet_age.js` 处于**已修改但未暂存**（working tree modified, not staged）状态——说明改动只发生在工作区，Git 快照（HEAD 与暂存区）仍保留完整基线。
- **差异审查**（学生本人）：`git diff -- pet_age.js` 显示原有核心函数（含负数校验、「幼年/成年/老年」分支及导出语句的完整实现）被删除，代之以 `module.exports = {};`。差异方向明确是「工作区相对基线少了核心实现」，恢复目标清晰。
- **说明**：本报告未保存该 `git diff` 的逐字终端原文（证据缺口见第 10 节）；上述差异内容为根据实际操作事实与基线文件内容整理的**说明性描述**，不是伪造的终端输出。事故形态的完整说明见 `evidence/W02B-STUDENT-03-deletion-diff.md`。

## 6. Git 恢复原理

- `git commit` 保存的是文件在提交时点的完整快照（blob），不是「差量」。只要基线提交 `fee602d` 存在，`pet_age.js` 的完整内容就能从对象库取回。
- 同一文件同时存在于工作区、暂存区（index）与 HEAD：本次误删只改了工作区，暂存区与 HEAD 仍指向完整基线，因此无需 `reset` 或重新提交，直接恢复工作区即可。
- `git restore --worktree -- pet_age.js` 的作用：从暂存区/HEAD 所指快照取回 `pet_age.js` 并覆盖工作区内容（`--worktree` 限定只动工作区、不动暂存区与分支历史）。
- 恢复的前提是文件**已被 Git 跟踪并提交过**；若核心函数从未纳入提交，则 `git restore` 无法找回——这正是旧手工「最终版」文件方式不可靠的原因。
- 恢复前后应做对照：恢复前用 `git diff` 看清删了什么，恢复后用 `git status` / 文件内容与功能测试确认恢复正确。

## 7. 恢复后状态验证

- 恢复操作：学生本人执行恢复，使用的命令为 `git restore --worktree -- pet_age.js`（此前对话中已给出该指导命令）。
- **重要证据缺口**：学生本人**没有单独贴出该恢复命令的终端回显**，因此本报告**不声称保存了该命令的终端输出或退出码**；该命令的回显与 `exit` 记为 `exit=NA`（未记录），不得补造。
- 恢复后检查（学生本人）：
  - 查看 `pet_age.js` 内容，确认 `classifyPetAge` 核心函数完整恢复（17 行基线内容，含负数校验、三档年龄分类、导出语句）。
  - 执行 `git status --short`，**输出为空**，说明工作区与 HEAD 一致，无残留修改、无未跟踪多余文件。
- 整理**开始前**只读复核（WorkBuddy，新建本报告与 `evidence/` 文档之前）：`git status --short -uall` 为空；`HEAD = fee602d8394e81b8ca1fd612074346c127f776d5`；`git diff HEAD --stat` 为空；当前 `pet_age.js` 与 HEAD 内容一致。整理后新建的 7 份 Markdown 文档（本报告与 `evidence/` 6 份）处于**未跟踪**状态（`git status --short -uall` 列出 7 项 `??`），已跟踪源码仍无未暂存修改，**不得将整理后的整体 Git 工作区表述为完全干净**。详见 `evidence/W02B-STUDENT-04-restore-verification.md` 与 `W02B-STUDENT-06-final-audit.md`。

## 8. Node.js 功能测试结果

学生本人执行 Node.js 功能测试，四项结果如下（测试由学生本人运行；未单独保存 raw 输出文件）：

| # | 输入 | 预期 | 实际结果 | 判定 |
|---|---|---|---|---|
| 1 | 0.5 岁 | 幼年 | 幼年 | PASS |
| 2 | 3 岁 | 成年 | 成年 | PASS |
| 3 | 8 岁 | 老年 | 老年 | PASS |
| 4 | 负数年龄（如 -1） | 抛出 `Age cannot be negative` 异常 | 抛出异常 | PASS |

- 四项全部 PASS，说明恢复后的函数在三个年龄档与负数校验路径上行为正确。
- **终端异常说明**：学生本人在操作过程中曾误将「预期输出文字」粘贴到 PowerShell，产生几条「……无法识别为 cmdlet、函数、脚本文件或可运行程序的名称」类报错。这些报错属于 **PowerShell 命令解析错误**（把说明文字当成命令输入），**不属于程序测试失败**，不纳入测试结果；测试结论以四项实际运行结果为准。

## 9. 本人执行与 AI 辅助的边界说明

### 9.1 本次本人重做（本报告对象）
- **学生本人执行**：创建独立实验目录；创建 `pet_age.js`；`git init`；`git add pet_age.js`；`git diff --cached` 审查；第一次基线提交（得到 `fee602d`）；将文件改为 `module.exports = {};` 制造误删；`git status` 确认未暂存修改；`git diff -- pet_age.js` 确认删除范围；执行恢复（`git restore --worktree -- pet_age.js`，回显未单独保留）；查看恢复后文件内容；`git status --short` 确认干净；运行 Node.js 四项功能测试。
- **AI 辅助**：此前对话中给出操作指引（包括恢复命令写法）；本报告由 WorkBuddy 依据学生本人提供的执行记录整理成文档。AI **未代替学生执行命令、未伪造终端输出、未修改源码、未执行任何 Git 写操作**。

### 9.2 与此前两类实验记录严格区分（不得合并叙述）

| 项 | 本次本人重做（本目录） | 旧实验 B（W02-X 旧记录） | 此前本人做的补充实验 A |
|---|---|---|---|
| 性质 | 第二周官方指定微实验 B 的**学生本人重做** | 第二周官方指定微实验 B 的**旧记录** | **自拟补充**实验（非官方指定微实验） |
| 目录 | `E:\W02X-Git-Restore-Redo-Student`（独立仓库） | `E:\W02-Git-Restore-Deletion-Lab`（独立仓库）；课程仓库 `week02/w02x-git-restore-lab/` 为归档副本 | 课程仓库 `week02/experiment/`（`main.py`，在课程仓库内进行） |
| 基线提交 | `fee602d8394e81b8ca1fd612074346c127f776d5` | `01651458d4a7655734e0f6f4444634584e4b8e25`（旧仓库唯一基线提交） | `427427e`（课程仓库内，逻辑错误恢复实验） |
| 事故形态 | 核心函数 `classifyPetAge` 被整体删除，替换为 `module.exports = {};` | 核心函数被删 16 行 | 年龄边界 `<` 改成 `<=` 的逻辑错误 |
| 执行主体 | **学生本人**（本人终端执行） | **全部命令由 AI 执行**（旧记录明确记载未产生 B 级证据、全部由 AI 在终端执行） | 恢复命令由用户本人执行，其余部分含 AI 参与 |
| 恢复命令 | `git restore --worktree -- pet_age.js`（回显缺失，见第 7、10 节） | `git restore --worktree -- src/pet_age.js`（AI 执行） | `git restore --source=HEAD -- week02/experiment/main.py`（学生执行，与 B 的命令不同，不可互换） |
| 证据状态 | 本目录报告 + 6 份证据文档（整理成文） | 旧目录与原归档记录，保留原文不改写 | 课程仓库第二周实验 A 报告及 W02-01～W02-07 证据 |

- **旧实验 B 的记录不得改写成学生本人执行**：旧 W02-X 报告与证据已如实标注「全部终端命令、Git 写操作与恢复操作均由 AI 执行」，该记录保持原样；本次重做仅作为**并列的本人执行记录**，不覆盖、不替代旧记录。

## 10. 证据缺口和限制

1. **恢复命令回显缺失（主要缺口）**：`git restore --worktree -- pet_age.js` 由学生本人执行成功并继续完成后续验证，但**该命令的终端输出与退出码未单独保存**；本报告记 `exit=NA`，明确不声称有该回显，不补造。
2. **无独立 raw 终端日志文件**：本次报告与证据文件均为根据本次对话中用户提供的终端原始输出整理而成；未创建任何 raw 日志文件，也未伪造 raw 日志。
3. **无截图证据**：未保存屏幕截图；报告内容来自学生本人终端执行记录与整理时只读复核。
4. **部分命令退出码未逐条记录**：除第 7 节所述恢复命令外，基线相关命令（`git init`、`git add`、`git diff --cached`、`git commit`）以执行事实和仓库最终状态（`fee602d` 提交对象、已跟踪源码与 HEAD 一致）为佐证，未逐条保存退出码。
5. **功能测试输出未落盘**：四项 Node.js 测试结果为 0.5/3/8/负数四项均 PASS，但测试的原始终端输出未作为独立文件保存。
6. **环境版本依据（已澄清）**：实验环境以**学生本人当时提供的 PowerShell 原始输出**为唯一依据（Git `2.56.1.windows.1`、Node.js `v24.21.0`）；WorkBuddy 整理时只读读取到的 Git `2.55.0.windows.3`、Node.js `v22.23.4` 仅标注为**整理环境版本**，不作为实验环境依据，不再列为「环境版本差异待确认」。
7. **测试覆盖范围有限**：本次重做仅验证了 4 组输入（0.5、3、8、负数），未包含旧 W02-X 设计的 15 项自动化测试（`tests/pet_age.test.js` 未纳入本次重做目录），也未测试非数字、缺参、字符串等其他输入。
8. **未取得教师评分**：本实验为课程作业的一部分，**不得声称老师已评分或一定会给分**；是否满足 A2 评分要求以教师判断为准。

## 11. 实验结论

1. 学生本人在全新隔离目录 `E:\W02X-Git-Restore-Redo-Student` 中，独立完成了第二周官方指定微实验 B 的完整流程：创建基线文件 → `git init` → `git add` → `git diff --cached` 审查 → 提交获得基线 `fee602d` → 将文件替换为 `module.exports = {};` 制造核心函数误删 → `git status` / `git diff -- pet_age.js` 确认删除范围 → 执行 `git restore --worktree -- pet_age.js` 恢复 → 检查文件内容完整 → `git status --short` 为空 → Node.js 四项功能测试全部 PASS。
2. 当前仓库状态：分支 `main`，`HEAD = fee602d8394e81b8ca1fd612074346c127f776d5`，无远程，仅 `pet_age.js` 在基线提交中被跟踪；**已跟踪源码无未暂存修改**（`git diff --stat` 为空、`pet_age.js` 内容与 HEAD 一致）。整理新增的本报告与 `evidence/` 6 份文档为**未跟踪文件**（未执行 `git add`），故 `git status --short -uall` 会列出这 7 项未跟踪文档，属预期状态，**不得将整个 Git 工作区表述为完全干净**。
3. 主线证据缺口为「恢复命令终端回显未单独保存」，已如实披露；其余缺口（无 raw 日志、无截图、部分命令退出码未逐条记录、测试覆盖有限）见第 10 节。环境版本以学生本人当时提供的 PowerShell 原始输出为准（Git `2.56.1.windows.1`、Node.js `v24.21.0`），整理时读取的 `2.55.0.windows.3` / `v22.23.4` 仅标注为整理环境版本，不作为实验环境依据，不列为待确认缺口。
4. 本次本人重做记录与旧 AI 执行的 W02-X 记录、此前本人执行的补充实验 A **严格区分并列**，不混写、不覆盖；本报告尚未归档进课程仓库，是否归档由学生本人后续决定。

## 12. 与第二周 A2 评分要求的对应关系

以下仅按仓库既有第二周 A2 收尾条目与官网第 2 周 AI 参与控制面做**对应说明**，不构成教师评分结论：

| 第二周 A2 相关要求 | 本次本人重做提供的对应证据 | 状态说明 |
|---|---|---|
| 学生本人补做官方实验（第二周 A2 收尾项，需在新的隔离环境中由学生本人按官方微实验重做并留存本人终端证据） | 本目录：独立仓库 `E:\W02X-Git-Restore-Redo-Student`、基线 `fee602d`、误删与恢复过程记录、报告与 6 份证据文件 | **已由学生本人完成重做并成文**；尚待学生本人确认及教师验收，且**恢复命令回显缺失**是已披露证据缺口 |
| 逐行审查 `git diff` 并确认提交意图（官网 AI 参与控制面） | 提交前 `git diff --cached` 审查后提交；事故后 `git diff -- pet_age.js` 确认删除范围后恢复 | 有对应操作事实记录；原始逐字回显未全部保存 |
| 合规差距说明（旧实验 B 由 AI 执行，与官网控制面冲突） | 旧记录（AI 执行）原样保留不改写；本次重做作为本人执行并列记录 | 差距通过「本人重做」弥合中，尚未经教师认定；课程仓库内相关说明是否更新由后续授权决定，本轮未改 |
| 文档修订、Git 推送等其他 A2 收尾项 | 不属本次重做范围 | 分别以课程仓库现有记录与授权流程为准，本报告不代替 |

> **声明**：教师评分与 A2 最终得分**未取得**，本报告及证据不得用于声称已通过或已得分。本目录文档为本地整理稿，**未自动归档、提交或推送到课程仓库**。

---

### 配套证据文件

- [`evidence/W02B-STUDENT-01-environment.md`](evidence/W02B-STUDENT-01-environment.md)：环境和实验目录证据
- [`evidence/W02B-STUDENT-02-baseline.md`](evidence/W02B-STUDENT-02-baseline.md)：初始化、暂存审查和基线提交证据
- [`evidence/W02B-STUDENT-03-deletion-diff.md`](evidence/W02B-STUDENT-03-deletion-diff.md)：误删和差异审查证据
- [`evidence/W02B-STUDENT-04-restore-verification.md`](evidence/W02B-STUDENT-04-restore-verification.md)：恢复后文件、Git 状态和提交证据（恢复命令回显缺失）
- [`evidence/W02B-STUDENT-05-runtime-tests.md`](evidence/W02B-STUDENT-05-runtime-tests.md)：Node.js 功能测试结果
- [`evidence/W02B-STUDENT-06-final-audit.md`](evidence/W02B-STUDENT-06-final-audit.md)：最终状态、证据限制和验收结论
