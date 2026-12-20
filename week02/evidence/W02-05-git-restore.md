# W02-05 Git 恢复过程证据（git restore）

**证据等级：B 级 + A 级混合**
- **B 级**：`git restore` 命令的执行、`git update-index --refresh` 的输出、"随后 `git status` 恢复干净"——**根据用户提供的实验记录整理**。这些操作由用户本人在其终端完成，AI 未亲自执行、也未观测执行过程。
- **A 级**：恢复之后 AI 在仓库中执行的全部只读核验命令及其输出。

## 1. 恢复命令（B 级）

```bash
git restore --source=HEAD -- week02/experiment/main.py
```

**该命令由用户本人执行，AI 未亲自执行，也未观测其执行过程。**

命令语义拆解：

| 片段 | 含义 |
|---|---|
| `--source=HEAD` | 取内容的来源是版本库当前提交 `HEAD`（本实验中即 `427427e`） |
| `-- week02/experiment/main.py` | `--` 显式分隔选项与路径，只对该路径生效，不碰其他文件 |
| 不带 `--staged` | 只覆盖**工作区**，不修改暂存区，更不移动 `HEAD` |

因此这条命令**不改变历史**：不新增提交、不删除提交、不产生备份分支。它做的事情等价于"把版本库里那个 blob 重新写到工作区"。

## 2. 索引状态刷新（B 级，根据用户提供的实验记录整理）

恢复后 `git status` **并未立刻**显示干净，用户记录的实际过程为：

```
$ git update-index --refresh
week02/experiment/main.py: needs update
```

随后再次执行 `git status`，输出恢复为干净状态。

**整理说明**：以上是实际过程的记录性描述，AI 未保留该次会话的完整终端日志，本文件不将其伪装成逐字节终端输出。

### 2.1 必须区分的两件事

| 事件 | 内容 | 何时完成 | 判据 |
|---|---|---|---|
| **① 代码内容恢复** | `main.py` 工作区内容回到基准版本 | `git restore` 执行完成的那一刻 | blob 哈希等于 `427427e` 中的 blob（见第 3 节） |
| **② Git 索引状态刷新** | Git 的 stat 缓存（mtime/size 等）与实际磁盘重新对齐 | `git update-index --refresh` 之后 | `git status` 不再报 ` M` |

`needs update` 的含义是：Git 发现该文件的磁盘元数据与索引里记录的不一致，提示需要重新计算——它**只反映索引缓存状态**，**不表示代码内容仍然错误**。

把①和②混为一谈会导致两个误判：
- 误判 A：看到 `git status` 还显示 ` M` 就以为"恢复失败"，进而重复 restore 或改用 `git reset --hard`（后者会牵连暂存区，风险更高）；
- 误判 B：以为 `git update-index --refresh` 是"修复代码"的步骤，实际上它一个字节的源码都不改。

正确顺序认知：**先确认内容是否已恢复（比对哈希或看 diff），再处理状态显示问题。**

## 3. 恢复后的内容验收（A 级，AI 实测只读命令）

```
$ git -C "E:\human-ai-programming-labs" status --short --branch
## main...origin/main [ahead 1]
```
（无任何 ` M` / `??` 行 → 工作区与暂存区均无未提交改动）

> **时点说明**：上述 `## main...origin/main [ahead 1]` 与无未提交改动的状态，采集于恢复验收时点（当时 HEAD = 427427e），恢复验收时点的这段历史记录原样保留、未改写。随后新增的报告与证据文档已提交（`d1d3931`），本地领先增至 `[ahead 2]`；该 `[ahead 2]` 是**本次四文件文档修订提交之前**的状态，不是提交之后的状态，本次提交后的状态也未提前写入上方记录。本次四文件修订提交后，本地领先数预计增加 1，实际结果以提交后的 Git 检查为准。当前状态见 `W02-07-final-status.md` 第 0 节及总报告 §13.4（第 13 章第 4 条「提交尚未推送」）。本节以上的命令输出为采集当时的历史快照，原样保留未改写。

```
$ git -C "E:\human-ai-programming-labs" diff --stat -- week02/experiment/main.py
（空输出）

$ git -C "E:\human-ai-programming-labs" diff --check
（空输出）
```

**决定性对拍（哈希级验收）**：

```
$ git -C "E:\human-ai-programming-labs" rev-parse 427427e:week02/experiment/main.py
465093bd39addd364f8e13dcde68bd3c133c7125

$ git -C "E:\human-ai-programming-labs" hash-object -- week02/experiment/main.py
465093bd39addd364f8e13dcde68bd3c133c7125
```

两者完全相同 → 工作区文件的内容与基准提交 `427427e` 中的版本**逐字节内容一致**（在 Git 的内容模型下）。错误态曾出现的 `d973d52…` 已不存在。

同时读取文件确认第 40 行为：

```python
    if age_years < ADULT_MIN_AGE_YEARS:
```

## 4. 一个重要发现：Git 内容等价 ≠ 磁盘字节相同（A 级实测）

恢复后统计磁盘文件字节，结果与基准 blob 的 2607 字节**不同**：

```
bytes 2693  CR 86  LF 86
```

即磁盘上是 **CRLF** 行尾（86 个 CR + 86 个 LF），共 2693 字节；而 `427427e` 里的 blob 是 **LF** 行尾、2607 字节。

原因由下列两条实测事实解释：

```
$ git -C "E:\human-ai-programming-labs" config --get core.autocrlf
true

$ git -C "E:\human-ai-programming-labs" ls-files --eol --stage -- week02/experiment/main.py
i/lf    w/crlf  attr/                   week02/experiment/main.py
```

- `i/lf`：版本库（index/HEAD）内保存的是 LF；
- `w/crlf`：工作区检出的是 CRLF；
- `attr/`（空）：没有 `.gitattributes` 干预，行为完全由 `core.autocrlf=true` 决定。

自洽校验：`2607 + 86 = 2693`，多出的正是 86 个 CR 字节，**没有任何其他内容差异**。
`git hash-object` 默认会应用 clean 过滤器（CRLF → LF），所以它对磁盘文件算出的哈希仍等于 `465093b…`——这解释了"字节数不同但 `git status` 干净、`git diff` 为空"。

**结论（本实验的重要认知）**：
> `git restore` 恢复的是 **Git 内容语义（blob）**，不是磁盘上的原始字节序列。在 `core.autocrlf=true` 的 Windows 仓库里，恢复后磁盘文件带 CRLF 属于**预期行为**，不是恢复失败。验收应使用 `git status` / `git diff` / blob 哈希，而不是比较磁盘字节数或用文本编辑器看行尾。

## 5. 本实验未采用的恢复方式（对比记录）

| 命令 | 为何本实验不用 |
|---|---|
| `git checkout -- <path>` | 与 `git restore` 效果相近，但语义已分裂到 `restore`/`switch`；本实验用新命令以免混淆 |
| `git reset --hard HEAD` | 会连带清空**暂存区**，影响范围超出单个文件，风险不对等 |
| `git revert <commit>` | 用于生成"反向提交"来抵消已推送的历史；本实验错误从未提交，不适用 |
| 手工把 `<=` 改回 `<` | 能改对内容，但绕过了 Git 的可验证路径，且无法保证没有其他未被注意的改动 |

## 6. 未包含的内容

- 无 `git restore` 执行时的原始终端截屏；
- 无 `git update-index --refresh` 那一次会话的完整日志（仅用户的记录性描述）；
- 未为了复现 `needs update` 而人为制造索引不一致（本轮禁止 Git 写操作与文件修改）。
