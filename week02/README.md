# 第二周 · 昨天还好好的，今天怎样找回？

> 本周总览。本文件只做**导航与边界声明**：任何命令、SHA、测试计数、证据等级，一律以各实验的报告与证据文件为准，本文件不作为证据。

---

## 1. 本周主题

本周的实验主题是一句很日常的话：**「昨天还好好的，今天怎样找回？」**

程序昨天还能跑出正确结果，今天改了几行、或者干脆被误删了一段，就跑不通了。靠聊天记录回忆「我原来写的是什么」是不可靠的，靠一份份手工另存的「最终版」文件更是不可靠的。本周要解决的就是这件事：**怎样在不靠记忆、不靠猜的前提下，把确定可靠的那个状态找回来。**

承载这个能力的是 Git 的几个基本概念：

- **快照与对象库**：`git commit` 保存的是文件内容的一个快照（blob）连同其父提交，而不是「改动前后的差异」。只要快照在，内容就能整体取回。
- **工作区 / 暂存区 / HEAD**：同一份文件同时存在于三个区域。改动落在工作区，`git add` 把它放进暂存区，`git commit` 才写进 HEAD 指向的提交。三个区域要分别检查、分别恢复，不能混为一谈。
- **原子提交**：一次提交只装一个语义完整的改动。提交粒度越清楚，出问题时可以退回去的那个点就越准确。
- **差异检查**：`git diff`（工作区 vs 暂存区）、`git diff --cached`（暂存区 vs HEAD）、`git diff HEAD`（工作区 vs HEAD）。恢复之前必须先看清「到底少了什么、多了什么」，否则恢复动作本身也是盲改。
- **安全恢复**：`git restore` 从指定快照（默认 HEAD）取回文件内容。它的价值不在命令本身，而在于**恢复前后各做一次可复核的比对**——恢复前确认差异，恢复后确认内容真的与基线一致。

一句话总结本周的结论：**能被可靠找回的前提，是当时已经把它提交进了 Git；同时属于未跟踪状态的副本，恢复帮不上忙。**

---

## 2. 实验结构：本周包含两个**不同**的实验

本周目录内有 **2 个彼此独立、来源不同、对象不同、恢复命令也不同**的实验。请勿合并叙述：

**任务来源区分（以官网 2026.09.20-r1 为准）**：**实验 B（W02-X）对应第 2 周老师指定的终端微实验**；**实验 A 是自拟补充实验**，不得冒充老师指定任务。官网第 2 周「自选作品建立第一个独立本地 Git 仓库、完成初始基线提交、建立 `.gitignore`」在本课程仓库内无证据，状态为**未证明**（按授权边界未核查自选作品目录）。

| | 实验 A | 实验 B（W02-X） |
|---|---|---|
| 任务来源 | **自拟补充实验**（非官网指定微实验） | **官网第 2 周指定终端微实验** |
| 主题 | 宠物年龄分类程序的**逻辑错误**找回 | **核心函数被误删**后的找回 |
| 被改坏的工件 | `experiment/main.py`（Python） | `w02x-git-restore-lab/src/pet_age.js`（Node.js） |
| 出错方式 | 修改年龄边界条件（`<` 改成 `<=`），代码仍能运行、只是结果错 | 整段核心函数被删掉 16 行，程序直接报错 |
| 恢复命令 | `git restore --source=HEAD -- week02/experiment/main.py` | `git restore --worktree -- src/pet_age.js` |
| 报告 | `experiment/EXPERIMENT_REPORT.md` | `w02x-git-restore-lab/EXPERIMENT_REPORT_W02X.md` |
| 证据目录 | `evidence/`（W02-01 ～ W02-07 共 7 份） | `w02x-git-restore-lab/evidence/`（W02X-01 ～ W02X-07 共 7 份 + `raw/` 6 份） |
| Git 历史 | 课程作业仓库内的历史 | **独立仓库**的历史，课程仓库内只是**归档副本**（见第 5 节） |

> 上表实验 B 指 §2.2 的旧 W02-X 记录（全部命令由 AI 执行）。2026-12-23 另新增**学生本人重做实验 B** 的独立记录，见 §2.3、§6.3；两者并列存放，不合并叙述，也不改写旧记录的执行主体。

### 2.1 实验 A：宠物年龄分类程序逻辑错误恢复（自拟补充实验）

