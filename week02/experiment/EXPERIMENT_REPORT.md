# 第二周实验报告：Git 版本管理与安全恢复

> **证据分级说明（全文通用）**
> - **A 级（本会话实测）**：本次对话中由 AI 通过工具在该仓库执行的**只读命令**，下文引用的输出均为工具实际返回原文。
> - **B 级（根据用户提供的实验记录整理）**：命令与结果由用户在自己的终端执行后在对话中交回，AI 未亲眼执行，下文只整理不补造。
> - **C 级（缺少原始证据）**：结论成立但缺少原始输出/截图，需用户补充，已在正文和 `../evidence/W02-*.md` 中逐条点名。
>
> **重要声明**：本报告**不声称** AI 执行了 `git restore` 等用户本人完成的终端操作；所有 C 级内容均未伪装成完整终端日志。
>
> **公开版本核查说明**：本文件未检出个人邮箱，故未作邮箱替换；同批公开证据文件中的个人邮箱已统一脱敏，原始未脱敏记录已在仓库外独立备份。脱敏仅涉及个人标识，不代表实验内容或执行主体发生变化；GitHub 公开用户名与命令、时间、退出码、Git 哈希、证据等级均保持不变。

---

## 1. 实验名称

第二周：Git 版本管理与安全恢复——AI 修改代码出错后，如何通过 Git 找回正确版本？

## 2. 实验目的

1. 建立"先提交基准，再让 AI 改动"的安全工作习惯，使 AI 的错误修改**始终存在可回退的落点**。
2. 理解 Git 的工作区 / 暂存区 / 版本库三区模型，能说清 `git diff`、`git diff --cached`、`git diff HEAD` 三者的比较对象。
3. 会用 `git log` 定位可信基准提交，会用 `git diff` 把改动收敛到具体文件、具体行、具体运算符。
4. 会用 `git restore --source=HEAD -- <path>` 只回退**工作区**文件，而不牵连暂存区与历史。
5. 用运行结果（而非主观感觉）验证"恢复是否真的生效"，并区分两个常被混为一谈的事件：**代码内容恢复成功** 与 **Git 索引状态刷新**。
6. 认识 Windows 下 `core.autocrlf=true` 带来的"内容等价但字节不同"现象，避免把行尾差异误判为代码差异。

## 3. 实验环境

| 项目 | 实测值 | 来源 |
|---|---|---|
| 操作系统 | Windows（本机，命令经 `cmd.exe` 与 PowerShell 执行） | A 级 |
| Git 版本 | `git version 2.56.1.windows.1` | A 级 |
| Python 版本 | `Python 3.14.6` | A 级 |
| 实验仓库 | `E:\human-ai-programming-labs`（独立课程仓库，非 PetHome 项目） | A 级 |
| 当前分支 | `main` | A 级 |
| 远端 | `origin  git@github.com:shuangrui666/human-ai-programming-labs.git (fetch/push)` | A 级 |
| `core.autocrlf` | `true` | A 级 |
| 编辑器 | VS Code（用户手动操作环节使用） | B 级 |
| 实验对象 | `week02/experiment/main.py`（86 行，纯标准库终端程序） | A 级 |

> 未记录 Windows 具体版本号：本实验不需要，且未执行相应核验命令，不做推测。

## 4. 实验原理

### 4.1 三区模型

```
        git add                    git commit
工作区  ─────────►  暂存区(index)  ─────────────►  版本库(HEAD/.git objects)
working tree        staging area                   repository
   ▲                   ▲                                │
   │ restore --source=HEAD -- <path>                    │
   │ （只把工作区文件覆盖回 HEAD 版本）                 │
   └───────────────────┴────────────────────────────────┘
```

- **工作区（working tree）**：磁盘上真实可编辑的文件，AI 的错误修改发生在这里。
- **暂存区（index / staging area）**：下一次提交的候选内容。
- **版本库（HEAD 指向的提交及其历史）**：已固化的、可作为恢复基准的内容。

