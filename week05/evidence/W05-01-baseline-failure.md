# W05-01 共同基线故障证据：Schema 契约断裂惨剧

## 1. 执行日期与环境【运行实测】

- 执行日期：`2026-12-24 01:27:46 (-0800)`（Git Bash `date` 实测，测试复跑于 `01:28:11` 前完成）
- 工作目录：`E:\human-ai-programming-labs`（`/e/human-ai-programming-labs`）
- 操作系统：Windows 11 家庭中文版 10.0.26300（Build 26300，W05-01 前置环境调查实测）
- Node.js：`v22.23.4`（`node --version` 实测）
- npm：`10.9.9`（依赖调查实测；本次未调用 npm 安装命令）
- 分支与 HEAD：`main` / `684f19ebf6bf428b41965c5ff3e461273d213126`
- 依赖状态：零外部依赖；`week05/package.json` 为 `{"private": true, "type": "module"}`；未安装任何 JSON Schema 验证库

## 2. 实际运行命令与退出码【运行实测】

| 序号 | 命令 | 退出码 | 用途 |
|---:|---|---:|---|
| 1 | `node -e "import('./week05/src/collector.js').then(m=>console.log(JSON.stringify(m.collect(),null,2)))"` | `0` | 证明采集模块输出真实嵌套 JSON |
| 2 | `node week05/src/processor.js` | `1` | 复现真实 TypeError 故障（完整输出另存） |
| 3 | `node --test week05/tests/baseline-failure.test.mjs` | `0` | 验证基线故障可稳定复现：5 项全通过、0 失败 |

说明：命令 3 退出码为 0 表示“故障验证测试全部通过”，**并不表示故障已被修复**；其中第 3、4、5 项恰好断言 `TypeError` 真实发生。

## 3. 采集模块实际输出【运行实测】

命令 1 的真实 stdout：

```json
{
  "student": {
    "name": "小明",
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
  },
  "metadata": {
    "source": "week05-baseline-collector",
    "collectedAt": "2026-12-24"
  }
}
```

可确认：`student` 是嵌套对象，顶层没有 `studentName` / `studentAge` 平面键【源码确认：`week05/src/collector.js` L6-21；运行实测：命令 1 输出一致】。

## 4. 原始 TypeError 关键输出【运行实测】

命令 2 的完整 stderr/stdout 合并输出（保存于 `week05/evidence/W05-01-baseline-failure-raw.txt`，SHA256 `0f9cbf12463e924eee2d936bc5c9595123b0c4465d506c9531408f6fbe21a158`，730 字节 / 13 行；下方为**完整堆栈**，未截取）：

```text
file:///E:/human-ai-programming-labs/week05/src/processor.js:11
  const displayName = data.studentName.trim();
                                       ^

TypeError: Cannot read properties of undefined (reading 'trim')
    at processRecord (file:///E:/human-ai-programming-labs/week05/src/processor.js:11:40)
    at main (file:///E:/human-ai-programming-labs/week05/src/processor.js:18:10)
    at file:///E:/human-ai-programming-labs/week05/src/processor.js:22:3
    at ModuleJob.run (node:internal/modules/esm/module_job:343:25)
    at async onImport.tracePromise.__proto__ (node:internal/modules/esm/loader:681:26)
    at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:117:5)

Node.js v22.23.4
```

基线故障验证测试的完整原始输出另存于 `week05/evidence/W05-01-baseline-tests-raw.txt`（SHA256 `5622ead6113cc7375b050ac4c85bbe9b5be1ed1711f54863a9de7b652d973c37`），摘要：`# tests 5 / # pass 5 / # fail 0`，5 项分别为嵌套输出断言、平面键夹具成功、直接调用 `processRecord(collect())` 抛 `TypeError`、`main()` 复现故障、CLI 子进程退出码 1 且 stderr 包含真实堆栈而非 `SyntaxError`/模块缺失。

## 5. 错误对应的源码位置【源码确认】

- `week05/src/processor.js` L11：`const displayName = data.studentName.trim();` —— 错误发生点（堆栈定位 `processor.js:11:40`）。
- `week05/src/processor.js` L12：`const age = Number(data.studentAge);` —— 同属平面键读取，但尚未执行即已在 L11 中断。
- `week05/src/processor.js` L16-19：`main()` 调用 `collect()` 并将结果原样交给 `processRecord(data)`；堆栈中 `main` 位于 `processor.js:18:10`。
- `week05/src/processor.js` L21-23：直接运行入口 `main()`；堆栈中 `processor.js:22:3`。
- `week05/src/collector.js` L6-21：`collect()` 返回嵌套 `student` 对象（L8-15），无平面键。

## 6. 故障原因分析【源码确认 + 运行实测】

1. **契约错配**：采集端输出嵌套结构 `student.name` / `student.age`【源码确认 `collector.js` L8-10；运行实测命令 1】；处理端按平面键 `data.studentName` / `data.studentAge` 读取【源码确认 `processor.js` L11-12；运行实测测试 02 平面夹具成功、测试 03 使用 `collect()` 输出即失败】。
2. **触发机制**：`data.studentName` 在嵌套对象上为 `undefined`，随后调用 `.trim()` 触发引擎级 `TypeError: Cannot read properties of undefined (reading 'trim')`【运行实测命令 2 完整堆栈】。
3. **排除其他原因**：堆栈显示模块加载成功（已进入 `main` 与 `processRecord`），无 `SyntaxError`、`Cannot find module`、`ERR_MODULE_NOT_FOUND` 或其它依赖异常；测试 02 证明 `processRecord` 在符合平面契约的输入下可正常返回【运行实测测试 02、05】。因此故障确由字段契约不一致导致，而非语法错误、依赖缺失或伪造报错。
4. **当前状态**：故障已真实复现，**尚未修复**；本轮未编写最终 JSON Schema，未改动 `collector.js` / `processor.js` 的字段约定，未掩盖或抑制异常。

## 7. 标签汇总

- 【源码确认】：采集端嵌套结构、处理端平面键读取、错误发生行号与调用链。
- 【运行实测】：命令退出码、采集输出、完整 TypeError 堆栈、5 项基线故障验证测试结果、环境与版本。
