# W02X-05 使用 `git restore --worktree` 恢复误删的核心函数

> 证据等级：**A**（本文件 §5.1–§5.7 全部为在 `E:\W02-Git-Restore-Deletion-Lab` 真实执行的命令与其原始输出、退出码）
> 例外：§5.8 的 1 条推论为 **C** 级，已在该处单独标注，未实测。
> 执行时间：2026-12-19（阶段4 误删取证 `W02X-04-accidental-deletion.md` 之后）
> 所有命令的执行目录（working directory）均为 `E:\W02-Git-Restore-Deletion-Lab`，非课程仓库。

---

## 5.0 恢复前状态（引自 `W02X-04-accidental-deletion.md`，作为本文件的前置基准）

| 项目 | 误删后状态 |
|---|---|
| `git status --short` | ` M src/pet_age.js`（第 1 列为空格 = **未 `git add`**，改动只在 worktree） |
| `git diff --exit-code HEAD` 退出码 | **1**（存在偏离） |
| `git diff -- src/pet_age.js` | 16 行纯 `-`（`classifyPetAge` 函数体 15 行 + 1 空行），0 个 `+` |
| 工作区 blob | `5fc84c0`（HEAD blob 为 `4719b55…`） |
| 文件行数 | 61 → 45 |
| 测试 | `ℹ tests 1 / pass 0 / fail 1`（模块加载即崩，`ReferenceError: classifyPetAge is not defined` at `src\pet_age.js:42`） |

关键前提：误删后**从未执行 `git add`**，所以改动仅存在于工作区，索引（index）与 HEAD 仍是基线内容——这正是 `git restore --worktree`（默认 `--source=WORKING_TREE` 的上一级，即从 index 取内容）能够无损恢复的条件。

---

## 5.1 执行恢复命令（A 级）

```text
$ git restore --worktree -- src/pet_age.js

```

- **stdout：空**
- **stderr：空**
- **Exit Code：0**

说明（三点，均为对命令语义的说明，不是实测结论）：

1. 显式写出 `--worktree`，明确恢复目标是**工作区文件**而非索引；
2. `--` 是分隔符，把「选项」和「路径限定符」切开，保证 `src/pet_age.js` 一定被当成路径而非 revision/选项名（即使将来出现同名分支也不会歧义）；
3. `git restore` 成功时**不打印任何信息**（Unix 静默约定），所以"空输出 + Exit 0"本身就是成功信号，不能因为"什么都没输出"就以为没执行。

---

## 5.2 核心判据：`git diff --exit-code HEAD -- src/pet_age.js`（A 级）

```text
$ git diff --exit-code HEAD -- src/pet_age.js

```

- **stdout：空**
- **stderr：空**
- **Exit Code：0**

对照 `W02X-04` §4.5 的同一条命令：**误删后为 Exit 1，恢复后为 Exit 0**。退出码从 `1 → 0` 是本次恢复成功的第一判据，且该判据可脚本化（可直接写进 CI 或 pre-commit 检查，无需人眼看 diff）。

注意此处与 `W02X-04` §4.4 已澄清的陷阱一致：普通 `git diff -- src/pet_age.js` 即使发现差异退出码也是 **0**，因此**必须**用 `--exit-code` 才能得到可用于判定的退出码。

---

## 5.3 blob 一致性对拍（A 级，本文件最硬的证据）

```text
$ git rev-parse HEAD:src/pet_age.js
4719b553b0f88f9497956055926283fe50346cb3
$ git hash-object src/pet_age.js
4719b553b0f88f9497956055926283fe50346cb3
```

- **Exit Code：0**（`&` 串联，两条各自输出，均成功）

| 对象 | blob SHA |
|---|---|
| HEAD 中的 `src/pet_age.js`（`W02X-03` §3.6 基线指纹表记录值） | `4719b553b0f88f9497956055926283fe50346cb3` |
| 恢复后工作区文件 `git hash-object` | `4719b553b0f88f9497956055926283fe50346cb3` |
| 误删后工作区（`W02X-04` §4.4 diff 头 `index 4719b55..5fc84c0`） | `5fc84c0…`（已消失） |

三者关系构成完整链条：`5fc84c0`（被破坏）→ 恢复 → `4719b55`（与基线逐比特同内容）。

**必须如实说明的口径限制**：本机 `core.autocrlf = true`（本文件 §5.6 实测复核），`git hash-object` 在计算前会套用与 `git add` 相同的 clean 转换（CRLF→LF）。因此本对拍证明的是 **Git 层面的内容一致**（规范化后同一 blob），**不是**磁盘字节序列完全相同的断言。这也正是本次实验"内容一致"一律以 blob SHA / 退出码为准、不肉眼比对换行的原因（`W02X-03` §3.8 已预先声明该判定口径）。

---

## 5.4 核心函数逐字重现核对（A 级，`read_file` 完整回读 `src/pet_age.js`）

