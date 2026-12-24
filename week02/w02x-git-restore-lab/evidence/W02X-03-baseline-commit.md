# W02X-03 阶段3：建立独立 Git 基线并提交核心函数

- 实验目录：`E:\W02-Git-Restore-Deletion-Lab`（独立仓库，非嵌套）
- 执行时间（Git 本地时区 -0800）：2026-12-19 04:12 ~ 04:14
- 执行方式：AI 在用户指定的独立实验仓库内逐条真实执行，终端原文逐字回填
- 证据等级：**A**（全部为本会话实际命令与其原始 stdout/stderr/Exit Code）
- 采集说明：本文中的命令输出是从本会话转录记录（`~/.qwen/projects/e--pethome-course-work/chats/256155d0-e908-4079-a0b2-0f69003e8276.jsonl`）中按 callId 逐字提取的原始 tool 输出，未凭记忆改写；§3.7 一组为写本文时**当场重跑**的只读命令输出。

> **公开版本脱敏说明**：公开版本对个人邮箱进行了脱敏；原始未脱敏记录已在仓库外独立备份。脱敏仅涉及个人标识，不代表实验内容或执行主体发生变化。本文件中出现在 `git config` / `git show --format=fuller` 等命令输出里的邮箱字段均为脱敏后的公开版本，不得视为未经处理的原始输出；GitHub 公开用户名与命令、时间、退出码、Git 哈希、证据等级均保持不变。

---

## 3.1 纪律前提：提交前必须先看暂存区差异，禁止 `git commit -a`

本阶段严格遵守用户要求：

1. 只用 `git add src/pet_age.js` **显式指定单个文件**，未使用 `git add .` / `git add -A`；
2. 提交前先执行 `git diff --cached` 与 `git diff --cached --stat` 审阅将要进入提交的内容（见 §3.4）；
3. 提交命令为 `git commit -m "baseline: add core function"`，**未使用 `git commit -a`**，因此工作区里另外 3 个「最终版」文件与 `tests/` 不会被顺手带进提交（这一点由 §3.7 的 `git ls-files` 输出实证）。

> 为什么这条纪律在本实验里是必要的：本目录下同时存在 3 个内容互相矛盾、文件名却都自称"最终版"的文件（见 `W02X-02-manual-version-chaos.md`）。若使用 `git commit -a`，这些一次性草稿会被一起写进基线历史，基线本身就被污染，后续"恢复到基线"就失去意义。

---

## 3.2 `git init`

```text
$ git init
Initialized empty Git repository in E:/W02-Git-Restore-Deletion-Lab/.git/
Exit Code: 0
```

## 3.3 仓库与身份配置核查

```text
$ git config --get core.autocrlf & git config --get user.name & git config --get user.email
true
shuangrui
[REDACTED_EMAIL]
Exit Code: 0
```

```text
$ git rev-parse --show-toplevel & git rev-parse --is-inside-work-tree & git symbolic-ref --short HEAD
E:/W02-Git-Restore-Deletion-Lab
true
main
Exit Code: 0
```

- `--show-toplevel` = `E:/W02-Git-Restore-Deletion-Lab`，等于实验目录本身 → 这是**独立仓库**，不是某个父仓库（例如 `E:\human-ai-programming-labs`）里的子目录；本实验的所有 Git 写操作只可能影响本目录。
- `core.autocrlf = true` 是**机器全局配置**（非本实验新建），它解释了 §3.4 中 `git add` 出现的 `LF will be replaced by CRLF` 警告：这是行尾转换提示，不是错误，退出码仍为 0。

## 3.4 提交前的暂存区审阅

### 3.4.1 `git status`（add 之前：确认哪些文件处于未跟踪状态）

```text
$ git status
On branch main

No commits yet

Untracked files:
  (use "git add <file>..." to include in what will be committed)
        src/
        tests/
        "\346\234\200\347\273\210\347\211\210_v1.js"
        "\346\234\200\347\273\210\347\211\210_v2_\347\234\237\347\232\204\346\234\200\347\273\210\347\211\210.js"
        "\346\234\200\347\273\210\347\211\210_v3_\346\234\200\345\220\216\344\277\256\346\224\271.js"

nothing added to commit but untracked files present (use "git add" to track)
Exit Code: 0
```