本实验的关键结论：`git restore --source=HEAD -- <path>` **只把工作区文件覆盖为 HEAD 中的版本**，既不修改暂存区，也不改动任何提交历史，因此它是"局部救火"而非"改写历史"，风险远低于 `reset --hard`。

### 4.2 三个 diff 的比较对象

| 命令 | 比较对象 | 本实验中的用途 |
|---|---|---|
| `git diff` | 工作区 vs 暂存区 | 错误改动未 `add`，故直接暴露 AI 引入的那一行改动 |
| `git diff --cached` | 暂存区 vs HEAD | 检查"准备提交的内容"是否干净 |
| `git diff HEAD` | 工作区 vs HEAD | 绕过暂存区，直接看与基准提交的全部差异 |

### 4.3 `git log` 的作用

`git log --oneline` 用于回答"我有没有一个干净的地方可以回去"。本实验的落点是基准提交（**摘录**：仅保留关键一行，非完整终端日志）：

```
427427e feat(week02): add pet age classification baseline
```

完整哈希：`427427e5f377c081daca1efd327aa9238a5184fe`（A 级，`git log` / `git show` 实测）。

### 4.4 `git update-index --refresh` 与 stat 缓存

Git 为提速会缓存文件的 stat 信息（大小、mtime）。判断"文件是否变了"时若缓存过期，Git 需要重新计算内容哈希，此时 `git update-index --refresh` 会打印形如 `<path>: needs update` 的提示。这是**索引状态刷新**信号，与"工作区代码内容是否已恢复"是两件事，不能混为一谈（详见第 9、11 章与 `../evidence/W02-05-git-restore.md`）。

## 5. 实验初始程序说明

`week02/experiment/main.py` 是第二周的独立终端微实验程序：读入宠物名称与年龄（岁，允许小数），输出生命周期阶段。核心逻辑：

```python
ADULT_MIN_AGE_YEARS = 1.0
SENIOR_MIN_AGE_YEARS = 7.0

def classify_age(age_years: float) -> str:
    """把年龄换算成生命周期阶段。

    区间划分（左闭右开，边界值归入较大的阶段）：
        age_years <  1  -> 幼年
        1 <= age_years <  7 -> 成年
        7 <= age_years     -> 老年
    """
    if age_years < ADULT_MIN_AGE_YEARS:
        return STAGE_JUVENILE
    if age_years < SENIOR_MIN_AGE_YEARS:
        return STAGE_ADULT
    return STAGE_SENIOR
```

要点（A 级，来自 `main.py` 实际内容）：

1. 基准判定使用**严格小于**，语义为"左闭右开、边界归入较大阶段"，即 `1` 岁属**成年**、`7` 岁属**老年**。
2. `main(argv)` 含 5 类参数校验：参数不足、名称为空、年龄非数字、年龄非有限数（NaN / 无穷）、年龄为负数；校验失败返回退出码 `2`，正常返回 `0`。
3. 程序只做输出，不写任何文件，因此可以安全地反复运行以做边界验证。
4. 基准提交信息（A 级，`git show --stat 427427e`）：`week02/experiment/main.py | 86 +++++++++++++++++++++++++++++++++++++++`，`1 file changed, 86 insertions(+)`。

## 6. AI 错误修改过程

### 6.1 这是有意设计的边界错误模拟

本步骤是**课程实验要求下有意引入的错误**，用于模拟"AI 改代码时把边界条件改错"这类真实且极难察觉的缺陷，不是意外事故。用户在指令中明确要求：在 `classify_age()` 中把 `<` 改为 `<=`。

### 6.2 改动内容（A 级：本次对话中由 AI 按用户明确指令执行，输出为工具实际返回）

被改动的唯一一行（`classify_age()` 的第一处比较）：

```diff
-    if age_years < ADULT_MIN_AGE_YEARS:
+    if age_years <= ADULT_MIN_AGE_YEARS:
```

