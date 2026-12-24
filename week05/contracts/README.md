# week05/contracts — 正式 JSON Schema 契约（Draft 2020-12）

本目录存放第五周采集数据的**正式契约** `schema.json`，并处理模块 `week05/src/processor.js` 通过 AJV 8.20.0 的 Draft 2020-12 实现（`ajv/dist/2020.js`）在读取嵌套字段前进行验证。

## 1. 数据结构与字段路径【源码确认】

`collect()` 输出嵌套对象，字段路径如下：

| 路径 | 类型 | 必填 |
|---|---|---|
| `/student` | object | 是 |
| `/student/name` | string | 是 |
| `/student/age` | integer | 是 |
| `/student/courses` | array | 是 |
| `/student/courses/{i}/title` | string | 是 |
| `/student/courses/{i}/minutes` | integer | 是 |
| `/metadata` | object | 是 |
| `/metadata/source` | string | 是 |
| `/metadata/collectedAt` | string | 是 |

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

顶层、`student`、`courses[]` 元素和 `metadata` 均设置 `additionalProperties: false`，不允许额外字段；暂不限制年龄上下限、学习时长上下限、姓名非空、日期格式或 `source` 枚举。完整规则见 `schema.json`。

## 2. 验证方式与错误处理【源码确认】

- `processor.js` 直接读取本目录 `schema.json`，不在代码中复制或维护第二套字段定义。
- 校验器配置：`allErrors: true`、`removeAdditional: false`、`coerceTypes: false`、`useDefaults: false`、`strict: true`，不自动删字段、不自动转换类型。
- 顺序：先验证，验证失败抛 `ContractValidationError`（含字段路径与原因，如 `/student: must have required property 'name'`），处理函数不被调用；CLI 以退出码 1 结束并打印契约错误到 stderr。验证通过后才按 `/student/name`、`/student/age`、`/student/courses` 读取。

## 3. 修复前的契约观察与基线证据【源码确认】

修复前 `src/processor.js` 按平面键读取 `data.studentName` 与 `data.studentAge`，与采集端嵌套结构不匹配，触发真实 `TypeError: Cannot read properties of undefined (reading 'trim')`。原始故障证据保存在 `../evidence/W05-01-baseline-failure.md`、`../evidence/W05-01-baseline-failure-raw.txt`、`../evidence/W05-01-baseline-tests-raw.txt`；修复前历史基线测试 `../tests/baseline-failure.test.mjs` 原样保留。

## 4. 回归验收与当前状态【运行实测】

- Schema 测试 `../tests/schema-validation.test.mjs`：14/14 通过（退出码 0）。
- 处理模块契约测试 `../tests/processor-contract.test.mjs`：10/10 通过（退出码 0）。
- 回归报告与原始输出：`../evidence/W05-07-regression-report.md`、`../evidence/W05-07-test-output.txt`、`../evidence/W05-07-cli-output.txt`。
- 当前改动均在 `main` 工作区，**尚未提交、尚未推送**。