- 相关工件：[experiment/main.py](experiment/main.py)、[experiment/EXPERIMENT_REPORT.md](experiment/EXPERIMENT_REPORT.md)、证据目录 [evidence/](evidence/)（`W02-01-baseline.md` ～ `W02-07-final-status.md` 共 7 份）。
- 实验路径：先提交一个已知正确的基线，再把年龄边界的比较条件改成 `<=` 来**模拟一次「AI 改完还能跑、但结果错了」的逻辑错误**；然后用 `git status`、`git diff` 定位这处改动，用 `git restore` 从基线取回文件，最后重新运行三个边界年龄确认结果恢复正常。
- **恢复命令如实记录为 `git restore --source=HEAD -- week02/experiment/main.py`**（见报告第 9.1 节与 `evidence/W02-05-git-restore.md`）。**本实验没有使用 `git restore --worktree`**，那是实验 B 的命令，两者不可互换叙述。
- 恢复的判据不只是「看起来对了」：报告第 9.3 节用 `git hash-object` 与工作区文件的 blob 哈希对拍，配合运行结果共同确认内容一致；报告第 9.4 节记录了在 `core.autocrlf=true` 下磁盘字节数变大但 blob 哈希仍与基线一致的现象——恢复的是 blob 语义，不是磁盘字节数。
- 报告第 9.2 节单列 `git status` 出现 `needs update`、需要 `git update-index --refresh` 才回到干净状态这一异常现象，未把它藏进结论里。

### 2.2 实验 B（W02-X）：核心函数误删恢复（官网第 2 周指定终端微实验）

- 相关工件：`w02x-git-restore-lab/` 目录 —— 源码 `w02x-git-restore-lab/src/pet_age.js`、测试 `w02x-git-restore-lab/tests/pet_age.test.js`、报告 [w02x-git-restore-lab/EXPERIMENT_REPORT_W02X.md](w02x-git-restore-lab/EXPERIMENT_REPORT_W02X.md)、证据 [w02x-git-restore-lab/evidence/](w02x-git-restore-lab/evidence/)（含 `raw/`）、来源说明 [w02x-git-restore-lab/GIT_PROVENANCE.md](w02x-git-restore-lab/GIT_PROVENANCE.md)。
- 实验路径：先用 `最终版_v1.js`、`最终版_v2_真的最终版.js`、`最终版_v3_最后修改.js` 三份手工副本演示**靠文件名编号管理版本的混乱**，再建立 Git 基线提交，随后**误删核心函数（16 行）**，用 `git diff` 系列看清删除范围，用 `git restore --worktree` 恢复，最后在恢复后跑 `node --test` 与命令行参数验证。
- 恢复后验证：报告第 8 节记录了 `node --test` 15/15 通过，以及正常 / 缺参 / 负数 / 非数字四种命令行输入的实际行为；`git diff --exit-code HEAD -- src/pet_age.js` 的退出码由 1 回到 0 被用作「内容与基线一致」的机械判据。
- **W02-X 的原始实验仓库是一个独立仓库（位于 `E:\W02-Git-Restore-Deletion-Lab`），课程仓库里的 `w02x-git-restore-lab/` 是逐文件复制的归档副本，不是 Git 历史迁移**：副本内没有 `.git`，课程仓库里也不存在 W02-X 的提交对象。详见 `w02x-git-restore-lab/GIT_PROVENANCE.md`。

### 2.3 学生本人重做实验 B（W02B-STUDENT，独立并列记录）