配套的实测量化证据：

| 观测项 | 改动前 | 改动后 | 含义 |
|---|---|---|---|
| 文件字节数 | 2607 | 2608 | 恰好 +1 字节，正是新增的那个 `=` |
| `git diff --stat` | — | `1 file changed, 1 insertion(+), 1 deletion(-)` | 改动面被 Git 精确收敛 |
| diff 内容 | — | 单 hunk `@@ -37,7 +37,7 @@ def classify_age(age_years: float) -> str:`，其中 `-`/`+` 即上述两行 | 一处运算符差异，无附带改动 |
| 工作区 blob 哈希 | `465093bd39addd364f8e13dcde68bd3c133c7125` | `d973d52…`（diff 头 `index 465093b..d973d52 100644`） | 内容变化被哈希唯一标识 |
| `git status --short` | 干净 | ` M week02/experiment/main.py` | Git 立即察觉工作区被改 |

### 6.3 为什么这个错误危险

`<=` 让 `age_years == 1.0` 落进幼年分支，直接与同函数 docstring 中"左闭右开，边界值归入较大的阶段 / `1 <= age_years < 7 -> 成年`"的约定矛盾。**代码与自己的文档在同一轮修改后互相冲突**，而程序不会报错、不会崩溃，只有边界输入能暴露它——这正是需要 Git 而非"肉眼复查"的原因。

## 7. 错误复现（边界用例）

复现用的三个边界值来自错误性质推导：`1` 岁是本次改动直接命中的边界，`0.5` 岁与 `3` 岁作为对照（应分别保持幼年、成年不受影响）。

| 用例 | 期望（docstring 约定） | 错误代码实际结果 | 证据等级 |
|---|---|---|---|
| `python .\week02\experiment\main.py 小猫 1` | 成年 | **幼年（错误）** | **C 级**：无原始输出记录，需用户补充 |
| `python .\week02\experiment\main.py 小猫 0.5` | 幼年 | 幼年（正确，未受影响） | **C 级**：同上 |
| `python .\week02\experiment\main.py 小猫 3` | 成年 | 成年（正确，未受影响） | **C 级**：同上 |

**诚实说明**：错误状态下的运行输出，本次对话中没有留下完整原始终端记录，因此上表"实际结果"列**不写成实测值**。其中 `1 岁 → 幼年` 是由 `<` 改为 `<=` 后的确定性代码推导（`1.0 <= 1.0` 为真，直接落入 `return STAGE_JUVENILE`），属逻辑推导而非观测；`0.5` 与 `3` 两例不经过被改动的分支，逻辑上不受影响。用户如需把它们升级为 A 级证据，请补齐错误状态下的真实运行输出，或参考 `../evidence/W02-03-error-test.md` 中的补充方法。

## 8. Git 差异检查

### 8.1 定位改动（A 级摘录：错误修改当轮由 AI 执行只读命令实测，下列两块为关键片段，非完整终端日志）

```
$ git -C "E:\human-ai-programming-labs" diff --stat -- week02/experiment/main.py
 week02/experiment/main.py | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)
```

```
$ git -C "E:\human-ai-programming-labs" diff -- week02/experiment/main.py
diff --git a/week02/experiment/main.py b/week02/experiment/main.py
index 465093b..d973d52 100644
--- a/week02/experiment/main.py
+++ b/week02/experiment/main.py
@@ -37,7 +37,7 @@ def classify_age(age_years: float) -> str:
-    if age_years < ADULT_MIN_AGE_YEARS:
+    if age_years <= ADULT_MIN_AGE_YEARS:
```

> 整理说明：上块按对话中已提供的 diff 头部、hunk 头与增删行整理，未重新生成完整终端日志（该轮 diff 全文较长，本次对话保留的是上述关键片段）。

### 8.2 差异检查带来的三个判断

