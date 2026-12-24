# 第 3 周证据清单与当前状态

> **状态声明**：终端微实验的核心技术操作已真实完成，本目录已归档 `W03-01`～`W03-11` 共 11 份证据文件；A 端学生本人逐条 PowerShell 原始回显（含 `git push origin main` 完整成功回显）已于 2026-12-23 18:39 补录归档，学生本人对 AI 整合分析的审查确认已记录于 `W03-07` §4。原始记录未单独输出 `$LASTEXITCODE`，相关条目保留 `exit=NA`，不得补造命令、输出、退出码或哈希。
>
> **性质声明**：终端微实验为 **人机协作模拟**（A＝学生本人，B＝AI 协作代理），不是真实两名学生参与。每份证据必须注明**命令的实际执行者**与**执行端**，不得互相冒写。

---

## 1. 终端微实验证据（归属本仓库 `week03/evidence/`）

| 编号 | 文件名 | 需收集的真实内容 | 执行端 / 执行者 | 当前状态 |
|---|---|---|---|---|
| W03-01 | `W03-01-environment.md` | 环境基线：`git --version`、`git config --get user.name`、`core.autocrlf`（身份邮箱脱敏）、操作系统与 Shell、测试远程仓库地址与类型 | 环境准备 / **AI**（清单原写「学生本人」，已按真实执行者登记） | **已归档**（A 级） |
| W03-02 | `W03-02-remote-setup.md` | 独立测试远程仓库建立过程；A、B 两端克隆目录与 `git clone` 输出；三目录隔离确认 | 环境准备 / **AI**（清单原写「A 端学生本人 / B 端 AI」，已按真实执行者登记） | **已归档**（A 级） |
| W03-03 | `W03-03-common-baseline.md` | 共同基线核验：两端 `git remote -v`、`git status`、`git rev-parse HEAD` | 环境准备 / **AI** | **已归档**（共同基线 `27a8404`） |
| W03-04 | `W03-04-a-push.md` | A 端修改同一文件元数据的 `git diff`、提交哈希、`git push origin main` 完整输出与退出码 | A 端 / **学生本人** | **已归档**（A 级学生本人 PowerShell 原始回显，含 `git push origin main` 成功回显与 `git ls-remote` 核验；原始记录未输出 `$LASTEXITCODE`，故 `exit=NA` 不补造；AI 只读复核另列附录） |
| W03-05 | `W03-05-b-rejected.md` | B 端 `git push origin main` 遭遇 `[rejected - non-fast-forward]` 的**完整原始输出与退出码** | B 端 / **AI 协作代理** | **已归档**（`! [rejected] main -> main (fetch first)`，`exit=1`） |
| W03-06 | `W03-06-student-remote-check.md` | **学生本人亲自**在终端核查远程配置与分支指针：`git remote -v`、`git log`、`git branch -vv`、`git rev-parse HEAD`、`git ls-remote` 的真实输出 | A 端 / **学生本人**（官网 AI 参与控制面要求） | **已归档**（A 级学生本人 PowerShell 原始回显含上述五项命令；原始记录未输出 `$LASTEXITCODE`，故 `exit=NA` 不补造；`origin/main = 7f4fe9b` vs 远程 `main = 5320159`，未执行 A 端 `git fetch`） |
| W03-07 | `W03-07-conflict-analysis.md` | AI 辅助分析拒推原因、merge 冲突机制与策略；本人审查与判断 | 分析：**AI 协作代理**；审查与策略确认：**学生本人** | **已归档**（AI 分析 + 学生本人审查确认：认可保留双方字段并通过双父 Merge Commit 整合历史；冲突解决命令由 AI 执行，见 §4） |
| W03-08 | `W03-08-fetch-sync.md` | `git fetch origin` 输出、`origin/main` 与本地 `main` 分叉证据、merge 冲突与解决、再次推送输出与退出码 | B 端 / **AI 协作代理** | **已归档**（`fetch`、真实内容冲突、双父整合提交 `5320159`、正常推送 `exit=0`） |
| W03-09 | `W03-09-final-consistency.md` | 同步闭环复验：`git ls-remote origin refs/heads/main`、B 端 `git rev-parse HEAD`、工作区 `git status` 与远程一致性对拍 | B 端 / **AI 协作代理** | **已归档**（B HEAD = `origin/main` = `ls-remote` = `5320159`）；A 端按指令未 `fetch`，对比证据保留 |
| W03-10 | `W03-10-command-log.md` | 逐条命令总表：序号、执行端、实际执行者、命令、时间、退出码、证据等级、对应证据文件；异常项以 `exit=NA` 标注 | 全部 | **已归档（历史时点快照：18:06 / 18:20 / 18:30）**（含与清单的执行者/编号差异登记；其中「待执行」「待补录」为对应时点状态，当前状态以本清单及各证据文件为准） |
| W03-11 | `W03-11-b-ai-prepared-commit.md` | B 端基于共同基线的预提交证据（清单外新增，按真实执行情况登记） | B 端 / **AI 协作代理** | **已归档**（提交 `8c849ad`） |

