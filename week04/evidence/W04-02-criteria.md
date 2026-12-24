# W04-02 预注册标准与冻结记录（共同基线，分支创建前定稿）

> **状态**：2026-12-23 基线阶段冻结。本文件在创建 `feat/plan-a-regex` 与 `feat/plan-b-split` 之前定稿并随共同基线提交。
> 冻结后**不得修改**权重、阈值、公式、测试用例、评分细则或数据规格。如确需变更，必须新建“修订版”并重新建立基线，原有版本与记录保留。
> 本文件所有哈希均为 2026-12-23 实际计算结果；基准脚本 `benchmark.mjs` 只从 `data/benchmark-manifest.json` 读取数据哈希，不保留另一份哈希常量。

## 1. 统一接口契约

- 模块：`week04/src/parser.js`（ESM，`package.json` 声明 `"type": "module"`）。
- 导出：`export function summarize(text)` → `{ validCount, invalidCount, totalMinutes, totalsBySubject, errors }`。
- 输入：UTF-8 文本；按 `/\r?\n/` 切分；物理行号从 1 开始（空行、注释行也占行号）。
- 忽略：空行、纯空白行、以及去除首尾空白后以 `#` 开头的注释行。
- 行格式 `日期|科目|分钟|备注`：用前三个 `|` 切分；备注可为空且允许包含任意数量 `|`；各字段去除首尾空白。
- 错误优先级（严格）：`BAD_FORMAT`（不足 3 个 `|`）→ `INVALID_DATE`（不满足 `^\d{4}-\d{2}-\d{2}$`，或月不在 01–12、日不在 01–31；仅格式校验，不校真实日历/闰年）→ `EMPTY_SUBJECT`（去除空白后为空）→ `INVALID_MINUTES`（仅 ASCII 数字，允许前导零如 `045` 按十进制 45 解释；数值须在 1–300；小数、正负号、内部空格、空串、指数形式非法）。
- 输出：非法行不抛异常，写入 `errors: [{ line, reason }]`，按行号升序；`invalidCount === errors.length`；`totalsBySubject` 为普通对象、科目键按 UTF-16 码元升序；合法行计入 `validCount`、`totalMinutes`、`totalsBySubject`。

## 2. 共享测试清单（`tests/parser.test.mjs`，23 项，预期值全部手写）

| # | 测试名（文件内） | 覆盖点 |
|---:|---|---|
| 01 | empty text returns zeroed structure | 空输入返回全零结构 |
| 02 | blank lines and comment lines only are ignored | 空行/空白/注释行忽略 |
| 03 | single valid record | 单条合法记录 |
| 04 | multiple subjects aggregate and keys are sorted by code unit | 多科目汇总 + 键排序（`C++`/`Math`/中文） |
| 05 | fields are trimmed and empty note is allowed | 字段首尾空白、空备注 |
| 06 | note may contain one or more pipes | 备注含单个/多个 `|` |
| 07 | same subject accumulates across lines | 同科目累加 |
| 08 | blank and comment lines still occupy physical line numbers | 物理行号（含空行/注释占号）与四类错误行号 |
| 09 | CRLF line endings are supported | CRLF 换行 |
| 10 | trailing newline does not create an error or extra record | 末尾换行不产生额外记录 |
| 11 | minute boundaries 1 and 300 are valid; leading zeros parse as decimal | 分钟边界 1/300、前导零 `045` |
| 12 | invalid minutes: 0, 301, negative, decimal, text, empty, sign, space, exponent | 9 种非法分钟（0/301/-1/12.5/abc/空/+5/`1 0`/1e2） |
| 13 | date format boundaries: 01-01, 12-31 and format-only 02-31 are valid | 日期格式边界、仅格式校验口径 |
| 14 | invalid dates: ... | 8 种非法日期（00 月/13 月/32 日/短年/未补零/斜杠/5 位年/字母） |
| 15 | fewer than three pipes yields BAD_FORMAT | 0/1/2 个 `|` → `BAD_FORMAT` |
| 16 | empty or whitespace-only subject yields EMPTY_SUBJECT | 空科目 / 纯空白科目 |
| 17 | error priority: BAD_FORMAT > INVALID_DATE > EMPTY_SUBJECT > INVALID_MINUTES | 多错并存时优先级 |
| 18 | mixed valid and invalid lines | 混合输入：合法行仍统计、错误按行号升序 |
| 19 | full expected object for a mixed input | 完整预期对象（含重复科目与三类错误） |
| 20 | return shape: exact keys, numeric fields, invalidCount matches errors length, keys sorted | 返回结构、类型、键集合与排序 |
| 21 | lines that start with "#" after whitespace are comments; note may contain "#" | 行首空白 + `#` 仍为注释；备注可含 `#` |
| 22 | tabs and spaces around fields are trimmed; "C++" subject works | 制表符/空格裁剪、`C++` 科目 |
| 23 | all-invalid input keeps totalsBySubject empty and errors in ascending order | 全非法输入：空汇总、错误升序 |

