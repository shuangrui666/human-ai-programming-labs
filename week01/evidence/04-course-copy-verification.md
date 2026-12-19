# 04 · 课程副本创建与七项核对（用户选定基线 A）

日期：2026-12-15
决策依据：用户在两个候选基线中明确选择 **A：`pethome-main-sync-20261115`，基线提交 `d96d1e2`**，
并给出 7 条执行要求。本文档逐条记录**真实命令输出**，不做推断。

---

## 1. 前置事实（只读审计阶段已确证）

`E:\Pethome-GitHub\.git` 不是目录而是**文件**，内容为：

```text
gitdir: E:/client/.git/worktrees/Pethome-GitHub
```

即 `E:\Pethome-GitHub` 是 `E:\client` 主仓库的一个 **linked worktree**（检出分支
`pethome-main-sync-20261115` = `d96d1e2`）。

由此产生两条克隆风险，必须在克隆后逐项证伪：

| 风险 | 证伪方法 | 结果 |
| --- | --- | --- |
| 克隆产物继承 worktree 元数据（`.git` 仍是文件、仍指回 `E:\client`） | 检查 `.git` 是否为目录、`.git\worktrees` 是否存在、`--git-common-dir` 落点 | 全部通过，见 §3 |
| 克隆默认检出的分支可能不是目标分支 | 显式 `--branch pethome-main-sync-20261115` + 克隆后核对 HEAD | 通过，见 §3 |

另：克隆使用 `--no-hardlinks`，避免副本对象库与 `E:\client\.git\objects` 共享磁盘数据块，
使副本成为**完全独立**的对象库。

---

## 2. 克隆命令与输出

```text
C:\> if exist E:\Pethome-Course-Work (echo TARGET_EXISTS) else (echo TARGET_ABSENT)
TARGET_ABSENT

C:\> git clone --no-hardlinks --branch pethome-main-sync-20261115 E:/Pethome-GitHub E:/Pethome-Course-Work
Cloning into 'E:/Pethome-Course-Work'...
done.
```

克隆前目标目录不存在（`TARGET_ABSENT`），未覆盖任何既有内容。

---

## 3. 用户 7 条要求逐条核对

### 要求 1：将 `E:\Pethome-GitHub` 的本地 Git 仓库克隆到 `E:\Pethome-Course-Work`

已执行，见 §2。副本 `origin` 指向本地路径（**不指向 GitHub**，因此不会误推原项目）：

```text
C:\> git -C E:\Pethome-Course-Work remote -v
origin  E:/Pethome-GitHub (fetch)
origin  E:/Pethome-GitHub (push)
```

### 要求 2：只在新副本中创建课程分支

```text
C:\> cd /d E:\Pethome-Course-Work && git checkout -b course/week01
Switched to a new branch 'course/week01'

C:\> git branch --list -vv
* course/week01              d96d1e2 docs: upgrade PetHome 2.0 product restructuring plan
  pethome-main-sync-20261115 d96d1e2 [origin/pethome-main-sync-20261115] docs: upgrade PetHome 2.0 product restructuring plan
```

分支只存在于副本（副本拥有独立 `.git`）；三个原目录的分支列表未新增任何东西（§4）。

### 要求 3：不修改三个原目录的任何文件、分支、提交

见 §4 的三目录复核输出：HEAD、当前分支、未跟踪清单与任务开始时的 Git 快照逐字一致。

### 要求 4：不同步 `origin/main`，不合并其他分支

全程无 `fetch` / `pull` / `merge` / `rebase` / `reset` / `clean` 调用。
副本分支列表只有 `course/week01` 与 `pethome-main-sync-20261115` 两条，
`HEAD` 始终为 `d96d1e2`，未引入 `origin/main`（`14efc83`）的任何提交。

### 要求 5：核对 HEAD / Git 根目录 / 工作区干净

```text
C:\> git rev-parse HEAD
d96d1e2a02ef2021f2d80f5e249c99c897dc9f20

C:\> git rev-parse --short HEAD
d96d1e2

C:\> git rev-parse --abbrev-ref HEAD      (建分支前)
pethome-main-sync-20261115

C:\> git rev-parse --show-toplevel
E:/Pethome-Course-Work

C:\> git rev-parse --git-common-dir
.git                                      ← 相对副本自身，未指回 E:\client

C:\> if exist .git\worktrees (echo WORKTREE_METADATA_PRESENT_PROBLEM) else (echo NO_WORKTREE_METADATA)
NO_WORKTREE_METADATA

C:\> if exist E:\Pethome-Course-Work\.git\ (echo DIRECTORY_NOT_WORKTREE_FILE) else (echo NOT_DIRECTORY_PROBLEM)
DIRECTORY_NOT_WORKTREE_FILE

C:\> git status --short --untracked-files=all      (建分支后复跑)
Refresh index: 100% (238/238), done.
=== CLEAN_END ===                                ← 状态行为空 = 工作区干净
```