> 说明：`git status` 按 Git 默认 `core.quotePath=true` 把非 ASCII 文件名渲染成八进制转义，这是**显示层转义，不是文件名损坏**。三条转义路径解码后依次是 `最终版_v1.js`、`最终版_v2_真的最终版.js`、`最终版_v3_最后修改.js`。

### 3.4.2 `git add src/pet_age.js`（只加这一个文件）

```text
$ git add src/pet_age.js
warning: in the working copy of 'src/pet_age.js', LF will be replaced by CRLF the next time Git touches it
Exit Code: 0
```

### 3.4.3 `git diff --cached`（提交前审阅暂存内容 —— 61 行逐字）

```text
$ git diff --cached
diff --git a/src/pet_age.js b/src/pet_age.js
new file mode 100644
index 0000000..4719b55
--- /dev/null
+++ b/src/pet_age.js
@@ -0,0 +1,61 @@
+'use strict';
+
+// 宠物年龄分类核心模块（第二周补充实验基线文件）
+// 规则：age < 1 → 幼年；1 <= age < 7 → 成年；age >= 7 → 老年
+
+const YOUNG_LIMIT = 1;
+const SENIOR_LIMIT = 7;
+
+const STAGE_YOUNG = '幼年';
+const STAGE_ADULT = '成年';
+const STAGE_SENIOR = '老年';
+
+function classifyPetAge(age) {
+  if (typeof age !== 'number' || !Number.isFinite(age)) {
+    throw new TypeError('age 必须是有限数字，收到：' + String(age));
+  }
+  if (age < 0) {
+    throw new RangeError('age 不能为负数，收到：' + age);
+  }
+  if (age < YOUNG_LIMIT) {
+    return STAGE_YOUNG;
+  }
+  if (age < SENIOR_LIMIT) {
+    return STAGE_ADULT;
+  }
+  return STAGE_SENIOR;
+}
+
+function formatReport(name, age) {
+  return name + ' ' + age + ' 岁，分类：' + classifyPetAge(age);
+}
+
+function main(argv) {
+  const name = argv[0];
+  const rawAge = argv[1];
+  if (!name || rawAge === undefined || rawAge === '') {
+    console.error('用法：node src/pet_age.js <宠物名称> <年龄>');
+    return 2;
+  }
+  if (!/^\d+(\.\d+)?$/.test(rawAge)) {
+    console.error('年龄必须是非负数字，收到：' + rawAge);
+    return 2;
+  }
+  console.log(formatReport(name, Number(rawAge)));
+  return 0;
+}
+
+if (require.main === module) {
+  process.exitCode = main(process.argv.slice(2));
+}
+
+module.exports = {
+  YOUNG_LIMIT,
+  SENIOR_LIMIT,
+  STAGE_YOUNG,
+  STAGE_ADULT,
+  STAGE_SENIOR,
+  classifyPetAge,
+  formatReport,
+  main,
+};
Exit Code: 0
```

审阅结论（提交前确认）：
- `new file mode 100644`、`index 0000000..4719b55` → 全新文件，首次入库，blob 短哈希 `4719b55`；
- 只有 1 个文件、61 行新增，无其他文件混入暂存区；
- 核心函数 `classifyPetAge(age)` 使用严格小于比较（`age < 1` 幼年、`age < 7` 成年、否则老年），与 §3.4.1 注释里的契约一致，且与 `W02X-02` 里 `最终版_v1.js` 的**正确**基准逻辑相同（`v2` 的 `age <= 7`、`v3` 的 `age <= 1` 两处边界缺陷均未进入本基线）。

### 3.4.4 `git diff --cached --stat`（提交前统计复核）

```text
$ git diff --cached --stat
 src/pet_age.js | 61 ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
 1 file changed, 61 insertions(+)
Exit Code: 0
```

## 3.5 提交

```text
$ git commit -m "baseline: add core function"
[main (root-commit) 0165145] baseline: add core function
 1 file changed, 61 insertions(+)
 create mode 100644 src/pet_age.js
Exit Code: 0
```

- `root-commit` = 本仓库的第一个提交（此前无任何历史），因此该提交就是**唯一且不可被"上一个提交"覆盖的基线**。
- 提交命令中不含 `-a`，暂存区里只有 `src/pet_age.js`，所以 `create mode` 只列出这一个文件。

## 3.6 提交后日志与基线身份指纹

```text
$ git log --oneline
0165145 (HEAD -> main) baseline: add core function
Exit Code: 0
```

