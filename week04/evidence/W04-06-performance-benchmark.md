# W04-06 A/B 正式性能测试报告

> 依据：`week04/evidence/W04-02-criteria.md` 冻结的契约、执行顺序与计分公式。  
> 测试顺序：**先 A 后 B，每个分支仅运行一次完整 benchmark**。  
> 清晰度评分此前已由学生在 `W04-05-clarity-blind-review.md` 中完成并冻结，本文件不改动该评分。

## 1. 测试对象与冻结信息

| 项目 | A 方案 | B 方案 |
|---|---|---|
| 方案 | Regex | Manual Scanner |
| 分支 | `feat/plan-a-regex` | `feat/plan-b-split` |
| Commit | `7e0c525c070525536959cfc7cb98db5fe2a4df4b` | `2377192f3ffb51240abad4102ed777f7f417cced` |
| 源码文件 | `week04/src/parser.js` | `week04/src/parser.js` |
| 源码提交对象 SHA256 | `e70ba2ef3ab5d3077d69e14a0956ea59323044cf627282c611e5f9cf99f6e5c6` | `6872479f6b652f1f2bf06abddccf7c28d31ea9bc0422173cd476f976a4d1b512` |

共同基线：`fcee4909dcf802ccf3fdff86ccf2b0cb7f4ff73c`

## 2. 运行前核验

两个分支在各自运行前分别完成以下核验，全部通过：

| 核验项 | A 运行前 | B 运行前 |
|---|---|---|
| 当前目录 | `E:\human-ai-programming-labs` | `E:\human-ai-programming-labs` |
| 当前分支 / HEAD | `feat/plan-a-regex` / `7e0c525c070525536959cfc7cb98db5fe2a4df4b` | `feat/plan-b-split` / `2377192f3ffb51240abad4102ed777f7f417cced` |
| `parser.js` 提交对象 SHA256 | `e70ba2ef…f6e5c6` ✅ | `6872479f…d1b512` ✅ |
| fixture SHA256 | `9ab4a2eb…16e156b` ✅ | `9ab4a2eb…16e156b` ✅ |
| expected SHA256 | `c9f2e626…d2cca0b4` ✅ | `c9f2e626…d2cca0b4` ✅ |
| manifest SHA256 | `c728ef8c…30575676` ✅ | `c728ef8c…30575676` ✅ |
| `benchmark.mjs` SHA256 | `05298eee…b4053f31` ✅ | `05298eee…b4053f31` ✅ |
| Node.js 版本 | `v22.23.4` ✅ | `v22.23.4` ✅ |
| 已跟踪文件改动 / 暂存区 | 无 / 空 ✅ | 无 / 空 ✅ |
| `W04-05-clarity-blind-review.md` | 保留，SHA256 `5eaf8d2f…1a2c16aee` ✅ | 保留，SHA256 `5eaf8d2f…1a2c16aee` ✅ |

运行命令（两分支相同）：

```text
node week04/scripts/benchmark.mjs
```

未使用 `--check-only`，未重测任一方案。

## 3. 测试环境

| 项目 | 记录 |
|---|---|
| 操作系统 | Microsoft Windows 11 家庭中文版，版本 10.0.26300（Build 26300） |
| Node.js | `v22.23.4`（win32 x64） |
| npm | `10.9.9`（未参与 benchmark） |
| CPU | AMD Ryzen 7 H 255 w/ Radeon 780M Graphics，8 核 / 16 逻辑处理器 |
| 电源计划 | 平衡（GUID `381b4222-f694-41f0-9685-ff5bb260df2e`） |
| Shell / 工作目录 | Git Bash；`E:\human-ai-programming-labs` |
| 运行方式 | 单终端串行执行，先 A 后 B；测试期间未启动其他任务，未修改 Node 版本、电源模式或 Git 配置 |

未对后台进程负载、CPU 温度/频率进行独立监测；相关限制见第 9 节。

## 4. 测试顺序与时间

| 顺序 | 分支 | 切换分支时间 | benchmark 开始 | benchmark 结束 | 退出码 |
|---:|---|---|---|---|---:|
| 1（A） | `feat/plan-a-regex` | 2026-12-24 01:15:27 -0800 | 2026-12-24 01:15:30 -0800 | 2026-12-24 01:15:31 -0800 | 0 |
| 2（B） | `feat/plan-b-split` | 2026-12-24 01:15:35 -0800 | 2026-12-24 01:15:37 -0800 | 2026-12-24 01:15:38 -0800 | 0 |

完整原始输出另存于临时证据目录（未写入仓库）：

| 原始输出文件 | 字节数 | SHA256 |
|---|---:|---|
| `C:\Users\神双睿\AppData\Local\Temp\w04-evidence\W04-06-benchmark-A-raw.txt` | 846 | `a8528fda44e77cc1e51f4089a556338c3ac4a38ac79c35e087e2386dc989afac` |
| `C:\Users\神双睿\AppData\Local\Temp\w04-evidence\W04-06-benchmark-B-raw.txt` | 857 | `2a9577e5caa1c8ad4cb7ca0f2d8f4b55d3eea624f46b77702db8605b633e4bf2` |

## 5. A 方案（`feat/plan-a-regex`）完整原始输出

