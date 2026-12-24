# week04/ —— 第四周终端微实验：双分支方案决斗（学习打卡记录解析与统计器）

> **当前状态（2026-12-23 基线搭建完成时）**：`week04/` 仅包含**共同基线**（契约、共享测试、固定基准数据与 manifest、证据框架）。
> 尚未创建 `feat/plan-a-regex`、`feat/plan-b-split` 分支，尚无 A/B 实现、无完整计时数据、无合并/标签/patch。
> 本目录任何内容**不代表教师已评分通过**；是否满足课程 A3 评分口径以教师判断为准。

## 1. 官方来源与任务对应

- 官方页面：<https://ai.openkub.com/courses/human-ai-programming/#weeks>（2026-12-23 只读抓取）
- 页面版本：`2026.09.20-r1 · 课程组审阅稿`
- 第四周主题：**第4周 一个想法，能不能保留两种做法？**
- 终端微实验（官方原文）：创建 `feat/plan-a-regex` 与 `feat/plan-b-split` 两个特性分支独立实现，设计统一基准测试输入，对比执行结果与代码清晰度，把优胜分支合入主干并安全处置废弃分支。
- 原文核实、A3 四项评分指标（各 2 分）与“远程协作”措辞疑点详见 [evidence/W04-00-official-requirements.md](evidence/W04-00-official-requirements.md)。
- **边界**：第四周“自选作品第一条端到端业务闭环”是独立任务，不由本微实验代替；本项目不使用 PetHome / SmartFan 仓库。

## 2. 程序与统一契约（在基线冻结）

**程序**：学习打卡记录解析与统计器。纯 Node.js 原生 ESM，零第三方依赖（`package.json` 声明 `"type": "module"`，因此 `src/parser.js` 的 `export` 能被 `.mjs` 测试与 CLI 用 `import` 正常加载）。环境：Windows 11 + PowerShell，Node.js（本机实测 `v22.23.4`）。

**接口**：`src/parser.js` 导出 `export function summarize(text)`，返回
`{ validCount, invalidCount, totalMinutes, totalsBySubject, errors }`。

**输入规则**（与 `tests/parser.test.mjs` 的 23 项手写预期一致）：

1. 按 `/\r?\n/` 切分，行号从 **1** 开始按物理行计数；空行、纯空白行、以及去除首尾空白后以 `#` 开头的注释行被忽略（但仍占行号）。
2. 每行格式 `日期|科目|分钟|备注`：按前三个 `|` 切分；**备注可为空，且允许包含任意数量 `|`**；各字段去除首尾空白。
3. 校验与错误优先级：`BAD_FORMAT`（不足 3 个 `|`）→ `INVALID_DATE`（不匹配 `YYYY-MM-DD`，或月份不在 01–12、日期不在 01–31；**仅格式校验，不校真实日历/闰年**）→ `EMPTY_SUBJECT` → `INVALID_MINUTES`（必须为 ASCII 数字、允许前导零、按十进制解释后为 1–300 的整数；小数、正负号、内部空格、空串均非法）。
4. 非法行不抛异常，按行号升序记入 `errors: [{ line, reason }]`；`invalidCount === errors.length`。
5. `totalsBySubject` 为普通对象，键（科目）按 UTF-16 码元升序排列；合法行计入 `validCount`、`totalMinutes`、`totalsBySubject`。

## 3. 文件清单与用途

```text
week04/
├── package.json                      # { "private": true, "type": "module" }，无依赖
├── README.md                         # 本文件
├── src/
│   ├── parser.js                     # 基线参考实现（保持 main 绿色；不计入 A/B 评分）
│   └── cli.mjs                       # 读文件 → summarize → 输出 JSON；缺参 exit 2，读文件失败 exit 1
├── tests/
│   └── parser.test.mjs               # 共享测试 23 项，预期值全部手写（不调用 summarize 生成）
├── scripts/
│   ├── make-fixture.mjs              # 固定语料/独立预期/manifest 生成器；不导入 parser.js；仅基线阶段运行一次
│   └── benchmark.mjs                 # 读 manifest 校验数据 → 正确性 → 预热 2 + 计时 5 取中位数；--check-only 不计时
├── data/
│   ├── sample.txt                    # 手工小样例（仅用于 CLI 演示）
│   ├── benchmark-fixture.txt         # 固定 20,000 行语料（种子 20260404，生成一次）
│   ├── benchmark-expected.json       # 独立预期结果（按生成规格累计，非 summarize 产出）
│   └── benchmark-manifest.json       # fixture/expected/generator 的 SHA256 与行数/字节数记录
└── evidence/
    ├── README.md                     # 证据规则、角色标注、状态图例
    ├── W04-00-official-requirements.md  # 官方要求原文摘录与口径疑点
    └── W04-02-criteria.md            # 预注册标准：契约、测试、哈希、评分矩阵、盲评顺序
```