**运行结果（2026-12-23 基线搭建时实际执行）**：`node --test week04/tests/parser.test.mjs` → `tests 23 / pass 23 / fail 0`，退出码 0。原始 TAP 输出保存在学生临时证据目录（`%TEMP%\w04-evidence\baseline-test.txt`），待证据归档阶段提交。

## 3. 固定基准数据规格与冻结哈希

- 生成器：`scripts/make-fixture.mjs`，种子 `20260404`，总行数 20,000；**不导入 `src/parser.js`、不调用 `summarize()`**；预期结果按生成规格逐行累计。
- 生成次数：**仅一次**（2026-12-23 基线阶段，退出码 0）。此后两个特性分支只读取已提交文件，不得重新生成、覆盖或修改。
- 组成（固定）：合法 15,000 行；空行 500 行；注释 500 行；非法 4,000 行（`BAD_FORMAT` / `INVALID_DATE` / `EMPTY_SUBJECT` / `INVALID_MINUTES` 各 1,000 行，按种子交错排列）。
- 独立预期摘要：`validCount=15000`、`invalidCount=4000`、`totalMinutes=2269544`、`totalsBySubject` 共 12 个科目、`errors` 4,000 条（行号升序）。

| 文件 | 字节数 | 行数/说明 | SHA256 |
|---|---:|---|---|
| `data/benchmark-fixture.txt` | 617185 | 20000 行（LF 结尾） | `9ab4a2eb42130b899e4e1f569f42d00f2923c9be7088b863a4556ac1106e156b` |
| `data/benchmark-expected.json` | 156042 | 独立预期结果 JSON（单行 + LF） | `c9f2e626af1e5f47b304f61ccfb77ffffe8c5c1a550046e3b56c9b19d2cca0b4` |
| `data/benchmark-manifest.json` | 752 | 记录上述两文件与生成器的 SHA256、字节数、种子、规格计数 | `c728ef8cf252a599fcdb237810173d1b32a0d33683c616acf814542030575676` |
| `scripts/make-fixture.mjs` | 10112 | 生成器（manifest 内记录其 SHA256，等于下表实际值） | `6dbac4605945150f65d84ac357d86b39790fdf531cddfe0e13f4cadc788f7689` |

**其余冻结基线文件（SHA256；供后续核验未被改动）**：

| 文件 | 字节数 | SHA256 |
|---|---:|---|
| `package.json` | 42 | `609158e6c5fbc237939fa3ddf7faab80ab690bdc0c8d584414a885130103c4e8` |
| `src/parser.js`（基线参考实现，不计入 A/B 评分） | 3451 | `5aad9325ac31486d9206ceb656430237dbdc4fcb9960460105daa030d2944967` |
| `src/cli.mjs` | 576 | `b3034f64c57f4e7cc61314a72a9acf7c6758df0e26941f8b1d504116620aa8e2` |
| `tests/parser.test.mjs` | 10422 | `347c33a1153a088e95af75f214e08a06b1196e77bdad7d38d36e5ba025d49322` |
| `scripts/benchmark.mjs` | 11153 | `05298eee74824cf3aca74e2cbdcf390a13e52974e5f57a6883301fbcb4053f31` |
| `data/sample.txt` | 389 | `fbea15676ab5d0ecdb07ea0220724f1ec54639e06c4e73052dd434b5bc2f70bf` |

