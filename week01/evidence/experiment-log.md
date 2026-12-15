# 第五节 · Python 依赖微实验记录（真实命令与输出）

实验日期：2026-12-15　系统：Windows 11 (win32) / cmd.exe
实验目录：`E:\human-ai-programming-labs\week01\experiment`
被实验脚本：`main.py`（走失宠物搜索半径估算，真实第三方依赖：`rich`、`python-dateutil`）

> 本文件只记录**真实执行过的命令与其原始输出**。凡未执行的检查，均写在第 9 节"未做的事"里，不混入结论。

---

## 0. 环境基线（实测）

| 项目 | 实测值 | 取证命令 |
|---|---|---|
| 系统 Python | `Python 3.14.6` | `python -V` |
| 系统 Python 安装位置 | `D:\Python` | `python -m pip show python-dateutil` 的 `Location` 字段 |
| 虚拟环境路径 | `E:\human-ai-programming-labs\week01\experiment\.venv` | `python -m venv .venv` 创建 |
| venv 内 Python | `Python 3.14.6` | `.venv\Scripts\python.exe -V` |
| venv 内 pip | `26.1.2`（创建后未升级） | `python -m pip list` |

---

## 1. 创建干净虚拟环境

```bat
cd /d E:\human-ai-programming-labs\week01\experiment
python -m venv .venv
.venv\Scripts\python.exe -m pip list
```

输出（新建 venv 只有 pip，确认与全局 site-packages 隔离）：

```text
Package Version
------- -------
pip     26.1.2
```

---

## 2. 【故意失败】不装依赖直接运行

```bat
.venv\Scripts\python.exe main.py dog 3
```

真实报错（**修复前**）：

```text
Traceback (most recent call last):
  File "E:\human-ai-programming-labs\week01\experiment\main.py", line 15, in <module>
    from dateutil.relativedelta import relativedelta
ModuleNotFoundError: No module named 'dateutil'
```

失败原因：脚本第 15 行 `from dateutil.relativedelta import relativedelta` 需要第三方包
`python-dateutil`（导入名是 `dateutil`，与包名不同），干净 venv 里没有它。

---

## 3. 建立 requirements.txt

在 `experiment/requirements.txt` 写入脚本的**直接依赖**（不含传递依赖）：

```text
rich==15.0.0
python-dateutil==4.0.0
```

> 注意：先写 `rich` / `python-dateutil`（不钉版本）跑通安装，再用第 6 步的 `pip freeze`
> 结果把版本固化，避免"凭记忆写版本号"。

---

## 4. 安装依赖

```bat
.venv\Scripts\python.exe -m pip install rich python-dateutil
```

结果：**成功**，共装 6 个包（2 个直接依赖 + 4 个传递依赖）。
原先担心的"Python 3.14.6 太新导致没有 wheel"没有发生——`rich`、`python-dateutil`
及其传递依赖都是 `py3-none-any` 纯 Python 包，不依赖平台二进制 wheel。

安装结束时 pip 提示 `26.1.2 -> 26.3.1` 可升级，**未升级**（升级 pip 与本次实验无关，
且会改变环境基线，故不动）。

---

## 5. 【修复后】同一命令重新运行，四组输入

```bat
.venv\Scripts\python.exe main.py dog 3
.venv\Scripts\python.exe main.py cat 0
.venv\Scripts\python.exe main.py hamster 1
.venv\Scripts\python.exe main.py rabbit abc
```

### CASE A `dog 3`（正常）

```text
                       走失搜索建议（基准日 2026-12-15）
┏━━━━━━┳━━━━━━━━━━━━━┳━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ 宠物 ┃ 走失时长(h) ┃ 推荐半径(km) ┃ 下次疫苗提醒 ┃ 说明                      ┃
┡━━━━━━╇━━━━━━━━━━━━━╇━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━━━━━━━━━━━━┩
│ 狗   │           3 │         4.92 │ 2027-12-15   │ 受声音和气味牵引，活动范… │
└──────┴─────────────┴──────────────┴──────────────┴───────────────────────────┘
半径放大系数=1.35  基准半径=2.0km
```

数值核对：`2.0 × 1.35³ = 4.92075` → `round(..., 2)` = **4.92** ✔

### CASE B `cat 0`（边界：0 小时）

```text
│ 猫   │           0 │          0.3 │ 2027-12-15   │ 受惊后多就近躲藏，半径小… │
半径放大系数=1.35  基准半径=0.3km
```

`0.3 × 1.35⁰ = 0.3` → 恰好等于基准半径 ✔

### CASE C `hamster 1`（未知类型，脚本主动报错退出）

```text
未知宠物类型：hamster；可选：dog, cat, rabbit
```

### CASE D `rabbit abc`（非数字输入，脚本主动报错退出）

```text
走失时长必须是数字，收到：'abc'
```

> CASE C/D 里表格"说明"列被 `rich` 按终端宽度截断为 `活动范…`，属显示层截断，
> 不影响数据；终端宽度更宽时会显示完整文本。

---

## 6. 精确版本（`pip freeze`，用于固化 requirements）

```bat
.venv\Scripts\python.exe -m pip freeze
```

```text
markdown-it-py==4.3.0
mdurl==0.1.2
Pygments==2.21.0
python-dateutil==4.0.0
rich==15.0.0
tzdata==2026.6
```

只有第 4、5 行是本脚本的**直接依赖**，已写入 `requirements.txt`；
其余 4 个是 `rich` / `python-dateutil` 的传递依赖，交给 pip 自动解析，不写进
requirements，以免以后升级 `rich` 时被无关旧版本锁死。

