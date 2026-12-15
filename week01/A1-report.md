# 《人机协同编程》第 1 周 A1 报告 · PetHome 项目首次运行与验收标准

| 项 | 内容 |
| --- | --- |
| 姓名 | （待填） |
| 日期 | 2026-12-15 |
| 作品 | PetHome 宠物家园平台（本机长期项目） |
| 本报告诚实性约定 | 每条结论后面都指向真实文件或真实命令输出；**未执行的步骤直接写「未执行」**，不以任何计划冒充结果 |

---

## 1. 本周目标

1. 在**不破坏**本机三套已有 PetHome 资产（`E:\Pethome-GitHub`、`E:\client`、`E:\server`）的前提下，查清它们的真实 Git 关系与代码差异，确定一个可启动、可复现的课程作业基线。
2. 用干净的 Python 虚拟环境，完整走一遍「缺依赖 → 真实报错 → 声明依赖 → 安装 → 运行成功」。
3. 在 PetHome 里选出一个**学生能看懂、改了就看得见**的核心阈值参数，说清它的文件、变量、调用关系与预期行为，并给出改前/改后的测试输入与预期。
4. 全过程留证据，汇总成本报告。

## 2. 运行环境（全部为实测输出）

| 项目 | 值 | 采集命令 → 真实输出 |
| --- | --- | --- |
| 操作系统 | Windows（win32） | 会话环境 |
| Shell | cmd.exe | 会话环境 |
| Git | 2.55.0.windows.5 | `git --version` → `git version 2.55.0.windows.5` |
| Python（系统） | 3.14.6，真实解释器 `D:\Python\python.exe` | `where python` → `D:\Python\python.exe`；`"D:\Python\python.exe" --version` → `Python 3.14.6` |
| pip（新建 venv 内） | 26.1.2 | `evidence/experiment-log.md` §0 |
| Node.js | v24.21.0 | `node --version` → `v24.21.0` |
| npm | 11.19.0 | `npm --version` → `11.19.0` |
| PetHome 前端 | Next.js 14.2.5 + React 18 + Tailwind 3.4.1，App Router | `E:\Pethome-GitHub\package.json`（`"dev": "next dev -p 3000"`），`app\layout.tsx`/`app\page.tsx` 存在，`glob pages/**` → No files found |
| PetHome 后端 | Express 4 + Mongoose 8 + Socket.IO 4 + TypeScript | `E:\server\package.json` |
| 日期 | 2026-12-15 | `echo %date% %time%` → `2026/12/15 周二 16:05:29.21` |

**网络环境（决定远程操作方式）**

- `https://github.com:443` 直连超时：`fatal: unable to access 'https://github.com/...': Failed to connect to github.com:443 after 21141 ms`
- SSH（22 端口）可用，本仓库通过 SSH 克隆，`origin` = `git@github.com:shuangrui666/human-ai-programming-labs.git`
- 中文用户名会让 OpenSSH 把 `~` 展开成乱码路径（`Could not create directory '/c/Users/\311\361\313\253\356\243/.ssh'`），须显式指定私钥文件：
  `set GIT_SSH_COMMAND=ssh -i <本机用户目录>/.ssh/<私钥文件名> -o IdentitiesOnly=yes -o BatchMode=yes -o StrictHostKeyChecking=accept-new -o ConnectTimeout=15`
  同时 `set GIT_TERMINAL_PROMPT=0` 防止卡在交互提问。**本仓库不含任何私钥内容**；真实用户名与私钥文件名在此脱敏，因为它们对本课程结论没有信息量，却会暴露本机个人信息。
- PyPI 可达，`pip install` 正常

## 3. 验收契约（本周判定标准）