恢复后文件**共 61 行**（`git show --stat HEAD` 的 `61 insertions`；编辑器回读显示 62 行系把行尾 LF 之后的空尾行也计了一行）。被删除的 16 行已原样回到 **第 13–27 行（函数体 15 行）+ 第 28 行空行**，逐字如下（含其前后各 1 行上下文，便于定位）：

```javascript
const STAGE_ADULT = '成年';            // 第 10 行
const STAGE_SENIOR = '老年';           // 第 11 行
                                       // 第 12 行（空行）
function classifyPetAge(age) {         // 第 13 行
  if (typeof age !== 'number' || !Number.isFinite(age)) {
    throw new TypeError('age 必须是有限数字，收到：' + String(age));
  }
  if (age < 0) {
    throw new RangeError('age 不能为负数，收到：' + age);
  }
  if (age < YOUNG_LIMIT) {
    return STAGE_YOUNG;
  }
  if (age < SENIOR_LIMIT) {
    return STAGE_ADULT;
  }
  return STAGE_SENIOR;
}                                      // 第 27 行
                                       // 第 28 行（空行，同被删）
function formatReport(name, age) {     // 第 29 行
  return name + ' ' + age + ' 岁，分类：' + classifyPetAge(age);
```

`module.exports` 的 8 个导出项也已齐全（恢复后第 53–61 行）：

```javascript
module.exports = {
  YOUNG_LIMIT,
  SENIOR_LIMIT,
  STAGE_YOUNG,
  STAGE_ADULT,
  STAGE_SENIOR,
  classifyPetAge,
  formatReport,
  main,
};
```

### 5.4.1 记录偏差纠正（重要，勿沿用旧笔记）

我在阶段4 的中间笔记里把被删函数记作「第 10–24 行」。**该记录有误**，完整回读后实测为：`classifyPetAge` 位于**第 13–27 行**（`function` 行到收尾 `}` 共 15 行），连同其后第 28 行空行共 16 行被删。

该偏差与已保存的原始证据不冲突，反而互证：`W02X-04` §4.4 的 hunk 头是 `@@ -10,22 +10,6 @@`，其中 `10` 是 **diff 上下文窗口的起始行**（函数起始行 13 往前带 3 行上下文 = 10），不是函数起始行；`22 → 6` 的差值正好是 16 行，与 §4.6 `--stat` 的 `16 deletions(-)` 一致。此处纠正只修正我自己的笔记措辞，未改动 `W02X-04` 的任何原始命令输出。

---

## 5.5 无其他未预期修改（A 级）

```text
$ git status --short
?? evidence/
?? tests/
?? "\346\234\200\347\273\210\347\211\210_v1.js"
?? "\346\234\200\347\273\210\347\211\210_v2_\347\234\237\347\232\204\346\234\200\347\273\210\347\211\210.js"
?? "\346\234\200\347\273\210\347\211\210_v3_\346\234\200\345\220\216\344\277\256\346\224\271.js"
```
- **Exit Code：0**

```text
$ git status
On branch main
Untracked files:
  (use "git add <file>..." to include in what will be committed)
        evidence/
        tests/
        "\346\234\200\347\273\210\347\211\210_v1.js"
        "\346\234\200\347\273\210\347\211\210_v2_\347\234\237\347\232\204\346\234\200\347\273\210\347\211\210.js"
        "\346\234\200\347\273\210\347\211\210_v3_\346\234\200\345\220\216\344\277\256\346\224\271.js"

nothing added to commit but untracked files present (use "git add" to track)
```
- **Exit Code：0**

八进制转义解码（同 `W02X-02`/`W02X-04`，Git 对非 ASCII 路径的固定渲染方式，非文件名损坏）：
`\346\234\200\347\273\210\347\211\210` = `最终版_`，三条 untracked 条目即阶段2 的三个草稿：
`最终版_v1.js`、`最终版_v2_真的最终版.js`、`最终版_v3_最后修改.js`。

判定要点：

1. ` M src/pet_age.js` **已从输出中消失** —— 工作区与索引/HEAD 无差异；
2. 输出里**没有任何** `modified:` / `deleted:` / `renamed:` 条目，即恢复动作**没有波及其他文件**；
3. 五个 `??` 条目与误删前（`W02X-03` §3.4 提交前审阅的 untracked 列表）**完全一致**，数量和顺序都没变。

```text
$ git log --oneline
0165145 (HEAD -> main) baseline: add core function
```
- **Exit Code：0**

仓库仍然**只有基线这一个提交**（完整 SHA `01651458d4a7655734e0f6f4444634584e4b8e25`）。这实证了 `git restore --worktree` 是**纯工作区操作**：它不新增提交、不移动 HEAD、不改写历史，因此也不需要 `--force` 之外的任何补救，更不像 `git reset --hard` 那样有连带丢弃其他改动的风险。

---

## 5.6 未跟踪文件未受牵连 + autocrlf 复核（A 级）

