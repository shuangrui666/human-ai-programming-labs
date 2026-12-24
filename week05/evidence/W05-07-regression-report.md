# W05-07 第五周回归验收报告：JSON Schema 契约修复

## 1. 实际运行环境与日期【运行实测】

- 报告日期：`2026-12-24 01:53 (-0800)`；回归测试采集于 `2026-12-24 01:53:22 -0800`，CLI 采集于 `2026-12-24 01:53:29 -0800`。
- 工作目录：`E:\human-ai-programming-labs`（Git Bash 显示 `/e/human-ai-programming-labs`）。
- 操作系统：Windows_NT `10.0.26300` win32 x64（Windows 11 家庭中文版）。
- Node.js：`v22.23.4`；npm：`10.9.9`。
- Git：`main` / `a37f23a7db7c89f79e056cbafbece2e4d2f26a40`；`origin/main` = `684f19ebf6bf428b41965c5ff3e461273d213126`（本地领先 1 个提交，未推送）。
- 依赖：AJV `8.20.0` 安装位置 `week05/node_modules/ajv`，由 `week05/package.json` 与 `week05/package-lock.json` 声明；仓库根目录无 `package.json`、锁文件或 `node_modules`【源码确认】。
- 当前状态：W05-05、W05-06、W05-07 的改动均在工作区，**尚未提交、尚未推送**【运行实测】。

## 2. 修复前的字段错配【源码确认】【运行实测】

- 采集端 `week05/src/collector.js` 的 `collect()` 返回嵌套对象：姓名 `student.name`、年龄 `student.age`、课程 `student.courses`，`metadata.source` 与 `metadata.collectedAt`；顶层**没有** `studentName` / `studentAge`【源码确认】。
- 修复前 `week05/src/processor.js` 按平面键读取 `data.studentName.trim()` 与 `Number(data.studentAge)`，且无任何验证边界【源码确认：基线提交 `a37f23a` 的 `processor.js` L11-12】。
- 直接运行 `node week05/src/processor.js` 真实抛出 `TypeError: Cannot read properties of undefined (reading 'trim')`，退出码 1【运行实测，见 `evidence/W05-01-baseline-failure.md` 与 `evidence/W05-01-baseline-failure-raw.txt`】。
- 原始故障证据三份文件保持未改：`W05-01-baseline-failure.md`、`W05-01-baseline-failure-raw.txt`、`W05-01-baseline-tests-raw.txt`【运行实测】。

## 3. 最终 Schema 契约规则【源码确认】

正式契约文件为 `week05/contracts/schema.json`，使用 JSON Schema Draft 2020-12（`$schema`: `https://json-schema.org/draft/2020-12/schema`）：

- 顶层：`type: object`，`required: ["student", "metadata"]`，`additionalProperties: false`。
- `student`：`type: object`，`required: ["name", "age", "courses"]`，`additionalProperties: false`；`name` 为 `string`，`age` 为 `integer`，`courses` 为 `array`。
- `courses[].items`：`type: object`，`required: ["title", "minutes"]`，`additionalProperties: false`；`title` 为 `string`，`minutes` 为 `integer`。
- `metadata`：`type: object`，`required: ["source", "collectedAt"]`，`additionalProperties: false`；两字段均为 `string`。
- 按已确认规则**未添加**：年龄上下限、学习时长上下限、姓名非空约束、日期格式限制、`source` 枚举【源码确认】。

## 4. AJV 版本与验证方式【源码确认】【运行实测】

- 使用 `ajv@8.20.0` 的 Draft 2020-12 专用实现 `ajv/dist/2020.js`（导出 `Ajv2020` 类），而非默认 Draft 实现【源码确认】。
- `week05/src/processor.js` 从 `../contracts/schema.json` 直接读取正式契约并编译，代码中未复制 Schema、未维护第二套字段定义【源码确认】。
- 构造参数：`{ allErrors: true, removeAdditional: false, coerceTypes: false, useDefaults: false, strict: true }`；明确关闭自动删字段、自动类型转换与默认值填充，保证验证真实输入【源码确认】。
- 验证失败时由 `ContractValidationError` 汇总 AJV 的 `instancePath`、错误消息以及 `missingProperty` / `additionalProperty`，输出字段路径与原因；CLI 打印到 stderr 并设置 `process.exitCode = 1`【源码确认】【运行实测】。

## 5. 处理模块修复说明【源码确认】

- `validateRecord(data)` 先执行 AJV 验证；失败即抛 `ContractValidationError`，不调用后续处理函数【源码确认】。
- `transformRecord(data)` 仅在验证通过后执行，从嵌套路径读取 `data.student.name.trim()`、`data.student.age`、`data.student.courses`，返回 `{ displayName, age, courses }`；已不再读取 `data.studentName` / `data.studentAge`【源码确认】。
- `processRecord(data, transform = transformRecord)` 严格保持“先验证、后处理”顺序；`main(data = collect())` 保留原有处理意图【源码确认】。
- CLI 无参数时处理 `collect()` 并输出 JSON；带 `--stdin` 时从标准输入读取待校验 JSON 文本，用于契约错误验证，不写临时文件、不新增业务功能【源码确认】。
- `week05/src/collector.js` 与 `week05/contracts/schema.json` 本轮及上一轮均未修改【源码确认】【运行实测】。

## 6. 测试命令、退出码与通过数量【运行实测】

