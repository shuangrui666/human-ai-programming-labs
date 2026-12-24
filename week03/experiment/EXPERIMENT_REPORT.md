# 第 3 周终端微实验报告：并发推送冲突碰撞（人机协作模拟）

> **性质声明（不得删除）**：本实验为 **人机协作模拟** —— A 端＝**学生本人**，B 端＝**AI 协作代理**，**不是真实两名学生结对参与**，也没有第二名真实学生身份。每条命令均如实标注实际执行者，A/B 端不得互相冒写。
>
> **记录状态**：核心技术操作与核验已完成；学生本人逐条 PowerShell 原始回显（含 `git push origin main` 成功回显与 W03-06 五项核查命令）已补录归档于 [`../evidence/W03-04-a-push.md`](../evidence/W03-04-a-push.md) 与 [`../evidence/W03-06-student-remote-check.md`](../evidence/W03-06-student-remote-check.md)（A 级学生本人终端原始记录）；原始记录未单独输出 `$LASTEXITCODE`，相关条目保留 `exit=NA`，**不补造退出码**；学生本人对 AI 冲突整合策略的审查确认已记录于 [`../evidence/W03-07-conflict-analysis.md`](../evidence/W03-07-conflict-analysis.md) §4。

---

## 1. 实验目标与课程要求

- 官方主题：第 3 周「为什么已经有版本工具，还要创造 Git？」（U2，官网版本 `2026.09.20-r1 · 课程组审阅稿`）
- 官网微实验：并发推送冲突碰撞 —— 克隆同一远程仓库，分别修改同一文件元数据并先后推送到 `main`，后推送者遭遇 `[rejected - non-fast-forward]`，学习查看远程状态并排查原因。
- 本实验目标：在隔离的本地 bare 远程仓库上真实复现分叉与拒推，使用 `git fetch` + 正常 `git merge` 整合双方独立提交，保留完整证据并区分学生本人与 AI 的执行主体。
- AI 参与控制面落实方式：学生本人已在 A 端亲自完成远程配置与分支指针只读核查（对应 [`../evidence/W03-06-student-remote-check.md`](../evidence/W03-06-student-remote-check.md)）；AI 仅辅助分析拒推原因。学生本人逐条原始回显已归档（`W03-04`、`W03-06`）；学生本人已审查最终文件内容，理解并认可「保留 A、B 两端各自字段 + 通过双父 Merge Commit 整合双方历史」的方案（`W03-07` §4）。冲突解决命令由 AI 协作代理执行，不记为学生本人执行。

## 2. 环境与前置条件

| 项目 | 实测值 | 采集命令与证据 |
|---|---|---|
| 日期与时间 | 2026-12-23 18:05–18:30 -0800 | [`../evidence/W03-01-environment.md`](../evidence/W03-01-environment.md)、[`../evidence/W03-10-command-log.md`](../evidence/W03-10-command-log.md) |
| 操作系统 / Shell | Windows（`win32`）；学生端为 PowerShell，AI 端为 Git Bash | 用户任务说明 + `W03-01` |
| Git 版本 | `git version 2.55.0.windows.3` | `git --version` → `W03-01` |
| 身份配置（不含私人邮箱全文） | `user.name = shuangrui`；`user.email` 已脱敏为 `[REDACTED_LOCAL_PART]@126.com`（沿用既有全局配置，未新建第二套身份） | `git config --get user.name` / `user.email` → `W03-01` |
| `core.autocrlf` | `true` | `git config --get core.autocrlf` → `W03-01` |
| 测试远程仓库地址与类型 | 本地 bare Git 仓库 `E:/human-ai-programming-labs/week03/experiment/w03-collab-lab/remote.git`（不联网、不推送课程仓库 `main`、不使用 PetHome 目录） | `git init --bare -b main` → `W03-02` |
| A 端目录 / B 端目录 | `.../w03-collab-lab/a-student`（学生本人）/ `.../w03-collab-lab/b-ai`（AI 协作代理）；均由同一远程克隆，另有 `bootstrap/` 仅用于建立基线 | `git clone` → `W03-02` |
| 共同基线提交哈希 | `27a84047e35616e17b358e652f32c5c7dd3572cd` | `git rev-parse HEAD` → [`../evidence/W03-03-common-baseline.md`](../evidence/W03-03-common-baseline.md) |

