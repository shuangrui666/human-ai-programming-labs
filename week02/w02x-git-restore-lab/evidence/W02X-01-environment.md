# W02X-01 阶段1：实验环境取证

- 证据等级：**A**（以下每条均为本会话在终端实际执行的命令与其原始 stdout/stderr 逐字粘贴；标注 B 的除外）
- 执行目录（工具 `directory` 参数显式指定）：`E:\W02-Git-Restore-Deletion-Lab`
- 退出码取自执行工具返回的 `Exit Code` 字段（cmd.exe 复合命令用 `&` 串联时，末尾 `Exit Code` 是整条命令链最后一条命令的退出码，本文件已按此说明，未把链式退出码误当成单条命令退出码）。

## 1.1 目录是否已存在（决定是否有覆盖风险）

命令：

```bat
if exist E:\W02-Git-Restore-Deletion-Lab (dir /a E:\W02-Git-Restore-Deletion-Lab) else (echo NOT_EXISTS)
dir /a E:\W02-Git-Restore-Deletion-Lab
```

结果（实测）：第二条 `dir` 返回「找不到指定的文件」，**Exit Code 1**。

结论（A）：实验开始时 `E:\W02-Git-Restore-Deletion-Lab` **不存在**，属于全新创建，无清空/覆盖既有数据的风险。

## 1.2 Windows 版本

命令：

```bat
ver
powershell -NoProfile -Command "$os = Get-CimInstance Win32_OperatingSystem; Write-Output ('Caption=' + $os.Caption); Write-Output ('Version=' + $os.Version); Write-Output ('Build=' + $os.BuildNumber); Write-Output ('OSArchitecture=' + $os.OSArchitecture)"
```

原始输出：

```text
Microsoft Windows [版本 10.0.26200.9974]

Caption=Microsoft Windows 11 家庭中文版
Version=10.0.26200
Build=26200
OSArchitecture=64 位
```

`Exit Code: 0`

异常记录（如实）：曾尝试 `systeminfo | findstr /B /C:"OS Name" /C:"OS Version"`，该命令在本机超过 2 分钟未返回，被工具超时中断，**未取到输出**。上表 Windows 版本信息由 `ver` 与 PowerShell CIM 查询取得，两者一致（`10.0.26200` = Windows 11 家庭中文版，Build 26200）。

## 1.3 Git / Node 版本与可执行文件位置

命令：

```bat
git --version
node --version
where git
where node
chcp
```

原始输出：

```text
git version 2.56.1.windows.1
v24.21.0
D:\Program Files\Git\cmd\git.exe
D:\Program Files\nodejs\node.exe
Active code page: 65001
```

`Exit Code: 0`

说明：Node v24 自带 `node:test`，故阶段 6 测试**零第三方依赖**，无需 `npm install`。

## 1.4 实验目录最终落位（未形成课程仓库内的嵌套仓库）

命令（在实验目录内执行）：

```bat
git rev-parse --git-dir
git rev-parse --show-toplevel
git symbolic-ref --short HEAD
git rev-list --count HEAD
```

原始输出：

```text
.git
E:/W02-Git-Restore-Deletion-Lab
main
1
```

`Exit Code: 0`

结论（A）：
- `--show-toplevel` = `E:/W02-Git-Restore-Deletion-Lab`，仓库根**就是实验目录本身**，不在 `E:\human-ai-programming-labs` 内部，**未构成课程仓库里的嵌套仓库**。
- `--git-dir` = `.git`（相对实验目录），说明 `.git` 目录确实建在实验目录内。
- 当前分支 `main`，提交数 `1`（即阶段 3 的基线提交）。

## 1.5 实验开始时的目录状态

实验开始时目录为空（见 1.1：不存在）。实验过程中目录内容见 `W02X-07-command-log.md` 的命令顺序与 `W02X-02-manual-version-chaos.md` 的 `dir` 输出。
