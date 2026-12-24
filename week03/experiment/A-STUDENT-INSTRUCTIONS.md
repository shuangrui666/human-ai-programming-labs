# A 端（学生本人）操作指南 · 第 3 周人机协作模拟实验

> **请由学生本人亲自在终端执行以下命令**，并将真实终端输出（命令原文、输出、退出码、提交 ID）提供给我，以便归档为 `W03-04` 等证据。AI 不会代执行 A 端操作，也不会伪造 A 端记录。
>
> **发布时状态快照（2026-12-23 18:06）**：实验远程 `main` 与 A、B 两端共同基线均为 `27a84047e35616e17b358e652f32c5c7dd3572cd`；B 端（AI 协作代理）已在旧基线上提交 `8c849ad`（修改 `metadata.txt` 的 `b_field`），**尚未推送**。（以上为发布时历史状态，不改写为当前状态。）
>
> **当前结果指引**：实验远程 `main` = `5320159f629872d161148e8f8ac8efb3007218f2`；A 端 `HEAD` / `origin/main` = `7f4fe9bd45603a6ffc730a1787cafd684ebf7085`（A 端未执行 `git fetch`）；B 端 `HEAD` / `origin/main` = `5320159f629872d161148e8f8ac8efb3007218f2`。后续执行证据见 `W03-05`、`W03-08`、`W03-09`。

## 1. A 端目录与远程

```text
A 端目录：E:\human-ai-programming-labs\week03\experiment\w03-collab-lab\a-student
实验远程：E:\human-ai-programming-labs\week03\experiment\w03-collab-lab\remote.git
```

## 2. 请依次执行的命令（PowerShell 或 cmd）

```powershell
cd "E:\human-ai-programming-labs\week03\experiment\w03-collab-lab\a-student"

# 1) 核对起点与远程
git remote -v
git status --short
git rev-parse HEAD

# 2) 修改同一文件的元数据（填写 a_field，保留其他行不变）
#    用任意编辑器把 metadata.txt 中的 a_field=unset 改为 a_field=A-student

# 3) 查看修改并做原子提交
git diff
git add -- metadata.txt
git commit -m "feat(lab): set a_field for student side (A)"
git rev-parse HEAD

# 4) 先推送成功
git push origin main
```

## 3. 预期看到的真实结果

- `git rev-parse HEAD`（第 1 步）应输出共同基线 `27a84047e35616e17b358e652f32c5c7dd3572cd`，`git status --short` 为空。
- `git diff` 应只显示 `a_field=unset` → `a_field=A-student` 一行变化。
- `git push origin main` 应**成功**，输出类似 `main -> main` 且无 `rejected`；远程 `main` 从 `27a8404` 前进到 A 端的新提交。
- 完成后请把上述命令的**真实输出与退出码**发给我（尤其是 A 端提交哈希和 `git push origin main` 的完整输出）。

## 4. 您完成后，AI 将接着执行（B 端，真实复现冲突）

1. B 端 `git push origin main` → 预期真实出现 `[rejected - non-fast-forward]`；
2. B 端 `git fetch origin` → 对比 `origin/main` 与 B 端本地 `main` 的分叉；
3. 保存整合前后 `git log --graph --oneline --all`；
4. 以 `git merge origin/main` 整合（两端改的是同一文件不同字段，预期可保留双方修改），再次推送；
5. 验证远程 `main` 同时包含 `a_field=A-student` 与 `b_field=B-AI-agent`。

> 官网 AI 参与控制面要求「学生必须亲自在终端核查远程配置与分支指针」；后续远程核查与同步决策也请由您本人确认。本实验为**人机协作模拟（A＝学生本人，B＝AI 协作代理）**，不是两名真实学生协作。