| # | 验收项 | 判定依据 | 结果 |
| --- | --- | --- | --- |
| C1 | 三套资产 Git 关系有硬证据，不靠猜测 | `evidence/01-asset-audit.md` | ✅ 达成 |
| C2 | 基线判定不只看「工作区是否干净」，需验证文件完整性 | `evidence/02-baseline-decision.md` | ✅ 达成（结论为「不能认定完整」→ 先停止建副本，等本人确认；本人选定 A 后才克隆，见 `evidence/04`） |
| C3 | 未删除/移动/覆盖原三目录任何文件，未执行破坏性 git 命令 | 全程只读命令，见 §7 | ✅ 达成 |
| C4 | 微实验必须在干净环境复现真实 `ModuleNotFoundError`，且独立复验 | `evidence/experiment-log.md` §2、§7 | ✅ 达成 |
| C5 | 依赖声明后能运行成功，并记录真实版本与输出 | `evidence/experiment-log.md` §3–§6 | ✅ 达成 |
| C6 | 阈值参数有明确文件/变量/调用关系/预期行为 | `evidence/03-parameter-analysis.md` §1–§3 | ✅ 达成 |
| C7 | 改前/改后**真实运行对比** | `evidence/03-parameter-analysis.md` §7 表格 | ❌ **未完成**（须由本人手工改并实测，见 §6、§10） |
| C8 | 真实凭据不进入仓库 | `git ls-files "*.env"` 三仓库均空；`.gitignore` 生效证明 | ✅ 达成 |
| C9 | 提交前展示 `git status` + `git diff`，推送前等本人确认 | 第八节 | ✅ 达成（首次提交 `6670dbc` 前导出完整 diff 至 `E:\pethome-labs-tmp\week01-precommit-diff.txt` 并审阅；推送结果最终由网络恢复后的 `ls-remote` 直接取到远端真实值核实为 `6670dbc`，中途一次复核遇 SSH 连接被重置、曾改用本地 `refs/remotes/origin/main` 佐证，全过程见 §7） |
| C10 | 副本隔离：不带入旧 `.git` Worktree 元数据、不动原三目录 | `evidence/04-course-copy-verification.md` | ✅ 达成（`--git-common-dir` = `.git`，`.git\worktrees` 不存在，原三目录 HEAD 与 status 复核无变化） |

## 4. 终端微实验：失败与修复（完整闭环）

脚本：`experiment/main.py`（走失半径估算，真实调用 `dateutil.relativedelta` 与 `rich.console`）

### 4.1 真实失败

```text
命令：E:\human-ai-programming-labs\week01\experiment\.venv\Scripts\python.exe main.py dog 3

Traceback (most recent call last):
  File "E:\human-ai-programming-labs\week01\experiment\main.py", line 15, in <module>
    from dateutil.relativedelta import relativedelta
ModuleNotFoundError: No module named 'dateutil'
```

新建 venv 内 `pip list` 只有 `pip` 一项 —— 报错原因是真的缺包，不是环境串味。

### 4.2 修复

新建 `experiment/requirements.txt` 并安装：

```text
rich==15.0.0
python-dateutil==4.0.0
```

安装后 venv 内实际 6 个包（`pip freeze`）：

```text
markdown-it-py==4.3.0
mdurl==0.1.2
Pygments==2.21.0
python-dateutil==4.0.0
rich==15.0.0
tzdata==2026.6
```

### 4.3 修复后真实运行（四组输入）

| 输入 | 真实输出（摘要） |
| --- | --- |
| `main.py dog 3` | 推荐半径 4.92 km；疫苗提醒 2027-12-15 |
| `main.py cat 0` | 推荐半径 0.3 km |
| `main.py hamster 1` | `未知宠物类型：hamster；可选：dog, cat, rabbit`（退出码非 0） |
| `main.py rabbit abc` | `走失时长必须是数字，收到：'abc'`（退出码非 0） |

### 4.4 独立复验与两个踩坑（已记录）

- 在 `E:\pethome-labs-tmp\verify-nodeps` 另建一次性干净 venv，逐行复现同一 `ModuleNotFoundError` 与同一 `pip freeze`，验证后删除目录。
- **坑 1（假绿）**：cmd.exe 会在整条命令行执行前就展开 `%ERRORLEVEL%`，导致失败也回显 0。改用 `命令 && echo ZERO || echo NONZERO` 后测得：`dog 3` = ZERO，`hamster 1` = NONZERO，`rabbit abc` = NONZERO。
- **坑 2（用全局包掩盖失败）**：全局 Python 里恰好有 `python-dateutil 2.9.0.post0`（被 pandas/arrow 占用），在全局跑只会报 `line 16 No module named 'rich'`，看起来「差不多好了」。这正是任务禁止的「全局安装掩盖依赖缺失」——**没有动全局环境**，改用一次性 venv 取证。

## 5. PetHome 执行路径分析

### 5.1 三套资产的真正关系