- 相关工件：`w02x-student-redo/` 目录 —— 本人报告 [w02x-student-redo/EXPERIMENT_REPORT_STUDENT.md](w02x-student-redo/EXPERIMENT_REPORT_STUDENT.md)、恢复后的源码 `w02x-student-redo/pet_age.js`、证据 [w02x-student-redo/evidence/](w02x-student-redo/evidence/)（`W02B-STUDENT-01` ～ `W02B-STUDENT-06` 共 6 份）。
- 性质与来源：这是**学生本人在新的独立实验目录 `E:\W02X-Git-Restore-Redo-Student`（独立仓库，分支 `main`，基线提交 `fee602d`）中亲自重新执行**第二周官方指定微实验 B 的记录，于 2026-12-23 以逐文件复制方式归档进课程仓库（不含 `.git`，源实验目录保留）。它与 §2.2 的旧 W02-X 记录（**全部命令由 AI 执行**）是两个独立记录：**旧记录原样保留、不改写执行主体；本人重做记录作为补齐控制面差距的材料并列存放，不覆盖、不替代旧记录**。
- 过程要点（以本人报告为准）：`git init` → 写入 `pet_age.js` → `git add pet_age.js` → `git diff --cached` 审查 → 基线提交 `fee602d` → 将文件替换为 `module.exports = {};` 制造核心函数 `classifyPetAge` 整段删除 → `git status` 确认未暂存修改 → `git diff -- pet_age.js` 确认删除范围 → `git restore --worktree -- pet_age.js` 恢复 → 检查文件内容 → `git status --short` 为空 → Node.js 四项功能测试（0.5 岁 / 3 岁 / 8 岁 / 负数）全部 PASS。
- **证据限制（如实保留，详见 §5 第 9 条）**：恢复命令 `git restore --worktree -- pet_age.js` 的终端回显与退出码**未单独保留（记 `exit=NA`）**；无独立 raw 终端日志文件、无截图、功能测试原始输出未落盘；测试仅覆盖 4 组输入。**本人重做已完成并归档，不等于教师评分通过。**

---

## 3. Git 知识点命令清单

下面是本周作为**课程知识点**要求掌握的命令。**「列出」不等于「两个实验都实际执行过」**，因此逐条标注实际归属：

| 命令 | 知识点层面 | 实验实际操作归属 |
|---|---|---|
| `git init` | 初始化仓库 | **仅实验 B**。实验 B 的独立仓库由此建立；实验 A 直接在已有课程仓库内进行，未执行 `git init` |
| `git status` | 查看工作区/暂存区状态 | 两个实验均实际使用（实验 A 见 `evidence/W02-05-git-restore.md`、`W02-07-final-status.md`；`W02-06-retest.md` 无 `git status` 记录；实验 B 见其报告第 5、7 节） |
| `git diff` | 差异检查 | 两个实验均实际使用。实验 A 区分 `git diff` / `git diff --cached` / `git diff HEAD` 三个比较对象；实验 B 另用 `git diff --stat` 与 `git diff --exit-code HEAD` |
| `git add` | 暂存改动 | **仅实验 B** 有逐字命令证据（单文件 `git add src/pet_age.js`，命令总账 #23）；实验 A 的基线提交 `427427e` 有 Git 对象佐证，但无 `git add` 逐字命令日志，且 `evidence/W02-04-git-diff.md` 明确记录错误改动未 `git add` |
| `git commit -m` | 原子提交 | 两个实验均实际使用（实验 A 基线提交 `427427e`；实验 B 独立仓库内唯一一条基线提交） |
| `git log --oneline` | 查看提交历史 | 两个实验均实际使用 |
| `git restore` | 从快照恢复文件 | **实验 A 实际使用**，形式为 `git restore --source=HEAD -- week02/experiment/main.py` |
| `git restore --worktree` | 显式指定恢复到工作区 | **仅实验 B 实际使用**（`git restore --worktree -- src/pet_age.js`）；实验 A 未使用该形式 |

补充边界：

- 两份报告里还出现了上表之外的命令，属实验过程中的核验手段，各自完整清单以报告为准——实验 A：`git diff --check`、`git show`、`git ls-files -s`、`git rev-parse`、`git hash-object`、`git update-index --refresh`、`git version`；实验 B：`git cat-file -p`、`git ls-tree`、`git rev-list --all --count`。
- `git checkout -- <path>` 在实验 A 中**只作为对比项列出，未执行**。
- 上表只说明「命令有没有在该实验里出现过、以什么形式出现」；**每条命令的执行主体与证据等级，一律看对应证据文件自身的标注**，不要从本表反推「都是 AI 亲自实测」。

---

## 4. AI 参与边界与执行主体（按原始记录分实验如实记载）

官网第 2 周「AI 参与控制面」要求：**AI 可协助审查差异并生成提交信息草稿，但学生必须逐行审查 `git diff` 并确认提交意图，禁止未经阅读直接无脑 `git commit -a`。** 两个实验的执行主体不同，不能合并叙述，也**不得把 AI 执行改写成学生本人执行**。

### 4.1 实验 A（自拟补充实验）

