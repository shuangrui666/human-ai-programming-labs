# W02X-04 阶段4证据：真实误删核心函数

> 证据等级：**A（实际执行的命令与其真实输出）**。仅 §4.8 的推论标注 C。
> 全部命令的工作目录均为 `E:\W02-Git-Restore-Deletion-Lab`（shell 不持久化 cwd，故每条命令显式指定目录）。
> 前置基线见 [W02X-03-baseline-commit.md](W02X-03-baseline-commit.md)。

---

## 4.1 误删动作本身（真实文件修改，非模拟、非口头描述）

用编辑器（非 Git 命令）在**已提交**的 `src/pet_age.js` 中，把整个核心函数连同其后的空行一次性删除：

- 删除范围：`function classifyPetAge(age) {` 起，到该函数闭合的 `}` 及其后空行止，共 16 行（15 行函数体 + 1 空行）。
- 删除后 `STAGE_SENIOR` 常量声明的下一行直接变成 `function formatReport(name, age) {`。
- **未同步修改 `module.exports`**——第 42 行的 `classifyPetAge,` 原样保留。这正是真实项目里最常见的误删形态：整块剪切/删除函数时忘了同步导出与调用点。

删除动作刻意**不使用任何 Git 命令**（无 `git rm`、无 `git checkout`、无 `git reset`），以保证工作区状态是"手工破坏"，与阶段5 的"用 Git 恢复"形成干净的因果对。

文件行数变化（A 级，来自 §4.5/§4.7 的 `--stat`）：

| 状态 | `src/pet_age.js` 行数 | 说明 |
| --- | --- | --- |
| 基线（HEAD blob `4719b55`） | 61 | 阶段3 提交时 61 insertions |
| 误删后工作区 | 45 | `git diff --stat` 显示 `16 deletions(-)`，0 insertions |

---

## 4.2 `git status`（误删后，真实输出）

```text
$ git status
On branch main
Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
        modified:   src/pet_age.js

Untracked files:
  (use "git add <file>..." to include in what will be committed)
        evidence/
        tests/
        "\346\234\200\347\273\210\347\211\210_v1.js"
        "\346\234\200\347\273\210\347\211\210_v2_\347\234\237\347\232\204\346\234\200\347\273\210\347\211\210.js"
        "\346\234\200\347\273\210\347\211\210_v3_\346\234\200\345\220\216\344\277\256\346\224\271.js"

no changes added to commit (use "git add" and/or "git commit -a")
Exit Code: 0
```

**解读**：
- 唯一的跟踪文件改动是 `modified: src/pet_age.js`，且**尚未 `git add`**（列在 "Changes not staged for commit"，不在 "Changes to be committed"）。这一点决定了阶段5 只需恢复工作区即可。
- Git 在提示里直接给出了恢复入口：`use "git restore <file>..." to discard changes in working directory`。
- Untracked 列表与阶段3 完全一致（`evidence/`、`tests/`、3 个混乱版本草稿），说明误删**没有牵连其他文件**。
- 3 个草稿路径显示为 `\346\234\200...` 八进制转义，这是 Git 对非 ASCII 路径的**显示层转义**，不是文件名损坏；解码结果依次为 `最终版_v1.js`、`最终版_v2_真的最终版.js`、`最终版_v3_最后修改.js`（见 [W02X-02 §2.3](W02X-02-manual-version-chaos.md)）。

## 4.3 `git status --short`（误删后，留作阶段5 恢复后的对照基准）

```text
$ git status --short
 M src/pet_age.js
?? evidence/
?? tests/
?? "\346\234\200\347\273\210\347\211\210_v1.js"
?? "\346\234\200\347\273\210\347\211\210_v2_\347\234\237\347\232\204\346\234\200\347\273\210\347\211\210.js"
?? "\346\234\200\347\273\210\347\211\210_v3_\346\234\200\345\220\216\344\277\256\346\224\271.js"
Exit Code: 0
```

**解读**：` M src/pet_age.js` 的第 1 列为空格（索引区未变 = 未 add），第 2 列为 `M`（工作区已改）。这就是阶段5 执行 `git restore --worktree` 后应当消失的那个标记。

---

## 4.4 `git diff -- src/pet_age.js`（误删真实差异，逐字原始输出）