三项核对全部命中：HEAD `d96d1e2` ✓、根目录 `E:/Pethome-Course-Work` ✓、工作区干净 ✓。
`.git` 为**目录**且无 `worktrees` 子目录，证明**未把旧 Worktree 元数据带进新副本**。

### 要求 6：确认 `package.json`、锁文件、实际启动配置存在

```text
C:\> dir /b package.json package-lock.json next.config.js tailwind.config.js postcss.config.js tsconfig.json
package.json
package-lock.json
next.config.js
tailwind.config.js
tsconfig.json

C:\> git ls-tree --name-only HEAD -- next.config.js tailwind.config.js postcss.config.js tsconfig.json package.json package-lock.json netlify.toml
netlify.toml
next.config.js
package-lock.json
package.json
tailwind.config.js
tsconfig.json

C:\> git ls-tree -r --name-only HEAD | find /c /v ""
238

C:\> if exist server\package.json (echo SERVER_PACKAGE_JSON_EXISTS) else (echo NO_SERVER_PACKAGE_JSON)
SERVER_PACKAGE_JSON_EXISTS
```

实际启动脚本（副本 `package.json`）：

```json
"scripts": {
  "dev": "next dev -p 3000",
  "build": "next build",
  "start": "next start",
  "lint": "next lint"
}
```

**发现的基线缺口（如实记录，未擅自修复）**：`postcss.config.js` 在副本中不存在。
进一步查证这是**源仓库本就没有**，不是克隆丢失：

```text
C:\> if exist E:\Pethome-GitHub\postcss.config.js (echo SOURCE_HAS_POSTCSS) else (echo SOURCE_ALSO_MISSING_POSTCSS)
SOURCE_ALSO_MISSING_POSTCSS

C:\> git -C E:\Pethome-GitHub check-ignore -v postcss.config.js
（无输出，Exit Code 0）        ← 未被 .gitignore 忽略，是仓库真的没有这个文件
```

副本跟踪文件数 238，与审计阶段 `E:\client` 上 `pethome-main-sync-20261115` 的 238 完全一致，
进一步证明克隆是完整的。`postcss.config.js` 缺失是否影响 Tailwind 编译，
**尚未通过 `npm install` + `npm run build` 实测**，不做结论。

### 要求 7：完成以上检查才继续第一周 PetHome 实践

7 项全部通过，继续实践。参数位置已在新副本内重新定位（不复用旧路径结论）：

```text
C:\> findstr /N /C:"use client" /C:"formatDate(" /C:"createdAt:" app\community\page.tsx
1:'use client'
22:    createdAt: '2025-01-18'
38:    createdAt: '2025-01-17'
54:    createdAt: '2025-01-16'
70:    createdAt: '2025-01-15'
86:    createdAt: '2025-01-14'
102:    createdAt: '2025-01-13'
118:    createdAt: '2025-01-12'
288:                      <span className="post-time">{formatDate(post.createdAt)}</span>
```

待改阈值位于副本 `E:\Pethome-Course-Work\app\community\page.tsx` **第 173 行**
（`formatDate` 函数体起于第 164 行）：

```tsx
    if (hours < 1) return '刚刚'                                  // 171
    if (hours < 24) return `${hours}小时前`                       // 172
    if (days < 7) return `${days}天前`                            // 173 ← 原值 7
    return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })  // 174
```

---

## 4. 三个原目录的已跟踪文件未见改动（克隆后复核）

```text
=== PETHOME-GITHUB ===
d96d1e2
pethome-main-sync-20261115
?? docs/audit/
?? server/build-errors.txt
?? server/dist/
?? server/node_modules/
=== CLIENT ===
pethome-clean
  main
  pethome
* pethome-clean
+ pethome-main-sync-20261115
=== SERVER ===
2eb94e5
?? CODE_REVIEW_REPORT.md
```

与任务开始时的 Git 快照逐项一致：`E:\Pethome-GitHub` 仍在 `pethome-main-sync-20261115`/`d96d1e2`，
未跟踪清单未增加任何条目；`E:\client` 分支列表无新增分支；`E:\server` 仍在 `2eb94e5`。

---

## 5. 结论

- 副本 `E:\Pethome-Course-Work` 为**独立完整仓库**，基线 `d96d1e2`，工作区干净，无 worktree 残留。
- 课程分支 `course/week01` 仅存在于副本；`origin` 指向本地源目录，不会误推 GitHub。
- 三个原目录经命令复核**无任何已跟踪文件被改动**；其工作区存在早于本次作业（2026-10-29 至 2026-11-28）的既有未跟踪产物（`??` 条目见 §4、§6.3、§7.3），本次作业未新增或修改其中任何一项。
- 唯一异常是 `postcss.config.js` 缺失，已证实为基线既有状态，**未擅自补建**；
  其对构建的实际影响需在副本内实测 `npm install` + `npm run build` 后才能定论。

---

## 6. 第二批证据提交推送后的复核

第二批证据以提交 `0835ed6` 推送到课程仓库后，重新用只读命令复核副本与原三目录。

### 6.1 课程仓库推送结果（唯一允许推送的仓库）

