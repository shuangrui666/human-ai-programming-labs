# W03-02：独立实验远程与 A/B 双端克隆

- **采集时间**：2026-12-23 18:05 -0800
- **实际执行者**：**AI（实验环境准备阶段）**
- **性质声明**：A 端＝学生本人（目录已备好，关键操作待学生本人执行）；B 端＝AI 协作代理。**这是人机协作模拟，不是两名真实学生结对参与。**
- **证据等级**：A 级（真实终端输出）

## 1. 建立 bare 实验远程与基线准备目录

实际命令与返回：

```text
$ git init --bare -b main "E:/human-ai-programming-labs/week03/experiment/w03-collab-lab/remote.git"
Initialized empty Git repository in E:/human-ai-programming-labs/week03/experiment/w03-collab-lab/remote.git/

$ git init -b main "E:/human-ai-programming-labs/week03/experiment/w03-collab-lab/bootstrap"
Initialized empty Git repository in E:/human-ai-programming-labs/week03/experiment/w03-collab-lab/bootstrap/.git/
```

在 `bootstrap/` 中由 AI 创建共同基线文件 `README.md` 与 `metadata.txt`（`version=1.0`、`baseline=common`、`a_field=unset`、`b_field=unset`），并提交推送到 bare 远程：

```text
$ git -C ".../bootstrap" add -- README.md metadata.txt
$ git -C ".../bootstrap" commit -m "chore(lab): create common baseline for week 03 human-AI simulation"
[main (root-commit) 27a8404] chore(lab): create common baseline for week 03 human-AI simulation
 2 files changed, 12 insertions(+)
 create mode 100644 README.md
 create mode 100644 metadata.txt

$ git -C ".../bootstrap" remote add origin ".../remote.git"
$ git -C ".../bootstrap" push -u origin main
branch 'main' set up to track 'origin/main'.
To E:/human-ai-programming-labs/week03/experiment/w03-collab-lab/remote.git
 * [new branch]      main -> main
```

> 基线建立属环境准备，由 AI 执行并如实标注，不冒充学生 A 端操作。

## 2. 从同一远程克隆 A、B 两份独立工作副本

```text
$ git clone ".../remote.git" ".../a-student"
Cloning into 'E:/human-ai-programming-labs/week03/experiment/w03-collab-lab/a-student'...
done.

$ git clone ".../remote.git" ".../b-ai"
Cloning into 'E:/human-ai-programming-labs/week03/experiment/w03-collab-lab/b-ai'...
done.
```

两端远程配置完全一致（`git remote -v` 真实输出）：

```text
origin	E:/human-ai-programming-labs/week03/experiment/w03-collab-lab/remote.git (fetch)
origin	E:/human-ai-programming-labs/week03/experiment/w03-collab-lab/remote.git (push)
```

- A 端目录：`E:/human-ai-programming-labs/week03/experiment/w03-collab-lab/a-student`（供学生本人操作）
- B 端目录：`E:/human-ai-programming-labs/week03/experiment/w03-collab-lab/b-ai`（AI 协作代理操作）
- 两个克隆各自拥有独立 `.git`，均指向同一个 bare 实验远程；`bootstrap/` 仅用于建立共同基线，不参与双端协作。

> **清单差异登记（非阻断）**：`evidence/README.md` 中 W03-02 的计划执行者写为「A 端学生本人 / B 端 AI」。实际两端克隆由 AI 在环境准备阶段执行，已按真实执行情况登记；学生本人从下一步（A 端修改、提交、推送）开始亲自操作。