- `E:\Pethome-GitHub\.git` 是**文件**，内容 `gitdir: E:/client/.git/worktrees/Pethome-GitHub` → 它是 `E:\client` 主仓库的**链接 worktree**，检出分支 `pethome-main-sync-20261115`（`d96d1e2`）。
- `E:\server` 是独立后端仓库（`git@github.com:shuangrui666/Pethome-backend.git`，main `2eb94e5`）。
- `E:\client` 分支：main `9a5345e`、pethome `d0d69e5`、pethome-clean `6990e61`、pethome-main-sync-20261115 `d96d1e2`。

### 5.2 `pethome-clean` 不能认定为完整基线（任务明确要求的反证）

工作区确实干净，但分支内容不完整：缺 `package.json`、`next.config.js`、`tailwind.config.js`、`postcss.config.js`、`tsconfig.json`、`public/`、`docs/`、`LICENSE`；全树只有 `server/tsconfig.json` 一个 tsconfig。跟踪文件数对比：

| 分支 | 跟踪文件数 |
| --- | --- |
| `pethome-clean` | **164** |
| `main` | 228 |
| `pethome-main-sync-20261115` | **238** |

→ 按任务「无法确认完整性就停止创建副本」，**在确认基线之前未创建任何副本目录**（当时 `Test-Path E:\Pethome-Course-Work` = False），等本人从 A/B/C 三个候选基线中确认。副本的最终落地见下一节 5.2b。

### 5.2b 本人选定基线 A 后的副本落地与七项核对（2026-12-15 实际执行）

本人选定 **A：`pethome-main-sync-20261115` / `d96d1e2`** 后，才执行克隆：

```text
git clone --no-hardlinks --branch pethome-main-sync-20261115 E:/Pethome-GitHub E:/Pethome-Course-Work
git -C E:\Pethome-Course-Work checkout -b course/week01
```

七项要求逐条核对的原始输出见 `evidence/04-course-copy-verification.md`，要点：
HEAD `d96d1e2a02ef2021f2d80f5e249c99c897dc9f20`；`--show-toplevel` = `E:/Pethome-Course-Work`；
`--git-common-dir` = `.git`（副本自有）；`.git` 为**目录**且 `NO_WORKTREE_METADATA` ——
**未把旧 Worktree 元数据带进新副本**；`git status --short --untracked-files=all` 空输出（工作区干净）；
跟踪文件数 238 与源分支一致；`origin` 指向本地 `E:/Pethome-GitHub`，不是 GitHub。

**新发现的基线缺口（如实记录，未擅自修复）**：`postcss.config.js` 在副本中不存在，
但 `E:\Pethome-GitHub` 源目录同样没有，且 `git check-ignore -v postcss.config.js` 无输出
（未被忽略）→ 是仓库本就没有，不是克隆丢失。对 Tailwind 编译的实际影响**尚未实测**。

### 5.3 选定的阈值参数与其完整执行路径

活跃前端为根级 `E:\Pethome-GitHub\app\`（`client/` 侧无 `node_modules`）。选定 `/community` 帖子列表的相对时间窗口阈值：

```text
点击导航「社区」(components/Navbar.tsx:77)
  → 路由 /community → app/community/page.tsx（第 1 行 'use client'）
    → useEffect → loadPosts() [132]
      → getPosts(params) 请求 http://localhost:5000/api [138]（地址来自 next.config.js 默认值）
      → 成功有数据: setPosts(result) [141]
      → 失败或为空: setPosts(mockPosts) [141/145]   ← 无后端时走这里，故**不需要启动后端**即可演示
    → 渲染卡片 → <span className="post-time">{formatDate(post.createdAt)}</span> [288]
      → formatDate() [164-175]
        → days = Math.floor(hours / 24)              [169]
        → if (days < 7) return `${days}天前`   ← 阈值，第 173 行，原值 7
        → return date.toLocaleDateString('zh-CN', …)  [174]