## 3. 实验方案与实际执行分工

- 双端方案概述：见 [`README.md`](README.md) 与 [`A-STUDENT-INSTRUCTIONS.md`](A-STUDENT-INSTRUCTIONS.md)。两端从同一 bare 远程克隆，共同基线 `27a8404` 的 `metadata.txt` 含 `a_field=unset`、`b_field=unset`；A 端改 `a_field`、B 端改 `b_field`，A 先推送、B 后推送触发拒推。
- 执行主体逐条登记：

| 端 | 参与者 | 实际执行的命令范围 | 是否由本人亲自在终端核查远程配置与分支指针 |
|---|---|---|---|
| A | **学生本人** | 在 `a-student` 修改 `metadata.txt`、`git diff`、`git add -- metadata.txt`、`git diff --cached`、`git commit`、推送与 `git ls-remote` 核验；提交 `7f4fe9bd45603a6ffc730a1787cafd684ebf7085`；并执行 W03-06 只读核查（命令见 `W03-04` / `W03-06`） | **是**（学生本人 PowerShell 原始输出已归档于 `W03-04`、`W03-06`；AI 未代执行 A 端 `git fetch`/`git push`） |
| B | **AI 协作代理** | 环境准备、共同基线建立、两端克隆、B 端提交 `8c849ad`、拒推、`git fetch`、差异分析、`git merge --no-ff`、冲突解决、整合提交 `5320159`、正常推送与一致性核验 | 不适用（AI 端）；辅助分析拒推原因，见 `W03-07` |

> 证据等级口径：A 级＝可逐字核对的原始终端输出（学生本人终端原始记录或 AI 直接观测），退出码以原始记录为准；B 级＝用户转述的学生真实操作、AI 未直接观测且无原始回显；原始记录未单独输出 `$LASTEXITCODE` 时，退出码字段保留 `exit=NA`，**不得补造退出码，也不得把 `exit=NA` 标为 A 级实测退出码**。

## 4. 操作步骤与真实终端记录

> 逐条总表与退出码见 [`../evidence/W03-10-command-log.md`](../evidence/W03-10-command-log.md)。下列为关键节点摘要。

