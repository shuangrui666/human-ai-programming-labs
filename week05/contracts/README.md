# week05/contracts — 契约观察记录（非最终 Schema）

本目录仅记录共同基线中两个模块**实际存在**的字段契约，用于说明故障来源。

## 采集端实际输出（`week05/src/collector.js`）

`collect()` 返回嵌套对象，学生姓名位于 `student.name`，年龄位于 `student.age`：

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

## 处理端实际读取（`week05/src/processor.js`）

`processRecord(data)` 按平面键读取 `data.studentName` 与 `data.studentAge`，并在 `data.studentName.trim()` 处进一步访问字符串方法。

## 当前状态

- 上述两份契约互不匹配，基线故障已在 `week05/evidence/W05-01-baseline-failure.md` 中真实复现。
- **本目录尚未定义最终 JSON Schema，也未做任何修复**；后续 Schema 设计与修复需另行授权。
