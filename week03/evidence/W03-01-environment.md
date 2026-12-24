# W03-01：实验环境基线与执行主体说明

- **采集时间**：2026-12-23 18:05 -0800
- **实际执行者**：**AI（实验环境准备阶段）**，不是学生本人 A 端操作，也不是 B 端模拟协作提交。
- **证据等级**：A 级（工具实际返回的终端输出；身份邮箱已脱敏）

> **清单差异登记（非阻断）**：`evidence/README.md` 中 W03-01 的计划执行者写为「学生本人」。本轮按任务授权由 AI 完成环境准备与基线建立，故本文件如实标注实际执行者为 AI，不改写为学生本人；后续学生 A 端关键操作仍须由学生本人完成并提供真实终端记录。

## 1. 实测环境

```text
--- GIT VERSION ---
git version 2.55.0.windows.3
--- IDENTITY (READONLY) ---
shuangrui
[REDACTED_LOCAL_PART]@126.com
--- CRLF ---
true
```

- 身份配置沿用本机既有全局配置，未修改、未新建第二套身份，未在证据中写出私人邮箱全文。B 端作为 AI 模拟协作代理同样沿用该既有配置，**不伪造第二名学生的身份**。
- `core.autocrlf=true` 下的 `LF will be replaced by CRLF` 为换行策略提示，非错误。

## 2. 实验远程与隔离确认

- 实验远程类型：**本地 bare Git 仓库**（不是在线服务，不依赖网络，不产生公开推送）
- 实验远程路径：`E:/human-ai-programming-labs/week03/experiment/w03-collab-lab/remote.git`
- 实验沙箱根目录：`E:/human-ai-programming-labs/week03/experiment/w03-collab-lab/`
- 隔离确认（真实执行范围）：
  - 未使用 `E:\Pethome-GitHub`、`E:\client`、`E:\Pethome-Course-Work` 作为实验远程或工作副本；
  - 未向课程仓库 `E:\human-ai-programming-labs` 的 `main` 推送；
  - 未删除或覆盖已有课程文件；实验材料全部位于 `week03/` 范围内。
