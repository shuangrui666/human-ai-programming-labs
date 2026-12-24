# W03-03：共同基线 Commit 核验

- **采集时间**：2026-12-23 18:05 -0800
- **实际执行者**：AI（环境准备阶段）
- **证据等级**：A 级（真实终端输出）

## 1. 三处指针一致

```text
--- COMMON BASELINE CHECK ---
remote.git main: 27a84047e35616e17b358e652f32c5c7dd3572cd
a-student HEAD : 27a84047e35616e17b358e652f32c5c7dd3572cd
b-ai HEAD      : 27a84047e35616e17b358e652f32c5c7dd3572cd
```

**共同基线 commit**：`27a84047e35616e17b358e652f32c5c7dd3572cd`
提交说明：`chore(lab): create common baseline for week 03 human-AI simulation`

## 2. 克隆后的提交图（A 端）

```text
$ git -C ".../a-student" log --graph --oneline --all --decorate
* 27a8404 (HEAD -> main, origin/main, origin/HEAD) chore(lab): create common baseline for week 03 human-AI simulation
```

## 3. 共同基线文件内容（`metadata.txt`）

```text
version=1.0
baseline=common
a_field=unset
b_field=unset
```

两端约定修改同一文件的不同元数据字段：A 端填写 `a_field`，B 端填写 `b_field`；足以形成分叉提交并复现 `[rejected - non-fast-forward]`，同时便于后续整合保留双方有效修改。