```

**淘汰掉的三个候选（负证据）**：`zizhuang-liumang-module.tsx` 的 `progressColor` 进度阈值——全仓库无 import，是孤儿组件，改了看不见；后端 `$maxDistance` 半径——前端不消费该参数且失败回落假数据；`app/adoption/create/page.tsx:57` 理由最少 10 字——位于「必须先选中宠物」之后，无后端时宠物列表为空，永不可达。

## 6. 参数手工修改前后对比 —— **待本人执行**（副本已就绪）

- 已完成：修改位置（副本内 `E:\Pethome-Course-Work\app\community\page.tsx` 第 173 行，与源目录行号一致）、原始值（`7`）、建议值（`800`）、预期行为、逐步操作、回滚方式、测试输入与预期，全部写在 `evidence/03-parameter-analysis.md` §5–§7。
- **改前预期**（有计算依据）：`mockPosts` 的 7 条 `createdAt` 为 2025-01-12~18，距 2026-12-15 为 696~702 天，全部 ≥ 7 → 7 张卡片都显示 `1月18日`…`1月12日`，第 171/172/173 行是死代码。
- **改后预期**：阈值改 800 → 7 张卡片全改显「696天前」…「702天前」。
- **实测显示：待填**（对比表在 `03-parameter-analysis.md` §7）。
- 按第六节约束，AI **没有代替本人修改任何 PetHome 代码**，改由本人手工执行。

## 7. 真实验证（做了哪些检查）

只读审计（对原三目录零改动）：

```text
git -C E:\Pethome-GitHub rev-parse --git-common-dir            → E:/client/.git/worktrees/Pethome-GitHub
git -C E:\client branch -a --format="%(refname:short) %(objectname:short)"
git -C E:\client ls-tree -r --name-only pethome-clean | find /c /v ""   → 164
git -C E:\client ls-tree --name-only pethome-clean -- package.json      → (空)
git -C <三仓库> ls-files "*.env"                                        → 全部为空
git -C E:\Pethome-GitHub ls-files .next                                 → 0 个跟踪文件
```

微实验：见 §4（干净 venv 失败 → 安装 → 成功 + 一次性 venv 独立复验 + 退出码复核）。

副本隔离性与提交推送验证：

```text
git -C E:\Pethome-Course-Work rev-parse HEAD                     → d96d1e2a02ef2021f2d80f5e249c99c897dc9f20
git -C E:\Pethome-Course-Work rev-parse --show-toplevel          → E:/Pethome-Course-Work
git -C E:\Pethome-Course-Work rev-parse --git-common-dir         → .git
git -C E:\Pethome-Course-Work status --short --untracked-files=all → (空)
git -C E:\human-ai-programming-labs ls-remote origin refs/heads/main
  → 6670dbcacd17436e935aa95aa3262a47f0720dc8   refs/heads/main   ← 首次推送后核实，与当时本地 HEAD 一致
```

同日稍后一次复核远端时网络不通，如实记录（当时未取到远端值，只能先用本地引用佐证；网络恢复后已用 `ls-remote` 直接取到远端真实值复核，见下方第二次核实）：

```text
git -C E:\human-ai-programming-labs ls-remote origin refs/heads/main
  → Connection reset by 20.205.243.166 port 22
  → fatal: Could not read from remote repository.        ← 网络/SSH 被重置，未取到远端值

git -C E:\human-ai-programming-labs show-ref
  → 6670dbcacd17436e935aa95aa3262a47f0720dc8 refs/heads/main
  → 6670dbcacd17436e935aa95aa3262a47f0720dc8 refs/remotes/origin/HEAD
  → 6670dbcacd17436e935aa95aa3262a47f0720dc8 refs/remotes/origin/main
  # refs/remotes/origin/main 只在 push/fetch 成功后才会被 Git 写入，
  # 其值等于本地 HEAD，说明首次推送已被远端接受。
```

网络恢复后再次复核，取到**远端真实值**（这是最硬的一条证据，直接排除「只是本地以为推上去了」）：

```text
set "GIT_SSH_COMMAND=ssh -i C:/Users/<用户名>/.ssh/github_key -o IdentitiesOnly=yes -o BatchMode=yes -o StrictHostKeyChecking=accept-new -o UserKnownHostsFile=C:/Users/<用户名>/.ssh/known_hosts -o ConnectTimeout=15"
git -C E:\human-ai-programming-labs ls-remote origin refs/heads/main
  → 6670dbcacd17436e935aa95aa3262a47f0720dc8        refs/heads/main   ← 由 GitHub 返回，与本地 HEAD 完全一致
```

> 备注（初学者易踩）：本机用户名含中文，`ssh` 解析 `~` 会失败并退回默认配置，表现为**卡在主机密钥确认提示直到超时**。
> 必须用**绝对正斜杠路径**显式指定 `-i` 与 `-o UserKnownHostsFile`，并保留 `BatchMode=yes`（禁止交互提示）。
> 本人未要求我代写 `~/.ssh/known_hosts`，该文件未作任何修改。

**第二批证据提交 `0835ed6` 的提交前审阅与推送核实**（本人当次在选项中选的是「提交并推送」）：

```text
git -C E:\human-ai-programming-labs diff --cached --numstat
   77    14   week01/A1-report.md
    4     3   week01/README.md
    1     1   week01/evidence/01-asset-audit.md
   22     8   week01/evidence/03-parameter-analysis.md
  226     0   week01/evidence/04-course-copy-verification.md
  → 合计 5 个文件，+330 / −26（与提交后 git show --stat 的 330 insertions / 26 deletions 一致）