| # | 执行端 | 实际执行者 | 命令 | 退出码 | 关键输出 / 摘要 | 证据文件 |
|---|---|---|---|---|---|---|
| 1 | 环境准备 | AI | `git init --bare -b main`、`git init -b main`、基线 `commit` / `push -u origin main` | 0 | 共同基线 `27a8404`；`* [new branch] main -> main` | `W03-02`、`W03-03` |
| 2 | A/B 克隆 | AI（环境准备） | `git clone ".../remote.git" ".../a-student"`；`git clone ".../remote.git" ".../b-ai"` | 0 | 两端 `done.`，HEAD 均为 `27a8404` | `W03-02`、`W03-03` |
| 3 | B | **AI 协作代理** | 修改 `metadata.txt` 的 `b_field=B-AI-agent`；`git diff`、`git add`、`git commit` | 0 | 提交 `8c849adb3e7b23086d657c430d5f3fb74da8b40d`；未推送 | `W03-11` |
| 4 | A | **学生本人** | 修改 `a_field=A-student`；`git diff` / `git add` / `git diff --cached` / `git commit` / `git push origin main` | **exit=NA**（原始记录未单独输出 `$LASTEXITCODE`；PowerShell 原始回显已归档） | 提交 `7f4fe9bd45603a6ffc730a1787cafd684ebf7085`；`git push origin main` 成功回显 `27a8404..7f4fe9b  main -> main` 与随后 `git ls-remote` 核验均为 A 级学生本人终端原始记录 | `W03-04` |
| 5 | B | **AI 协作代理** | `git push origin main` | **1** | `! [rejected] main -> main (fetch first)`；真实 non-fast-forward 拒推 | `W03-05` |
| 6 | B | **AI 协作代理** | `git fetch origin` | 0 | `27a8404..7f4fe9b  main -> origin/main` | `W03-08` |
| 7 | B | **AI 协作代理** | `git log --oneline --graph --decorate --all`、`git diff`、`git merge-base`、`git show` | 0 | 分叉点 `27a8404`；A 改 `a_field`、B 改 `b_field` | `W03-07`、`W03-08` |
| 8 | B | **AI 协作代理** | `git merge --no-ff origin/main -m "merge: integrate A student and B AI agent divergent commits"` | **1** | `CONFLICT (content): Merge conflict in metadata.txt`；`UU metadata.txt` | `W03-07`、`W03-08` |
| 9 | B | **AI 协作代理** | 解决冲突保留双方字段；`git add -- metadata.txt`、`git commit` | 0 | 双父整合提交 `5320159f629872d161148e8f8ac8efb3007218f2` | `W03-08` |
| 10 | B | **AI 协作代理** | `git push origin main` | 0 | `7f4fe9b..5320159  main -> main` | `W03-08` |
| 11 | A | **学生本人** | `git remote -v`、`git log`、`git branch -vv`、`git rev-parse HEAD`、`git ls-remote` | **exit=NA**（原始记录未单独输出 `$LASTEXITCODE`；PowerShell 原始回显已归档） | A 级学生本人终端原始回显：`origin/main = 7f4fe9b` 而远程实际 `main = 5320159`；按指令**未执行 A 端 `git fetch`**，保留该对比证据 | `W03-06` |
| 12 | B | **AI 协作代理** | `rev-parse`、`ls-remote`、`status --short`、`log --graph`、`cat metadata.txt` | 0 | B HEAD = `origin/main` = `ls-remote` = `5320159...`；工作区干净 | `W03-09` |

## 5. `[rejected - non-fast-forward]` 复现与原因分析

- **拒推发生在**：B 端（`b-ai`），由 **AI 协作代理**执行 `git push origin main`，退出码 `1`。
- **完整拒推输出（原文，见 [`W03-05-b-rejected.md`](../evidence/W03-05-b-rejected.md) §2）**：

```text
To E:/human-ai-programming-labs/week03/experiment/w03-collab-lab/remote.git
 ! [rejected]        main -> main (fetch first)
error: failed to push some refs to 'E:/human-ai-programming-labs/week03/experiment/w03-collab-lab/remote.git'
hint: Updates were rejected because the remote contains work that you do not
hint: have locally. This is usually caused by another repository pushing to
hint: the same ref. If you want to integrate the remote changes, use
hint: 'git pull' before pushing again.
hint: See the 'Note about fast-forwards' in 'git push --help' for details.

EXIT_CODE=1
```

> 本机 Git `2.55.0.windows.3` 对官网 `[rejected - non-fast-forward]` 的实际措辞即 `! [rejected] main -> main (fetch first)` 并指向 "Note about fast-forwards"；原文如实保留，未改写为旧版措辞。

- **远程配置与分支指针核查记录**：学生本人已在 A 端亲自核查（`W03-06`）；学生本人 PowerShell 五项命令原始回显已归档，AI 只读复核证实 A 端 `origin/main = 7f4fe9b`、远程实际 `main = 5320159`，且未替 A 端执行 `git fetch`。
- **提交分叉原因（A/B 两端各自新增了什么）**：`git merge-base` = `27a8404`；A 端 `27a8404` → `7f4fe9b`（`a_field=unset` → `a_field=A-student`），B 端 `27a8404` → `8c849ad`（`b_field=unset` → `b_field=B-AI-agent`）。远程 `main` 含 B 端本地缺失的 A 提交 `7f4fe9b`，不满足快进条件，故拒推。若用 `--force` 覆盖会丢弃学生本人成果 `7f4fe9b`。
- **AI 辅助分析内容与本人判断**：AI 写出原因分析、冲突机制与「禁止强推、采用正常 merge」建议（`W03-07` §1–§3）；**学生本人已审查最终文件内容并明确确认**（`W03-07` §4，学生原话：「理解并认可 AI 这次冲突解决方案——保留 A、B 两端各自修改的字段，再通过 Merge Commit 整合双方历史。」）。冲突解决命令由 **AI 协作代理**执行，不记为学生亲自执行。