1. **改动范围**：`1 file changed, 1 insertion(+), 1 deletion(-)` 说明只有一行变动，可以放心地"整文件回退"而不必担心丢掉其他必要修改。
2. **改动性质**：`+`/`-` 两行只差一个 `=`，属于典型的边界条件回归，肉眼极易放过、diff 一眼可见。
3. **基准可用**：`git log` 显示 HEAD 恰为 `427427e feat(week02): add pet age classification baseline`，即"错误引入之前"的基准提交，因此 `--source=HEAD` 就是正确落点。

## 9. Git 恢复过程

### 9.1 使用的命令（B 级整理摘录：根据用户提供的实验记录整理，非完整终端日志）

```powershell
git restore --source=HEAD -- week02/experiment/main.py
```

- **该命令由用户本人执行，AI 未亲自执行，也未观测其执行过程。**
- 语义：把 `week02/experiment/main.py` 的**工作区**副本覆盖为 HEAD（即 `427427e`）中保存的版本；**不清空暂存区、不改动任何提交、不影响其他文件**。
- 等价写法：`git checkout HEAD -- week02/experiment/main.py`（本实验未使用）。

### 9.2 真实遇到的问题：`needs update` 与索引刷新（B 级整理摘录：根据用户提供的实验记录整理，非完整终端日志）

用户记录的实际过程是：`git restore` 之后 `git status` 一度**仍显示**该文件为已修改，执行

```powershell
git update-index --refresh
```

时输出中出现

```
week02/experiment/main.py: needs update
```

随后再次执行 `git status`，状态**恢复干净**。

**这条链路的正确解读（关键，勿混为一谈）**：

- `needs update` 反映的是 **Git 索引的 stat 缓存需要刷新**——Git 发现缓存的文件元信息与实际文件不一致，需要重新计算内容哈希后重新比对。**它不等于"代码还没恢复"。**
- 换句话说，本次实验里发生了两个可分离的事件：
  1. **代码内容恢复**：`git restore` 用 HEAD 版本覆盖了工作区文件（内容层面已回到基准）。
  2. **Git 索引状态刷新**：`git update-index --refresh` 让索引重新计算哈希，`git status` 的显示随之从"已修改"变为"干净"。
- 因此不能把"`git status` 一开始还显示 ` M`"理解成"恢复失败"，也不能把"status 变干净"当成恢复生效的**唯一**判据——判定恢复生效要看内容与运行结果（见 9.3）。

### 9.3 恢复后的可验证状态（A 级：本次对话中 AI 执行只读命令实测）

> 采样时点说明：本小节输出采集于错误恢复后、整理证据文档之前。

| 核验命令 | 实测输出 | 结论 |
|---|---|---|
| `git status --short --branch` | `## main...origin/main [ahead 1]`（无任何 ` M` / `??` 行） | 工作区干净 |
| `git diff --stat -- week02/experiment/main.py` | 空输出 | 与暂存区/HEAD 无内容差异 |
| `git diff --check` | 空输出 | 无空白类问题 |
| `git rev-parse 427427e:week02/experiment/main.py` | `465093bd39addd364f8e13dcde68bd3c133c7125` | 基准提交中的 blob 哈希 |
| `git hash-object -- week02/experiment/main.py` | `465093bd39addd364f8e13dcde68bd3c133c7125` | **工作区内容与基准 blob 完全一致** |
| 源码第 40 行 | `    if age_years < ADULT_MIN_AGE_YEARS:` | 错误运算符 `<=` 已消失 |

`git hash-object` 与 `git rev-parse <commit>:<path>` 得到**同一个 blob 哈希**，是"内容已回到基准"最强的机器证据——它不依赖肉眼读 diff，也不受 `git status` 显示时机影响。

### 9.4 一个重要发现：恢复成功后磁盘字节数反而变大了（A 级）

```
Python 统计：bytes 2693  CR 86  LF 86      （当前工作区文件）
基准提交 blob：2607 字节，86 行 LF、0 个 CR （git show --stat 86 insertions）
```