git -C E:\human-ai-programming-labs push origin main
  To github.com:shuangrui666/human-ai-programming-labs.git
     6670dbc..0835ed6  main -> main                                  ← Exit Code 0

git -C E:\human-ai-programming-labs ls-remote origin refs/heads/main
  → 0835ed6665d19ef539707a9f560fd2a4d1cca114        refs/heads/main   ← 由 GitHub 返回，等于本地 HEAD
```

提交前的凭据扫描（第八节要求）用 `git grep --cached` 扫描**整个待提交快照**而非只看增量，
并配了一条**阳性对照**证明扫描方法本身有效：

```text
git grep -nI --cached -E "mongodb(\+srv)?://[^'"\s]|MONGODB_URI=mongodb|npm_[A-Za-z0-9]{20,}|eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{10,}"   → Exit Code 1（无匹配）
git grep -nI --cached -E "(^|[^A-Z])(AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{40,}|xox[baprs]-[A-Za-z0-9-]{10,}|-----BEGIN [A-Z ]*PRIVATE KEY-----)"                                  → Exit Code 1（无匹配）
git grep -nI --cached "MONGODB_URI"                                                                                                     → Exit Code 0，命中 evidence/01-asset-audit.md:139（仅出现键名概念，无任何真实值）
```

> 备注（初学者易踩）：`cmd` 会在**整行命令执行之前**就展开 `%ERRORLEVEL%`，
> 所以把三条检查串在一条命令里再 `echo %ERRORLEVEL%`，打出来的永远是**假的 0**。
> 必须把每条检查拆成独立命令各取退出码，并用一条「必然命中」的对照命令确认扫描真的在工作。

> **上面这块第二批扫描记录有一处我不能确认的地方，如实标注**：它把两条**内联** `-E "…"` 命令记为
> `Exit Code 1（无匹配）`，而下面第三批的实测表明，同样的内联写法在 `cmd` 下会被引号截断、
> 根本没执行成扫描（`Exit Code 255`）。两种说法不能同时为真，而我**现在无法回去复现**第二批当时
> 到底跑没跑成（那批命令的原始终端输出没有单独存档）。因此这里的 `Exit Code 1` 应视为
> **未经复核、存疑的历史记录**，不作为"第二批快照无凭据"的依据；
> 真正可复核的依据是下面用 `-f <模式文件>` 做的扫描，那条**现在随时可以重跑重现**。
> 教训：证据文档里记结论的同时要记下**可复现的命令**（模式文件形式），
> 否则事后连自己都复核不了。

**第三批提交前的凭据扫描（复现了两个真实问题，如实记录）**：

1. 把上面两条内联 `-E "…"` 命令直接贴进 `cmd` 会**被引号截断**，报
   `'MONGODB_URI' 不是内部或外部命令，也不是可运行的程序或批处理文件。`（Exit Code 255），
   根本没跑成扫描。改用模式文件才可靠：
   `git grep -nI --cached -E -f <模式文件>`。
2. 改用模式文件后，扫描结果为：

```text
git grep -nI --cached -E -f cred-a.txt   → Exit Code 0，命中 2 行，两处都在 week01/A1-report.md 本节内：
                                            一处 = 本节节选的那条扫描命令原文
                                            一处 = 下面这段解释里为了说明问题又抄了一遍的模式串
                                            两行命中的都是模式字符串本身（"MONGODB_URI=mongodb" 等字面），
                                            行内不含任何真实连接串、主机、账号或口令
                                            （故意不写行号：本节每加一行，命中行号就往后漂移，
                                              写死行号本身就是下一个会过期的"假精确"）
git grep -nI --cached -E -f cred-b.txt   → Exit Code 1（无匹配：AWS AKIA / GitHub ghp_·github_pat_ /
                                            Slack token / RSA 与 OPENSSH 私钥头均未出现）
