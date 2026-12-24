# W02-01 基准状态证据（Baseline）

**证据等级：A 级（本次对话中由 AI 在 `E:\human-ai-programming-labs` 执行只读命令，输出为工具实际返回）**

> **公开版本脱敏说明**：公开版本对个人邮箱进行了脱敏；原始未脱敏记录已在仓库外独立备份。脱敏仅涉及个人标识，不代表实验内容或执行主体发生变化。本文件中出现在命令输出 / 原始终端记录里的邮箱字段均为脱敏后的公开版本，不得视为未经处理的原始输出；GitHub 公开用户名与命令、时间、退出码、Git 哈希、证据等级均保持不变。

## 1. 基准提交

```
$ git -C "E:\human-ai-programming-labs" log --oneline -6
427427e (HEAD -> main) feat(week02): add pet age classification baseline
be67490 (origin/main, origin/HEAD) fix(week01): validate lost-pet search input
ea52d7e docs(week01): finalize A1 report and runtime evidence
5e28d75 docs(week01): add PetHome parameter change evidence
e4fc676 docs(week01): record batch-3 push verification and fourth read-only recheck
3adcfe7 docs(week01): record batch-2 push verification and honest scan corrections
```

**基准提交（本实验的恢复落点）**：`427427e feat(week02): add pet age classification baseline`
完整哈希：`427427e5f377c081daca1efd327aa9238a5184fe`

## 2. 基准提交内容

```
$ git -C "E:\human-ai-programming-labs" show --stat --format=fuller 427427e
commit 427427e5f377c081daca1efd327aa9238a5184fe (HEAD -> main)
Author:     shuangrui <[REDACTED_EMAIL]>
AuthorDate: Fri Dec 18 23:57:51 2026 -0800
Commit:     shuangrui <[REDACTED_EMAIL]>
CommitDate: Fri Dec 18 23:57:51 2026 -0800

    feat(week02): add pet age classification baseline

 week02/experiment/main.py | 86 +++++++++++++++++++++++++++++++++++++++
 1 file changed, 86 insertions(+)
```

要点：该提交**只引入** `week02/experiment/main.py` 一个文件、86 行，没有夹带其他改动——这使"回到 `427427e`"的含义唯一、无歧义。

## 3. 基准 blob 哈希（后续用于恢复验收）

```
$ git -C "E:\human-ai-programming-labs" rev-parse 427427e:week02/experiment/main.py
465093bd39addd364f8e13dcde68bd3c133c7125
```

该哈希是"正确版本"的指纹：任何内容差异都会改变它，恢复是否成功只需与 `git hash-object` 的结果对拍。

## 4. 环境事实

```
$ git --version
git version 2.56.1.windows.1

$ python --version
Python 3.14.6

$ git -C "E:\human-ai-programming-labs" config --get core.autocrlf
true

$ git -C "E:\human-ai-programming-labs" remote -v
origin  git@github.com:shuangrui666/human-ai-programming-labs.git (fetch)
origin  git@github.com:shuangrui666/human-ai-programming-labs.git (push)
```

## 5. 基准代码的关键判定逻辑（摘自 `week02/experiment/main.py`）

```python
ADULT_MIN_AGE_YEARS = 1.0
SENIOR_MIN_AGE_YEARS = 7.0

def classify_age(age_years: float) -> str:
    """把年龄换算成生命周期阶段。

    区间划分（左闭右开，边界值归入较大的阶段）：
        age_years <  1  -> 幼年
        1 <= age_years <  7 -> 成年
        7 <= age_years     -> 老年
    """
    if age_years < ADULT_MIN_AGE_YEARS:
        return STAGE_JUVENILE
    if age_years < SENIOR_MIN_AGE_YEARS:
        return STAGE_ADULT
    return STAGE_SENIOR
```

约定：`1` 岁属成年，`7` 岁属老年（边界归入较大阶段）。

## 6. 基准提交时的文件字节特征

`427427e` 中的 blob 为 **LF 行尾**（86 行、86 个 LF、0 个 CR，2607 字节）。该数值在与工作区文件对比时使用（见 `W02-05-git-restore.md` 第 4 节关于 `core.autocrlf` 的分析）。

## 7. 未包含的内容（不作声明）

- 未记录 Windows 具体版本号（本轮未执行核验命令，不做推测）。
- 未生成基准状态的截图。
- `427427e` 尚未推送，本文件不将其描述为已上传 GitHub（详见 `W02-07-final-status.md`）。
