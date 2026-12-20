# GIT_PROVENANCE — W02-X 独立实验归档来源说明

> **重要声明：本文件是「归档来源说明」，不是原始 Git 提交记录。**
> 本目录内的任何内容都不是从原仓库 `git clone` / `git format-patch` / cherry-pick 得来的，
> 原仓库的 `.git` 对象库没有随文件一起迁移。本文件只用文字与哈希值**转述**原仓库的 Git 事实，
> 供日后追溯这批文件的出处；它本身不具备 Git 密码学证明力，也不构成交付提交历史的一部分。

## 1. 归档基本信息

| 项 | 值 |
|---|---|
| 归档复制时间 | 2026-12-19 23:54:44 GMT-0800（北美太平洋标准时间，本机本地时区） |
| 来源仓库路径 | `E:\W02-Git-Restore-Deletion-Lab` |
| 目标归档路径 | `E:\human-ai-programming-labs\week02\w02x-git-restore-lab\` |
| 复制方式 | 文件系统逐文件复制（非 `git clone`、非 `git worktree`、非移动） |
| 复制文件数 | 19（已排除 `.git`） |
| 逐文件完整性校验 | 19/19 源与目标 SHA256 完全一致 |
| 内容改动 | 无（不改名、不改内容、不转换行、不覆盖同名文件） |

## 2. 原仓库 Git 事实（复制前实测）

以下每条都是归档当次在原仓库上执行的**只读**命令输出，非推算：

| 项 | 实测值 | 取值命令 |
|---|---|---|
| HEAD 提交 | `01651458d4a7655734e0f6f4444634584e4b8e25` | `git rev-parse HEAD` |
| 提交信息 | `baseline: add core function` | `git log -1 --format=%s` |
| 提交作者 / 时间 | `shuangrui` / `Sat Dec 19 04:13:15 2026 -0800` | `git log -1` |
| 提交总数 | `1`（原仓库全历史只有这一个提交） | `git rev-list --count HEAD` |
| 分支 | `refs/heads/main` 指向上述提交 | `git for-each-ref` |
| 远程 / upstream | **无**（`git remote -v` 输出为空，该仓库从未配置远程，也无 upstream） | `git remote -v` |
| 其他 ref | 另有 `refs/notes/ai-attribution` → `4b9e9a6a92d86a55229974a515c585259044e981`，为 `git notes` 命名空间产生的 notes 提交，**不是**独立的代码提交 | `git for-each-ref` |
| 基线 tree 内源码 Blob | `4719b553b0f88f9497956055926283fe50346cb3`（对象类型 `blob`，路径 `src/pet_age.js`） | `git ls-tree -r HEAD` |
| 误删恢复后工作区源码 | `4719b553b0f88f9497956055926283fe50346cb3` | `git hash-object src/pet_age.js` |

**关键结论：** 恢复后工作区 `src/pet_age.js` 的 blob 哈希与基线提交记录的 blob 哈希**逐字符相同**
（均为 `4719b553b0f88f9497956055926283fe50346cb3`），即 `git restore` 后源码与基线内容完全一致。
这是本实验「删除 → 恢复 → 与基线一致」链条中证明力最强的一条实测。

## 3. `.git` 的归属与两个仓库的关系

- 原仓库的 `.git` 目录**不随本次复制迁移**，目标归档目录内不存在 `.git`（已实测：`DST_GIT_DIR_EXISTS=false`）。
- 原仓库 `E:\W02-Git-Restore-Deletion-Lab` **继续保留在 E 盘原位**，未被移动、删除、改名，
  归档前后其 HEAD 仍为 `01651458d4a7655734e0f6f4444634584e4b8e25`，未新增任何提交。
- 本次归档**不在**原仓库内执行 `git add` / `commit` / `push` / `reset` / `restore` / `checkout` 中的任何一个。
- 目标目录 `week02/w02x-git-restore-lab/` 今后由**课程仓库 `E:\human-ai-programming-labs` 自身的 Git 跟踪**，
  与原仓库是两个互不相连的仓库（原仓库无远程，课程仓库另有 `origin`）。
- **归档提交不得冒充原始提交：** 将来这批文件在课程仓库里产生的任何提交，其 SHA 都与 `0165145…` 无关，
  记录时只能写成「W02-X 归档提交」，不得写成、也不得换算成原仓库的 `0165145` 提交。

## 4. 与归档前提有关的一处实测偏差（如实记录）

任务前提中提到「`src/pet_age.js` 即使被 `.gitignore` 匹配也必须完整复制」。归档前实测：

- 源仓库根目录**没有 `.gitignore` 文件**；
- `.git/info/exclude` 仅为 Git 默认模板，**不含任何生效规则**；
- `git check-ignore -v src/pet_age.js tests/pet_age.test.js EXPERIMENT_REPORT_W02X.md` **退出码 1**（无任何忽略规则命中）。

即 `src/pet_age.js` 并非「被忽略的文件」，而是**基线提交里已被 Git 跟踪的文件**——
这也解释了原仓库 `git status` 的 `??` 列表里为什么看不到它（`??` 只列未跟踪文件，已跟踪文件的改动会出现在 `M` 侧）。
该偏差不影响归档动作：`src/pet_age.js` 本就在 19 个文件的授权清单内，已照常完整复制并通过 SHA256 校验。

## 5. 证据边界（本批证据不能证明什么）

以下缺口在归档时点仍未补齐，引用本归档时**不得**把相应结论从「有记录」升级为「实测可复核」：

1. `evidence/raw/` 下的 6 个原始输出片段**未记录命令退出码**（原始终端截断只保留了 stdout）。
2. `git restore` 的执行输出**未单独保存为 raw 文件**，只有 `evidence/W02X-05-git-restore.md` 中的整理记录。
3. **误删前**的测试基准**未保存 raw**，无法与恢复后结果做同格式对拍。
4. W02X-A2（AI 生成的分析文本）**原文未取**，只有转述。
5. `evidence/W02X-07-command-log.md` §8 异常统计 #2 中「目录探测」的**对象描述有误，已于 2026-12-19 复核后在该文件内以「订正说明」就地更正**；
   原始错误描述按证据快照原则**原样保留**未删除。查阅时须连同订正说明一起读，不得只取其中一处。

## 6. 归档清单（19 个文件 + 本说明，源=目标 SHA256）

| # | 相对路径 | 字节 | SHA256（源与目标相同） |
|---|---|---|---|
| 1 | `EXPERIMENT_REPORT_W02X.md` | 34229 | `60f1910be6a4a2e7236d5e449615ae4affe30886b08948881f2f176007477401` |
| 2 | `evidence/W02X-01-environment.md` | 3183 | `df1b0cc7c021ad300c7de2b5867052487db6abae184eef8d6ab9c0c3b41caf4a` |
| 3 | `evidence/W02X-02-manual-version-chaos.md` | 8636 | `3c79493cea45326e0f909fe1645c12413e810121c0a16e4bca71b89e9ed49492` |
| 4 | `evidence/W02X-03-baseline-commit.md` | 10564 | `94bf94b9797c77b7188c6422872c5d1e0cdc6eb654a61bf5dc35ea734acd4206` |
| 5 | `evidence/W02X-04-accidental-deletion.md` | 14543 | `62635f6fca62f716b302c3f611d0fa8c9eecbea03a1af543fbb2b9efed52a98b` |
| 6 | `evidence/W02X-05-git-restore.md` | 12814 | `cc714137a41be3588fad7ff185680e73b4d4b0988ee09703d32aabc907e3b4a2` |
| 7 | `evidence/W02X-06-post-restore-tests.md` | 13693 | `f77adf525dfae5d6abd2d7c3ee9f1d70fb51fe139058280fd2b59d1285c84dee` |
| 8 | `evidence/W02X-07-command-log.md` | 28872 | `fc080fef2b03af2325f59921d6e23979d389749bcfa4b3406b180b1610aacb47` |
| 9 | `evidence/raw/W02X-04-node-test-after-deletion.txt` | 1063 | `de2cb21d2d55ca16ff69114a6cd61d6931011d14facd1015ebb59068f8106ce6` |
| 10 | `evidence/raw/W02X-06-cli-missing-args.txt` | 53 | `a9f7f740e0cb78b9b8019e156abb356564b45841422ec529a35220002dbfa30c` |
| 11 | `evidence/raw/W02X-06-cli-negative.txt` | 42 | `ce550978a0e5c77f4314d5cd7c45ff1ca96bb1a147bf666b7ddd71b50f37ad3b` |
| 12 | `evidence/raw/W02X-06-cli-nonnumeric.txt` | 43 | `7b2867daad24ec7198793eb7127a48f1410528da7d04b6d82266c4c431cdd08b` |
| 13 | `evidence/raw/W02X-06-cli-normal.txt` | 31 | `99fec7951b63859cea937f4d270d83e96155ae48b45b0c948c3c2733f7809c3a` |
| 14 | `evidence/raw/W02X-06-node-test-after-restore.txt` | 1024 | `591e1693d006523af3f1f726fd94725cdffe7edb0ba4018f0094d029b65859a8` |
| 15 | `src/pet_age.js` | 1515 | `e64a1f621156b6886baaa125856d4e56aab2eb2e3dc425971267f76ddafc46c2` |
| 16 | `tests/pet_age.test.js` | 1748 | `1c2b311f4489f6405939c672c05115681b3886261a1cad3e8f7b196291b2da8c` |
| 17 | `最终版_v1.js` | 544 | `cc702d5469d69ab3c0892daa96d57afcfd2ab4e23e1a77c6b7528c6754f50931` |
| 18 | `最终版_v2_真的最终版.js` | 570 | `0d25f06f50b4ff8cdc60b65c91a9634734a503c7c5c4818c6bd4270aad90ac26` |
| 19 | `最终版_v3_最后修改.js` | 585 | `35c08b4d254b6f2f6ebefb73489447f3701b25cd8e985daa7f5dc36164710e57` |

第 18 项文件名以 node 实测 Unicode 码点为准：`最(6700)终(7ec8)版(7248)_v2_真(771f)的(7684)最(6700)终(7ec8)版(7248).js`，
其中「真的」为 `U+771F U+7684`，**不含** `U+6B63`（「正」）。文件名未做任何改动。

> 本表第 8 项 `evidence/W02X-07-command-log.md` 的哈希对应**已含 2026-12-19 订正说明**的版本（见 §5 第 5 条）。

## 7. 归档副本后续勘误与内容差异

> 本节是归档完成**之后**的补记，序号取 7 是因为 §6 已被归档清单占用。本节只披露归档副本在归档之后发生的内容变化口径，**不改动上文 §1–§6 的任何原始实测记录与哈希**。

1. **源仓库原始报告的尺寸**：源仓库 `E:\W02-Git-Restore-Deletion-Lab` 原始提交 `01651458d4a7655734e0f6f4444634584e4b8e25` 中的 `EXPERIMENT_REPORT_W02X.md` 为 **34229 字节**，SHA256 `60f1910be6a4a2e7236d5e449615ae4affe30886b08948881f2f176007477401`。本文件 §6 归档清单第 1 项记录的正是该尺寸与该哈希（归档复制当时，副本与源原件逐字节一致）。
2. **归档报告被追加的内容**：归档提交前的只读核查发现附.2 表格用 `raw/` 前缀标注六份 raw 文件，与附.4 所述「以报告所在目录为基准」不一致，故经用户授权**仅在归档报告末尾追加**一节 `### 附.5 路径标注勘误（归档核查后补记）`，**新增 13 行、868 字节**；纯追加，**未删除、未改写原有 34229 字节的任何内容**。
3. **附.5 追加完成时点的归档报告尺寸**：**35097 字节**（34229 + 868），SHA256 `a7c013602e66ca0e17cdde8598aace760912b308f46604852d016976ac0d0bf2`；`git cat-file -s` 实测课程仓库暂存区里该文件的 Blob `664fff84b848a257e7aff8d0394d674f49b49bc8` 同为 35097 字节，即**暂存 Blob 已含附.5**。
4. **性质界定**：上述追加是**对归档副本的授权勘误补记**，不是源仓库原件发生了变化，也**不是原始 Git 提交的一部分**。
5. **两个版本并存**：源仓库 `E:\W02-Git-Restore-Deletion-Lab` 仍保留原始 34229 字节版本（`60f1910b…`），课程仓库的归档副本保留附.5；两者并存——引用报告原始内容以源仓库原件为准，引用路径勘误说明以归档副本附.5 为准。
6. **证据边界**：本节是归档后的补充说明，**不得据此声称附.5 存在于源仓库原始提交 `01651458d4a7655734e0f6f4444634584e4b8e25` 中**。
7. **同一授权批次的两条口径补记（2026-12-20）**：本批在归档报告中**于两处指定位置就近插入**了两条口径说明（属**中间插入而非文件末尾追加**，未删除、未改写原有内容）——§7「字节级形态」条目后的**字节数口径**（`src/pet_age.js` 的 1515 字节是源工作区 CRLF 文件的原始字节数；归档暂存 Blob 为 1454 字节、LF 换行；差异来自课程仓库 `core.autocrlf=true` 的 CRLF→LF 归一化，去除 61 个 CR 后字节内容与基线 Blob `4719b553b0f88f9497956055926283fe50346cb3` 一致）与附录附.3 表格后的**行数口径**（`tests/pet_age.test.js` 的 71 行是编辑器显示行数口径，实测 LF 计数为 70，差异来自末尾换行符的计数方式）。两处插入合计使归档报告**净增 3 行、1360 字节**，随之为 **36457 字节**，SHA256 `bd4e669e35ccf0d6e6f7b3069105b444d6dddf88958820c8e79970efff0c00d7`。与之相对，本文件是在 §6 之后**于文件末尾追加**了本节 §7（追加当时净增 12 行、3092 字节）；两个文件的 CR 计数均为 0，EOF 换行形态与本次改动前一致（本项措辞订正会使本文件的字节数与哈希相应变化，本文件最终字节数与哈希以本轮交付汇报为准）。源仓库原件与本文件 §6 第 1 项的 34229 字节 / `60f1910b…` 记录**不因这些补记而改变**，这两条补记同样**不在**源仓库的任何提交里。