```text
C:\> git -C E:\human-ai-programming-labs push origin main
To github.com:shuangrui666/human-ai-programming-labs.git
   6670dbc..0835ed6  main -> main
（Exit Code 0）

C:\> git -C E:\human-ai-programming-labs ls-remote origin refs/heads/main
0835ed6665d19ef539707a9f560fd2a4d1cca114        refs/heads/main
（Exit Code 0）
```

`ls-remote` 是**直接向 GitHub 查询**远端分支当前指向的提交号，不读本地缓存，
因此"远端返回值 = 本地 HEAD（`0835ed6`）"是推送被 GitHub 接受的最直接证据。

### 6.2 课程副本未被波及

```text
C:\> cd /d E:\Pethome-Course-Work
C:\> git rev-parse --short HEAD
d96d1e2
C:\> git branch --show-current
course/week01
C:\> git status --short
（无输出）
```

副本仍停在基线 `d96d1e2` + 课程分支 `course/week01`，工作区干净，
说明**第 173 行的阈值参数至今仍未修改**，第六节的动手步骤尚未执行。

### 6.3 三个原目录无已跟踪文件改动（第三次复核）

```text
C:\> cd /d E:\Pethome-GitHub && git rev-parse --short HEAD && git status --short
d96d1e2
?? docs/audit/
?? server/build-errors.txt
?? server/dist/
?? server/node_modules/

C:\> cd /d E:\client && git rev-parse --short HEAD && git branch --show-current && git status --short
6990e61
pethome-clean
（无输出）

C:\> cd /d E:\server && git rev-parse --short HEAD && git status --short
2eb94e5
?? CODE_REVIEW_REPORT.md
```

与任务开始时的 Git 快照及本文 §4 记录逐项一致。
本节额外补齐了 §4 遗漏的一项：`E:\client` 的提交号为 `6990e61`（此前只记录了分支列表）。
未跟踪文件清单均未增加条目，可确认整个过程中**未对三个原目录做任何写操作**。

---

## 7. 第三批证据提交推送后的复核（第四次）

第三批证据以提交 `3adcfe7` 推送到课程仓库后，再次用只读命令复核课程仓库、副本与三个原目录。

### 7.1 课程仓库推送结果

```text
C:\> git -C E:\human-ai-programming-labs rev-parse HEAD
3adcfe7f8b479ea762e95ee85b59c2293116e005

C:\> git -C E:\human-ai-programming-labs push origin main
To github.com:shuangrui666/human-ai-programming-labs.git
   0835ed6..3adcfe7  main -> main
（Exit Code 0）

C:\> git -C E:\human-ai-programming-labs ls-remote origin refs/heads/main
3adcfe7f8b479ea762e95ee85b59c2293116e005        refs/heads/main
（Exit Code 0）

C:\> git -C E:\human-ai-programming-labs status --short --untracked-files=all
（无输出）
```

远端 `refs/heads/main` 与本地 `HEAD` 的完整 40 位提交号逐字符相同，
且 `--untracked-files=all` 的工作区也为空，说明第三批**没有漏提交的文件**。

### 7.2 课程副本未被波及

```text
C:\> cd /d E:\Pethome-Course-Work
C:\> git rev-parse --short HEAD
d96d1e2
C:\> git branch --show-current
course/week01
C:\> git status --short
（无输出）
```

结论与 §6.2 相同：副本仍停在基线 `d96d1e2` + `course/week01`，工作区干净，
**第 173 行的阈值参数仍未修改**。

### 7.3 三个原目录无已跟踪文件改动（第四次复核）

```text
C:\> cd /d E:\Pethome-GitHub && git rev-parse --short HEAD && git status --short
d96d1e2
?? docs/audit/
?? server/build-errors.txt
?? server/dist/
?? server/node_modules/

C:\> cd /d E:\client && git rev-parse --short HEAD && git branch --show-current && git status --short
6990e61
pethome-clean
（无输出）

C:\> cd /d E:\server && git rev-parse --short HEAD && git status --short
2eb94e5
?? CODE_REVIEW_REPORT.md
```

与起始 Git 快照、§4、§6.3 逐项一致，未跟踪条目未增未减，
可确认第三批提交与推送期间**仍未对三个原目录做任何写操作**。

> **说明（时间与归属，务必如实交代）**：
> - 本节内容本身属于**第四批**改动，写入时尚未提交，必须经本人授权后才能提交。
> - 7.3 的复核输出是在写入本节**之前**执行的，因此它反映的是"第三批已推送、第四批尚未开始改动课程仓库"
>   那一刻的状态；第四批只改课程仓库里的 Markdown，不改本副本任何文件。
> - 7.1 中各命令的输出采集时刻并不相同，需分开读：`git push` 那行是**当时推送那一刻**的真实回显；
>   `git ls-remote` 是**之后重新执行**的，返回值与推送那一刻一致；
>   `git status --short --untracked-files=all` 的无输出，是**第四批开始改动之前**抓取的。
>   三者不是同一条命令行的同一次输出。