```text
$ dir /b tests
pet_age.test.js
$ dir /b evidence
raw
W02X-01-environment.md
W02X-02-manual-version-chaos.md
W02X-03-baseline-commit.md
W02X-04-accidental-deletion.md
$ git config core.autocrlf
true
```
- **Exit Code：0**

`tests/`（1 个测试文件，15 个用例）与 `evidence/`（4 份证据 + `raw/` 原始输出目录）在恢复后**内容、数量均完好**，且状态仍是 `??`。

`core.autocrlf = true` 复核为 `true`（**机器全局配置，非本实验新建**，见 `W02X-01`）。另实测恢复后工作区文件的换行状态：

```text
$ node -e "...readFileSync('src/pet_age.js','utf8')..."
bytes=1515 lfCount=61 endsWithLF=true hasCRLF=true
```
- **Exit Code：0**

即恢复后工作区文件是 **CRLF** 行尾（61 个行尾、文件末尾有换行、含 CR），这是 `core.autocrlf=true` 下 checkout/restore 写出工作区的正常行为；配合 §5.3 的说明，"内容一致"的结论只建立在 blob SHA 与退出码上。
**如实声明**：误删前工作区文件的行尾格式我当时未单独取证（`W02X-03` 只记录了 `git add` 时出现 `LF will be replaced by CRLF` 警告），因此我**不声称**"行尾被 restore 改变了"或"行尾从未改变"，两者都缺乏对照证据。

---

## 5.7 本阶段结论（A 级支撑）

1. `git restore --worktree -- src/pet_age.js` 真实执行成功（空输出 + Exit 0）。
2. 恢复后 `git diff --exit-code HEAD -- src/pet_age.js` 退出码由误删后的 **1 变回 0**，工作区与 HEAD 无差异。
3. `git hash-object` 与 `git rev-parse HEAD:src/pet_age.js` 得到同一 blob `4719b553b0f88f9497956055926283fe50346cb3`，被删的 16 行（`classifyPetAge` 15 行函数体 + 1 空行）逐字重现，`module.exports` 8 项齐全。
4. 没有任何其他文件被改动（`git status` 无任何 `modified/deleted/renamed`），历史未被改写（`git log --oneline` 仍只有 `0165145`）。
5. 恢复只需一条命令、无需回滚历史、无需重做测试脚手架——代价为**零**，与阶段2「靠文件名/时间戳猜版本」的多轮人工比对形成直接对比。

---

## 5.8 遗留与设计意图说明

- **`tests/` 未被跟踪，所以 `git restore` 本来就救不回它**（A 级：§5.5/§5.6 已实证 `tests/` 一直是 `??`）。这是**故意保留的实验设计**，用来兑现本实验的核心结论：**Git 只保护已提交的内容**。若真实项目里测试目录尚未提交就遭遇误删/误覆盖，`git restore` 帮不上忙——必须及时提交。
  - **C 级推论（未实测，不作实测结论）**：「若 `tests/` 已提交且被误删，`git restore --worktree -- tests/` 同样能恢复」这一说法我只做了语义推导，**没有**在本实验里真的提交并再删一次 `tests/` 来验证，故记为 C 级，不写成已验证事实。
- **`evidence/` 同样未跟踪**，理由与上条相同：证据文件必须独立于 Git 操作存在，否则"用 Git 恢复"这件事本身会反过来影响证据。
- 阶段2 的 3 个矛盾草稿**仍保持 untracked 且内容未动**，以便报告里随时复现"靠文件名无法定序"的现象。
- 下一步（阶段6）：`node --test tests\pet_age.test.js`，期望从误删后的 `tests 1 / fail 1` 回到基线的 **15/15 pass、Exit 0**，证据文件为 `W02X-06-post-restore-tests.md`。

---

## 5.9 本文件证据清单

| 编号 | 内容 | 等级 |
|---|---|---|
| 5.1 | `git restore --worktree -- src/pet_age.js` 空输出 + Exit 0 | A |
| 5.2 | `git diff --exit-code HEAD -- src/pet_age.js` 空输出 + Exit 0（对照误删后 Exit 1） | A |
| 5.3 | `git rev-parse HEAD:src/pet_age.js` 与 `git hash-object src/pet_age.js` 同为 `4719b55…` | A |
| 5.4 | `src/pet_age.js` 完整回读：第 13–27 行函数体 + 第 28 行空行 + `module.exports` 8 项 | A |
| 5.4.1 | 行号记录偏差纠正（13–27，非 10–24），与 hunk 头 `@@ -10,22 +10,6 @@` 互证 | A（引用已存 diff） |
| 5.5 | `git status --short` / `git status` / `git log --oneline` 完整原文 + Exit 0 | A |
| 5.6 | `dir /b tests`、`dir /b evidence`、`git config core.autocrlf`、Node 行尾统计 | A |
| 5.8 | 「已提交的 `tests/` 也能被 restore 恢复」——未做对照实验 | **C** |
