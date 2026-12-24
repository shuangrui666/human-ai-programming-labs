# W02X-07 命令执行总日志

> 本文档按**实际执行顺序**完整登记本实验执行过的全部终端命令。
> 它兑现了 [W02X-01 §1.5](W02X-01-environment.md) 结尾的前向承诺（「实验过程中目录内容见 `W02X-07-command-log.md`」）。
> 主报告：[`../EXPERIMENT_REPORT_W02X.md`](../EXPERIMENT_REPORT_W02X.md)

> **公开版本脱敏说明**：公开版本对个人邮箱进行了脱敏；原始未脱敏记录已在仓库外独立备份。脱敏仅涉及个人标识，不代表实验内容或执行主体发生变化。本文件中出现在命令 #20、#31 等命令输出 / 逐条登记里的邮箱字段均为脱敏后的公开版本，不得视为未经处理的原始输出；GitHub 公开用户名与命令、时间、退出码、Git 哈希、证据等级均保持不变。

---

## 0 阅读口径（先读这一节，否则会误读退出码）

### 0.1 列含义

| 列 | 含义 |
|----|------|
| `#` | 全局执行顺序编号（跨阶段连续） |
| 命令 | 当时实际输入的字符串，逐字转录，不改写、不美化、不补参数 |
| 目的 | 为什么执行 |
| 退出码 | 见 §0.2 口径 |
| 关键结果 | 一句话结论，完整输出在「详录」列指向的证据文档里 |
| 详录 | 证据文档与章节（相对本文件所在目录 `evidence/`） |

### 0.2 退出码的两种取法（重要）

1. **单条命令**：工具回显 `Exit Code: N` → 直接取该值。
2. **`&` 串联的链式命令**：cmd.exe 下 `A & B & C` 的退出码**只反映最后一条 C**。凡表格标注「**链尾退出码**」者，含义是「链里最后一条命令的退出码」，**不代表链上每条命令各自的退出码**。各证据文档里对链上关键命令的退出码有单独说明的，以单独说明为准。
3. 明确标注「文档未单独记录退出码」的条目，就是没有记录，不做推测。

### 0.3 命令里为什么可以直接写 `src\pet_age.js` 这类相对路径

会话内 shell 工具**每次调用都显式把工作目录设为实验根目录 `E:\W02-Git-Restore-Deletion-Lab`**（cwd 在会话内不持久，见主报告 §2）。因此日志中的相对路径一律相对该根目录。**未在任何仓库内执行过 `cd`。**

### 0.4 不属于终端命令、但必须交代的动作（否则日志不完整）

以下动作用的是**文件编辑工具**，不是终端命令，因此**没有退出码**。它们对实验结论是决定性的，必须登记：

| 编号 | 动作 | 工具 | 阶段 | 说明 |
|------|------|------|------|------|
| F-1 | 创建 `最终版_v1.js`、`最终版_v2_真的最终版.js`、`最终版_v3_最后修改.js` 三个模拟「最终版」文件（v2 注入 `age <= 7`、v3 注入 `age <= 1` 两个边界缺陷） | write_file | 阶段2 | 材料由 AI 编写，属 **C 级模拟材料**，见 [W02X-02 §2.6](W02X-02-manual-version-chaos.md) |
| F-2 | 创建 `src/pet_age.js`（61 行，核心函数在 **L13–27**） | write_file | 阶段3 | 该文件随后被纳入 Git 基线 |
| F-3 | 创建 `tests/pet_age.test.js`（15 个用例，`node:test` + `node:assert/strict`，零第三方依赖） | write_file | 阶段3 | **故意保持 untracked**，实验全程未改动 |
| F-4 | **误删动作本身**：删除 `src/pet_age.js` 的 **L13–27**（`classifyPetAge` 函数声明整块，共 16 行），保留 L42 的 `classifyPetAge,` 导出行 | edit | **阶段4** | ⚠️ **这是本次实验唯一一次破坏性编辑**。未用 shell 重定向（`>` / `del`），因为 shell 重定向会**截断文件**而非删行，无法复现「删掉一个函数」的真实误删形态 |
| F-5 | 创建 `evidence/W02X-01`～`W02X-06` 六份证据文档、本文件、主报告 | write_file / edit | 各阶段 | 文档撰写，不影响被测代码 |

### 0.5 证据等级