```text
$ git rev-parse HEAD & git rev-parse HEAD:src/pet_age.js & git rev-parse --short HEAD
01651458d4a7655734e0f6f4444634584e4b8e25
4719b553b0f88f9497956055926283fe50346cb3
0165145
Exit Code: 0
```

| 指纹项 | 值 | 用途 |
|---|---|---|
| 基线提交完整 SHA | `01651458d4a7655734e0f6f4444634584e4b8e25` | 阶段5 恢复正确性的比对基准（`HEAD`） |
| 基线提交短 SHA | `0165145` | 人类可读引用 |
| 基线中 `src/pet_age.js` 的 blob SHA | `4719b553b0f88f9497956055926283fe50346cb3` | 内容与文件名无关的指纹：只要 blob 一致，文件内容就与基线逐字节一致 |
| 提交类型 | root-commit（仓库首个提交） | 无更早历史，恢复目标唯一 |
| 提交作者/提交者 | `shuangrui <[REDACTED_EMAIL]>`（本机既有全局配置，未为实验伪造身份） | 责任归属 |

## 3.7 基线状态复验（写本文件时当场重跑的只读命令）

```text
$ git --no-pager show --stat --format=full HEAD
commit 01651458d4a7655734e0f6f4444634584e4b8e25 (HEAD -> main)
Author: shuangrui <[REDACTED_EMAIL]>
Commit: shuangrui <[REDACTED_EMAIL]>

    baseline: add core function

 src/pet_age.js | 61 ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
 1 file changed, 61 insertions(+)

$ git --no-pager reflog --date=iso
0165145 (HEAD -> main) HEAD@{2026-12-19 04:13:15 -0800}: commit (initial): baseline: add core function

$ git status --short --branch
## main
?? evidence/
?? tests/
?? "\346\234\200\347\273\210\347\211\210_v1.js"
?? "\346\234\200\347\273\210\347\211\210_v2_\347\234\237\347\232\204\346\234\200\347\273\210\347\211\210.js"
?? "\346\234\200\347\273\210\347\211\210_v3_\346\234\200\345\220\216\344\277\256\346\224\271.js"

$ git ls-files
src/pet_age.js

$ git ls-tree -r HEAD
100644 blob 4719b553b0f88f9497956055926283fe50346cb3    src/pet_age.js

$ git --no-pager diff --cached -- src/pet_age.js
（无输出）

$ git diff --exit-code HEAD -- src/pet_age.js
（无输出，链尾 Exit Code: 0）
```

复验结论：
1. `git ls-files` 只输出 `src/pet_age.js` → **仓库里被跟踪的文件仅此一个**，3 个"最终版"草稿和 `tests/`、`evidence/` 全部保持未跟踪。这从结果上证明了 §3.1 的第 3 条（未用 `git commit -a`）。
2. `git ls-tree -r HEAD` 的 blob = `4719b553b0f88f9497956055926283fe50346cb3`，与 §3.6 `git rev-parse HEAD:src/pet_age.js` 一致 → 索引、HEAD、对象库三方对得上。
3. 提交后再看 `git diff --cached -- src/pet_age.js` 已无输出 → 索引与 HEAD 一致，无遗留暂存改动。
4. `git diff --exit-code HEAD -- src/pet_age.js` 无输出且退出码 0 → **误删发生之前**，工作区的 `src/pet_age.js` 与基线逐字节一致。这条退出码 0 是阶段5"恢复成功"的**对照基准**（阶段5 要求恢复后重新拿到同一个 0）。
5. reflog 只有 1 条 `commit (initial)`，时间在 `git init` 之后 → 基线提交真实发生，无任何 reset/rebase 痕迹。

---

## 3.8 本阶段遗留风险（如实记录）

- `evidence/`、`tests/` 故意未纳入版本控制（用户只要求把核心文件建基线）。副作用：**阶段5 的 `git restore` 只能救 `src/pet_age.js`，救不回 `tests/`**——这一点会在 `W02X-05-git-restore.md` 里作为"Git 只保护已提交内容"的结论性证据使用。
- `core.autocrlf = true` 会让 Git 在 checkout 时把 blob 的 LF 写成工作区 CRLF，因此"内容一致"的判定统一以 **blob SHA / `git diff` 退出码**为准，不以文件字节数或肉眼比对为准。