---

## 7. 独立复现验证（关键：证明 requirements.txt 真的能一次修好）

第 4 步是"直接 `pip install 包名`"，这**不能**证明 `requirements.txt` 本身写对了。
因此另建一个**一次性干净 venv**（位于仓库外 `E:\pethome-labs-tmp\verify-nodeps`），
只用 `requirements.txt` 走一遍完整流程：

| 步 | 命令 | 真实结果 |
|---|---|---|
| 7.1 | `python -m venv E:\pethome-labs-tmp\verify-nodeps` | 创建成功 |
| 7.2 | `...\Scripts\python.exe -m pip list` | 仅 `pip 26.1.2`（确认干净） |
| 7.3 | `...\Scripts\python.exe main.py dog 3` | 复现同一报错：`ModuleNotFoundError: No module named 'dateutil'`（`main.py` 第 15 行） |
| 7.4 | `...\Scripts\python.exe -m pip install -r requirements.txt` | `Successfully installed markdown-it-py-4.3.0 mdurl-0.1.2 pygments-2.21.0 python-dateutil-4.0.0 rich-15.0.0 tzdata-2026.6` |
| 7.5 | `...\Scripts\python.exe -m pip freeze` | 与第 6 步**逐行一致** |
| 7.6 | `...\Scripts\python.exe main.py dog 3` | 输出与 CASE A 一致（4.92km / 2027-12-15） |
| 7.7 | `rmdir /s /q E:\pethome-labs-tmp` | 输出 `TEMP_REMOVED`（临时环境已删除，未留在仓库内） |

结论：`requirements.txt` 足以把"缺依赖失败"一次性修复为"正常运行"，且版本可复现。

---

## 8. 两处必须如实说明的测量细节

### 8.1 第一轮退出码回显不可信（cmd.exe 变量提前展开）

第一轮我用这种写法测退出码：

```bat
.venv\Scripts\python.exe main.py hamster 1 & echo [EXIT=%ERRORLEVEL%]
```

四组**全部显示 `[EXIT=0]`，包括两个错误分支**。这是 cmd.exe 的特性：同一条命令行在
解析阶段就展开了 `%ERRORLEVEL%`，取到的是**执行前**的值，因此该数字无意义。

改用 `&&` / `||` 分支复测（不依赖变量展开）：

```bat
.venv\Scripts\python.exe main.py dog 3 >nul && echo ZERO || echo NONZERO
```

| 输入 | 复测结果 |
|---|---|
| `dog 3` | `ZERO` |
| `hamster 1` | `NONZERO` |
| `rabbit abc` | `NONZERO` |

即：正常输入返回 0，两类错误输入返回非 0（脚本里是 `return 2`），符合设计。
**第一轮那批 `[EXIT=0]` 不回显为证据**，只作为"测量方法本身有坑"的记录保留。

### 8.2 全局 Python 里其实有 `python-dateutil`，但缺 `rich`

```bat
python -m pip show python-dateutil
```

```text
Name: python-dateutil
Version: 2.9.0.post0
Location: D:\Python\Lib\site-packages
Requires: six
Required-by: arrow, jupyter_client, pandas
```

所以直接用全局 `python main.py dog 3` 时报的是**另一个**错：

```text
  File "E:\human-ai-programming-labs\week01\experiment\main.py", line 16, in <module>
    from rich.console import Console
ModuleNotFoundError: No module named 'rich'
```

两点说明：
1. 全局已有 `python-dateutil 2.9.0.post0`（被 `arrow`/`pandas` 等占用），这正说明
   **必须用 venv**：若直接往全局装 `python-dateutil 4.0.0` 覆盖 2.9.0，可能破坏用户
   已有的 pandas/jupyter 环境。本次实验**全程未对全局环境做任何安装或改动**。
2. 全局缺 `rich` 是环境现状，不是我删除的；本次实验也没有用全局包来"绕过"venv 实验。

---

## 9. 未做的事 / 边界

- **未**升级 venv 内的 pip（仍是 26.1.2），**未**升级或卸载全局任何包。
- **未**把 `.venv` 提交进仓库：Python 创建 venv 时会自动写入 `.venv\.gitignore`（内容含 `*`），
  `git status --short --untracked-files=all -- week01` 的输出里没有出现任何 `.venv` 文件；
  另外本次在仓库根新增了 `.gitignore`，显式排除 `.venv/`、`__pycache__/`、`.env`、`node_modules/` 等。
- **未**为脚本添加单元测试或 CI；本实验只覆盖"依赖缺失 → 修复"这一条链路。
- **未**验证 `rich` 在更窄/更宽终端下的排版，仅记录了实际终端宽度下的截断现象。
- 脚本里的"基准日"固定为 `date(2026, 12, 15)`（便于结果可复现），因此"下次疫苗提醒"
  不随真实系统日期变化，这是刻意设计，不是 bug。

---

## 10. 一句话结论

在**只含 pip 26.1.2 的干净 venv**（Python 3.14.6）中，脚本因缺 `python-dateutil` 在
`main.py:15` 抛出 `ModuleNotFoundError`；写入 `requirements.txt`（`rich==15.0.0`、
`python-dateutil==4.0.0`）并安装后，四组输入均按设计工作，且在另一个一次性干净 venv 中
用 `requirements.txt` 完整复现了同一条"失败 → 修复"链路。
