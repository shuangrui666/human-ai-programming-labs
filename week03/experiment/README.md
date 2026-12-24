# 第 3 周终端微实验：实验环境与人机模拟双端方案

> **状态声明**：本文件保留的是**实验启动前的初始方案（2026-12-22 拟定）**，第 3 节流程与步骤为当时的**计划命令**，不代表已逐条按计划执行或已按该分工完成；**实际执行情况、原始输出与最终状态以 [EXPERIMENT_REPORT.md](EXPERIMENT_REPORT.md) 与 `../evidence/` 为准**。终端微实验的核心技术操作已真实完成，学生本人原始回显、整合策略审查确认与第一人称反思均已归档；本文件不改写历史计划，也不代替实测报告。

---

## 1. 实验性质与参与者

- **官网任务**：第 3 周终端微实验「并发推送冲突碰撞」——两人结对克隆同一校内 GitLab 远程仓库，分别在本地修改同一文件的元数据并先后推送到远程 `main` 分支，后推送者遭遇 `[rejected - non-fast-forward]` 拒推报错；学习查看远程状态并排查原因。
- **本仓库执行形式**：**人机协作模拟**，用以复现上述分布式协作冲突机制。

| 端 | 参与者 | 角色与责任 |
|---|---|---|
| **A 端** | **学生本人** | 克隆、修改同一文件元数据、提交与推送；**必须亲自在终端核查远程配置与分支指针**；决定是否合并/变基并确认同步结果 |
| **B 端** | **AI 协作代理** | 在授权范围内模拟另一名协作者：克隆同一远程、修改同一文件元数据、提交与推送；**辅助分析拒推原因**，并如实记录哪些命令由 AI 执行 |

> **强制标注**：这是**人机协作模拟（A＝学生本人，B＝AI 协作代理）**，**不是真实两名学生结对参与**。任何报告、证据与反思均不得写成「两名学生」或「同伴」完成的实验；AI 执行的命令不得改写为学生本人执行，反之亦然。

---

## 2. 环境基线与隔离原则

### 2.1 预期环境（初始方案待核实项；实测值见 [EXPERIMENT_REPORT.md](EXPERIMENT_REPORT.md) §2）

| 项目 | 待核实内容 |
|---|---|
| 操作系统 / Shell | 当前 Windows（win32）；执行时记录实际 Shell |
| Git 版本 | 执行 `git --version` 记录实测值 |
| 身份配置 | 执行 `git config --get user.name` 与 `git config --get user.email` 核实**既有配置**；不为实验伪造身份，不在证据中写入私人邮箱全文 |
| 换行策略 | `core.autocrlf` 当前为 `true`（以执行时实测为准） |
| 远程类型 | 独立测试远程仓库（见 2.2）；**不指向课程仓库 `E:\human-ai-programming-labs` 的 `main`，也不指向任何 PetHome 仓库** |

### 2.2 三目录隔离与实验沙箱

1. **课程微实验仓库**：`E:\human-ai-programming-labs` —— 仅保存本周方案、报告、证据与反思，不在此仓库内制造拒推或改动 `main` 历史。
2. **PetHome 课程实践副本**：`E:\Pethome-Course-Work` —— 自选作品 `PRD.md` 与远程连通实践单独进行，**不参与本微实验**，不得混入本仓库。
3. **PetHome 原始项目**：`E:\Pethome-GitHub` —— 只读保护，严禁任何写操作。
4. **微实验沙箱（已建）**：`E:\human-ai-programming-labs\week03\experiment\w03-collab-lab\`，含本地 bare 远程 `remote.git`、`bootstrap`、`a-student`、`b-ai` 四个独立目录；实验结束后保留终端证据，不污染上述三处目录。

> 若选择本地裸仓库作为「远程仓库」，须在报告中如实说明其模拟性质；若使用在线 Git 服务，须先确认权限、可见性与不含凭据或个人信息，再执行推送。

---

## 3. 双端方案与计划流程

### 3.1 流程总览

```text
[独立测试远程仓库 main]
        │
        ├── A 端（学生本人）克隆 ── 修改同一文件元数据 ── commit ── push ──✅ 成功
        │
        └── B 端（AI 协作代理）克隆 ── 修改同一文件元数据 ── commit ── push ──❌ [rejected - non-fast-forward]
                                                                    │
                                                                    ▼
                                       查看远程状态 / git fetch / 分析分叉原因
                                                                    │
                                                                    ▼
                                       同步（merge 或 rebase，由学生本人决定）── push ──✅ 远程一致