- **用户本人执行**：`git restore --source=HEAD -- week02/experiment/main.py` 与 `git update-index --refresh`（B 级，来自用户提供的实验记录，AI 未亲自执行也未观测过程；见 `experiment/EXPERIMENT_REPORT.md` 第 9.1–9.2 节、`evidence/W02-05-git-restore.md` 第 1–2 节）。基线提交 `427427e` 存在于课程仓库历史中，但无逐字执行日志。
- **AI 执行**：按用户明确指令执行了一次边界错误修改（`<` 改成 `<=`，见报告第 6.2 节），以及恢复后的全部只读核验命令（A 级，含 `git hash-object`、`git status`、`git diff`、三条边界/对照运行）。
- 未留存「学生逐行审查 `git diff` 后确认提交意图」的独立记录。

### 4.2 实验 B（W02-X，官网指定终端微实验）

- **全部终端命令、Git 写操作与恢复操作均由 AI 执行**：`w02x-git-restore-lab/EXPERIMENT_REPORT_W02X.md` 附录附.1 明确记载「**本次实验未产生 B 级证据（全部命令均由 AI 在终端执行）**」；`evidence/W02X-03-baseline-commit.md` 记「AI 在用户指定的独立实验仓库内逐条真实执行」；`evidence/W02X-05-git-restore.md` §5.1 记 AI 执行 `git restore --worktree -- src/pet_age.js`；`evidence/W02X-07-command-log.md` §8 记 3 次 Git 写操作（#19 `git init`、#23 `git add`、#26 `git commit`）与 1 次恢复（#45 `git restore --worktree`），§0.4 记 F-1～F-5（含唯一一次破坏性误删编辑 F-4）均由 AI 文件工具完成。
- **合规差距（如实保留，不粉饰）**：上述执行方式与官网第 2 周「学生必须逐行审查 `git diff` 并确认提交意图」的控制面存在冲突，且无学生本人执行或逐行审查的独立证据。本目录不将其改写为学生本人执行；若需弥合该差距，应由学生本人在新的隔离环境中按官方微实验重做并留存本人终端证据，作为「后补实测/重做」与原始实验并列，不覆盖原始记录。
- **本人重做（并列记录，2026-12-23 归档）**：`w02x-student-redo/` 记录的是**学生本人在独立仓库中亲自执行**的同一官方微实验 B（`E:\W02X-Git-Restore-Redo-Student`，基线 `fee602d`；事故形态与恢复命令同旧实验 B，但执行主体为学生本人）。AI 仅提供操作指引与文档整理，未代执行命令、未执行 Git 写操作。该记录**不改变上一段旧 W02-X 由 AI 执行的事实**，也不把旧记录改写成学生执行；它作为本人执行证据并列存放，是否满足官网 AI 参与控制面以教师判断为准，**不得据此声称合规差距已消除或教师已评分通过**。详见其报告第 9 节。
- 原始证据等级定义与统计口径以 `w02x-git-restore-lab/EXPERIMENT_REPORT_W02X.md` 及其证据文件为准。

### 4.3 口径订正实例（非「推断被源码推翻」）

两份报告均记录了口径/命令写法被实测订正的实例：实验 A 报告 §9.4 与第 11 章第 5 条说明 `core.autocrlf=true` 下磁盘字节数与 blob 语义的差异；实验 B 报告 §9.2、`evidence/W02X-06-post-restore-tests.md` §6.1.2，以及 `evidence/W02X-07-command-log.md`「订正痕迹（§2 / §4 / §6 / §8）」（L203）及其下「订正说明：§8 异常统计中 #2 的路径描述（2026-12-19 复核）」小节（L221）记录了命令写法与路径描述的订正。这些属于口径订正，不应笼统表述为「AI 推断被实测或源码推翻」。

---

## 5. 证据与限制（先读这一节再看结论）