```text
$ git diff -- src/pet_age.js
warning: in the working copy of 'src/pet_age.js', LF will be replaced by CRLF the next time Git touches it
diff --git a/src/pet_age.js b/src/pet_age.js
index 4719b55..5fc84c0 100644
--- a/src/pet_age.js
+++ b/src/pet_age.js
@@ -10,22 +10,6 @@ const STAGE_YOUNG = '幼年';
 const STAGE_ADULT = '成年';
 const STAGE_SENIOR = '老年';
 
-function classifyPetAge(age) {
-  if (typeof age !== 'number' || !Number.isFinite(age)) {
-    throw new TypeError('age 必须是有限数字，收到：' + String(age));
-  }
-  if (age < 0) {
-    throw new RangeError('age 不能为负数，收到：' + age);
-  }
-  if (age < YOUNG_LIMIT) {
-    return STAGE_YOUNG;
-  }
-  if (age < SENIOR_LIMIT) {
-    return STAGE_ADULT;
-  }
-  return STAGE_SENIOR;
-}
-
 function formatReport(name, age) {
   return name + ' ' + age + ' 岁，分类：' + classifyPetAge(age);
 }
Exit Code: 0
```

**差异逐条说明**：

| 要素 | 内容 | 含义 |
| --- | --- | --- |
| `index 4719b55..5fc84c0` | 基线 blob `4719b55…` → 当前工作区 blob `5fc84c0…` | 两个 blob 都存在，**旧 blob 仍完整可达**，这是可无损恢复的根本前提 |
| `@@ -10,22 +10,6 @@` | 从第 10 行起，原有 22 行上下文变为 6 行 | 纯删除 hunk，删除 16 行 |
| 全部为 `-` 行、**无一个 `+` 行** | 16 行 `-` | 本次改动是**纯删除**，没有替换实现，因此不存在"改错逻辑"的歧义，只有"内容丢失" |
| 缺失内容 | `classifyPetAge` 的全部契约逻辑：`TypeError`/`RangeError` 校验、`age < YOUNG_LIMIT → 幼年`、`age < SENIOR_LIMIT → 成年`、否则 `老年` | 丢失的正是**业务规则本身**（幼年/成年/老年的三条边界），不是可有可无的胶水代码 |
| 上下文残留 | `+ 岁，分类：' + classifyPetAge(age)` 仍在 | 调用点还在引用已消失的函数 → 运行期必炸（见 §4.5） |
| 首行 `warning: ... LF will be replaced by CRLF` | 机器全局 `core.autocrlf = true` 的换行提示（见 [W02X-03 §3.3](W02X-03-baseline-commit.md)） | 属提示非错误；故"内容是否一致"一律以 **blob SHA 与 `git diff --exit-code` 退出码**为准，不以肉眼比对换行为准 |

**退出码说明（实测，勿凭印象套用）**：
- 本次 `git diff -- src/pet_age.js`（不带 `--exit-code`）即使发现了差异，真实退出码仍是 **0**——普通 `git diff` 只用退出码表示"命令本身是否执行成功"。
- 见 §4.6：加上 `--exit-code` 后，同一状态的退出码为 **1**（表示"存在差异"）。
- 对照：误删**之前** `git diff --exit-code HEAD -- src/pet_age.js` 为**空输出 + Exit Code 0**（记录于 [W02X-03 §3.7](W02X-03-baseline-commit.md)）。

## 4.5 `git diff --exit-code`（量化"已偏离基线"）

```text
$ git diff --exit-code HEAD -- src/pet_age.js > NUL 2>&1
Exit Code: 1
```
（`> NUL 2>&1` 仅为丢弃重复的 stdout/stderr 以干净地取退出码；命令与差异内容与 §4.4 相同。）

**解读**：`0 → 1` 的跳变，就是"工作区已偏离基线"的可脚本化信号；阶段5 恢复成功的判据正是让它回到 **0**。

## 4.6 量化统计

```text
$ git --no-pager diff --stat -- src/pet_age.js
 src/pet_age.js | 16 ----------------
 1 file changed, 16 deletions(-)
Exit Code: 0
```

---

## 4.7 误删造成的真实功能后果（不是推测，是实测）

