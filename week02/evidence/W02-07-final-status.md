# W02-07 最终 Git 状态与未推送事实

证据等级：**A**（本文件所有命令与输出均由 AI 在本会话中亲自执行并观测，退出码均为 `0`）

对应报告章节：`week02/experiment/EXPERIMENT_REPORT.md` 第 9.3 节、第 13 章

---

## 0. 时点说明：本文件记录的是「恢复验收时点」，不是当前状态

标题里的「最终」指**恢复验收完成那一刻**的状态。下方第 1—8 节的全部命令与输出均为当时的原始记录，**原样保留、未作改写**，因此与当前仓库历史存在时点差，不得当作当前状态引用。

- 该时点位于基准提交 `427427e`（2026-12-18 23:57 提交）之后、文档提交 `d1d3931`（2026-12-19 02:23 提交）之前。
- 第 1 节与第 7 节的 `## main...origin/main [ahead 1]`、第 2 节的 `HEAD -> main` = `427427e`、第 7 节的 `?? week02/evidence/` 与 `?? week02/experiment/EXPERIMENT_REPORT.md`，都只是**当时的历史快照**，不是当前输出。

**后续事实（本文档写完之后发生；A 级，AI 执行只读命令实测）：**

- 第 7 节那两组未跟踪内容——报告 1 份加证据 7 份共 8 份第二周 Markdown——后来已由提交 `d1d3931 docs(week02): add Git recovery experiment report and evidence` 纳入本地仓库（该提交的文件清单为 8 个 `A`，无其他路径）。
- 当前 `HEAD` = `d1d39312a918387010d06366fc153174b0acda4e`；`git status --short --branch` 的分支行为 `## main...origin/main [ahead 2]`；远端 `origin/main` 仍为 `be67490b8fd39cdb5d5c45fa3c8823cba351512b`。
- 即本地领先远端 **2** 个提交（`427427e`、`d1d3931`），**两者都仍未推送**；全程未执行 `git push`，因此第 2 节「尚未上传 GitHub」的结论在当前时点依然成立。
- 本次文档修订与上述恢复验收记录分属两个不同时点：恢复验收时点的历史记录（本节以上各条以及第 1—8 节的原始终端输出）保持原样未改写；本次修订则另涉及**四个**文件——`W02-05-git-restore.md`、`W02-06-retest.md`、`W02-07-final-status.md`、`week02/experiment/EXPERIMENT_REPORT.md`。四者已执行 `git add` 暂存（`git status --short` 中索引列为 `M`、工作区列为空），**尚未 `git commit`，也未 `git push`**，提交时机与信息留给用户决定。

> 想知道**当前**状态，请重新执行 `git status --short --branch` 与 `git rev-parse HEAD refs/remotes/origin/main`，不要引用本文件的快照输出。

### 0.1 第二次时点说明：文档修订已提交，仍未推送

以下事实对应 2026-12-20 00:18:00 -0800 提交完成后的核查时点。上文第 19—21 行记录的是该次提交之前的状态，原文保留，仅在本节补充后续事实。

- 上文第 19、20 行中的 `HEAD = d1d3931`、`[ahead 2]` 和本地领先远端 2 个提交，均属于提交 `0b5508b` 之前的 T2 历史状态。
- 上文第 21 行中的「四者已执行 git add 暂存」「尚未 git commit」也属于 T2 历史状态。该段所记录的四文件修订后来由本次提交正式纳入版本库。
- 本次提交完整 SHA：`0b5508b33b02662115c01a7bf535862210205f33`，提交信息：`docs(week02): finalize experiment A recovery evidence`。
- 父提交：`d1d39312a918387010d06366fc153174b0acda4e`。
- AuthorDate 与 CommitDate：`2026-12-20 00:18:00 -0800`。
- 提交文件清单经 `git diff "HEAD^" HEAD --name-only` 核查，恰为 W02-05、W02-06、W02-07 和 `week02/experiment/EXPERIMENT_REPORT.md` 四个文件。
- 提交后核查时，`HEAD` 为 `0b5508b33b02662115c01a7bf535862210205f33`，`origin/main` 仍为 `be67490b8fd39cdb5d5c45fa3c8823cba351512b`，`git rev-list --count origin/main..HEAD` 为 `3`，分支状态为 `## main...origin/main [ahead 3]`。
- 提交后暂存区为空，已跟踪文件没有未提交修改；`week02/README.md` 和 `week02/w02x-git-restore-lab/` 仍未跟踪。
- 截至该次核查，未执行 `git push`，因此三个本地提交仍未推送。

---

## 1. 恢复验收时刻的工作区状态

`git restore` 与索引刷新完成后，工作区相对基准提交已无差异：

```text
E:\human-ai-programming-labs>git status --short --branch
## main...origin/main [ahead 1]
```

除分支状态行外**没有任何条目**：没有 ` M week02/experiment/main.py`，也没有 `??`。这说明第 40 行的错误改动已从工作区消失，且当时未产生其他未跟踪文件。

---

## 2. 基准提交（本地 HEAD，尚未推送）

```text
E:\human-ai-programming-labs>git log --oneline -3
427427e (HEAD -> main) feat(week02): add pet age classification baseline
be67490 (origin/main, origin/HEAD) fix(week01): validate lost-pet search input
ea52d7e docs(week01): finalize A1 report and runtime evidence
```

完整提交号：

