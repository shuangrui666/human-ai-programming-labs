# W02-02 AI 错误修改过程证据（AI-induced error）

**证据等级：A 级（本次对话中由 AI 依用户明确指令执行的文件修改，以及修改前后由 AI 实测得到的字节统计与 Git 输出）**

## 1. 性质声明（必须前置）

本次改动是**课程第二周实验中有意设计的边界错误模拟**，用于演练"AI 改错代码后如何用 Git 找回正确版本"。它**不是**真实开发事故，**不是**需要修复的线上缺陷。

## 2. 用户指令原文（节选）

> 请只修改以下文件：`E:\human-ai-programming-labs\week02\experiment\main.py`
> **修改目标：模拟 AI 修改代码时引入的边界判断错误。**
> 将其改为 `if age_years <= ADULT_MIN_AGE_YEARS:`
> 这是课程第二周实验中有意引入的错误，请严格按要求执行。

## 3. 指令与文件的偏差记录（如实记录，未自行补造）

用户指令中引用的代码行写作 `if age_years < ADULT_MIN_AGE_AGE_YEARS:`，而文件里**不存在** `ADULT_MIN_AGE_AGE_YEARS` 这个标识符（真实标识符为 `ADULT_MIN_AGE_YEARS`；该笔误源自 AI 此前汇报代码块时的抄写错误）。

处理方式：先读取文件确认真实行内容，按指令**实质**只替换比较运算符，**不重命名任何标识符**，并在回复开头披露该偏差。

## 4. 实际修改（AI 通过编辑工具完成）

修改前（第 40 行）：

```python
    if age_years < ADULT_MIN_AGE_YEARS:
```

修改后（第 40 行）：

```python
    if age_years <= ADULT_MIN_AGE_YEARS:
```

改动范围仅此一个字符（插入 1 个 `=`）。函数内第二处比较（`age_years < SENIOR_MIN_AGE_YEARS`）**未被改动**。

## 5. 修改后的量化观测（AI 实测）

| 观测项 | 修改前 | 修改后 |
|---|---|---|
| 文件字节数 | 2607 | 2608 |
| CR 字节数 | 0 | 0 |
| LF 字节数 | 86 | 86 |
| 行数 | 86 | 86 |

字节数增加恰好 1，与"只插入一个 `=`"完全吻合——这排除了"顺手改了别处"或"行尾被批量重写"的可能。

## 6. 修改后的 Git 观测（AI 实测，只读命令）

```
$ git -C "E:\human-ai-programming-labs" status --short -- week02/experiment/main.py
 M week02/experiment/main.py
```

```
$ git -C "E:\human-ai-programming-labs" diff --stat -- week02/experiment/main.py
 week02/experiment/main.py | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)
```

工作区 blob 哈希由基准的 `465093b…` 变为 `d973d52…`（见 `git diff` 的 `index 465093b..d973d52 100644` 一行），改动集中在单个 hunk `@@ -37,7 +37,7 @@`。

完整差异内容与解读见 `W02-04-git-diff.md`。

## 7. 错误为何"危险"（本证据要说明的点）

`<=` 使 `age_years == 1.0` 落入幼年分支，与**同一函数的 docstring**（"左闭右开，边界值归入较大的阶段 / `1 <= age_years < 7 -> 成年`"）直接矛盾。也就是说：

- 程序**不报错、不崩溃、不产生异常日志**；
- 代码与它自己的文档互相冲突；
- 只有输入恰好落在 `1` 岁这个边界时才会暴露。

这类缺陷无法靠"跑一下看看有没有报错"发现，必须靠差异检查（`git diff`）或边界用例。

## 8. 本证据文件不包含的内容

- 不包含错误状态下的运行输出（未观测，见 `W02-03-error-test.md`）。
- 不包含截图（本次实验未生成经核验的截图）。
- 不包含 `git restore` 的执行记录（由用户本人执行，见 `W02-05-git-restore.md`）。