**哈希校验机制**：
- `benchmark.mjs` 运行时读取 `data/benchmark-manifest.json`，用其中 `fixture.sha256` / `expected.sha256` 校验实际数据文件（另校验字节数与行数）；不一致立即以非零退出码终止，不进入正确性比较与计时。
- `manifest` 自身的 SHA256 由本文件记录（并在证据中复核）；脚本不内嵌任何 fixture/expected 哈希常量。
- **换行备注**：以上哈希基于当前工作区文件的 LF 字节内容；本仓库 `core.autocrlf=true`，新检出可能把工作区文本转为 CRLF，导致工作区字节哈希与记录不一致（此时 `benchmark.mjs` 会安全失败而非静默通过）。做哈希核对时建议使用已提交的 LF 内容或统一确认工作区换行；本阶段未修改仓库换行配置。
- **防篡改**：分支相对基线只允许修改 `week04/src/parser.js`；如 `benchmark.mjs` / `make-fixture.mjs` / 测试 / 数据 / manifest / `package.json` 任一被改动，本轮比较无效，需记录并重做。

## 4. 基准执行顺序（`benchmark.mjs` 契约）

1. 读取 manifest、fixture、expected；
2. 按 manifest 校验两数据文件 SHA256 / 字节数 / 行数，失败 → `BENCHMARK FAIL` + 退出码 1；
3. 校验 expected 摘要与 manifest.spec 计数自洽（`validCount=15000`、`invalidCount=4000`、`errors.length=invalidCount`）；
4. 调用当前分支 `summarize(fixtureText)` 并逐字段深比较（`validCount`、`invalidCount`、`totalMinutes`、`totalsBySubject` 全部键、`errors` 每条 `line`/`reason` 与顺序）；不一致 → 退出码 1，**不预热、不计时、不计分**；
5. `--check-only`：仅输出 `hash-check` 与 `correctness` 结论（不打印任何毫秒、不调用 `performance.now`），退出码 0/1；
6. 完整模式：通过第 4 步后预热 2 次，再计时 5 次；计时区仅包裹 `summarize(fixtureText)` 调用（`performance.now()`），文件读取、哈希、JSON 解析/序列化、结果比较、日志输出均不计时；
7. 输出 5 次耗时（原始浮点毫秒）与排序后第 3 个（索引 2）的**未舍入中位数**；每次计时结果均须与预期一致，否则失败退出；
8. 不接受 `--check-only` 以外的参数（防止通过参数改动计时次数）；`WARMUP_RUNS=2`、`TIMED_RUNS=5` 为脚本内固定常量。

## 5. 性能公平性与计分公式

- 环境：同一台电脑、同一 Node.js 版本（本机 `v22.23.4`，win32 x64）、同一 PowerShell 会话；两方案运行同一 `benchmark.mjs` 与同一固定数据。
- 阈值与公式（全部用**未舍入中位数**计算）：`mFast = min(mA, mB)`，`mSlow = max(mA, mB)`，`r = (mSlow − mFast) / mFast`。
  - `mA === mB` 或 `r < 0.10` → **性能平局**，两方案各 **25.00 分**；
  - `r >= 0.10` → 较快方案 **50.00 分**，较慢方案 **`round(50 × mFast / mSlow, 2)`**（四舍五入保留 2 位）。
- 性能分满分 50；不得为得到想要的胜者临时改动数据、阈值、计时次数、预热次数或权重；单方重测不被接受（若整组受干扰，两方案同协议整体重测并记录原因）。

## 6. 清晰度盲评（50 分）与执行顺序