> 如实际步骤与上表不同，按**真实执行情况**编号归档，并在 `W03-10-command-log.md` 中登记差异，不得为了对齐清单而改写历史。

---

## 2. 自选作品（PetHome）侧的证据归属说明

以下证据**属于 `E:\Pethome-Course-Work` 的独立实践**，应保存在 PetHome 课程副本侧；**不得把 `PRD.md` 正文、PetHome 代码或 PetHome 的 Git 历史混入本课程微实验仓库 `E:\human-ai-programming-labs`**。本仓库如需提及，仅记录只读核实结论与指向说明。

| 需收集项 | 归属位置 | 当前状态 |
|---|---|---|
| PetHome 独立仓库与远程地址核实（含与官网「校内 GitLab」要求的差异确认） | `E:\Pethome-Course-Work`（只读核实结论可在本仓库 `week03/README.md` §3.2 引用） | 已完成 2026-12-23 只读核实；该副本已执行 `git remote remove origin`，**当前无远程**；校内 GitLab 远程未建立/待确认 |
| 初版 `PRD.md`（含用户、输入、输出、可观察验收条件） | `E:\Pethome-Course-Work\PRD.md` | 未编写 |
| 「三不原则」声明（本项目当前绝不做的三件事） | `E:\Pethome-Course-Work\PRD.md` | 未编写 |
| 远程仓库连通与首个远程提交证据 | `E:\Pethome-Course-Work` 的 Git 历史与终端记录 | 未执行 |
| 第 4 周 MVP 设计细化（课外学习） | `E:\Pethome-Course-Work` | 未执行 |

---

## 3. 取证与隐私要求

1. **逐字留存**：命令原文、实际输出、退出码、时间与哈希按真实返回记录；失败记录同样保留。
2. **证据等级**：A 级＝有可逐字核对的原始终端输出（学生本人终端原始记录或 AI 直接观测），来源明确、可逐字核对；B 级＝用户转述或外部记录、AI 未直接观测；C 级＝推导或自述。**证据等级与退出码记录分别判断**：证据等级依据原始输出是否完整、来源是否明确、是否能够逐字核对；退出码以是否实际捕获并保存为准。学生本人提供的完整、可逐字核对的原始 PowerShell 输出可评为 A 级；若原始记录未单独捕获退出码，则退出码标记 `exit=NA`。`exit=NA` 仅表示未单独记录退出码，不代表退出成功，也不得推断为 `exit=0`，更不得补造退出码。
3. **原始证据保护**：历史快照不回写、不删除；后续订正以追加「订正痕迹」方式记录。
4. **脱敏**：不提交密码、Token、私钥、真实个人隐私；个人邮箱如需脱敏，先在仓库外独立备份原始记录并校验 SHA256，再在公开版本标注「脱敏后的公开版本」。
5. **不伪造**：不声称教师已评分通过；不把人机协作模拟写成两名真实学生参与；不把 AI 执行写成学生本人执行。