1. **实验 A 与实验 B 是两个不同的实验**，被改坏的文件、语言、出错方式、恢复命令、Git 仓库都不同。任何跨实验的结论都不能互相借用。
2. **W02-X 的来源提交不属于课程仓库**：`01651458d4a7655734e0f6f4444634584e4b8e25` 是**来源仓库（独立实验仓库）的提交 SHA**，**不是课程仓库的提交**；课程仓库内 `w02x-git-restore-lab/` 里的内容对应的是它自己的归档提交，**不得把该 SHA 当作课程仓库的历史来引用**。详见 `w02x-git-restore-lab/GIT_PROVENANCE.md`。
3. **证据多为转录与事后整理，不是原始录屏**：两个实验的证据文件普遍是「执行方提供记录 → 逐字归档」的形式。凡此这类内容，证据文件自身标为 B 级（内容逐字来自用户提供的记录，但执行过程 AI 未亲自观测，记 `—`）。具体包括：
   - 实验 A：AI 未观测恢复动作本身（报告第 13 章第 2 条），`git restore` 与 `git update-index --refresh` 的输出来自用户提供的记录；`needs update` 的原始完整输出未保留（第 13 章第 3 条）；错误状态下的原始运行输出未保留，三例只有代码推导（第 13 章第 1 条）；**无截图证据**（第 13 章第 9 条）。
   - 实验 B：误删前的测试与命令行基准**未落盘到 `raw/`**，仅存于当时的会话记录；误删前的行尾形态未单独取证；`tests/` 全程未跟踪，缺少「已提交 tests/ 也能 restore」的对照组，该结论仅作推导；另有 14 条命令的退出码为 `exit=NA` 未参与统计；`systeminfo` 过滤命令超时未取得输出。详见其报告 §9.2「失败、异常与未完成事项（完整清单，不隐瞒）」中的「缺口 1～5」。
   - 另需注意：实验 B 报告附录含『附.5 路径标注勘误（归档核查后补记）』与末尾「订正痕迹（归档核查后补记，2026-12-23）」，`GIT_PROVENANCE.md` 第 7 节含两条 2026-12-20 的口径补记及 2026-12-23 核查记录，均属归档核查后的补记而非原始记录。
4. **各实验的完整限制以其报告为准**：实验 A 见 `experiment/EXPERIMENT_REPORT.md` 第 13 章「实验局限与反思」；实验 B 见 `w02x-git-restore-lab/EXPERIMENT_REPORT_W02X.md` 第 9 节（含 §9.2「失败、异常与未完成事项（完整清单，不隐瞒）」）。
5. **推送状态（2026-12-23 历史核查时点记录，不代表当前状态）**：2026-12-23 核查时分支 `main`，`HEAD = f17b73ab2d55d113577c05001c0496f37edc186b`，`origin/main = be67490b8fd39cdb5d5c45fa3c8823cba351512b`（`git ls-remote origin refs/heads/main` 一致），本地领先远端 **5** 个提交，均尚未推送；该时点之后五份文档修订已由 `1b78e35` 提交，本地领先增至 **6** 个提交；实验 A 报告第 12 章的 `[ahead 1]` 与第 13 章第 4 条的 `[ahead 2]` 均为各自历史时点的快照，**不代表当前状态**。在推送之前，本周的恢复能力完全依赖本地仓库，**不得描述成「已上传 GitHub」**。
6. **文档状态（2026-12-23 历史核查时点记录，不代表当前状态）**：W02-X 归档目录与 `GIT_PROVENANCE.md` 已由本地提交 `f17b73a` 纳入课程仓库（20 个文件）；2026-12-23 核查时暂存区仅有本文件 `week02/README.md`，尚未提交。此为历史时点状态，不代表当前暂存区或提交状态。
7. **未做的事**：本周没有测试「错误已进暂存区」「已提交到分支」「跨多文件」「涉及未跟踪新文件」等更复杂的恢复场景（实验 A 报告第 13 章第 5 条）；`main.py` 没有自动化测试，边界回归只能靠人工输入（第 13 章第 6 条）。
8. **本文件不作评分依据**：老师对本周的评分情况不在本文件记录范围内，本目录任何材料都**不得声称「老师已评分通过」**。
9. **学生本人重做实验 B 的证据限制（2026-12-23 归档时记录）**：`w02x-student-redo/` 的记录根据学生本人提供的终端执行记录整理成文，**不是原始录屏或 raw 日志**。主要缺口为：恢复命令 `git restore --worktree -- pet_age.js` 的终端回显与退出码未单独保存（记 `exit=NA`，未补造）；无独立 raw 终端日志文件与截图；基线相关命令未逐条保存退出码；四项 Node.js 功能测试结果仅以整理表格记录、原始输出未落盘，且未覆盖旧 W02-X 的 15 项自动化测试及其他输入类型；环境版本以学生本人提供的原始输出（Git `2.56.1.windows.1`、Node.js `v24.21.0`）为准。完整清单见 `w02x-student-redo/EXPERIMENT_REPORT_STUDENT.md` 第 10 节与 `w02x-student-redo/evidence/W02B-STUDENT-06-final-audit.md`。截至 2026-12-23 归档完成时，本目录归档副本与 README 索引修订尚未暂存、未提交、未推送。