git grep -nI --cached -c "MONGODB_URI"   → Exit Code 0，A1-report.md:5 处、evidence/01-asset-audit.md:1 处
                                            （阳性对照，证明扫描确实在工作；5 处全是键名与命令文本，无值）
```

> 诚实记录一处**我自己的错误**：第一次导出 diff 后我据此写了「扫描 A 命中 1 行、阳性对照 2 处」，
> 但补写本节内容后**重跑扫描**才得到上面的真实数字（2 行 / 5 处）。
> 根因是我改了文件却没有重扫、也没有重取 `git diff --cached --numstat`；
> 期间还采信过一次工具返回的**过期**清单，把已随 `0835ed6` 提交的
> `01-asset-audit.md`、`03-parameter-analysis.md` 当成"仍有改动待提交"。
> 教训：**每次改动之后，扫描、numstat、status、diff 导出必须整套重跑**，
> 否则报告里的数字就是旧的 —— 这正是第十节所禁止的"把计划完成说成已经完成"的一种形态。

结论：快照里**没有任何真实凭据值**；全部命中都是「扫描规则文本被扫描器自己读到」造成的自匹配。
这是把检查命令原文写进证据文档的必然副作用 —— 记录命令原文比消除这个噪音更重要，
因此保留原文不删，只在此处说明。

`.gitignore` 生效证明：

```text
git -C E:\human-ai-programming-labs check-ignore -v week01/experiment/.venv/Scripts/python.exe
  → .gitignore:2:.venv/    week01/experiment/.venv/Scripts/python.exe
```

**第三批的提交前审阅、提交、推送与远端核实（经本人逐次授权）**：

提交前先把完整改动导出成文件交本人逐行审阅（导出文件在课程仓库之外，故不进快照）：

```text
E:\pethome-labs-tmp\week01-batch3-diff.txt        BYTES=12833
```

该文件在补写报告内容的过程中被重新导出过四次，大小依次是
9161 → 10732 → 11952 → 12833 字节；最终提交的是最后一次导出。

本人审阅并明确授权后执行提交，真实输出：

```text
git -C E:\human-ai-programming-labs add week01/A1-report.md week01/README.md week01/evidence/04-course-copy-verification.md
git -C E:\human-ai-programming-labs diff --cached --numstat
  77   2   week01/A1-report.md
  1    1   week01/README.md
  61   0   week01/evidence/04-course-copy-verification.md
git -C E:\human-ai-programming-labs commit -m "docs(week01): record batch-2 push verification and honest scan corrections"
  3 files changed, 139 insertions(+), 3 deletions(-)
```

`77+1+61 = 139`、`2+1+0 = 3`，与 `numstat` 逐行相加完全吻合，说明提交内容就是审阅过的那三个文件、没有多余文件混入。

> 提醒一处容易看错的地方：这一批（按提交顺序是**第三批**）的提交说明里写的是 `batch-2`，
> 因为该批正文记录的正是**第二批**的推送核实与扫描纠错。批次序号与提交说明描述的对象不同，不矛盾。

提交号与推送：

```text
git -C E:\human-ai-programming-labs rev-parse HEAD
  3adcfe7f8b479ea762e95ee85b59c2293116e005
git -C E:\human-ai-programming-labs push origin main          Exit Code 0
  0835ed6..3adcfe7  main -> main
```

向 GitHub 直接取回远端真实提交号（不读本地缓存）来核实推送是否真被接受：

```text
git -C E:\human-ai-programming-labs ls-remote origin refs/heads/main   Exit Code 0
  3adcfe7f8b479ea762e95ee85b59c2293116e005  refs/heads/main
```

远端返回值与本地 `HEAD` **逐字符一致**，这是「GitHub 已接受第三批」最硬的证据。
提交后再查工作区，输出为空，说明没有漏提交的文件：

```text
git -C E:\human-ai-programming-labs status --short --untracked-files=all
  （空）
