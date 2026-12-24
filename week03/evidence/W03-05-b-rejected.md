# W03-05：B 端真实 `non-fast-forward` 拒推记录

- **采集时间**：2026-12-23 18:20 -0800
- **执行端 / 实际执行者**：B 端 / **AI 协作代理**（非学生本人）
- **性质声明**：人机协作模拟（A＝学生本人，B＝AI 协作代理），不是两名真实学生协作。
- **证据等级**：A 级（真实终端输出，原文未改写）

## 1. 推送前状态（经用户确认的只读核验）

```text
--- B BRANCH ---
main
--- B HEAD ---
8c849adb3e7b23086d657c430d5f3fb74da8b40d
--- B HEAD PARENT ---
27a84047e35616e17b358e652f32c5c7dd3572cd
--- B ORIGIN/MAIN ---
27a84047e35616e17b358e652f32c5c7dd3572cd
--- B STATUS ---
(status end)
--- REMOTE MAIN ---
7f4fe9bd45603a6ffc730a1787cafd684ebf7085	refs/heads/main
```

## 2. 实际命令与真实输出

```text
$ git -C ".../b-ai" push origin main
To E:/human-ai-programming-labs/week03/experiment/w03-collab-lab/remote.git
 ! [rejected]        main -> main (fetch first)
error: failed to push some refs to 'E:/human-ai-programming-labs/week03/experiment/w03-collab-lab/remote.git'
hint: Updates were rejected because the remote contains work that you do not
hint: have locally. This is usually caused by another repository pushing to
hint: the same ref. If you want to integrate the remote changes, use
hint: 'git pull' before pushing again.
hint: See the 'Note about fast-forwards' in 'git push --help' for details.

EXIT_CODE=1
```

> 说明：本机 Git 版本 `2.55.0.windows.3` 的拒推措辞为 `! [rejected] main -> main (fetch first)` 并指向 "Note about fast-forwards"，即官网所述 `[rejected - non-fast-forward]` 拒推的真实表现；原文如实保留，未改写为旧版措辞。
