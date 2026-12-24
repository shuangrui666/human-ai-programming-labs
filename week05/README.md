# 第 5 周：Schema 契约断裂惨剧（已修复与回归验收）

本目录记录第五周终端微实验：先真实复现“采集端输出嵌套 JSON、处理端按平面键读取”导致的字段契约断裂故障，再通过正式 JSON Schema 与 AJV 验证完成修复，并归档回归证据。

- 当前状态：**修复已完成，回归验收通过（14/14 + 10/10）**；相关改动仍在 `main` 工作区，**尚未提交、尚未推送**。
- 采集端 `src/collector.js` 与修复前基线证据保持原样，未修改。

## 1. 模块职责与字段路径【源码确认】

| 文件 | 职责 | 实际契约 |
|---|---|---|
| `src/collector.js` | `collect()` 返回真实嵌套 JSON 对象 | `student.name`、`student.age`、`student.courses[].title`、`student.courses[].minutes`、`metadata.source`、`metadata.collectedAt`；无 `studentName` / `studentAge` 平面键 |
| `src/processor.js` | `processRecord(data)` 先验证、后处理 | 使用 AJV 按 `contracts/schema.json` 验证；通过后读取 `data.student.name`、`data.student.age`、`data.student.courses`，返回 `{ displayName, age, courses }` |

采集端真实输出结构（字段路径）：

```json
{
  "student": {
    "name": "小明",
    "age": 18,
    "courses": [
      { "title": "程序设计", "minutes": 90 },
      { "title": "数据结构", "minutes": 120 }
    ]
  },
  "metadata": {
    "source": "week05-baseline-collector",
    "collectedAt": "2026-12-24"
  }
}
```

## 2. 正式契约与 AJV 验证【源码确认】

- 正式 Schema：`contracts/schema.json`，使用 **JSON Schema Draft 2020-12**（`$schema`: `https://json-schema.org/draft/2020-12/schema`）。
- 验证器：在 `week05` 内本地安装 **AJV 8.20.0**，使用 Draft 2020-12 专用实现 `ajv/dist/2020.js`（`Ajv2020`）。
- 规则：顶层必须有 `student` 与 `metadata`；`student` 必须有 `name`(string)、`age`(integer)、`courses`(array)；课程元素必须有 `title`(string)、`minutes`(integer)；`metadata` 必须有 `source`、`collectedAt`(均为 string)；各层 `additionalProperties: false`。未添加年龄/时长上下限、姓名非空、日期格式或 `source` 枚举。
- 校验器关闭 `removeAdditional`、`coerceTypes`、`useDefaults`，开启 `strict: true`，保证真实输入不被删字段或自动转换【源码确认】。

## 3. 先验证后处理与无效输入报告【源码确认】

处理顺序：`collect()` 获取采集数据 → `validateRecord(data)` 用 AJV 验证 → 失败则抛 `ContractValidationError` 并停止；成功才调用 `transformRecord(data)` 读取嵌套字段。

- 错误信息包含 AJV 的字段路径（如 `/student`、`/student/age`、`/student/courses/0`）与原因（如 `must have required property 'name'`、`must be integer`、`must NOT have additional properties`），并补充缺失/额外字段名。
- CLI 正常数据退出码 0 并输出 JSON；无效数据 stdout 为空、stderr 输出契约错误、退出码 1；不再出现原始的 `undefined.trim()` TypeError。
- CLI 支持 `--stdin` 从标准输入读取待校验 JSON，便于验证非法输入，例如：

```powershell
printf '%s' '{"student":{"age":18,"courses":[]},"metadata":{"source":"manual","collectedAt":"2026-12-24"}}' | node week05/src/processor.js --stdin
```

## 4. 安装依赖与运行测试

在仓库根目录 `E:\human-ai-programming-labs` 执行：

```powershell
# 首次安装依赖（仅 week05 本地，不安装到仓库根目录）
cd week05
npm install
cd ..

# Schema 契约验证测试（预期 14/14 通过，退出码 0）
node --test week05/tests/schema-validation.test.mjs

# 处理模块契约测试（预期 10/10 通过，退出码 0）
node --test week05/tests/processor-contract.test.mjs

# 正常 CLI（预期退出码 0，输出姓名、年龄、课程）
node week05/src/processor.js
```

仓库 `.gitignore` 中的 `node_modules/` 已忽略 `week05/node_modules/`；`week05/package-lock.json` 为新增锁文件。

## 5. 修复前基线证据与历史测试【源码确认】

修复前的错配为：采集端 `student.name` / `student.age`（嵌套） vs 处理端 `data.studentName.trim()` / `Number(data.studentAge)`（平面键），直接运行触发真实 `TypeError: Cannot read properties of undefined (reading 'trim')`。

- 原始故障证据：`evidence/W05-01-baseline-failure.md`、`evidence/W05-01-baseline-failure-raw.txt`、`evidence/W05-01-baseline-tests-raw.txt`（均保持不变）。
- 修复前的历史基线测试：`tests/baseline-failure.test.mjs`（原样保留，未改写）。**修复后其 01 仍通过，02–05 因断言旧错配/TypeError 而预期失败**；这些失败属于历史断言过时，不计入修复验收失败。
- 本轮回归验收报告与原始输出：`evidence/W05-07-regression-report.md`、`evidence/W05-07-test-output.txt`、`evidence/W05-07-cli-output.txt`。

## 6. 文件清单

```text
week05/
├── README.md                        （本说明）
├── package.json                     （本地声明 ajv ^8.20.0）
├── package-lock.json                （npm 安装生成）
├── src/
│   ├── collector.js                 （未修改：真实嵌套采集输出）
│   └── processor.js                 （已修复：AJV 先验证，再按嵌套路径处理）
├── contracts/
│   ├── README.md                    （正式契约说明）
│   └── schema.json                  （正式 JSON Schema Draft 2020-12）
├── tests/
│   ├── baseline-failure.test.mjs    （修复前历史基线，原样保留）
│   ├── schema-validation.test.mjs   （W05-05 新增，14 项）
│   └── processor-contract.test.mjs  （W05-06 新增，10 项）
└── evidence/
    ├── W05-01-baseline-failure.md
    ├── W05-01-baseline-failure-raw.txt
    ├── W05-01-baseline-tests-raw.txt
    ├── W05-07-regression-report.md
    ├── W05-07-test-output.txt
    └── W05-07-cli-output.txt
```
