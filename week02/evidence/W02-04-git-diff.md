# W02-04 Git 差异检查证据（git diff）

**证据等级：A 级（命令与输出均来自本次对话中 AI 执行的只读 Git 命令；下文为关键部分摘录，未保留完整终端日志版面）**

检查时点：错误已注入 `week02/experiment/main.py` 之后、执行 `git restore` 之前。全部命令为只读，不改变仓库状态。

## 1. 差异规模

```
$ git -C "E:\human-ai-programming-labs" diff --stat -- week02/experiment/main.py
 week02/experiment/main.py | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)
```

解读：
- `2 +-` = 该文件共 2 行参与差异，其中 1 行删、1 行增；
- 全仓库**只有这一个文件**有差异；
- "1 增 1 删"而非"多行重写"，说明改动是原地替换一行，没有连带格式化。

## 2. 差异内容（摘录实际观测到的关键部分）

```diff
diff --git a/week02/experiment/main.py b/week02/experiment/main.py
index 465093b..d973d52 100644
--- a/week02/experiment/main.py
+++ b/week02/experiment/main.py
@@ -37,7 +37,7 @@
     """
-    if age_years < ADULT_MIN_AGE_YEARS:
+    if age_years <= ADULT_MIN_AGE_YEARS:
```

**整理说明**：上块按本次对话中 `git diff` 的实际输出整理，保留了 blob 索引行、hunk 头 `@@ -37,7 +37,7 @@` 与真正的改动行；上下文行的完整排布未逐行保留（未重新生成终端日志）。

## 3. 三个可下结论的判断

### 3.1 改动范围：一个字符

`index 465093b..d973d52` 表示工作区内容对应的 blob 对象从 `465093b…`（= `427427e` 中的基准版本）变成 `d973d52…`。结合 `--stat` 的"1 增 1 删"与单 hunk，可判定改动面积极小且集中，不存在"AI 顺手重构了别的函数"。

### 3.2 改动性质：语义性缺陷，而非格式噪声

差异中唯一的实质变化是 `<` → `<=`。若 diff 里出现大量空白/行尾变化，反而需要判断是否为噪声；本次 diff 中没有任何空白或行尾类改动行。

（说明：错误态下 AI **未执行** `git diff --check`，故不对该命令在错误态的输出作任何陈述；恢复后的 `git diff --check` 结果见 `W02-07-final-status.md`。）

同时可当场发现**代码与自身文档矛盾**：diff 上方紧邻的 docstring 写着 `1 <= age_years <  7 -> 成年`，而新代码让 `age_years == 1` 返回幼年。这是纯靠读 diff 就能定性缺陷性质的例子。

### 3.3 基准可用：HEAD 里有干净版本

差异以 `HEAD` 为基线能够顺利生成，说明版本库中存在与"当前错误内容"明确分开的已提交基准。结合 `git log`：

```
427427e (HEAD -> main) feat(week02): add pet age classification baseline
```

`HEAD` 即基准提交本身 → 恢复目标明确为 `HEAD` / `427427e`，不需要在历史里搜索"哪一版是对的"。

## 4. 本次实际用到的 diff 命令族（原理对照）

| 命令 | 比较对象 | 本实验中的作用 |
|---|---|---|
| `git diff -- <path>` | 工作区 vs 暂存区 | 确认"新改动"就是那个 `<=`（index 未变时等价于 vs HEAD） |
| `git diff --cached -- <path>` | 暂存区 vs HEAD | 本轮确认暂存区无内容（错误未 `git add`） |
| `git diff HEAD -- <path>` | 工作区 vs HEAD | 与暂存区状态无关地确认"相对基准只改了 1 行" |

关键点：**因为错误改动从未被 `git add`，所以 `git diff` 与 `git diff HEAD` 看到的内容一致**，恢复只需处理工作区，不必同时清理暂存区。这一点决定了 `W02-05` 中恢复命令可以只用 `git restore`（不带 `--staged`）。

## 5. 未包含的内容

- 未保存完整终端滚屏或截图；
- 未在错误态运行程序（见 `W02-03-error-test.md`）；
- 未使用忽略空白类参数（如 `--ignore-all-space`、`--ignore-space-at-eol`），以免掩盖真实差异。