| 命令 | 退出码 | 结果 | 原始输出 |
|---|---:|---|---|
| `node --test week05/tests/schema-validation.test.mjs` | `0` | 14/14 通过，0 失败 | `evidence/W05-07-test-output.txt` |
| `node --test week05/tests/processor-contract.test.mjs` | `0` | 10/10 通过，0 失败 | `evidence/W05-07-test-output.txt` |
| `node week05/src/processor.js` | `0` | 正常输出姓名、年龄、课程，无错误堆栈 | `evidence/W05-07-cli-output.txt` |
| 无效 CLI 用例 2（缺 `student.name`） | `1` | 输出 Schema 契约错误 | `evidence/W05-07-cli-output.txt` |
| 无效 CLI 用例 3（`age` 类型错误） | `1` | 输出 Schema 契约错误 | `evidence/W05-07-cli-output.txt` |
| 无效 CLI 用例 4（额外字段） | `1` | 输出 Schema 契约错误 | `evidence/W05-07-cli-output.txt` |
| `node --test week05/tests/baseline-failure.test.mjs`（历史对照） | `1` | 1 通过 / 4 失败（修复后断言过时，见第 9 节） | 仅作历史对照，不计入修复验收失败 |

无效 CLI 均满足：stdout 为空、stderr 含字段路径与原因、无 `undefined.trim()` TypeError、无效数据未进入处理逻辑【运行实测】。

## 7. 正常 CLI 输出【运行实测】

命令：`node week05/src/processor.js`，退出码 `0`，stdout：
```json
{
  "displayName": "小明",
  "age": 18,
  "courses": [
    {
      "title": "程序设计",
      "minutes": 90
    },
    {
      "title": "数据结构",
      "minutes": 120
    }
  ]
}
```
stderr 为空，无错误堆栈【运行实测】。

## 8. 无效 CLI 输出【运行实测】

以下均为 `--stdin` 管道输入，stdout 为空，stderr 为真实输出（完整命令与原始回显见 `evidence/W05-07-cli-output.txt`）：

用例 2（缺少 `student.name`，退出码 `1`）：
```text
Contract validation failed (JSON Schema Draft 2020-12):
/student: must have required property 'name' (missing property: name)
```

用例 3（`age` 为字符串，退出码 `1`）：
```text
Contract validation failed (JSON Schema Draft 2020-12):
/student/age: must be integer
```

用例 4（顶层 `unexpected` 与课程元素 `extraCourse` 额外字段，退出码 `1`）：
```text
Contract validation failed (JSON Schema Draft 2020-12):
/: must NOT have additional properties (additional property: unexpected)
/student/courses/0: must NOT have additional properties (additional property: extraCourse)
```

## 9. 旧基线测试与新验收测试的区别【源码确认】【运行实测】

`week05/tests/baseline-failure.test.mjs` 是修复前的历史故障基线，原样保留、未改写；其部分断言在修复后理应失效，因此其 4 项失败**不计入**本次修复验收失败【源码确认】。逐项预期变化：

| 基线断言 | 修复前 | 修复后预期与实际【运行实测】 |
|---|---|---|
| 01 采集端输出嵌套对象、无平面键 | 通过 | **仍通过**：`collector.js` 未改动 |
| 02 平面夹具 `{studentName, studentAge}` 可处理 | 通过 | **应失败**：平面夹具违反正式 Schema，被拒绝并抛 `ContractValidationError` |
| 03 `processRecord(collect())` 抛真实 `TypeError` | 通过 | **应失败**：嵌套数据校验通过并正常返回（Missing expected exception） |
| 04 `main()` 复现基线故障 | 通过 | **应失败**：`main()` 正常返回（Missing expected exception (TypeError)） |
| 05 CLI 退出码 1、含 raw `TypeError` 堆栈 | 通过 | **应失败**：CLI 正常处理并退出码 0（0 !== 1） |

新验收测试 `week05/tests/processor-contract.test.mjs`（10/10 通过）验证的是修复后的契约行为：合法嵌套数据处理、非法输入被拒且处理函数不被调用、无原始 `TypeError`、CLI 正常与异常退出码【运行实测】。两者定位不同，不应要求旧基线测试在修复后继续全通过【静态推断】。

## 10. 已知限制与尚未验证事项

- 契约未包含业务取值约束（年龄范围、课程时长范围、姓名非空、`collectedAt` 日期格式、`source` 枚举、课程数组非空），这些规则是否需要在后续课程阶段添加属【待确认】；当前按已确认规则实现【源码确认】。
- `processRecord` 的验证基于 AJV 对 JSON 数据模型的校验；直接传入 `undefined`、`NaN`、`BigInt` 等非标准 JSON 值的函数调用场景未单独测试【静态推断】【待确认】。
- CLI 仅支持 `--stdin` 单次 JSON 输入；未验证流式输入、大文件、并发或性能基准【待确认】。
- 未进行教师评分或课程平台验收，本报告**不声称已获老师评分通过**【待确认】。
- 本轮完成证据归档与文档更新，未执行 Git 暂存、提交或推送；W05-05 至 W05-07 全部改动仍处于工作区【运行实测】。

## 11. 标签汇总与证据索引

- 【源码确认】：模块职责、字段路径、Schema 规则、AJV 选项、验证与处理顺序。
- 【运行实测】：全部测试数量与退出码、正常/无效 CLI 输出、文件哈希与 Git 状态。
- 【静态推断】：新旧测试定位差异、非 JSON 值边界。
- 【待确认】：业务约束补充、边界输入与性能场景、教师评分结论。

证据与文档：
- `evidence/W05-07-regression-report.md`（本文件）
- `evidence/W05-07-test-output.txt`（Schema 测试与 processor 契约测试原始输出）
- `evidence/W05-07-cli-output.txt`（正常 CLI 与 3 个无效 CLI 用例原始输出）
- 历史基线：`evidence/W05-01-baseline-failure.md`、`evidence/W05-01-baseline-failure-raw.txt`、`evidence/W05-01-baseline-tests-raw.txt`、`tests/baseline-failure.test.mjs`