本文件是**命令清单的转录**，不产生新实验数据。每一行的「退出码」与「关键结果」均为 **A 级（实际执行并回显）**；「目的」列为 **C 级（撰写时的说明性文字）**。详细原始输出请一律回到「详录」列指向的文档核对——**本文件不复制完整输出**，避免同一份证据出现两个可能不一致的副本。

---

## 1 阶段 1：环境确认（#1–#7，详录 [W02X-01](W02X-01-environment.md)）

| # | 命令 | 目的 | 退出码 | 关键结果 |
|---|------|------|--------|----------|
| 1 | `dir /b "E:\W02-Git-Restore-Deletion-Lab"` | 探测实验目录是否已存在，避免覆盖旧数据（工作目录 `E:\`） | **NA**（转录无独立退出码） | ⚠️ 该条转录的 `>> ` 之后**完全为空** → 转录未捕获任何输出；「目录当时不存在」只是结合上下文（随后即 `mkdir`）的推断，**不作实测输出**。详见本节末「§1 订正痕迹」 |
| 2 | `dir /a E:\W02-Git-Restore-Deletion-Lab` | 二次确认目录状态 | **NA**（本次转录材料内无该条记录） | ⚠️ 本次转录材料中检索不到这条命令的任何记录（命令本身与「`找不到指定的文件`」结论一并降级为 **C 级自述**），仅作为当时的操作记忆保留，**不作 A 级实测输出** |
| 3 | `ver` | 取 Windows 版本 | 0 | `Microsoft Windows [版本 10.0.26200.9974]` |
| 4 | `powershell -NoProfile -Command "$os = Get-CimInstance Win32_OperatingSystem; Write-Output ('Caption=' + $os.Caption); Write-Output ('Version=' + $os.Version); Write-Output ('Build=' + $os.BuildNumber); Write-Output ('OSArchitecture=' + $os.OSArchitecture)"` | 补齐 OS 名称/架构（`ver` 不给产品名） | 0 | `Caption=Microsoft Windows 11 家庭中文版` / `Version=10.0.26200` / `Build=26200` / `OSArchitecture=64 位` |
| 5 | `systeminfo \| findstr /B /C:"OS Name" /C:"OS Version"` | 常规 OS 取证写法 | **NA** | ⚠️ 降级为 **C 级自述**：本次转录材料（两份实验内命令转录）中未含该条 A 级记录，对本会话转录的检索只命中既有摘要文本、未见原始命令响应。「超 2 分钟未返回被中断 → 改用 #3+#4 绕行」为当时的操作记忆，**不作为 A 级实测证据** |
| 6 | `git --version & node --version & where git & where node & chcp` | 确认 Git / Node / 代码页 | 0（链尾） | `git version 2.56.1.windows.1`、`v24.21.0`、`D:\Program Files\Git\cmd\git.exe`、`D:\Program Files\nodejs\node.exe`、`Active code page: 65001` |
| 7 | `git rev-parse --git-dir & git rev-parse --show-toplevel & git symbolic-ref --short HEAD & git rev-list --count HEAD` | 确认仓库边界：本实验是独立仓库，不是任何仓库的子目录 | 0（链尾） | `.git` / `E:/W02-Git-Restore-Deletion-Lab` / `main` / `1` |

> #7 在基线提交完成后执行，因此 `rev-list --count` 为 `1`；与 [W02X-01 §1.4](W02X-01-environment.md) 的「快照时点说明」一致。

> **§1 订正痕迹（2026-12-19 复核，原始输出未被改写，仅补记）**
> 1. **#1 命令与退出码**：原表曾写 `if exist ... (dir /a ...) else (echo NOT_EXISTS)` 与「目录当时不存在」，与转录不符。转录里的真实条目只有 `dir /b "E:\W02-Git-Restore-Deletion-Lab"`，且 `>> ` 之后为空、无独立退出码 → 已按 §0.1「命令列＝逐字转录」改回原命令，退出码改 **NA**，结论降级为推断。
> 2. **#2**：两份转录内均检索不到 `dir /a` 这条命令 → 整条（含 `找不到指定的文件` 输出）降级 **C 级自述**。
> 3. **#3**：输出补回转录原文 `Microsoft Windows [版本 10.0.26200.9974]`；`ver` 在转录中是**独立一条**（Exit 0），原表「0（链尾）」的表述已改为 `0`。
> 4. **#4**：命令里的输出标签转录原文是 `'Build='`（`$os.BuildNumber` 属性名不变），原表误写成 `'BuildNumber='`；结果列同步改回 `Build=26200`。
> 5. **#5**：本次转录材料未含该条 A 级记录 → 降级 **C 级自述**（详见该行说明）。
> 6. **#6/#7 的命令分组与批次**：转录中 `git --version`、`node --version` 各有**独立条目**（各 Exit 0）；而 `git --version & node --version & where git & where node & chcp`、`git rev-parse --git-dir`、`git rev-parse --show-toplevel`、`git symbolic-ref --short HEAD`、`git rev-list --count HEAD` 的实际记录形态是**基线提交完成后的一条 7 段 `&` 链**（段间以 `echo ====SEP-*====` 分隔、末段为 `chcp`、链尾 Exit 0）。即 **#6 与 #7 属同一批次**，本表为便于按阶段阅读才拆成两行；表格未虚构任何输出内容。`chcp` 的实际回显是英文 `Active code page: 65001`（原表误写中文 `活动代码页: 65001`）。

---

## 2 阶段 2：不用 Git 的版本管理混乱（#8–#18，详录 [W02X-02](W02X-02-manual-version-chaos.md)）

前置动作 **F-1**（创建三个「最终版」文件）见 §0.4。

| # | 命令 | 目的 | 退出码 | 关键结果 |
|---|------|------|--------|----------|
| 8 | `dir /T:W *.js` | 用修改时间判断「哪个是真最终版」 | 0 | 三文件 mtime **完全相同（04:11）**，字节 544/570/585 → 时间戳无法排序 |
| 9–14 | `node 最终版_v1.js 豆豆 7`<br>`node 最终版_v2_真的最终版.js 豆豆 7`<br>`node 最终版_v3_最后修改.js 豆豆 7`<br>`node 最终版_v1.js 豆豆 1`<br>`node 最终版_v2_真的最终版.js 豆豆 1`<br>`node 最终版_v3_最后修改.js 豆豆 1` | 同一输入跨版本对比行为 | 0（链尾；每条 node 自身均为 0，因它们只打印不校验） | `豆豆 7` → 老年 / **成年** / 老年；`豆豆 1` → 成年 / 成年 / **幼年**。两次多数表决（2:1）结论**互相矛盾**，无法靠「投票」定对错 |
| 15 | `git --no-pager diff --no-index -- 最终版_v1.js 最终版_v2_真的最终版.js` | 不用 Git 托管也能逐行比对差异 | NA（转录该条未捕获退出码；且**实际未加** `--exit-code`，本就不该用退出码断言差异） | `index 3584ce4..9194255`、`@@ -1,12 +1,12 @@`，唯一逻辑改动 `if (age < 7)` → `if (age <= 7)` |
| 16 | `git --no-pager diff --no-index -- 最终版_v1.js 最终版_v3_最后修改.js` | 同上（v3） | NA（同 #15：转录未捕获退出码，未加 `--exit-code`） | `index 3584ce4..9b87923`、`@@ -1,9 +1,9 @@`，唯一逻辑改动 `if (age < 1)` → `if (age <= 1)` |
| 17 | `fc /N 最终版_v1.js 最终版_v2_真的最终版.js` | 用系统自带工具交叉验证差异位置 | NA（#17/#18 在转录里是**同一条** `&` 链：`fc … & echo ====SEP-A==== & fc …`，未捕获退出码，不作断言） | 定位到同一处；⚠️ 中文在 chcp 65001 下渲染成乱码 `æ¹´`，且文件名被回显成大写 `.JS` |
| 18 | `fc /N 最终版_v1.js 最终版_v3_最后修改.js` | 同上（v3） | NA（与 #17 同属上面那条 `&` 链） | 同上；据此在 §2.4 改用 #15/#16 的写法 |

> 三个文件**故意保持 untracked**，用来还原「Git 基线建立之前，只靠文件名管理版本」的状态。

---

## 3 阶段 3：建立独立 Git 基线（#19–#35，详录 [W02X-03](W02X-03-baseline-commit.md)）

前置动作 **F-2 / F-3**（创建 `src/pet_age.js`、`tests/pet_age.test.js`）见 §0.4。

| # | 命令 | 目的 | 退出码 | 关键结果 |
|---|------|------|--------|----------|
| 19 | `git init` | 创建**独立**仓库（满足任务对「不在其他仓库内操作」的要求） | 0 | 新仓库 `E:/W02-Git-Restore-Deletion-Lab`，分支 `main` |
| 20 | `git config --get core.autocrlf & git config --get user.name & git config --get user.email` | 确认换行策略与提交身份（是否本机既有配置） | 0（链尾） | `core.autocrlf=true`（**机器全局配置，非本实验新建**）、`shuangrui <[REDACTED_EMAIL]>` |
| 21 | `git rev-parse --show-toplevel & git rev-parse --is-inside-work-tree & git symbolic-ref --short HEAD` | 复核仓库 toplevel 不在 `human-ai-programming-labs` / `Pethome-Course-Work` 内 | 0（链尾） | toplevel 即实验目录自身 |
| 22 | `git status` | 提交前审阅待提交内容 | 0 | 全部 untracked，暂存区为空 |
| 23 | `git add src/pet_age.js` | **按路径逐个暂存**（未用 `git add .` / `git commit -a`） | 0 | 仅 `src/pet_age.js` 入暂存区；伴随 autocrlf 提示 `warning: in the working copy of 'src/pet_age.js', LF will be replaced by CRLF...` |
| 24 | `git diff --cached` | **提交前逐行审阅**要进基线的内容 | 0 | 61 行全新文件；据此确认核心函数为 L13–27 的 `classifyPetAge(age)` |
| 25 | `git diff --cached --stat` | 复核暂存区**只有**这一个文件 | 0 | `src/pet_age.js \| 61 +`，`1 file changed` |
| 26 | `git commit -m "baseline: add core function"` | 建立唯一基线提交 | 0 | root-commit |
| 27 | `git log --oneline` | 确认历史里只有 1 个提交 | 0（链尾） | 仅 `0165145 baseline: add core function` |
| 28 | `git rev-parse HEAD` | 取基线完整 SHA | 0（链尾） | `01651458d4a7655734e0f6f4444634584e4b8e25` |
| 29 | `git rev-parse HEAD:src/pet_age.js` | 取基线里的 **blob SHA**（内容指纹，比字节数可靠） | 0（链尾） | `4719b553b0f88f9497956055926283fe50346cb3` |
| 30 | `git rev-parse --short HEAD` | 取短 SHA 备引用 | 0（链尾） | `0165145` |
| 31 | `git --no-pager show --stat --format=full HEAD` | 复验提交作者/提交者信息与文件统计 | 0（链尾） | Author = Commit = `shuangrui <[REDACTED_EMAIL]>`，`61 ++++` |
| 32 | `git --no-pager reflog --date=iso` | 留 HEAD 轨迹时间戳 | 0（链尾） | `0165145 (HEAD -> main) HEAD@{2026-12-19 04:13:15 -0800}: commit (initial): baseline: add core function` |
| 33 | `git status --short --branch` | 复验工作区/暂存区状态 | 0（链尾） | 仅 5 行 `??`（`evidence/`、`tests/`、三个「最终版」文件）；无 ` M` / ` D` |
| 34 | `git ls-files` / `git ls-tree -r HEAD` | 复验版本控制范围与 HEAD 内对象 | 0（链尾） | `git ls-files` 仅 `src/pet_age.js`；`git ls-tree` = `100644 blob 4719b553b0f88f9497956055926283fe50346cb3    src/pet_age.js` |
| 35 | `git --no-pager diff --cached -- src/pet_age.js` & `git diff --exit-code HEAD -- src/pet_age.js` | 证明「提交后未再暂存改动、工作区与 HEAD 一致」 | 0（链尾；两条均无输出） | 两个 diff 都空 |

> 基线指纹汇总（**完整 SHA `01651458d4a7655734e0f6f4444634584e4b8e25` / blob `4719b553b0f88f9497956055926283fe50346cb3`**）见 [W02X-03 §3.6](W02X-03-baseline-commit.md)。
> ⚠️ 表格「命令」列若写两条，代表它们在会话里同批执行；逐字排版以详录文档为准。

---

## 4 阶段 4：真实误删核心函数（#36–#44，详录 [W02X-04](W02X-04-accidental-deletion.md)）

**破坏性动作 F-4**（删除 `src/pet_age.js` L13–27）见 §0.4 —— 它发生在 #36 之前，且**不是终端命令**。

| # | 命令 | 目的 | 退出码 | 关键结果 |
|---|------|------|--------|----------|
| 36 | `git status` | 让 Git 自己报告被删了什么 | 0 | 出现 `modified: src/pet_age.js`（因为只删了函数体、文件仍在） |
| 37 | `git status --short` | 简短形式复验 | 0 | ` M src/pet_age.js` + 5 行 `??` |
| 38 | `git diff -- src/pet_age.js` | 看**逐行**删除内容 | 0 | ⚠️ **有差异却返回 0** —— 普通 `git diff` 不用退出码表达差异 |
| 39 | `git diff --exit-code HEAD -- src/pet_age.js > NUL 2>&1` | 用**退出码**量化差异 | NA（转录该条 `>> ` 后未捕获输出与退出码 → **退出码不作断言**） | 「误删期间存在差异」以 #38 的 `git diff` 逐行正文与 #40 的 `16 deletions(-)` 为准；恢复后同一条命令在 **#46** 返回 **0**，这才是全实验最干净的对照 |
| 40 | `git --no-pager diff --stat -- src/pet_age.js` | 量化删了多少行 | 0 | `@@ -10,22 +10,6 @@`，**16 deletions(-)**，0 新增 |
| 41 | `node src\pet_age.js 豆豆 3` | 误删后跑 CLI | NA（转录未捕获退出码，不作断言） | 调用已不存在的函数直接崩溃；同一错误的原文见 #42 落盘的 `evidence\raw\W02X-04-node-test-after-deletion.txt`（`ReferenceError: classifyPetAge is not defined`，崩在原 L42 导出行）与 [W02X-04](W02X-04-accidental-deletion.md) |
| 42 | `if not exist evidence\raw mkdir evidence\raw & node --test tests\pet_age.test.js > evidence\raw\W02X-04-node-test-after-deletion.txt 2>&1` | 先建 `evidence\raw` 目录再跑测试并**把原始输出落盘**（转录原文含 `mkdir` 前缀，属一条 `&` 链，逐字登记） | NA（`&` 链且转录未捕获退出码，不作断言） | `ℹ tests 1 / pass 0 / fail 1 / duration_ms 77.981`；⚠️ 测试**套件根本没建立**（`✖ tests\pet_age.test.js (72.3559ms)`、`test at tests\pet_age.test.js:1:1`）—— 不是「几条用例变红」 |
| 43 | `git --no-pager log --oneline` | 证明未改写历史 | 0 | 仍只有 `0165145` |
| 44 | `git --no-pager show --stat --oneline HEAD` | 证明基线提交里函数完好 | 0 | 仍是 `61 ++++` |

---

## 5 阶段 5：用 `git restore` 恢复（#45–#53，详录 [W02X-05](W02X-05-git-restore.md)）

| # | 命令 | 目的 | 退出码 | 关键结果 |
|---|------|------|--------|----------|
| 45 | `git restore --worktree -- src/pet_age.js` | **本实验主操作**：只用工作区恢复，不动暂存区、不动历史 | **0**（空输出） | 恢复成功；**未**用 `git checkout --` / `git reset --hard` |
| 46 | `git diff --exit-code HEAD -- src/pet_age.js` | 与 #39 逐字同命令做对照 | **0** | 空输出 + 0 = 工作区与 HEAD 已无差异（#39 为 1） |
| 47 | `git rev-parse HEAD:src/pet_age.js` | 取 HEAD 侧 blob | 0（链尾） | `4719b553b0f88f9497956055926283fe50346cb3` |
| 48 | `git hash-object src/pet_age.js` | 取工作区文件 blob，与 #47 对拍 | 0（链尾） | **同为 `4719b553b0f88f9497956055926283fe50346cb3`** → 逐比特一致（autocrlf 下比字节数可靠） |
| 49 | `git status --short` | 复验工作区 | 0 | 无 ` M` / ` D`，仅 5 行 `??` |
| 50 | `git status` | 长形式复验 | 0 | 无 `modified:` / `deleted:` 行 |
| 51 | `git log --oneline` | 证明恢复不改写历史 | 0 | 仍只有 `0165145` |
| 52 | `dir /b tests` & `dir /b evidence` | 划清恢复能力边界 | 0（链尾） | `tests/` 与 `evidence/` **未被 Git 跟踪** → `git restore` **救不回**未跟踪文件 |
| 53 | `git config core.autocrlf` & `node -e "...readFileSync('src/pet_age.js','utf8')..."` | 复核换行策略与文件实际字节/行尾 | 0（链尾） | `true`；`bytes=1515 lfCount=61 endsWithLF=true hasCRLF=true` |

> 恢复后核心函数重现于 **L13–27**（早期笔记曾误记行号，[W02X-05 §5.4.1](W02X-05-git-restore.md) 已公开纠正）。

---

## 6 阶段 6：恢复后跑通测试（#54–#61，详录 [W02X-06](W02X-06-post-restore-tests.md)）

| # | 命令 | 目的 | 退出码 | 关键结果 |
|---|------|------|--------|----------|
| 54 | `node --test tests/` | 用**目录形式**跑测试 | NA（转录该条未捕获退出码，不作断言） | ⚠️ 失败：`Cannot find module 'E:\W02-Git-Restore-Deletion-Lab\tests'` / `MODULE_NOT_FOUND`。cmd.exe 下该写法未展开目录 → 改用显式文件路径（#56）。**未隐瞒**。⏱ 时点订正：本条实际发生在**误删之前**，不是阶段 6 的动作，登记在此仅因同属「跑测试」类命令，教训同样有效 |
| 55 | `node --test tests\pet_age.test.js 2>&1 \| node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>{const l=d.split(/\r?\n/);console.log(l.filter(x=>/# (tests\|suites\|pass\|fail\|cancelled\|todo\|duration_ms)/.test(x)).join('\n'));})" & echo TEST_PIPELINE_TAIL_DONE` | 用**内联 `node -e` 过滤器**（**不是** `findstr`）尝试只留汇总行 | 0 | ⚠️ **空输出**：`node --test` 的汇总行前缀是 `ℹ`，不是 TAP 的 `#`，按 `# ` 过滤自然全被滤掉；链尾 `echo TEST_PIPELINE_TAIL_DONE` 只说明管道跑完，**不代表**过滤成功。改用 #56 全量落盘。⏱ 时点订正：本条同样发生在**误删之前**，非阶段 6 动作 |
| 56 | `node --test tests\pet_age.test.js > evidence\raw\W02X-06-node-test-after-restore.txt 2>&1` | 恢复后全量测试并落盘 | **0** | `ℹ tests 15 / pass 15 / fail 0 / duration_ms 118.0253`，15 个 `✔` |
| 57 | `node src\pet_age.js 豆豆 3 > evidence\raw\W02X-06-cli-normal.txt 2>&1` | CLI 正常路径 | **0** | `豆豆 3 岁，分类：成年` |
| 58 | `node src\pet_age.js > evidence\raw\W02X-06-cli-missing-args.txt 2>&1` | CLI 缺参分支 | NA（转录未捕获退出码；`2` 由 #56 测试用例断言与落盘 raw 共同支撑） | `用法：node src/pet_age.js <宠物名称> <年龄>` |
| 59 | `node src\pet_age.js 豆豆 abc > evidence\raw\W02X-06-cli-nonnumeric.txt 2>&1` | CLI 非数字分支 | NA（同 #58：退出码未捕获，`2` 以测试断言 + raw 为据） | `年龄必须是非负数字，收到：abc` |
| 60 | `node src\pet_age.js 豆豆 -1 > evidence\raw\W02X-06-cli-negative.txt 2>&1` | CLI 负数分支 | NA（同 #58：退出码未捕获，`2` 以测试断言 + raw 为据） | `年龄必须是非负数字，收到：-1` |
| 61 | `dir /b evidence && echo --- && dir /b evidence\raw` | 一次性清点 `evidence` 与 `evidence\raw` 两处文件（转录原文为一条 `&&` 链） | 0 | `evidence\raw` 下**恰好 6 个**：`W02X-04-node-test-after-deletion.txt`、`W02X-06-node-test-after-restore.txt`、`W02X-06-cli-{normal,missing-args,nonnumeric,negative}.txt`。此条仅在本日志登记，未另写证据文档 |

**误删前基线测试（未落盘，诚实标注）**：`node --test tests\pet_age.test.js` 在误删**之前**跑过 2 次，均 `tests 15 / pass 15 / fail 0`、Exit Code 0（`duration_ms 100.4603`、`96.2566`），但当时**未重定向落盘**，输出只存在于会话转录 → 证据等级为「**A（会话内实测，未落盘）**」，在 [W02X-06 §6.6](W02X-06-post-restore-tests.md) 单独说明，未事后补造 raw。

---

## 7 阶段 7：汇总报告（本阶段动作）

阶段 7 **没有执行任何新的 Git 写操作**，只做了取证与撰写：

| 动作 | 类型 | 说明 |
|------|------|------|
| `dir /b`、`dir /b evidence`、`dir /b evidence\raw` | 只读终端命令 | 已在 #52、#61 登记 |
| 多轮 `grep_search` / `read_file` 逐字复核 W02X-01～06 的命令、退出码、SHA | 只读 | 本日志与主报告的每个数字都来自这次复核，不凭记忆 |
| 修正 [W02X-04 §4.7.1](W02X-04-accidental-deletion.md) 的交叉引用错误（误删前测试记录原写「W02X-03 §3.8」，实为 W02X-06 §6.6） | edit | **原始命令、报错原文、栈与 `Exit Code: 1` 一字未改**，只把错误的指向改正并留「订正痕迹」说明（遵守「历史证据快照禁止改写成当前状态」） |
| 创建本文件 `evidence/W02X-07-command-log.md` | write_file | 兑现 W02X-01 §1.5 的前向承诺 |
| 创建主报告 `EXPERIMENT_REPORT_W02X.md`（实验根目录） | write_file | 10 项结构 + 证据索引 |

---

## 8 统计

| 项 | 数量 |
|----|------|
| 终端命令逻辑条数 | **61**（#1–#61；其中部分条目在会话里同批执行） |
| 按预期产出结果的条目 | **54**（= 61 − 下一行 7 条真正异常；其中部分条目的**退出码**未被转录捕获，见其后两行，但命令输出本身均符合预期） |
| **真正失败/异常的条目** | **7**：#2（探测 `E:\human-ai-programming-labs` 时该路径在本机不存在，属探测性结果而非命令报错）、#5（`systeminfo` 超时未取到输出，已降级为 C 级材料，见 W02X-01）、#17（`fc /N` 在 chcp 65001 下把 UTF-8 中文渲染成乱码，差异结论改由 #15 的 `git --no-pager diff --no-index` 承担）、#41、#42（误删状态下运行/测试崩溃，是实验要观察的现象，但命令本身非正常返回）、#54（`node --test tests/` 报 `MODULE_NOT_FOUND`）、#55（按 `# ` 过滤 `node --test` 输出得空结果，因汇总前缀是 `ℹ ` 而非 TAP 的 `# `；退出码实为 **0**） |
| 转录未捕获退出码（exit=NA）的条目 | **14**：#1、#2、#5、#15、#16、#17、#18、#39、#41、#42、#54、#58、#59、#60 —— 这些条目的**输出**均已如实记录，仅退出码未被转录单独捕获（多为同一条 `&` 链或重定向写法所致），一律**不作退出码断言**；各表「退出码」列已就地标注 |
| 破坏性终端命令（`rm`/`del`/`>` 截断/`git reset --hard`/`git clean`/`git push`） | **0** |
| Git 写操作 | **3 次**：#19 `git init`、#23 `git add src/pet_age.js`、#26 `git commit -m "baseline: add core function"`；恢复另用 #45 `git restore --worktree -- src/pet_age.js`（只写工作区，不改 HEAD 与历史）。**无 `--force`、无 `reset`、无 `checkout`、无 `clean`、无 `push`**，`git log` 始终只有 1 个提交 |
| 对 `E:\human-ai-programming-labs` 与 `E:\Pethome-Course-Work` 的写操作 | **0** |

上表「按预期产出结果的条目」只表示命令输出符合其语义，不代表所有结论都由退出码支撑：凡标注「转录未捕获」的条目一律不以退出码作结论。#2、#5、#17、#41、#42、#54、#55 这 7 条异常，以及全部 exit=NA 缺口，均已如实登记并在主报告 [../EXPERIMENT_REPORT_W02X.md](../EXPERIMENT_REPORT_W02X.md) 第 9 节单列。

---

## 订正痕迹（§2 / §4 / §6 / §8）

本节记录本日志在实验全部完成后所做的**登记口径订正**。**所有命令原文、输出记录与落盘文件内容均保持执行当时的样子，未被改写**；订正只调整统计口径、时点标注与交叉引用。

| 位置 | 订正内容 | 原因 |
|------|----------|------|
| §2 #15–#18 | 退出码由「1（有差异）」改为「转录未捕获」，并注明实际执行的命令**未加** `--exit-code` | 普通 `git diff` 发现差异时返回码仍为 0，转录里这几条也没有独立退出码，原记「返 1 属预期」缺乏依据 |
| §2 #17/#18 | 标明两条同属一次 `&` 链执行 | 转录只有一条响应，不应拆成两个独立退出码 |
| §4 #39/#41/#42 | 退出码改为「转录未捕获」；#39 交叉引用由 `（#48）` 改为 `（#46）`；#42 命令原文补回 `if not exist evidence\raw mkdir evidence\raw & ` 前缀 | 原写法分别存在退出码推断、编号笔误、命令原文缺前缀 |
| §6 标题与 #54/#55 | 标题范围改为 `#54–#61`，两条补「发生在误删**之前**」的时点标注 | 二者实际执行于误删之前，属工具用法试错，不应被读成误删之后的现象 |
| §6 #55 | 命令原文由 `findstr` 改回实际执行的 `node -e` 内联过滤器，退出码按转录记 **0** | 原登记把命令写错，使空输出看起来像失败 |
| §6 #58–#60 | 退出码由 `2` 改为「转录未捕获」；退出码 2 的结论改由测试断言与落盘 raw 支撑 | 转录未给独立退出码，不得冒充实测退出码 |
| §6 #61 | 命令原文改回转录逐字形式 `dir /b evidence && echo --- && dir /b evidence\raw` | 先前误加了一个 `echo ===` |
| §8 统计 | 「完全成功 53 / 失败 8」改为「按预期产出结果 54 / 真正异常 7」，新增 exit=NA 14 条统计行；Git 写操作由 2 次改为 3 次（补计 #19 `git init`） | 原口径把「返回码非 0」与「真正异常」混算，且漏计 `git init` |
| §8 异常统计 #2 的路径描述 | 原句「探测 `E:\human-ai-programming-labs` 时该路径在本机不存在」与实际命令不符，补记为误述；#2 应归类为**实验目录探测异常**（详见本节末「订正说明」小节） | 原句把探测对象写成了课程仓库路径；原句原样保留，未删除也未覆盖 |

订正后的统计与本日志逐条表格、以及 `evidence\` 各文档的「时点说明 / 订正痕迹」小节保持一致；主报告一律以订正后的口径为准。

### 订正说明：§8 异常统计中 #2 的路径描述（2026-12-19 复核）

本小节是**事后文字纠正**，不是实验当时新增的终端输出；§8 统计表原句与本日志各表原文一律保留未删改。

1. **原记录与实际命令不符**：§8「真正失败/异常的条目」一行把 #2 写作「探测 `E:\human-ai-programming-labs` 时该路径在本机不存在」，但 §1 的 #2 登记的命令里并未出现该课程仓库路径。
2. **实际探测对象**：#2 实际记录的命令是 `dir /a E:\W02-Git-Restore-Deletion-Lab`，探测对象是 **W02-X 实验目录自身**，与课程仓库 `E:\human-ai-programming-labs` 无关。
3. **归类纠正**：该条应归类为**实验目录探测异常**，**不是**课程仓库路径的探测结果。本日志内与 `human-ai-programming-labs` 字样有关的命令只有 #21 `git rev-parse --show-toplevel`（结论为当前仓库不是该课程仓库），与 #2 属两条不同命令，不可混读。
4. **证据等级不变**：#2 无对应的原始独立退出码（转录内检索不到该条命令与输出，§1 的 exit 列记 **NA**），继续保留 **C 级自述**边界，不作实测断言。
5. **统计口径不受影响**：真正异常条目仍为 **7** 条（#2 的异常性质成立，只是异常对象写错），「对 `E:\human-ai-programming-labs` 与 `E:\Pethome-Course-Work` 的写操作 = 0」的统计亦不因本条订正而改变。