```text
== W04 benchmark ==
mode: full
manifest: data/benchmark-manifest.json sha256=c728ef8cf252a599fcdb237810173d1b32a0d33683c616acf814542030575676
manifest-schema: w04-benchmark-manifest/v1
fixture: data/benchmark-fixture.txt bytes=617185 sha256=9ab4a2eb42130b899e4e1f569f42d00f2923c9be7088b863a4556ac1106e156b
expected: data/benchmark-expected.json bytes=156042 sha256=c9f2e626af1e5f47b304f61ccfb77ffffe8c5c1a550046e3b56c9b19d2cca0b4
hash-check: OK
correctness: OK (validCount=15000, invalidCount=4000, totalMinutes=2269544, subjects=12, errors=4000)
node: v22.23.4 platform: win32 arch: x64
warmup: 2
timed-runs: 5
run 1: 12.4041 ms
run 2: 9.947900000000004 ms
run 3: 10.493399999999994 ms
run 4: 9.221800000000002 ms
run 5: 8.672500000000014 ms
median: 9.947900000000004 ms
result-check: OK (all timed runs matched the independent expected result)
```

### A 五次耗时与未舍入中位数

| 次数 | 耗时（ms，原始值） |
|---:|---:|
| 1 | 12.4041 |
| 2 | 9.947900000000004 |
| 3 | 10.493399999999994 |
| 4 | 9.221800000000002 |
| 5 | 8.672500000000014 |
| **未舍入中位数** | **9.947900000000004** |

正确性检查：`hash-check: OK`；`correctness: OK`；`result-check: OK`；退出码 0。

## 6. B 方案（`feat/plan-b-split`）完整原始输出

```text
== W04 benchmark ==
mode: full
manifest: data/benchmark-manifest.json sha256=c728ef8cf252a599fcdb237810173d1b32a0d33683c616acf814542030575676
manifest-schema: w04-benchmark-manifest/v1
fixture: data/benchmark-fixture.txt bytes=617185 sha256=9ab4a2eb42130b899e4e1f569f42d00f2923c9be7088b863a4556ac1106e156b
expected: data/benchmark-expected.json bytes=156042 sha256=c9f2e626af1e5f47b304f61ccfb77ffffe8c5c1a550046e3b56c9b19d2cca0b4
hash-check: OK
correctness: OK (validCount=15000, invalidCount=4000, totalMinutes=2269544, subjects=12, errors=4000)
node: v22.23.4 platform: win32 arch: x64
warmup: 2
timed-runs: 5
run 1: 9.568699999999993 ms
run 2: 7.6329000000000065 ms
run 3: 7.091499999999996 ms
run 4: 6.3626000000000005 ms
run 5: 6.089799999999997 ms
median: 7.091499999999996 ms
result-check: OK (all timed runs matched the independent expected result)
```

### B 五次耗时与未舍入中位数

| 次数 | 耗时（ms，原始值） |
|---:|---:|
| 1 | 9.568699999999993 |
| 2 | 7.6329000000000065 |
| 3 | 7.091499999999996 |
| 4 | 6.3626000000000005 |
| 5 | 6.089799999999997 |
| **未舍入中位数** | **7.091499999999996** |

正确性检查：`hash-check: OK`；`correctness: OK`；`result-check: OK`；退出码 0。

## 7. 性能评分计算

按 `W04-02-criteria.md` 第 5 节，全部使用五次耗时排序后的第 3 个未舍入中位数：

- `mA`（A 中位数）= `9.947900000000004` ms
- `mB`（B 中位数）= `7.091499999999996` ms
- `mFast = min(mA, mB)` = `7.091499999999996` ms（B）
- `mSlow = max(mA, mB)` = `9.947900000000004` ms（A）
- `r = (mSlow − mFast) / mFast = 0.40279207501939074`（约 40.28%）
- 中位数不相同，且 `r ≥ 0.10`，因此不判平局：
  - B（较快方）性能分：`50.00`
  - A（较慢方）性能分：`round(50 × mFast / mSlow, 2) = round(50 × 7.091499999999996 / 9.947900000000004, 2) = 35.64`

### 得分汇总

| 方案 | 清晰度分（已冻结） | 性能分 | 总分（清晰度 + 性能） |
|---|---:|---:|---:|
| A：Regex | 42 | 35.64 | **77.64** |
| B：Manual Scanner | 43 | 50.00 | **93.00** |

说明：本报告只按冻结公式记录性能测试数据与计算得分；清晰度分未做任何修改。按当前已冻结规则计算，B 总分高于 A，但最终取舍、合并与归档仍需按流程由学生确认后另行记录，不在本轮执行。

## 8. 最终 Git 状态

| 项目 | 结果 |
|---|---|
| 当前分支 | `feat/plan-b-split` |
| 当前 HEAD | `2377192f3ffb51240abad4102ed777f7f417cced` |
| `git status --short -uall` | `?? week04/evidence/W04-05-clarity-blind-review.md`；`?? week04/evidence/W04-06-performance-benchmark.md` |
| `git diff --name-only` | 空（无已跟踪文件改动） |
| `git diff --cached --name-only` | 空（暂存区为空） |
| A/B 提交与源码 | 未改动（A `7e0c525…` / B `2377192…`） |
| `W04-05-clarity-blind-review.md` | 保留，SHA256 仍为 `5eaf8d2f46c5e0853a2956744bd7de4774ea17d5358ab4d2532bf1e1a2c16aee` |

## 9. 异常与环境干扰记录

- 两次完整 benchmark 均退出码 0；`hash-check: OK`、`correctness: OK`、`result-check: OK`，未出现哈希不匹配、正确性失败、脚本异常或环境变化。
- 测试期间未启动其他任务，未修改源码、测试脚本、固定语料、Node 版本、电源模式或 Git 配置；未重测任一方案。
- 观察到的计时波动事实：两个方案的 5 次耗时整体均呈逐次下降（A：12.4041 → 8.6725 ms；B：9.5687 → 6.0898 ms），每轮之间可能存在残余预热/JIT/GC 或系统调度影响。该波动已如实记录，按任务书不进行额外重测。
- 本轮未对系统后台进程负载、CPU 温度/降频进行独立监测，因此无法确认是否存在不可见的环境干扰；判定仅基于本报告记录的两次原始输出与冻结计分规则。
