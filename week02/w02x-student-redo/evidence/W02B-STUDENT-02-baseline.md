# W02B-STUDENT-02：初始化、暂存审查与基线提交证据

> **记录口径**：本文件根据本次对话中用户提供的终端原始输出整理，原始回显与说明性文字分别标注；未单独保存 raw 日志文件，不伪造 raw 输出。本阶段全部命令由**学生本人**在 `E:\W02X-Git-Restore-Redo-Student` 的 PowerShell 中执行；WorkBuddy 仅作只读核对与整理。

- **证据编号**：W02B-STUDENT-02
- **对应报告**：`../EXPERIMENT_REPORT_STUDENT.md` §4
- **执行端 / 实际执行者**：学生本人 Windows PowerShell / **学生本人**
- **日期**：2026-12-23

## 1. 操作步骤（学生本人实际执行，按顺序整理）

| # | 操作 | 说明（由学生提供记录整理） | 证据状态 |
|---|---|---|---|
| 1 | 创建独立实验目录 `E:\W02X-Git-Restore-Redo-Student` | 全新空目录，独立于课程仓库与旧实验目录 | 目录及独立 `.git` 经整理时只读确认存在 |
| 2 | 创建 `pet_age.js` | 写入 17 行基线代码：`classifyPetAge(age)`，含负数异常校验、`<1` 幼年、`<7` 成年、其余老年，并 `module.exports = { classifyPetAge };` | 文件经整理时只读确认，与 HEAD 内容一致 |
| 3 | `git init` | 初始化独立本地仓库，分支 `main` | 无逐字回显另存；仓库现状已只读确认（分支 `main`、无远程） |
| 4 | `git add pet_age.js` | 暂存基线文件（按路径显式暂存，非 `git add .`） | 无逐字回显另存；最终仅 `pet_age.js` 被跟踪 |
| 5 | `git diff --cached` | **学生本人审查待提交代码**（对应官网「逐行审查 diff 并确认提交意图」） | 无逐字回显另存；作为操作事实记录 |
| 6 | 第一次基线提交 | `git commit`，提交信息 `baseline: add pet age classification function`，得到 `fee602d8394e81b8ca1fd612074346c127f776d5` | 提交对象经整理时只读验证（见 §2） |

> 说明：以上第 1–5 项的命令回显与退出码未逐条保存，属本次重做的证据缺口；本文件不编造逐字输出或退出码。

## 2. 基线提交元数据（整理时只读核实，实际输出）

```text
$ git rev-parse HEAD
fee602d8394e81b8ca1fd612074346c127f776d5

$ git log --oneline --decorate -5
fee602d (HEAD -> main) baseline: add pet age classification function

$ git log -1 --format=fuller
commit fee602d8394e81b8ca1fd612074346c127f776d5
Author:     shuangrui <（邮箱略）>
AuthorDate: Wed Dec 23 20:01:53 2026 -0800
Commit:     shuangrui <（邮箱略）>
CommitDate: Wed Dec 23 20:01:53 2026 -0800

    baseline: add pet age classification function

$ git show-ref
fee602d8394e81b8ca1fd612074346c127f776d5 refs/heads/main

$ git ls-tree -r HEAD
100644 blob b5d5f645a4e6250761bd5453e11c4a1586f03e0e	pet_age.js

$ git ls-files
pet_age.js
```

说明：以上为 2026-12-23 整理时 WorkBuddy 在实验目录内的只读查询输出，证明基线提交哈希、提交说明、作者时间、单文件树与当前跟踪文件状态；其中 `Author` / `Commit` 行对邮箱做了从略处理。

## 3. 基线文件事实

- 文件名：`pet_age.js`（仓库根目录）
- 行数 / 工作区字节数：17 行 / 291 字节（UTF-8 带 BOM，行尾为 CRLF；Git HEAD blob 为 274 字节，`git diff HEAD` 为空，说明工作区内容与基线版本一致，规范化差异不影响内容）
- 核心函数：`classifyPetAge(age)`
  - `age < 0` → `throw new Error("Age cannot be negative")`
  - `age < 1` → 返回「幼年」
  - `age < 7` → 返回「成年」
  - 否则 → 返回「老年」
- 导出：`module.exports = { classifyPetAge };`

## 4. 边界声明

- 上述基线提交 `fee602d8394e81b8ca1fd612074346c127f776d5` 仅属于本独立仓库；**不是**课程仓库的提交，也**不是**旧实验 B 仓库的提交 `01651458d4a7655734e0f6f4444634584e4b8e25`。
- 本阶段没有 AI 代执行命令；整理时只读查询不改变仓库状态。