```text
E:\human-ai-programming-labs>git rev-parse HEAD refs/remotes/origin/main
427427e5f377c081daca1efd327aa9238a5184fe
be67490b8fd39cdb5d5c45fa3c8823cba351512b
```

**未推送事实（必须明确）：**

- 本地 `main` = `427427e5f377c081daca1efd327aa9238a5184fe`
- 远端跟踪引用 `origin/main` = `be67490b8fd39cdb5d5c45fa3c8823cba351512b`
- 两者不相等，`git status` 因此报 `[ahead 1]`
- 结论：**`427427e feat(week02): add pet age classification baseline` 只存在于本地仓库，尚未上传 GitHub。** 本实验全程未执行 `git push`。

---

## 3. 差异检查全部为空

```text
E:\human-ai-programming-labs>git diff --stat -- week02/experiment/main.py
（无输出）

E:\human-ai-programming-labs>git diff --check
（无输出）
```

- `git diff --stat` 无输出：工作区与暂存区、暂存区与 HEAD 之间对该文件均无差异。
- `git diff --check` 无输出：没有空白错误告警。

（对比：错误态时 `git diff --stat` 为 `1 file changed, 1 insertion(+), 1 deletion(-)`，见 `W02-04-git-diff.md`。）

---

## 4. 机器可判定的验收判据：blob 哈希对拍

```text
E:\human-ai-programming-labs>git rev-parse 427427e:week02/experiment/main.py
465093bd39addd364f8e13dcde68bd3c133c7125

E:\human-ai-programming-labs>git hash-object -- week02/experiment/main.py
465093bd39addd364f8e13dcde68bd3c133c7125
```

两个值完全相同。工作区文件的 blob 哈希等于基准提交 `427427e` 中该路径的 blob，这是「代码内容已恢复到基准版本」的**内容级证明**，不依赖肉眼比对，也不依赖编辑器显示的行尾。

错误态时工作区 blob 为 `d973d52…`（`git diff` 头 `index 465093b..d973d52 100644`），与现在的 `465093b` 不同，可反证恢复确实发生过。

---

## 5. 行尾与字节数：恢复成功 ≠ 磁盘字节逐字节相同

```text
E:\human-ai-programming-labs>git ls-files --eol --stage -- week02/experiment/main.py
100644 465093bd39addd364f8e13dcde68bd3c133c7125 0       i/lf    w/crlf  attr/                   week02/experiment/main.py

E:\human-ai-programming-labs>git config --get core.autocrlf
true
```

字节统计（AI 用 Python 读取磁盘文件后计数）：

| 项目 | 磁盘工作区文件 | 版本库中的 blob |
|---|---:|---:|
| 字节数 | 2693 | 2607 |
| CR（`\r`）个数 | 86 | 0 |
| LF（`\n`）个数 | 86 | 86 |
| 行数 | 86 | 86 |

`2607 + 86 = 2693`，差额恰好是 86 个 CR，自洽。

含义：本仓库 `core.autocrlf=true` 且无 `.gitattributes`（`attr/` 为空），`git restore` 写出的工作区副本被转换为 CRLF（`w/crlf`），而版本库内仍是 LF（`i/lf`）。`git hash-object` 会先应用 clean 过滤器（CRLF→LF）再计算哈希，所以磁盘字节增加而 blob 哈希不变、`git status` 依旧干净。

**验收结论：判断恢复是否成功应使用 `git status` / `git diff` / blob 哈希，不要用磁盘字节数或编辑器的行尾显示。**

---

## 6. `__pycache__` 副作用产物（仍在磁盘，本轮未删）

`week02/experiment/__pycache__/main.cpython-314.pyc` 是此前执行 `python -m py_compile` 产生的编译缓存，仍在磁盘上。

- 仓库根 `.gitignore` 第 4、5 行分别为 `__pycache__/` 与 `*.py[cod]`，因此该目录被忽略，不会出现在 `git status` 中，也不影响第 1 节「工作区干净」的结论。
- 本轮任务明确禁止删除任何文件，AI **未删除**它，仅如实汇报其存在。

---

## 7. 整理文档之后新增的未跟踪文件

第 1 节的状态是**恢复验收时刻**的快照。本轮按要求在 `week02/` 内新建报告与证据文档后，工作区出现了两组未跟踪内容：

```text
E:\human-ai-programming-labs>git status --short --branch
## main...origin/main [ahead 1]
?? week02/evidence/
?? week02/experiment/EXPERIMENT_REPORT.md
```

要点：
- `week02/experiment/main.py` **没有** ` M` 标记 —— 新增文档没有触碰程序文件，代码内容仍是基准版本。
- 分支状态仍为 `[ahead 1]`，这些文档也**未执行 `git add` / `git commit`**，本轮零 Git 写操作。
- 因此最终事实是：`main.py` 已恢复到基准并已本地提交（`427427e`，未推送）；本周新增的报告与证据文档尚未纳入版本控制，等待用户自行决定提交时机与信息。

---

## 8. 后续动作（由用户决定，AI 不代为执行）

1. 若要把恢复实验的成果入库：`git add -- week02/evidence week02/experiment/EXPERIMENT_REPORT.md` 后单独提交。
2. 若要把 `427427e` 及后续提交上传 GitHub：`git push`；在此之前，任何文档都不得把该提交描述成「已上传」。
3. 若要清理编译缓存：`Remove-Item -Recurse .\week02\experiment\__pycache__`（注意路径中是 `\__pycache__`）。

以上任何一步都需用户明确授权后才会执行。
