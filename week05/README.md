# 第 5 周：Schema 契约断裂惨剧（共同基线）

本目录是第五周终端微实验的**共同基线**，只负责真实复现“采集端输出嵌套 JSON、处理端按平面键名读取”导致的字段契约断裂故障。

- 当前状态：**故障已复现，尚未修复**。
- 本轮不编写最终 JSON Schema，不修复 `collector.js` 与 `processor.js` 的字段错配。

## 1. 实验背景与模块职责

| 文件 | 职责 | 实际契约（【源码确认】） |
|---|---|---|
| `src/collector.js` | 数据采集模块，`collect()` 返回真实嵌套 JSON 对象 | 学生姓名位于 `student.name`，年龄位于 `student.age`，课程位于 `student.courses`；**不存在** `studentName` / `studentAge` 平面键 |
| `src/processor.js` | 数据处理模块，`processRecord(data)` 读取学生信息并生成展示记录 | 按平面键读取 `data.studentName` 与 `data.studentAge`，并在 `data.studentName.trim()` 处进一步访问字符串方法 |

`main()` 将 `collect()` 的输出直接传给 `processRecord(data)`；当以 `node week05/src/processor.js` 直接运行时，未捕获异常真实抛出，进程以退出码 1 结束。

## 2. 预期的数据结构（采集端真实输出）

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

## 3. 故意制造的契约错配

- 采集端：`student.name` / `student.age`（嵌套结构）。
- 处理端：`studentName` / `studentAge`（平面键名）。
- 因此 `data.studentName` 为 `undefined`，紧接着调用 `.trim()` 触发真实的 `TypeError: Cannot read properties of undefined (reading 'trim')`。

这不是手工 `throw new TypeError(...)`，也不是打印错误文本冒充故障；错误由 JavaScript 引擎在属性访问时真实产生。

## 4. 如何运行与复现

在仓库根目录 `E:\human-ai-programming-labs` 执行：

```powershell
# 1) 查看采集模块真实输出（嵌套 JSON）
node -e "import('./week05/src/collector.js').then(m=>console.log(JSON.stringify(m.collect(),null,2)))"

# 2) 复现基线故障（预期退出码 1，输出真实 TypeError 堆栈）
node week05/src/processor.js

# 3) 运行基线故障验证测试（验证故障确实存在；预期 5/5 通过，退出码 0）
node --test week05/tests/baseline-failure.test.mjs
```

基线故障原始证据见 `evidence/W05-01-baseline-failure.md`，完整原始输出另存于 `evidence/W05-01-baseline-failure-raw.txt` 与 `evidence/W05-01-baseline-tests-raw.txt`。

## 5. 依赖与工具

- 仓库根目录**没有** `package.json`、锁文件或 `node_modules`；`week05/package.json` 沿用 `week04/package.json` 的零依赖 ESM 风格：`{"private": true, "type": "module"}`。
- 测试使用 Node.js 内置 `node:test` 与 `node:assert/strict`，与 `week02`、`week04` 的脚本风格一致。
- 当前仓库**没有**任何 JSON Schema 验证库（未发现 `ajv`、`zod`、`joi` 等，也未安装依赖）。
- **推荐方案与安装影响（待授权，本轮未执行）**：如需引入正式 Schema 验证，建议在 `week05` 内本地安装 `ajv`（或改用零依赖手写校验器）；`npm install` 会在 `week05/` 生成 `node_modules/` 和 `package-lock.json`（仓库 `.gitignore` 已忽略 `node_modules/`，但锁文件会新增），并涉及网络下载。本轮未安装任何依赖，未修改根 `package.json` 或锁文件。

## 6. 文件清单

```text
week05/
├── README.md
├── package.json
├── src/
│   ├── collector.js
│   └── processor.js
├── contracts/
│   └── README.md                （仅记录实际契约观察，非最终 JSON Schema）
├── tests/
│   └── baseline-failure.test.mjs
└── evidence/
    ├── W05-01-baseline-failure.md
    ├── W05-01-baseline-failure-raw.txt
    └── W05-01-baseline-tests-raw.txt
```
