# W03-11：B 端（AI 协作代理）基于旧版本的预提交

- **采集时间**：2026-12-23 18:06 -0800
- **实际执行者**：**AI 协作代理（B 端）**，不是学生本人操作。
- **性质声明**：B 端为 AI 模拟协作代理，**不是第二名真实学生**；沿用本机既有全局 Git 身份配置，未伪造第二套身份。
- **状态**：B 端已在共同基线 `27a8404` 上修改同一文件并提交，**尚未执行推送**（须待学生 A 端先推送成功后再尝试推送，以真实复现 `non-fast-forward`）。
- **证据等级**：A 级（真实终端输出）

## 1. 修改前状态

```text
$ git -C ".../b-ai" status --short
(空)
```

## 2. 实际 diff（修改 `metadata.txt` 的 `b_field`）

```text
$ git -C ".../b-ai" diff
diff --git a/metadata.txt b/metadata.txt
index ef3cb73..5b0804e 100644
--- a/metadata.txt
+++ b/metadata.txt
@@ -1,4 +1,4 @@
 version=1.0
 baseline=common
 a_field=unset
-b_field=unset
+b_field=B-AI-agent
```

## 3. 提交与提交 ID

```text
$ git -C ".../b-ai" add -- metadata.txt
$ git -C ".../b-ai" commit -m "feat(lab): set b_field for AI agent side (B)"
[main 8c849ad] feat(lab): set b_field for AI agent side (B)
 1 file changed, 1 insertion(+), 1 deletion(-)

$ git -C ".../b-ai" rev-parse HEAD
8c849adb3e7b23086d657c430d5f3fb74da8b40d
```

## 4. 当前提交图与远程状态

```text
$ git -C ".../b-ai" log --graph --oneline --all --decorate
* 8c849ad (HEAD -> main) feat(lab): set b_field for AI agent side (B)
* 27a8404 (origin/main, origin/HEAD) chore(lab): create common baseline for week 03 human-AI simulation

$ git --git-dir=".../remote.git" rev-parse refs/heads/main
27a84047e35616e17b358e652f32c5c7dd3572cd
```

远程 `main` 仍停在共同基线，等待学生 A 端推送后再由 B 端尝试推送以触发拒推。