## 6. 远程同步与复验

- **同步策略**：`git fetch origin` + `git merge --no-ff origin/main` + 手工解决冲突 + 正常 `git push origin main`。理由：不使用 force push / reset 覆盖 / rebase 改写已有提交，保留 A、B 两条独立父提交。
- **merge 时真实发生的内容冲突**（见 [`W03-08-fetch-sync.md`](../evidence/W03-08-fetch-sync.md) §3）：

```text
Auto-merging metadata.txt
CONFLICT (content): Merge conflict in metadata.txt
Automatic merge failed; fix conflicts and then commit the result.
EXIT_CODE=1

--- AFTER MERGE: STATUS ---
UU metadata.txt
```

冲突原文（A、B 修改 `metadata.txt` 相邻的第 3、4 行，三路合并 hunk 上下文重叠）：

```text
version=1.0
baseline=common
<<<<<<< HEAD
a_field=unset
b_field=B-AI-agent
=======
a_field=A-student
b_field=unset
>>>>>>> origin/main
```

- **保留双方字段并生成双父提交**：手工将上述冲突块解析为 `a_field=A-student` 与 `b_field=B-AI-agent` 并存，`git add -- metadata.txt` 后提交 `5320159f629872d161148e8f8ac8efb3007218f2`；双父为 `8c849adb3e7b23086d657c430d5f3fb74da8b40d`（B）与 `7f4fe9bd45603a6ffc730a1787cafd684ebf7085`（A）。最终 `metadata.txt`：

```text
version=1.0
baseline=common
a_field=A-student
b_field=B-AI-agent
```

- **再次推送与远程一致性核验**（`W03-08`、`W03-09`）：`git push origin main` 返回 `7f4fe9b..5320159  main -> main`（EXIT_CODE=0）；B 端 HEAD = `origin/main` = `git ls-remote origin refs/heads/main` = `5320159f629872d161148e8f8ac8efb3007218f2`，B 端工作区干净。
- **最终提交图**（保留 A/B 双方独立提交与整合提交）：

```text
*   5320159 (HEAD -> main, origin/main, origin/HEAD) merge: resolve metadata.txt conflict keeping A student and B AI agent fields
|\  
| * 7f4fe9b feat(lab): set a_field for student side (A)
* | 8c849ad feat(lab): set b_field for AI agent side (B)
|/  
* 27a8404 chore(lab): create common baseline for week 03 human-AI simulation
```

- **A 端对拍现状**：A 端 `HEAD` 与 `origin/main` 均仍为 `7f4fe9b`，而远程实际 `main` 为 `5320159`；按本轮要求**未执行 A 端 `git fetch`**，该差异作为 `W03-06` 证据保留，不代表同步失败（B 端与远程已一致）。

## 7. 异常、失败与处理

| # | 现象 | 命令与退出码 | 原因分析 | 处理方式 | 证据 |
|---|---|---|---|---|---|
| 1 | 任务书曾误写「B 端 HEAD 应仍为共同基线」 | 只读核验（B 端 HEAD = `8c849ad`，父提交 `27a8404`） | B 端已在共同基线上产生未推送提交，表述歧义 | 按「不符即停止」要求暂停，用户确认更正预期后继续；未改任何提交 | `W03-10` §5 前序记录、`W03-11` |
| 2 | B 端推送被拒 | `git push origin main`，EXIT_CODE=1 | 远程含本地缺失的 A 提交 `7f4fe9b`，非快进 | 记录完整原始错误，执行 `git fetch origin` | `W03-05` |
| 3 | `metadata.txt` 合并内容冲突 | `git merge --no-ff origin/main`，EXIT_CODE=1 | 两端修改相邻行，hunk 重叠 | 手工保留双方字段，`git add` / `git commit` 生成双父提交 `5320159` | `W03-07`、`W03-08` |
| 4 | 学生 A 端逐条终端回显与 `git push` 本身回显曾暂时缺失（18:30 时点记录） | `exit=NA`（原始记录未单独输出 `$LASTEXITCODE`） | 18:30 时点本会话尚未收到学生 PowerShell 原始输出 | 当时不补造，以 B 级转述事实 + AI 只读复核 Git 对象交叉印证；**18:39 学生提供原始 PowerShell 输出并原样归档于 `W03-04`、`W03-06`**；退出码仍未单独记录，保留 `exit=NA` 不补造 | `W03-04`、`W03-06` |