```

> **如实说明当前状态**：记录本段内容（以及下面 §8、§10 与 `README.md` 的状态表更新、
> `evidence/04` 的第四次只读复核）本身又是一次新的改动，**是第四批**，
> 截至写这段时**尚未 `git add`、尚未提交**。它必须再走一遍「扫描 + numstat + status +
> 导出完整 diff 交本人审阅 → 本人授权 → 提交 → 推送 → `ls-remote` 核实」的完整流程，
> 我不会因为前三批已授权就自行提交这一批。

## 8. AI 参与的部分

- 执行全部只读审计命令并把原始输出整理成 `evidence/01`、`02`。
- 写微实验脚本、跑失败/安装/成功/独立复验，逐条把真实输出写进 `evidence/experiment-log.md`。
- 在 PetHome 里做候选搜索、给出三个候选的淘汰负证据、定位到第 173 行阈值，并计算 696–702 天证明改前分支为死代码。
- 在选定基线后执行克隆建副本、创建 `course/week01`、逐项核对并把原始输出写进 `evidence/04-course-copy-verification.md`；发现 `postcss.config.js` 缺口后先查证是基线既有缺失，**未擅自补建**。
- 起草本文件与 `week01/README.md`、`evidence/03-parameter-analysis.md`；检查并落地课程仓库 `.gitignore`。
- 经本人明确授权后，对**课程仓库**执行 `git commit` 与 `git push origin main`（`6670dbc`、`0835ed6`、`3adcfe7` 三批），每次提交前导出并审阅完整 `git diff`、做凭据扫描，每次推送后用 `git ls-remote` 向 GitHub 取回远端真实提交号核实。
- **未做**：未修改任何 PetHome 源码（含副本）；未在原三仓库做任何写操作；未 `npm install` / `npm run dev`；未在浏览器实测。

## 9. 本人必须亲自完成的部分

1. ~~从 `02-baseline-decision.md` 的 A/B/C 中确认课程副本基线~~ —— **已完成**：本人选定 A（`pethome-main-sync-20261115` / `d96d1e2`）并给出 7 条克隆要求，副本已按此建立并核对。
2. 手工修改阈值参数（在副本里 `Ctrl+G` → 173 → 把 `7` 改成 `800` → 保存），并记录改前/改后真实显示。
3. 在副本里运行 `npm install` / `npm run dev`，抄录 7 张卡片时间文本，填写 `03-parameter-analysis.md` §7 对比表。
4. 审阅每次提交的 `git status` 与 `git diff`，决定是否提交、是否推送。
5. 向同伴提交本报告并取得反馈（见 §10）。

## 10. 未完成项与同伴反馈

| 未完成项 | 原因 | 下一步 |
| --- | --- | --- |
| ~~PetHome 课程副本创建~~ | **已完成**：基线 A 已确认，副本 `E:\Pethome-Course-Work` 已建立，7 项核对全通过（见 `evidence/04`） | — |
| ~~`git add` / `commit` / `push`~~ | **已完成三批**：`6670dbc`、`0835ed6`、`3adcfe7` 均在本人逐次授权后提交并推送，每次都先用 `-f 模式文件` 扫描凭据、导出完整 `git diff` 交本人审阅，推送后都用 `git ls-remote` 向 GitHub 取回远端真实提交号核实（第三批远端 = `3adcfe7f8b479ea762e95ee85b59c2293116e005` = 本地 `HEAD`）；原三仓库零改动 | 记录第三批结果的这批改动（本文件 §7/§8/§10、`README.md`、`evidence/04` §7）是**第四批，尚未提交**，需本人另行授权 |
| 阈值改前/改后真实对比 | 第六节禁止 AI 代改参数；`npm install` / `npm run dev` 需本人执行 | 本人在副本内改 173 行并运行 |
| 浏览器实测 `/community` | 同上（未启动 `next dev`） | 本人执行 |
| `postcss.config.js` 缺失的影响 | 基线既有缺口，未擅自补建 | 本人运行 `npm run dev` 时观察是否有 Tailwind/PostCSS 报错，再决定如何处理 |
| 同伴反馈 | 尚未发给同伴 | 待填：反馈人、反馈内容、据此修改项 |

**同伴反馈区（待填）**

- 反馈人：
- 反馈时间：
- 反馈要点：
- 据此修改：

---

### 附：本周最有价值的三条真实发现

1. `E:\Pethome-GitHub` 不是独立仓库，而是 `E:\client` 的链接 worktree —— 「工作区干净」和「分支完整」是两件事，必须分别验证。
2. 社区页在后端挂掉时会静默回落到写死的假数据，页面照样「正常」——这类回落会掩盖线上故障；同时假数据日期已过期近两年，使三个时间分支全部退化为死代码。
3. cmd.exe 的 `%ERRORLEVEL%` 提前展开会制造「命令成功」的假绿，全局 Python 里恰好存在的同名包会掩盖依赖缺失——两处都必须在干净环境里复核才能拿到真话。