### 4.7.1 CLI 直接崩溃

```text
$ node src\pet_age.js 豆豆 3
E:\W02-Git-Restore-Deletion-Lab\src\pet_age.js:14
  return name + ' ' + age + ' 岁，分类：' + classifyPetAge(age);
                          ^

ReferenceError: classifyPetAge is not defined
    at formatReport (E:\W02-Git-Restore-Deletion-Lab\src\pet_age.js:14:27)
    at main (E:\W02-Git-Restore-Deletion-Lab\src\pet_age.js:28:15)
    at Object.<anonymous> (E:\W02-Git-Restore-Deletion-Lab\src\pet_age.js:33:22)
    at Module._compile (node:internal/modules/cjs/loader:1929:14)
    at Object..js (node:internal/modules/cjs/loader:2060:10)
    at Module.load (node:internal/modules/cjs/loader:1651:32)
    at Module._load (node:internal/modules/cjs/loader:1443:12)
    at wrapModuleLoad (node:internal/modules/cjs/loader:261:19)
    at Module.executeUserEntryPoint [as runMain] (node:internal/modules/run_main:154:5)
    at node:internal/main/run_main_module:33:47

Node.js v24.21.0
Exit Code: 1
```

对照误删前：同一条命令输出 `豆豆 3 岁，分类：成年`、Exit Code 0（出处见 [W02X-06 §6.6](W02X-06-post-restore-tests.md)，该节把此条的证据等级标注为「A（会话内实测，未落盘）」）。

> **订正痕迹（阶段6 编写 `W02X-06` 时追加；上方命令、报错原文、栈与 Exit Code 1 均为实测，未做任何改动）**
> 本段原文把误删前对照基准的出处写成「[W02X-03 §3.8](W02X-03-baseline-commit.md)」，经复核为**错误交叉引用**：
> 对 `W02X-03` 全文 grep `豆豆`、`node --test`、`tests 15` **均无命中**，该文件只含 Git 只读命令与提交指纹，
> 不含任何 `node` 运行记录。正确出处为 [W02X-06 §6.6](W02X-06-post-restore-tests.md)。
> 本节 §4.4 第 122 行对 [W02X-03 §3.7](W02X-03-baseline-commit.md) 的引用经复核**有效**（该文件确含
> `git diff --exit-code HEAD -- src/pet_age.js` 的空输出与退出码 0），不属本次订正范围。

### 4.7.2 测试**整体无法加载**（比"逐条失败"更严重）

```text
$ node --test tests\pet_age.test.js > evidence\raw\W02X-04-node-test-after-deletion.txt 2>&1
Exit Code: 1
```

`evidence/raw/W02X-04-node-test-after-deletion.txt` 完整原始内容：

```text
E:\W02-Git-Restore-Deletion-Lab\src\pet_age.js:42
  classifyPetAge,
  ^

ReferenceError: classifyPetAge is not defined
    at Object.<anonymous> (E:\W02-Git-Restore-Deletion-Lab\src\pet_age.js:42:3)
    at Module._compile (node:internal/modules/cjs/loader:1929:14)
    at Object..js (node:internal/modules/cjs/loader:2060:10)
    at Module.load (node:internal/modules/cjs/loader:1651:32)
    at Module._load (node:internal/modules/cjs/loader:1443:12)
    at wrapModuleLoad (node:internal/modules/cjs/loader:261:19)
    at Module.require (node:internal/modules/helpers:157:16)
    at Object.<anonymous> (E:\W02-Git-Restore-Deletion-Lab\tests\pet_age.test.js:10:5)
    at Module._compile (node:internal/modules/cjs/loader:1929:14)

Node.js v24.21.0
✖ tests\pet_age.test.js (72.3559ms)
ℹ tests 1
ℹ suites 0
ℹ pass 0
ℹ fail 1
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 77.981

✖ failing tests:

test at tests\pet_age.test.js:1:1
✖ tests\pet_age.test.js (72.3559ms)
  'test failed'
```