- `git ls-files --eol --stage -- week02/experiment/main.py` 实测完整输出行（A 级摘录，与文末索引里 W02-07 第 5 节逐字一致）：
  `100644 465093bd39addd364f8e13dcde68bd3c133c7125 0       i/lf    w/crlf  attr/                   week02/experiment/main.py`
  → 行首 `100644`、blob 哈希、`0`（stage 号）三列由 `--stage` 提供；`i/lf`、`w/crlf`、`attr/`（空）说明 **版本库内是 LF，工作区是 CRLF**，且无 `.gitattributes` 干预。
- 原因：本仓库 `core.autocrlf = true`，Git 检出/还原时把 LF 转为 CRLF 写入磁盘；`git hash-object` 计算时又按 autocrlf 规则把 CRLF 转回 LF，所以 blob 哈希仍等于 HEAD 的 `465093b…`。
- 自洽校验：2607（LF 版本字节数）+ 86（新增 86 个 CR）= 2693（当前字节数），差值恰等于行数。
- **结论**：`core.autocrlf=true` 下，"恢复成功"的准确含义是 **Git 内容语义与 HEAD 等价**，**不是**磁盘字节逐字节相同。恢复前文件为 LF（2607/2608 字节、CR 0），恢复后变为 CRLF（2693 字节、CR 86）——这本身也是"该文件确实被 Git 重写过"的旁证（该推断为解读，非直接观测）。

## 10. 恢复后的测试结果

### 10.1 本报告撰写轮的真实运行（A 级：本次对话中 AI 执行，退出码均为 0）

| 命令 | 实际输出 |
|---|---|
| `python .\week02\experiment\main.py 小猫 1` | `宠物名称：小猫` / `年龄：1` / `分类：成年` |
| `python .\week02\experiment\main.py 小猫 0.5` | `宠物名称：小猫` / `年龄：0.5` / `分类：幼年` |
| `python .\week02\experiment\main.py 小猫 3` | `宠物名称：小猫` / `年龄：3` / `分类：成年` |

关键用例 `1 岁 → 成年` 与 docstring 的"边界值归入较大的阶段"一致，证明 `<=` 已被移除，边界语义回归基准。

### 10.2 基准状态的完整回归（A 级，但**时间点在错误引入之前**，不可当作恢复后测试）

在第二周程序创建当轮（错误注入之前），AI 曾实测 12 条用例，全部符合预期：

- 正常分类：`小猫 3` → 成年；`小狗 0.5` → 幼年；`老狗 7` → 老年；`猫 1` → 成年；`乌龟 0` → 幼年。
- 非法输入均返回退出码 2：无参数、单参数、年龄 `abc`、年龄 `-1`、`nan`、`inf`、空名称。

> 纪律性说明：这批结果**发生在错误注入之前**，本报告不把它冒充"恢复后测试"。恢复后**已实测**的只有 10.1 的三条边界/对照用例；`7 岁 → 老年` 与 7 条非法输入用例在恢复后未重新运行（**C 级**，如需完整回归请用户或后续轮次补跑）。

### 10.3 恢复过程留下的无害副作用（A 级，如实记录，未擅自删除）

`python -m py_compile` 会产生 `week02/experiment/__pycache__/main.cpython-314.pyc`。`.gitignore` 第 4、5 行（`__pycache__/`、`*.py[cod]`）已覆盖该路径，故其不进入 Git 视野；本轮未删除任何文件，该目录仍在磁盘上，可由用户自行清理。

## 11. 实验结果分析