## 8. 验收结果

| 验收条件（见 [../README.md](../README.md) §4.2） | 结果 | 证据 |
|---|---|---|
| 双端克隆同一远程 | **通过**（克隆由 AI 环境准备执行，已如实标注） | `W03-02`、`W03-03`、[`W03-10-command-log.md`](../evidence/W03-10-command-log.md) |
| 先后推送触发拒推 | **通过**（B 端真实拒推，完整错误与 `exit=1` 已留存） | `W03-05`、`W03-08` |
| 原因分析与远程核查 | **通过**（AI 原因分析已完成；学生本人 W03-06 只读核查原始回显已归档；学生已在 `W03-07` §4 审查确认 AI 冲突整合策略） | `W03-06`、`W03-07` |
| 远程同步闭环 | **通过**（B 端与实验远程一致；A 端按指令不 fetch，保留 `origin/main` 对比证据） | `W03-08`、`W03-09`、`W03-06` |
| 执行主体真实披露 | **通过**（A 学生本人 / B AI 协作代理 / 环境准备 AI 三区分） | `W03-01`、`W03-04`、`W03-05`、`W03-06`、`W03-10` |
| 模拟性质声明 | **通过**（全篇与各证据均声明人机协作模拟） | 本文件开头、各证据 |
| 证据完整可复核 | **已归档**（A 端逐条 PowerShell 原始回显含 `git push` 成功回显、学生策略审查确认均已归档；原始记录未输出 `$LASTEXITCODE`，相关退出码保留 `exit=NA` 不补造） | `W03-04`、`W03-06`、`W03-07` |

> 教师评分与 A3 评分结果**未取得，不得声称通过**。

## 9. 结论与本周总结

- **分布式协作中的两条秩序**：本地历史完整（A、B 各自从 `27a8404` 独立演化）与远程统一秩序（单一 `refs/heads/main`）通过 `git fetch` 观察分歧、通过正常 merge 生成双父提交 `5320159` 汇合；强制覆盖只会抹掉一方成果。
- **人机协作模拟的真实性说明**：本次是 A＝学生本人、B＝AI 协作代理的**人机协作模拟**，**不是两名真实学生结对参与**；B 端身份沿用本机既有 Git 配置，未伪造第二名学生的身份或操作。学生本人负责 A 端提交/推送与 W03-06 远程核查，AI 负责环境准备、B 端全部终端操作与拒推分析，所有执行主体逐条如实登记。与官网「两人结对」要求的差异及合规差距如实保留。
- **下一步（待学生与 ChatGPT 验收后）**：A 端逐条原始终端输出与学生本人对整合策略的确认已归档；自选作品 `PRD.md` 与「三不原则」仍在 `E:\Pethome-Course-Work` 进行，不混入本微实验仓库；A 端按指令未执行 `git fetch`，`origin/main = 7f4fe9b` 与远程 `main = 5320159` 的对比证据保留；课程仓库 `week03` 尚未暂存/提交/推送；教师评分未取得。

---

> **证据等级口径**：A 级＝有可逐字核对的原始终端输出（学生本人终端原始记录或 AI 直接观测），退出码以原始记录为准；B 级＝用户提供或外部记录的真实输出、AI 未直接观测；C 级＝推导或自述。原始记录未单独输出 `$LASTEXITCODE` 时退出码保留 `exit=NA`，不得补造退出码，也不得将 `exit=NA` 标为 A 级实测退出码。