> 说明：`W04-01-baseline.md`、`W04-03/04`、`W04-05-clarity-blind-review.md`、`W04-05-performance-comparison.md`、`W04-06`、`W04-07` 与 `evidence/raw/` 属于后续阶段，**尚未创建**，见 `evidence/README.md` 的状态表。

## 4. 复现命令（PowerShell）

```powershell
# 基线共享测试（预期 23/23 通过，exit 0）
node --test week04/tests/parser.test.mjs

# 只做数据哈希 + 正确性检查（不输出任何耗时）
node week04/scripts/benchmark.mjs --check-only

# 完整基准（预热 2 次 + 计时 5 次，输出每次毫秒与中位数；校准后才允许在 A/B 分支运行）
node week04/scripts/benchmark.mjs

# CLI 演示
node week04/src/cli.mjs week04/data/sample.txt
```

> 固定数据与 manifest **已在基线阶段生成并提交，不要再运行 `make-fixture.mjs`**；任何分支都只读取这三个数据文件。

## 5. 评分规则摘要（预注册，分支创建前冻结）

- 硬门槛：共享测试全通过；`benchmark.mjs` 的 `hash-check` 与 `correctness` 均 OK（退出码 0）；分支相对基线**只改 `week04/src/parser.js`**。
- 性能 50 分：取 5 次计时未舍入中位数 `mA`、`mB`，`mFast=min`，`mSlow=max`，`r=(mSlow−mFast)/mFast`；`mA==mB` 或 `r<0.10` → 性能平局各 25.00 分；`r>=0.10` → 快者 50.00 分、慢者 `round(50×mFast/mSlow,2)`。
- 清晰度 50 分：学生盲评 5 项各 0–10 整数（①命名与职责划分 ②控制流与嵌套层级 ③错误处理与信息可定位性 ④重复与可维护性 ⑤注释/说明与复杂度相称），每项写依据；**必须在运行完整计时前完成并冻结哈希**。
- 总分 = 性能分 + 清晰度分。总分相同才依次比较：中位数更短（仅决胜，不重算性能分）→ 清晰度总分 → SLOC → 最大嵌套深度 → 固定优先 `feat/plan-a-regex`。
- 完整规则、测试清单与数据哈希见 [evidence/W04-02-criteria.md](evidence/W04-02-criteria.md)。

## 6. 已实际验证的基线事实（2026-12-23）

- 固定数据生成器（`make-fixture.mjs`）运行一次，退出码 0：20,000 行 = 15,000 合法 + 500 空行 + 500 注释 + 4,000 非法（四类各 1,000）；fixture 617,185 字节、20,000 行；expected 156,042 字节；manifest 752 字节。
- `node --test week04/tests/parser.test.mjs`：23 项通过，0 失败，退出码 0。
- `node week04/scripts/benchmark.mjs --check-only`：`hash-check: OK`、`correctness: OK (validCount=15000, invalidCount=4000, totalMinutes=2269544, subjects=12, errors=4000)`，退出码 0，输出中无任何耗时数字。
- `node week04/src/cli.mjs week04/data/sample.txt`：退出码 0，输出 3 条合法 / 4 条非法（行号 8–11）。
- 以上为基线参考实现的结果，**不是** A/B 方案的对比数据；原始输出由学生保留在临时证据目录，待证据归档阶段提交。

## 7. 执行主体

- 学生本人：确认预注册标准与测试、执行全部 Git 写操作与基准运行、逐行审查任何 AI 生成的方案代码、独立完成清晰度盲评与取舍。
- WorkBuddy：起草并写入本基线脚手架与证据框架、核验数据/哈希/链接。
- Qwen（或其他代码 AI，后续阶段）：在标准冻结后给出 A/B 两套 `parser.js` 实现建议；不得修改测试/基准/数据/评分规则，不操作 Git。
- 自动化工具：`node --test`、`benchmark.mjs` 产生的结果以实际输出为准。