---

## 6. 文件导航

以下链接均相对于本文件所在的 `week02/` 目录，全部指向实际存在的文件。

### 6.1 实验 A（宠物年龄分类逻辑错误恢复）

| 文件 | 说明 |
|---|---|
| [experiment/main.py](experiment/main.py) | 实验主体程序（宠物年龄分类），当前为已恢复的基线内容 |
| [experiment/EXPERIMENT_REPORT.md](experiment/EXPERIMENT_REPORT.md) | 实验 A 报告（13 章 + 证据索引附录） |
| [evidence/W02-01-baseline.md](evidence/W02-01-baseline.md) | 基线状态取证 |
| [evidence/W02-02-ai-error.md](evidence/W02-02-ai-error.md) | 引入边界条件错误 |
| [evidence/W02-03-error-test.md](evidence/W02-03-error-test.md) | 错误状态下的运行结果 |
| [evidence/W02-04-git-diff.md](evidence/W02-04-git-diff.md) | 差异检查 |
| [evidence/W02-05-git-restore.md](evidence/W02-05-git-restore.md) | 恢复过程（恢复命令的原始记录在此） |
| [evidence/W02-06-retest.md](evidence/W02-06-retest.md) | 恢复后重新运行验证 |
| [evidence/W02-07-final-status.md](evidence/W02-07-final-status.md) | 收尾仓库状态（含历史快照与当前状态的区别） |

> 注意基准目录：`experiment/EXPERIMENT_REPORT.md` 内部的证据链接写作 `../evidence/W02-0x-....md`，因为该报告位于 `experiment/` 子目录内；本 README 位于 `week02/`，故直接写 `evidence/...`。

### 6.2 实验 B（W02-X · 核心函数误删恢复，归档副本）

| 文件 | 说明 |
|---|---|
| [w02x-git-restore-lab/EXPERIMENT_REPORT_W02X.md](w02x-git-restore-lab/EXPERIMENT_REPORT_W02X.md) | 实验 B 报告（10 章 + 5 个附录，含证据缺口清单；末尾另附「订正痕迹（归档核查后补记，2026-12-23）」，含 §9.2 异常编号对应关系与执行主体口径订正，原始记录未改写） |
| [w02x-git-restore-lab/GIT_PROVENANCE.md](w02x-git-restore-lab/GIT_PROVENANCE.md) | 归档来源说明（非原始提交记录）：复制方式、来源仓库状态、19 个文件逐份 SHA256 |
| [w02x-git-restore-lab/src/pet_age.js](w02x-git-restore-lab/src/pet_age.js) | 被误删后恢复的核心源码 |
| [w02x-git-restore-lab/tests/pet_age.test.js](w02x-git-restore-lab/tests/pet_age.test.js) | 恢复后运行的测试（原仓库内始终未被跟踪） |
| [w02x-git-restore-lab/最终版_v1.js](w02x-git-restore-lab/最终版_v1.js) | 手工版本管理混乱的示例（非基线） |
| [w02x-git-restore-lab/最终版_v2_真的最终版.js](w02x-git-restore-lab/最终版_v2_真的最终版.js) | 同上（非基线） |
| [w02x-git-restore-lab/最终版_v3_最后修改.js](w02x-git-restore-lab/最终版_v3_最后修改.js) | 同上（非基线） |
| [w02x-git-restore-lab/evidence/W02X-01-environment.md](w02x-git-restore-lab/evidence/W02X-01-environment.md) | 环境与仓库前提 |
| [w02x-git-restore-lab/evidence/W02X-02-manual-version-chaos.md](w02x-git-restore-lab/evidence/W02X-02-manual-version-chaos.md) | 手工「最终版」混乱过程 |
| [w02x-git-restore-lab/evidence/W02X-03-baseline-commit.md](w02x-git-restore-lab/evidence/W02X-03-baseline-commit.md) | 基线提交 |
| [w02x-git-restore-lab/evidence/W02X-04-accidental-deletion.md](w02x-git-restore-lab/evidence/W02X-04-accidental-deletion.md) | 误删与差异检查 |
| [w02x-git-restore-lab/evidence/W02X-05-git-restore.md](w02x-git-restore-lab/evidence/W02X-05-git-restore.md) | `git restore --worktree` 恢复 |
| [w02x-git-restore-lab/evidence/W02X-06-post-restore-tests.md](w02x-git-restore-lab/evidence/W02X-06-post-restore-tests.md) | 恢复后测试与命令行验证 |
| [w02x-git-restore-lab/evidence/W02X-07-command-log.md](w02x-git-restore-lab/evidence/W02X-07-command-log.md) | 命令总账（含异常清单与统计口径） |
| [w02x-git-restore-lab/evidence/raw/W02X-04-node-test-after-deletion.txt](w02x-git-restore-lab/evidence/raw/W02X-04-node-test-after-deletion.txt) | 误删后测试原始输出 |
| [w02x-git-restore-lab/evidence/raw/W02X-06-node-test-after-restore.txt](w02x-git-restore-lab/evidence/raw/W02X-06-node-test-after-restore.txt) | 恢复后测试原始输出 |
| [w02x-git-restore-lab/evidence/raw/W02X-06-cli-normal.txt](w02x-git-restore-lab/evidence/raw/W02X-06-cli-normal.txt) | 恢复后命令行输出（正常输入） |
| [w02x-git-restore-lab/evidence/raw/W02X-06-cli-missing-args.txt](w02x-git-restore-lab/evidence/raw/W02X-06-cli-missing-args.txt) | 同上（缺参数） |
| [w02x-git-restore-lab/evidence/raw/W02X-06-cli-negative.txt](w02x-git-restore-lab/evidence/raw/W02X-06-cli-negative.txt) | 同上（负数） |
| [w02x-git-restore-lab/evidence/raw/W02X-06-cli-nonnumeric.txt](w02x-git-restore-lab/evidence/raw/W02X-06-cli-nonnumeric.txt) | 同上（非数字） |

