# 第 8 周：有能力做更多，就应该做更多吗？——需求裁剪材料归档

> **当前状态**：2026-12-24 追溯整理/决策确认；阶段证据归档，**未暂存、未提交、未推送**，**不代表教师评分通过**，也**不代表已完成官方全部要求**。
> **工作范围**：仅 `E:\human-ai-programming-labs\week08\`；本轮未访问 `E:\Pethome-GitHub`，未读取或核验 PetHome 原始代码，未修改其他项目，未执行任何 Git 写操作或创建分支。

## 1. 本周目标与完成内容
依据官网第 8 周（`2026.09.20-r1 · 课程组审阅稿`，教学采用待负责人确认）要求，复用已有的真实 PetHome 需求讨论背景，完成**需求裁剪决策记录、三不原则执行证据与版本发布计划**的课程归档材料：

1. 学生本人于 **2026-12-24** 正式确认「三不原则」三条与 MVP 四步闭环；
2. 对三类历史规划/暂缓方向完成 AI 辅助技术代价分析与学生本人最终裁决；
3. 为三类延期方向编写技术拒绝函与重新评估前置条件；
4. 形成版本范围冻结规则与候选 Issue / 验收标准 Markdown 草案。

## 2. 起点基线（2026-12-24 实测）
| 项目 | 实测值 |
|---|---|
| 仓库路径 | `E:\human-ai-programming-labs` |
| 分支 / HEAD / origin/main | `main` / `be299c50c5363f9190c16b4e817dc634abc52861` / 同值 |
| 工作区 | 创建前干净；`week08/` 不存在 |
| 远端 | `git@github.com:shuangrui666/human-ai-programming-labs.git`（GitHub，非校内 GitLab） |

原始命令与输出见 [W08-02](evidence/W08-02-repo-baseline.txt)。

## 3. 目录结构
```text
week08/
├── README.md                                     本文件：状态、范围、索引
├── evidence/
│   ├── README.md                                 记录规则、日期纪律与证据索引
│   ├── W08-01-official-requirements.md           官方第8周要求与 A5 口径区分
│   ├── W08-02-repo-baseline.txt                  执行前起点实测回显
│   ├── W08-03-historical-decisions.md            历史讨论 / 历史仓库证据 / 本周决策分层
│   ├── W08-04-three-no-rule.md                   三不原则（2026-12-24 正式确认）
│   ├── W08-05-priority-matrix.md                 需求优先级评估矩阵
│   ├── W08-06-rejection-letters.md               三份技术拒绝函
│   ├── W08-07-mvp-and-freeze.md                  MVP 四步闭环与版本范围冻结
│   └── W08-08-issues-and-acceptance.md           候选 Issue / 验收标准草案
└── final-report.md                               总结、证据限制与待确认事项
```

## 4. 证据索引
| 文件 | 内容 |
|---|---|
| [W08-01-official-requirements.md](evidence/W08-01-official-requirements.md) | 官方原文摘录、来源版本 `2026.09.20-r1`、A5 第 9/10 周后续要求区分 |
| [W08-02-repo-baseline.txt](evidence/W08-02-repo-baseline.txt) | 本轮开始前真实命令回显与预期对照 |
| [W08-03-historical-decisions.md](evidence/W08-03-historical-decisions.md) | 历史讨论记录、第一周参数实验边界与本周决策分层 |
| [W08-04-three-no-rule.md](evidence/W08-04-three-no-rule.md) | 学生本人 2026-12-24 确认的三条原则及核心价值/暂缓内容/边界/风险 |
| [W08-05-priority-matrix.md](evidence/W08-05-priority-matrix.md) | 三项延期方向六维定性评估，AI 辅助分析标注与学生裁决 |
| [W08-06-rejection-letters.md](evidence/W08-06-rejection-letters.md) | 三份技术拒绝/延期函与重新评估前置条件 |
| [W08-07-mvp-and-freeze.md](evidence/W08-07-mvp-and-freeze.md) | MVP 四步闭环、保留/不纳入/延期清单、验收标准与冻结规则 |
| [W08-08-issues-and-acceptance.md](evidence/W08-08-issues-and-acceptance.md) | 候选 Issue/Milestone 草案，明确未创建在线记录 |
| [final-report.md](final-report.md) | 完成内容、历史证据限制与平台待确认问题 |

## 5. 关键边界与声明
- **日期纪律**：所有本周新建材料统一标注「2026-12-24 追溯整理/决策确认」；历史聊天仅可追溯至 2026-12-15 前后，**不写成每项决定的实际发生日期**。
- **角色区分**：技术成本评估属**本周 AI 辅助分析，未经原项目实测**；三不原则、MVP 范围与最终裁决由**学生本人 2026-12-24 确认**。
- **第一周参数实验隔离**：`days < 7 → days < 800`（`week01/evidence/03-parameter-analysis.md`）是独立的真实课程实验，**不冒充 PetHome 模块级 MVP 裁剪**。
- **未核验声明**：本轮未访问 `E:\Pethome-GitHub`，未读取或核验 PetHome 原始代码；「附近搜索/智能匹配返回 HTTP 501」仅为历史审计报告中的说法；RAG、行为模型、健康 AI、智能项圈、GPS/IMU 均为历史规划或暂缓方向，**不是已实现功能**。
- **平台要求**：官方指定校内 GitLab Issue/Milestone；本仓库使用 GitHub，替代方式**待教师确认**，本轮未创建任何在线 Issue、Milestone 或 GitLab 项目。
- **评分声明**：不声称教师已评分通过；不声称已完成 GitLab 操作或 A5 全部要求（MR 代码评审、有效测试用例、回归测试与修复属第 9、10 周后续要求）。

## 6. 复现与只读核查命令（PowerShell，未执行写操作）
```powershell
Set-Location E:\human-ai-programming-labs
git rev-parse --show-toplevel
git branch --show-current
git rev-parse HEAD
git rev-parse origin/main
git status --short
```
