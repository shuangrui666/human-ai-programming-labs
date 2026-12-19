# 第 1 周：项目首次运行与验收标准

本周围绕个人长期项目 **PetHome（宠物家园平台）** 完成一次真实的「资产盘点 → 可运行基线确认 → 依赖微实验 → 参数修改验证」练习，并按验收契约记录全过程证据。

> 本文件只描述本周**目标与当前状态**。任何条目的完成状态以 `evidence/` 下的真实命令输出为准，未执行的步骤一律标注「未执行」。

## 本周目标

1. 盘清本机三套 PetHome 资产（`E:\Pethome-GitHub`、`E:\client`、`E:\server`）的真实 Git 关系与代码差异。
2. 确认一个**可启动、可复现**的课程副本基线，并说明判定依据。
3. 用干净的 Python 虚拟环境复现「缺少依赖 → 真实报错 → 声明依赖 → 安装 → 运行成功」的完整闭环。
4. 在 PetHome 中选定一个核心阈值参数，由本人手工修改并对比改前/改后的真实运行结果。
5. 汇总为 `A1-report.md`。

## 目录结构

```text
week01/
├── README.md                    本文件：目标与状态索引
├── experiment/
│   ├── main.py                  终端微实验脚本
│   └── requirements.txt         依赖声明
├── evidence/
│   ├── 01-asset-audit.md        三套资产审计报告
│   ├── 02-baseline-decision.md  课程副本基线判定与依据
│   ├── 03-parameter-analysis.md PetHome 核心阈值参数分析与修改方案
│   ├── 04-course-copy-verification.md 课程副本克隆后的七项核对记录
│   ├── 05-code-change.png       参数修改代码截图
│   ├── 06-code-diff.txt         参数修改差异说明
│   ├── 07-runtime-verification.png 修改后运行验证截图
│   └── experiment-log.md        终端微实验逐条真实记录
└── A1-report.md                 第一周 A1 作业报告
```

## 当前状态

| 事项 | 状态 | 证据 |
| --- | --- | --- |
| 三套资产结构与差异审计 | 已验证 | `evidence/01-asset-audit.md` |
| 课程副本基线判定 | 已验证；本人已选定 A（`pethome-main-sync-20261115` / `d96d1e2`） | `evidence/02-baseline-decision.md` |
| 课程副本克隆 | **已完成**：`E:\Pethome-Course-Work`，分支 `course/week01`，七项核对全通过（HEAD `d96d1e2`、独立 `.git`、无 worktree 元数据、工作区干净、238 文件一致） | `evidence/04-course-copy-verification.md` |
| Python 依赖微实验 | **已完成**（失败→修复→成功闭环，独立复验 2 次） | `evidence/experiment-log.md` |
| PetHome 功能执行路径分析 | **已完成**（含 3 个候选参数的淘汰负证据） | `evidence/03-parameter-analysis.md` §2 |
| 参数手工修改与修改后运行验证 | **部分完成**。本人已在课程副本中将阈值从 7 修改为 800。2026-12-18 启动前端并打开 `/community`，实际观察到至少一条帖子显示「700天前」。修改前没有浏览器实测记录，尚未逐条核验全部 7 条帖子，因此不能认定完整的改前/改后对比已完成。 | `evidence/03-parameter-analysis.md` §7、`evidence/05-code-change.png`、`evidence/06-code-diff.txt`、`evidence/07-runtime-verification.png` |
| `A1-report.md` | **已完成**并于 2026-12-18 补充更新。原报告的 10 项内容已齐全；本次补充课程副本前端运行、浏览器实测和证据记录。改前浏览器实测及同伴反馈仍未完成，已如实标记。 | `A1-report.md` |
| 提交与推送 | **前三批已提交并推送，其后的补充提交也已推送；最新一轮更新尚未提交**（前三批经本人逐次授权提交并推送到课程仓库 `origin/main`：第一批 `6670dbc`、第二批 `0835ed6`（5 个文件 +330/−26）、第三批 `3adcfe7`（3 个文件 +139/−3）；每批都推送后用 `ls-remote` 直接向 GitHub 取回 `refs/heads/main` 与本地 HEAD 比对一致。提交前均导出完整 `git diff` + `status` 交本人审阅并做凭据扫描，推送前等本人确认。原三仓库无任何已跟踪文件被改动；其工作区存在早于本次作业（2026-10-29 至 2026-11-28）的既有未跟踪产物，本次作业未新增或修改其中任何一项。前三批之后另有两次已推送的补充提交（按提交内容记为记录与证据补档，不计入交付批次）：`e4fc676`（2026-12-15，3 个文件 +136/−3）记录第三批推送核实及第四次只读复核；`5e28d75`（2026-12-18，2 个文件 +17 行，含 303796 字节 PNG 二进制）新增 `evidence/05-code-change.png` 与 `evidence/06-code-diff.txt`。**远端核实（2026-12-18）**：本地 HEAD 与 `origin/main` 均为 `5e28d75`，`git ls-remote origin refs/heads/main` 取回 `5e28d75`，两者一致。**尚未提交**：`A1-report.md`、`README.md`、`evidence/03-parameter-analysis.md` 的工作区修改，以及新增未跟踪文件 `evidence/07-runtime-verification.png`；需本人审阅并授权后方可提交） | `A1-report.md` §7、§8、§10、`evidence/04` §6、§7 |

## 环境基线

| 项目 | 值 | 采集方式与真实输出 |
| --- | --- | --- |
| 操作系统 | Windows（win32） | 会话环境 |
| Shell | cmd.exe | 会话环境 |
| Git | 2.55.0.windows.5 | `git --version` → `git version 2.55.0.windows.5` |
| Python | 3.14.6（真实解释器 `D:\Python\python.exe`） | `"D:\Python\python.exe" --version` → `Python 3.14.6`；`where python` 定位真实路径 |
| Node.js | v24.21.0 | `node --version` → `v24.21.0` |
| npm | 11.19.0 | `npm --version` → `11.19.0` |
| 日期 | 2026-12-15 | `echo %date% %time%` → `2026/12/15 周二 16:05:29.21` |

## 网络环境说明（影响远程操作）

本周实测记录（2026-12-15）：

- `https://github.com:443` **直连超时**：`fatal: unable to access 'https://github.com/...': Failed to connect to github.com:443 after 21141 ms`
- SSH 通道（`git@github.com`，22 端口）**可用**，成功 `ls-remote` 与 `clone`。

因此本仓库的克隆通过 SSH 完成，`origin` 为 `git@github.com:shuangrui666/human-ai-programming-labs.git`。任何推送操作在执行前都会先向本人展示 `git status` 与 `git diff` 并等待确认。
