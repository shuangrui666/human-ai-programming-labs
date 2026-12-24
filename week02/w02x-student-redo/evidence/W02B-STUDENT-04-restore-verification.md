# W02B-STUDENT-04：恢复后文件、Git 状态与提交证据

> **记录口径**：本文件根据本次对话中用户提供的终端原始输出整理，原始回显与说明性文字分别标注；未单独保存 raw 日志文件，不伪造 raw 输出。恢复操作由**学生本人**执行；本文件整理与整理时只读复核由 WorkBuddy 完成。

- **证据编号**：W02B-STUDENT-04
- **对应报告**：`../EXPERIMENT_REPORT_STUDENT.md` §7
- **执行端 / 实际执行者**：学生本人 Windows PowerShell / **学生本人**
- **日期**：2026-12-23

## 1. 恢复操作（学生本人执行，但终端回显缺失）

- 使用的命令（此前对话中已给出指导）：`git restore --worktree -- pet_age.js`
- 实际执行者：**学生本人**
- **重要：恢复命令的终端回显缺失**。学生本人没有单独贴出该命令的终端输出，因此：
  - 本文件**不包含**该命令的逐字回显，不声称保存了该命令的输出或退出码；
  - 该命令退出码记为 `exit=NA`（未记录，**不推断为 0**，也不得补造）；
  - 恢复是否成功，由恢复后文件内容检查、`git status --short` 输出为空以及后续 Node.js 测试（见 W02B-STUDENT-05）共同佐证，而非来自该命令回显。

## 2. 恢复后文件内容检查（学生本人执行）

- 恢复后学生本人查看 `pet_age.js` 内容，确认原核心函数 `classifyPetAge(age)` 完整恢复：包含负数年龄异常校验（`throw new Error("Age cannot be negative")`）、`age < 1` 幼年、`age < 7` 成年、其余老年，以及 `module.exports = { classifyPetAge };`。
- 该检查为**学生本人观察记录**（B 级：用户提供的执行记录，无逐字回显另存）。

## 3. 整理时只读复核（WorkBuddy 直接观测，2026-12-23）

以下为在实验目录内执行只读查询得到的实际结果：

```text
$ git status --short
（无输出）

$ git status --short -uall
（无输出）

$ git diff HEAD --stat
（无输出）

$ git rev-parse HEAD
fee602d8394e81b8ca1fd612074346c127f776d5

$ git branch --show-current
main

$ git log --oneline --decorate -5
fee602d (HEAD -> main) baseline: add pet age classification function
```

- 当前 `pet_age.js` 内容（只读读取核对）：17 行，与基线一致，`classifyPetAge` 完整，无残留 `module.exports = {};`。
- 说明：以上只读输出证明「整理时仓库工作区干净、HEAD 仍为 `fee602d`、文件内容已恢复」；但**不替代**恢复命令当时的回显（该项仍缺失）。

## 4. Git 状态与提交状态小结

| 项 | 结果 | 来源 |
|---|---|---|
| 恢复后 `git status --short` | 输出为空（工作区干净） | 学生本人记录；整理时只读复核一致 |
| 当前分支 | `main` | 整理时只读核实 |
| 当前 HEAD | `fee602d8394e81b8ca1fd612074346c127f776d5` | 学生本人记录；整理时只读核实一致 |
| 是否产生新提交 | 未产生（恢复只动工作区，不新增提交，HEAD 仍为基线） | 整理时只读核实 |
| 远程 | 无（`git remote -v` 为空） | 整理时只读核实 |
| 恢复命令回显 | **缺失，`exit=NA`，不补造** | 学生本人未提供该命令输出 |

## 5. 证据限制

- 恢复命令的逐字输出、退出码缺失（主要缺口）；
- 恢复后文件内容检查与 `git status --short` 的逐字回显未单独保存为 raw 文件，仅有执行事实记录与整理时只读状态佐证；
- 无截图。