```

### 3.2 原计划步骤（初始方案，均未执行；实际执行分工与顺序见 [EXPERIMENT_REPORT.md](EXPERIMENT_REPORT.md) §3–§6）

| 步骤 | 执行端 | 计划操作 | 需留存证据 |
|---|---|---|---|
| 1 | 学生本人 | 建立独立测试远程仓库与 A、B 两个克隆目录；记录环境基线与远程地址 | 环境核查、目录与远程配置 |
| 2 | A、B 两端 | 各自 `git clone <远程仓库>`，记录 `git remote -v`、`git status`、`git rev-parse HEAD` | 共同基线提交哈希一致 |
| 3 | A 端（学生本人） | 修改约定文件的元数据（如标题/版本注释等不影响功能的字段），做原子提交并 `git push origin main` | 修改 diff、提交哈希、推送输出 |
| 4 | B 端（AI 协作代理） | 在**基于共同基线的本地副本**上修改同一文件的元数据，做原子提交并 `git push origin main` | 完整 `[rejected - non-fast-forward]` 终端输出与退出码 |
| 5 | 学生本人 | **亲自**在终端核查 `git remote -v`、`git branch -vv`、`git status`、`git log --oneline --decorate --graph --all`；AI 仅辅助分析拒推原因 | 远程配置与分支指针核查记录、原因解释 |
| 6 | 学生本人 | 执行 `git fetch origin`，观察 `origin/main` 与本地 `main` 分叉；按实际选择的同步策略（`git merge origin/main` 或 `git rebase origin/main`）处理，并再次推送 | fetch 输出、同步策略选择理由、diff 与复测 |
| 7 | A、B 两端 | 复核两端工作区与远程 `main` 指向同一提交，确认同步闭环 | `git ls-remote`、`git rev-parse` 对拍 |

### 3.3 关键命令语义（知识点，非执行记录）

- `git clone`：获得完整本地历史与远程追踪分支的起点，不是「下载一个文件夹」。
- `git remote -v`：核对远程名称与 URL，确认两端指向同一远程仓库。
- `git fetch`：只更新远程追踪分支与对象，不自动改动本地工作区或本地分支。
- `git push -u origin main`：建立本地 `main` 与 `origin/main` 的上游关联并推送；当远程存在本地没有的提交时，Git 拒绝非快进推送并报 `[rejected - non-fast-forward]`。
- **AI 参与控制面**：AI 可辅助解读拒推信息与可选同步策略，但**学生必须亲自在终端核查远程配置与分支指针**，并亲自确认同步与推送决策。

---

## 4. 安全与记录要求

1. **禁止在任何目录执行** `git push --force`、`git reset --hard`、`git clean -fd`、rebase/amend 已推送历史，或删除/移动既有文件。
2. **禁止把实验命令指向** `E:\human-ai-programming-labs` 的 `main`、`E:\Pethome-Course-Work` 或 `E:\Pethome-GitHub`。
3. 每条命令逐字记录：**命令原文、执行端（A/B）、实际执行者（学生本人 / AI）、时间、退出码、关键输出**；失败与拒推输出完整保留，不得事后美化。
4. 证据文件出现个人标识时先脱敏，并在仓库外独立备份原始记录；不得提交 Token、密码、私钥或真实个人隐私。
5. 实验结束前不修改 `week01/`、`week02/` 与根目录现有文件；本阶段仅建立 `week03/` 方案文档（此为初始方案条文；实际执行亦限于 `week03/` 范围内）。

---

## 5. 报告与证据入口

- 实验报告：[EXPERIMENT_REPORT.md](EXPERIMENT_REPORT.md)（已按真实执行结果填写）
- 证据清单与归档：[../evidence/README.md](../evidence/README.md)
- 本周总览与验收标准：[../README.md](../README.md)