> 归档副本内**没有 `.git` 目录**，其内容只能通过 `GIT_PROVENANCE.md` 溯源，不能在课程仓库里用 `git log` 追到 W02-X 的提交历史。

### 6.3 学生本人重做实验 B（W02B-STUDENT，独立并列记录）

以下链接相对于本文件所在的 `week02/` 目录：

| 文件 | 说明 |
|---|---|
| [w02x-student-redo/EXPERIMENT_REPORT_STUDENT.md](w02x-student-redo/EXPERIMENT_REPORT_STUDENT.md) | 学生本人重做报告（12 节；含证据缺口清单与 A2 对应说明，不构成评分结论） |
| [w02x-student-redo/pet_age.js](w02x-student-redo/pet_age.js) | 重做实验恢复后的核心源码（291 字节，对应基线提交 `fee602d`） |
| [w02x-student-redo/evidence/W02B-STUDENT-01-environment.md](w02x-student-redo/evidence/W02B-STUDENT-01-environment.md) | 实验环境与隔离目录证据 |
| [w02x-student-redo/evidence/W02B-STUDENT-02-baseline.md](w02x-student-redo/evidence/W02B-STUDENT-02-baseline.md) | 初始化、暂存审查与基线提交 `fee602d` |
| [w02x-student-redo/evidence/W02B-STUDENT-03-deletion-diff.md](w02x-student-redo/evidence/W02B-STUDENT-03-deletion-diff.md) | 误删与 `git diff` 差异审查 |
| [w02x-student-redo/evidence/W02B-STUDENT-04-restore-verification.md](w02x-student-redo/evidence/W02B-STUDENT-04-restore-verification.md) | 恢复后文件与 Git 状态核对（恢复命令回显缺失） |
| [w02x-student-redo/evidence/W02B-STUDENT-05-runtime-tests.md](w02x-student-redo/evidence/W02B-STUDENT-05-runtime-tests.md) | Node.js 四项功能测试结果 |
| [w02x-student-redo/evidence/W02B-STUDENT-06-final-audit.md](w02x-student-redo/evidence/W02B-STUDENT-06-final-audit.md) | 最终状态、证据限制与验收结论 |

> 本归档副本内**没有 `.git` 目录**；源实验目录 `E:\W02X-Git-Restore-Redo-Student` 及其 `.git` 仍保留在原位。报告内的 `evidence/...` 链接相对于 `w02x-student-redo/`，归档后保持可用。此记录与 §6.2 的旧 W02-X 记录（AI 执行）、§6.1 的实验 A（自拟补充实验）相互独立，**不得合并叙述或混用执行主体**。