**关键观察（本实验最有价值的一条证据）**：
- 崩溃点在 `src/pet_age.js:42` 的 `classifyPetAge,`，即 **`module.exports` 对象字面量求值阶段**。因为删函数时没删导出，模块在 `require` 的一瞬间就抛 `ReferenceError`。
- 后果是 `node:test` **一个业务用例都没跑到**：`ℹ tests 1`（只有"文件加载"这一项）、`pass 0`、`fail 1`；而误删前实测为 `ℹ tests 15 / pass 15 / fail 0 / Exit Code 0`。
- 也就是说，误删的表现**不是**"某几个断言变红"，而是**测试套件直接不存在了**。这与 §4.7.1 合起来说明：删一个函数会同时打断「运行」与「验证」两条链路，人工现场比想象中脆弱。

三方对照表：

| 时点 | `node src\pet_age.js 豆豆 3` | `node --test tests\pet_age.test.js` |
| --- | --- | --- |
| 误删前（基线） | `豆豆 3 岁，分类：成年`，Exit 0 | `tests 15 / pass 15 / fail 0`，Exit 0 |
| 误删后（本节） | `ReferenceError: classifyPetAge is not defined`，Exit 1 | `tests 1 / pass 0 / fail 1`，Exit 1 |
| 恢复后 | 见 [W02X-06-post-restore-tests.md](W02X-06-post-restore-tests.md) | 见 [W02X-06-post-restore-tests.md](W02X-06-post-restore-tests.md) |

---

## 4.8 Git 历史完全未被改动（"保留原始提交、不改历史"的实证）

```text
$ git --no-pager log --oneline
0165145 (HEAD -> main) baseline: add core function
Exit Code: 0
```

```text
$ git --no-pager show --stat --oneline HEAD
0165145 (HEAD -> main) baseline: add core function
 src/pet_age.js | 61 ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
 1 file changed, 61 insertions(+)
Exit Code: 0
```

**解读**：
- 仓库仍只有**一个**提交 `0165145`（完整 SHA `01651458d4a7655734e0f6f4444634584e4b8e25`），提交信息未变。
- `HEAD` 指向的提交里 `src/pet_age.js` **仍是完整的 61 行**，`61 insertions` 与阶段3 提交时逐字一致。
- 全程未使用 `git add` / `git commit` / `git reset` / `git checkout` / `git restore` / `git rebase` / `git clean` 等任何会改变索引或历史的命令。误删只发生在**工作区**这一层。
- 因此阶段5 的恢复不需要"回滚提交"或"改写历史"，只需要把某个工作区文件还原成 `HEAD` 里的 blob——这正是 `git restore --worktree` 的适用场景。

### 4.8.1 为什么"手工补回来"不如交给 Git（分析）

- **A 级（本节实测）**：误删同时打断了运行链路（`formatReport` 调用缺失函数）与验证链路（`module.exports` 引用缺失导致测试无法加载）。要手工修好，需要同时恢复 16 行逻辑、保证 3 个阈值分支的顺序、两处异常类型与两处中文错误消息文案**逐字**不变，还得保证不多写不少写。
- **A 级（阶段3 记录）**：测试断言里锁死了中文返回值与错误类型（如 `age=1 → 成年`、`age=7 → 老年`、负数抛 `RangeError`、`NaN` 抛 `TypeError`），任何"意思差不多"的重写都会红。
- **C 级（推导，未实测）**：凭记忆或凭聊天窗口翻记录来重写，在缺少可比对基准时可能引入难以察觉的边界偏移（例如把 `age < 1` 写成 `age <= 1`，本仓库 3 个 `最终版_*.js` 草稿正是这种漂移的实物样本，见 [W02X-02](W02X-02-manual-version-chaos.md)）。此条为推断，未做人工重写的对照实验，不作为已验证结论。

## 4.9 本节遗留事项（如实记录）

1. `tests/`、`evidence/` 及 3 个草稿仍为 untracked——阶段3 有意未跟踪，用来在阶段5 证明 **"Git 只保护已提交的内容"**。
2. 机器全局 `core.autocrlf = true` 使 `git add`/`git diff` 附带 `LF will be replaced by CRLF` 警告；不影响 blob 一致性判定（见 §4.4 表格末行）。
3. 本节所有 `git` 命令均在误删**之后**、恢复**之前**采集，属于同一时点快照；若后续状态变化，按"历史证据快照不得改写"的惯例，只在本文件追加"时点说明"节，不修改上方原始输出。