1. **AI 错误的最优表现不是"看起来对不对"，而是 diff 上多了哪个字符。** 一处 `<=` 让程序行为在唯一一点上改变且毫无异常信号；`git diff --stat` 的 `1 insertion(+), 1 deletion(-)` 与哈希 `465093b..d973d52` 把它变成了可定位、可复核、可回滚的对象。
2. **"先有基准提交"是整个恢复方案的前提。** 若 `427427e` 不存在，`git restore --source=HEAD` 无处可取，错误修改只能靠手工反向编辑——那正是最容易二次出错的环节。基准提交的价值在于把"正确版本"变成 Git 保管的、带哈希的不可变对象。
3. **代码恢复与索引刷新是两个事件。** `needs update` + `git status` 曾显示 ` M` 属于索引/stat 缓存层面的显示时机问题；内容是否恢复应由 `git hash-object` 与 HEAD blob 比对、以及运行结果来判定。混为一谈会导致两种误判：误以为恢复失败而重复操作，或误把"status 干净"当作唯一验收依据。
4. **`restore --source=HEAD` 的作用面窄，恰好是它的优点。** 它不动 index、不动历史、不动其他文件，因此适合"只有一处文件被改坏"的场景；若改动已进入暂存区或已提交，则需另行处理（本实验未涉及，见第 13 章）。
5. **`core.autocrlf=true` 会让"恢复成功"变得难以用肉眼/文件大小判断。** 恢复后字节数从 2608 变成 2693（CRLF 化），表面看文件"更不一样了"，实际 Git 内容完全等价。这提示：跨平台行尾策略应显式约定（如 `.gitattributes`），否则体积、mtime 等直觉指标在 Windows 上不可靠。
6. **验证必须可重复、可机器判定。** blob 哈希比对给出布尔结论；运行边界用例给出行为结论。二者结合，才把"我觉得改回来了"换成"Git 与运行时共同证明改回来了"。

## 12. 实验总结

**结论：Git 能在 AI 修改代码出错后可靠找回正确版本，本次实验的边界缺陷已恢复到基准状态并经运行验证。** 恢复验收时点记录的 `git status --short --branch` 输出为 `## main...origin/main [ahead 1]`，工作区干净；当时的 HEAD 为 `427427e feat(week02): add pet age classification baseline`（上述分支状态行与 HEAD 号均属**恢复验收时点的历史记录，不是当前状态**，当前状态见第 13 章第 4 条以及 `../evidence/W02-07-final-status.md` 第 0 节），工作区 blob 哈希与基准 blob 哈希同为 `465093bd39addd364f8e13dcde68bd3c133c7125`；`小猫 1 → 成年` 等运行结果与文档约定一致。

沉淀出的可复用流程：

```
1) 让 AI 动手前：git status 确认干净 + 已有基准提交（必要时先 commit）
2) AI 改完立刻：  git diff / git diff --stat   ← 只审 diff，不审"感觉"
3) 跑边界用例：   边界值 + 至少两个不受影响的对照值
4) 判定不可信时： git restore --source=HEAD -- <具体路径>   ← 只点名坏掉的文件
5) 状态可疑时：   git update-index --refresh   ← 先分清"索引刷新"与"代码恢复"
6) 双重验收：     git hash-object <path> 对比 git rev-parse HEAD:<path>
                 + 重新运行边界用例
7) 单独提交修复： git add <path> && git commit -m "fix(...): ..."
```

## 13. 实验局限与反思