**5 项 rubric，各 0–10 整数分，每项须写基于实际代码的依据**：
1. 命名与职责划分（10）
2. 控制流与嵌套层级（10）
3. 错误处理与信息可定位性（10）
4. 重复与可维护性（10）
5. 注释/说明与复杂度相称（10）

**客观旁证（只记录、不计分）**：非空非注释 SLOC、分支关键字数、最大嵌套深度；须注明统计方式。

**强制顺序**：
1. 两方案均已提交到各自分支，且 `node --test` 与 `benchmark.mjs --check-only` 通过（只看通过/失败，**不得查看任何耗时**）；
2. 阅读两分支 `parser.js` 全文与相对基线的 diff，记录客观旁证；
3. 完成 `W04-05-clarity-blind-review.md`（评分 + 逐项依据 + 旁证），计算并记录其 SHA256（冻结）；
4. 冻结后才允许在分支上运行完整 `benchmark.mjs`（计时结果写入 `W04-05-performance-comparison.md`）；
5. `W04-06-decision-merge.md` 引用上述两份文件的 SHA256 与内容，按第 7 节决胜规则确定唯一胜者。
- 盲评文件冻结后**不再修改**；若确需修订，另写修订版并保留前一版、哈希与修改原因，原分数不得用性能结果“回调”。
- 分支阶段所有证据草稿保存在 `%TEMP%\w04-evidence\`，不写入工作区，以保证分支上 `git status --short -uall` 为空。

## 7. 总分与决胜规则

- 总分 = 性能分（2 位小数）+ 清晰度分（整数，满分 50）。满分 100。
- **总分相同**时，依次比较（前项分出即止）：
  1. 5 次计时中位数更短（未舍入 ms）；
  2. 清晰度总分更高；
  3. `parser.js` 非空非注释 SLOC 更少；
  4. 最大嵌套深度更小；
  5. 固定优先 **`feat/plan-a-regex`**。
- 第 1 项中位数比较**仅作最终决胜规则**，不得反向重算或修改性能分、清晰度分；所有分数在应用决胜链前已按第 5、6 节锁定。

## 8. 硬门槛与失败处理

- 硬门槛（任一失败则该方案不合格，不参与性能评分、不得合并）：共享测试全通过；`benchmark.mjs` 退出码 0（hash-check 与 correctness 均 OK）；分支相对基线仅改动 `week04/src/parser.js`；提交后工作区与暂存区干净。
- 校验失败时：保留原始错误输出；仅可在原分支修复 `parser.js` 后按同一协议重跑；不得修改测试、预期、数据、manifest、基准脚本或权重来迁就实现。若认定是契约本身歧义，则停止并记录，重新建立新基线版本整体重做。
- 若两方案均不合格：不合并，记录失败并停止，向教师说明。

## 9. 合并、归档与删除约定（摘要）

- 基线提交记录 `$baseline`；两分支均以 `git switch -c <branch> $baseline` 创建，并用 `git merge-base $baseline <branch>` 复核等于 `$baseline`。
- 优胜分支合并：在 `main` 上 `git merge --no-ff $winner`；合并后重跑 `node --test`、`benchmark.mjs`、CLI 冒烟并记录真实输出。
- 落选分支默认**保留不删**；创建附注标签 `archive/w04-<loser>` 指向落选分支 tip，并验证 `git rev-parse "archive/w04-<loser>^{commit}"` 等于 `git rev-parse <loser>`。
- patch 先导出到工作区外固定路径 `%TEMP%\w04-evidence\patches\plan-a-regex.patch` 与 `plan-b-split.patch`（不动态拼文件名），在对应分支执行 `git apply --check --reverse` 验证通过后再复制入 `evidence/raw/patches/`。
- `git branch -d` 对未合并的落选分支会拒绝删除（预期保护）；仅在标签/patch/原始输出已验证落盘且学生明确确认后，才考虑 `git branch -D`。
- 远程协作/PR 口径见 `W04-00-official-requirements.md` §5：默认全本地，不 push、不建远程分支/PR，除非教师确认且学生另行授权。