1. **缺少错误状态下的原始运行证据（C 级）**。第 7 章三例只有代码推导，没有终端记录。反思：应在制造错误的**同一轮**立即运行并保存输出，一旦先恢复现场就无法重述当时状态。补充方法见 `../evidence/W02-03-error-test.md`。
2. **AI 未观测恢复动作本身**。`git restore` 与 `git update-index --refresh` 均来自用户提供的记录（B 级），AI 只观测到其结果。这不影响结论强度（哈希与运行结果独立成立），但报告中不得写成 AI 亲测。
3. **`needs update` 的原始完整输出未保留**（B 级片段），也未保留"前后两次 `git status` 的完整原文"，因此该现象的复现细节依赖用户记录。
4. **提交尚未推送**：`427427e` 与其后的文档提交 `d1d3931 docs(week02): add Git recovery experiment report and evidence` 都只存在于本地仓库；当前 `git status --short --branch` 为 `## main...origin/main [ahead 2]`（本文第 12 章与 `../evidence/W02-07-final-status.md` 第 1、7 节中的 `[ahead 1]` 是恢复验收时点的历史快照，不是当前状态），远端 `origin/main` 仍为 `be67490b8fd39cdb5d5c45fa3c8823cba351512b`。**本实验的恢复能力目前完全依赖本地仓库**，本地 `.git` 一旦丢失，基准即不可恢复；未推送前不得描述成"已上传 GitHub"。
5. **未测试更复杂的恢复场景**：错误已进入暂存区（`git add` 之后）、已提交到分支、跨多个文件、涉及未跟踪新文件等情形，`restore --source=HEAD` 单独都不够（需 `restore --staged`、`revert` 等）。本实验只覆盖"单文件、未暂存"这一最常见但最窄的情形。
6. **无自动化测试**：`main.py` 只有 docstring 描述边界，没有 `pytest` 用例，边界回归只能靠人工输入。若存在一条 `test_classify_age_boundary()`，`<=` 会在改完的瞬间失败，而不必等到人工运行。这是下一周最直接的改进方向。
7. **行尾策略未固化**：`core.autocrlf=true` 且无 `.gitattributes`，导致工作区与版本库行尾不一致（`i/lf w/crlf`）。本轮按纪律未做任何行尾改动，也未修改仓库根配置。
8. **样本极简**：单文件 86 行、无外部依赖、无 IO 副作用，恢复成本近乎为零。真实项目里"改坏一个文件"往往伴随生成物、锁文件、数据库迁移，恢复决策远比本实验复杂。
9. **无截图证据**：本轮未生成、也未引用任何截图（本次对话中的图片无法由 AI 读取核验，故不作为报告依据）。

10. **第 4 条的时点边界与后续提交**：第 4 条中的 `[ahead 2]`、`HEAD = d1d3931` 和「提交尚未推送」描述的是提交 `0b5508b` 之前的历史状态，不是当前状态。随后，四个文档文件已由提交 `0b5508b33b02662115c01a7bf535862210205f33 docs(week02): finalize experiment A recovery evidence` 纳入本地仓库，其父提交为 `d1d39312a918387010d06366fc153174b0acda4e`，CommitDate 为 `2026-12-20 00:18:00 -0800`。该提交后核查时，`HEAD` 为 `0b5508b`，`origin/main` 仍为 `be67490b8fd39cdb5d5c45fa3c8823cba351512b`，本地领先远端 3 个提交（`427427e`、`d1d3931`、`0b5508b`），状态为 `## main...origin/main [ahead 3]`。截至该次核查尚未执行 `git push`。第 12 章 `[ahead 1]` 与本节第 4 条 `[ahead 2]` 均属于各自历史时点的记录；后续状态见 `../evidence/W02-07-final-status.md` 第 0.1 节。

---

## 附：证据文件索引

| 文件 | 内容 | 主要证据等级 |
|---|---|---|
| `../evidence/W02-01-baseline.md` | 基准提交与初始程序 | A |
| `../evidence/W02-02-ai-error.md` | 错误引入过程 | A |
| `../evidence/W02-03-error-test.md` | 错误状态测试 | C（待用户补充） |
| `../evidence/W02-04-git-diff.md` | `git diff` 差异检查 | A（摘录，含整理说明） |
| `../evidence/W02-05-git-restore.md` | `git restore` 与 `needs update` | B（整理摘录）+ A |
| `../evidence/W02-06-retest.md` | 恢复后运行验证 | A（§3 三条实测）+ C（§5 八项未重跑） |
| `../evidence/W02-07-final-status.md` | 恢复验收时点的 Git 状态与未推送事实（含后续事实说明） | A |
