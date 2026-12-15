# 03 · PetHome 核心阈值参数分析与修改方案

> **状态：分析与取证已完成，课程副本已就绪，参数尚未修改。** 第六节要求「不得由 AI 替我手工修改参数」，因此本文件只给出修改位置、原始值、建议值、操作步骤与测试方法，实际改动由我本人执行。
>
> **动手目录（唯一）**：`E:\Pethome-Course-Work`，分支 `course/week01`，基线提交 `d96d1e2`（详见 `04-course-copy-verification.md`）。本文件的取证在原目录 `E:\Pethome-GitHub` 完成（已用 `git rev-parse HEAD:app/community/page.tsx` 核对，两处均为 `747479e7a6b87fa0d968771cbd8fdad0f9cadd68`），但**改动只在副本进行**。

采集时间：2026-12-15（系统日期，`echo %date% %time%` → `2026/12/15 周二 16:05:29.21`）

---

## 1. 选定功能与真实可访问入口

| 项目 | 值 | 证据 |
| --- | --- | --- |
| 功能 | 萌宠社区帖子列表的「发布时间」相对时间展示 | `app/community/page.tsx:288` |
| 路由 | `/community` | Next.js App Router 约定：`app/community/page.tsx` 中的 `page.tsx` 即路由文件 |
| 导航入口 | 顶部导航栏「社区」 | `components/Navbar.tsx:77` `<Link href="/community" className="nav-link">` |
| 备用入口 | 页脚链接 | `components/Footer.tsx:43` `<a href="/community" ...>` |
| 是否需要后端 | **不需要**，后端不可用时自动回落本地假数据 | `app/community/page.tsx:141` `setPosts(result.length > 0 ? result : mockPosts)`；`:142-145` `catch (error) { ... setPosts(mockPosts) }` |
| 前端目录 | 取证时活跃前端为 `E:\Pethome-GitHub\app\`；实际改动在副本 `E:\Pethome-Course-Work\app\` | 根级 `node_modules` 与 `server/node_modules` 均存在；`E:\client\node_modules` 不存在 |

### 完整执行路径（自顶向下）

```text
浏览器点击导航「社区」(components/Navbar.tsx:77)
  → 路由 /community → E:\Pethome-GitHub\app\community\page.tsx  (第 1 行 'use client')
    → useEffect (130 行附近) 调 loadPosts()               [132]
      → getPosts(params) 请求后端                          [138]  src/api/post.ts（已确认存在）
      → 成功且有数据: setPosts(result)                      [141]
      → 失败/为空:   setPosts(mockPosts)                    [141/145]  ← 本机无后端时走这里
    → 渲染帖子卡片 (269 起)
      → <span className="post-time">{formatDate(post.createdAt)}</span>   [288]
        → formatDate(dateString)                            [164-175]
          → hours = Math.floor(diff / (1000*60*60))         [168]
          → days  = Math.floor(hours / 24)                  [169]
          → if (hours < 1)  return '刚刚'                    [171]
          → if (hours < 24) return `${hours}小时前`          [172]
          → if (days  < 7)  return `${days}天前`   ← 阈值    [173]
          → return date.toLocaleDateString('zh-CN', ...)     [174]
```

---

## 2. 被淘汰的候选参数（负证据，避免误选）

### 2.1 `app/community/zizhuang-liumang-module.tsx` 的 `progressColor` 阈值 —— 淘汰

该组件内 `progressColor()` 用 `ratio >= 1`（绿）与 `ratio >= 0.5`（橙）两档给捐款进度条上色，4 条假数据的比值落在 0.26–0.656，看起来非常适合做「改了就看得见」的演示。

**但它没有被任何页面引用**，是孤儿组件：

```text
grep "zizhuang|Zizhuang"  (E:\Pethome-GitHub, *.ts/*.tsx)
E:\Pethome-GitHub\app\community\zizhuang-liumang-module.tsx:26:export default function ZizhuangLiumangModule()
E:\Pethome-GitHub\client\app\community\zizhuang-liumang-module.tsx:26:export default function ZizhuangLiumangModule()
```

全仓库仅命中它自己的声明行，没有任何 `import`，改了浏览器里不会出现任何变化。若要让它可见就必须新增引用 —— 那属于改动业务代码结构，超出「只改一个阈值」的范围。**淘汰。**

### 2.2 后端 `$maxDistance` 搜索半径（单位：米）—— 淘汰

`server/src/controllers/*.controller.ts` 中多处默认半径（如 `pet.controller.ts:201/217` 的 `10000`、`social` 的 `10000/5000`、`medical` 的 `5000`），语义直观（搜索半径）。但前端并不消费它：`client/app/service/page.tsx` 发送 `radius` 参数而后端不读取，且接口失败时前端回落到 `mockServices`。**改了看不见，淘汰。**

### 2.3 `app/adoption/create/page.tsx:57` `formData.reason.length < 10` —— 淘汰

领养理由最少字符数，纯前端校验，本是很好的阈值。但它位于 `handleSubmit` 中 `if (!selectedPet) { alert('请选择要领养的宠物'); return }` 之后，而宠物列表来自后端 `getPets()`（`:40-47`）；后端不可用时列表为空、无法选中宠物，永远走不到第 57 行。**无后端时不可观测，淘汰。**

---

## 3. 最终选定：相对时间窗口阈值 `days < 7`

**文件**：`E:\Pethome-Course-Work\app\community\page.tsx`（共 880 行；取证时读自内容完全相同的 `E:\Pethome-GitHub\app\community\page.tsx`）

```tsx
// 164-175 行
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const days = Math.floor(hours / 24)

    if (hours < 1) return '刚刚'
    if (hours < 24) return `${hours}小时前`
    if (days < 7) return `${days}天前`          // ← 第 173 行，本次要改的阈值
    return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })
  }
```

| 项目 | 内容 |
| --- | --- |
| 变量/函数 | `formatDate()` 内的局部变量 `days`（由 `hours` 换算而来） |
| 阈值所在行 | **第 173 行** `if (days < 7)` |
| 阈值语义 | 「相对时间展示窗口」，单位＝**天**；小于该值显示「N天前」，否则显示具体日期 |
| 谁调用它 | 仅第 288 行（帖子卡片的 `.post-time`），一处调用，影响面单一 |
| 输入数据 | `mockPosts`（第 8–122 行，7 条，`createdAt` 为 2025-01-12 ~ 2025-01-18） |
| 原始值 → 建议值 | **7 → 800** |

---

## 4. 改前预期（可用真实数据核对）

系统日期 2026-12-15，`mockPosts` 各条距今天数（`D:\Python\python.exe` 计算输出）：

| `createdAt` | 定义所在行 | 距今天数 | 原始阈值 `days < 7` → 实际显示 |
| --- | --- | --- | --- |
| 2025-01-18 | 22 | 696 | `1月18日` |
| 2025-01-17 | 38 | 697 | `1月17日` |
| 2025-01-16 | 54 | 698 | `1月16日` |
| 2025-01-15 | 70 | 699 | `1月15日` |
| 2025-01-14 | 86 | 700 | `1月14日` |
| 2025-01-13 | 102 | 701 | `1月13日` |
| 2025-01-12 | 118 | 702 | `1月12日` |

计算命令与真实输出：

```text
"D:\Python\python.exe" -c "from datetime import date; n=date(2026,12,15); [print('2025-01-%02d'%d, (n-date(2025,1,d)).days) for d in (12,13,14,15,16,17,18)]"
2025-01-12 702
2025-01-13 701
2025-01-14 700
2025-01-15 699
2025-01-16 698
2025-01-17 697
2025-01-18 696
```

**结论（改前）**：7 条全部 ≥ 7 天，`days < 7` 恒为假 → 7 张卡片**全部显示具体日期**（`1月18日` … `1月12日`），页面上一条「N天前」都没有。这本身就是一条真实工程发现：**假数据相对系统日期已过期近 2 年，导致第 171、172、173 行三个分支全部退化为死代码。**

---

## 5. 建议值与改后预期

建议把第 173 行的 `7` 改成 **`800`**。

- 理由：当前 7 条数据落在 696–702 天，取 800 留约 98 天余量，演示期间（至少三个月内）结果稳定不随日期漂移。
- 语义仍然成立：仍是「相对时间展示窗口」，只是窗口从 7 天放大到 800 天。

**改后预期**：7 条的 `days`（696–702）全部 < 800 → 全部命中第 173 行 → 7 张卡片**全部改显**「696天前」「697天前」…「702天前」；第 174 行的具体日期不再出现。

**进阶实验（可选，理解阈值边界）**：改成 `700` 而不是 `800`，预期只有 4 条（696、697、698、699）变成「N天前」，`2025-01-14`（700 天，不满足 `< 700`）与 `2025-01-13`（701）、`2025-01-12`（702）仍显示具体日期 —— 同一页面两种格式并存，直观说明阈值是**逐条判断**，且天数每过一天 +1 会让边界移动。

---

## 6. 我本人手工修改的操作步骤（AI 不代改）

1. 确认自己在课程副本目录内操作，**不在 `E:\Pethome-GitHub` 原目录改动**。先核对三件事：
   ```bat
   git -C E:\Pethome-Course-Work rev-parse --show-toplevel
   git -C E:\Pethome-Course-Work branch --show-current
   git -C E:\Pethome-Course-Work rev-parse --short HEAD
   ```
   期望依次为 `E:/Pethome-Course-Work`、`course/week01`、`d96d1e2`。
2. 用 VS Code 打开 `E:\Pethome-Course-Work\app\community\page.tsx`，按 `Ctrl+G` 输入 `173` 跳到目标行。
3. 只把数字 `7` 改成 `800`，其余字符（反引号模板字符串、`return`、缩进）一律不动：
   ```tsx
   if (days < 800) return `${days}天前`
   ```
4. `Ctrl+S` 保存。`npm run dev` 处于运行状态时 Next.js 会自动热更新，**无需重启**，浏览器里文字应立即变化。
5. 记录改动：`git diff -- app/community/page.tsx`，应当只有 1 行 `-` / 1 行 `+`。
6. 回滚：把 `800` 改回 `7`，或 `git checkout -- app/community/page.tsx`（仅在课程副本内使用，原三目录禁止执行）。

---

## 7. 测试方法（改前、改后各执行一次并留证）

```bat
cd /d E:\Pethome-Course-Work
npm install
npm run dev
```

> **开跑前先读一条已知风险**：本副本缺少 `postcss.config.js`，而该文件在基线提交 `d96d1e2` 里本来就不存在、也没被 `.gitignore` 忽略（查证过程见 `04-course-copy-verification.md` 第 4 节）。Tailwind 依赖 PostCSS 配置，因此 `npm run dev` 有可能在编译阶段报错。**这不是你改坏了**——请把终端里的真实第一手报错原样抄进本文件，作为「基线既有缺口」的证据；若确实无法启动，就改用「静态代码走查 + 天数计算表」作为替代证据，并在 `A1-report.md` 第 10 节把该项标为受阻，不要伪造截图或结果。

1. 浏览器打开 `http://localhost:3000/community`。
2. 观察 7 张帖子卡片右下角的时间文字（DOM 节点 `span.post-time`），逐条抄录或截图。
3. 按第 6 节改阈值并保存，等待热更新，再次抄录同一批卡片的时间文字。
4. 对比表：

| 帖子 | 改前显示 | 预期显示 | 实测显示 | 是否符合预期 |
| --- | --- | --- | --- | --- |
| 第 1 条（2025-01-18） | `1月18日` | `696天前` | 待填 | 待填 |
| …… | | | | |

5. 附加检查：切换页面上方分类标签（全部/求助/晒宠等）后，卡片时间格式仍应保持一致，说明该阈值对所有筛选结果生效。

---

## 8. 为什么这个参数适合本周练习

- **单数字、单位明确**：只改一个整数，单位是「天」，学生能一句话说清它管什么。
- **改动即可见**：纯前端渲染逻辑，不依赖数据库、登录态、后端服务。
- **影响面单一**：`formatDate` 全文件只有第 288 行一处调用。
- **可一行回滚**：风险接近零。
- **顺带暴露两个真实工程事实**：① 假数据过期会让代码分支退化为死代码；② 基于 `new Date()` 的阈值会随系统日期漂移，边界值不可复现 —— 这正是「为什么需要写测试」的活教材。

---

## 9. 尚未验证的部分（诚实声明）

- **尚未在浏览器中实测「改前显示 1月18日」**。截至本文件定稿，AI 侧没有执行过 `npm install` 或 `npm run dev`，也没有打开过 `/community` 页面。原因有三：
  1. 第六节要求「改参数 + 肉眼验证」由本人执行，AI 不代改、不代验；
  2. 刻意避免在 `E:\Pethome-GitHub` 原目录生成构建产物；
  3. 副本缺少 `postcss.config.js`（基线既有缺口，见 `04-course-copy-verification.md` 第 4 节），能否顺利启动**尚未实测**，不能假定「一定跑得起来」。
  - 已核实的事实：`git -C E:\Pethome-GitHub ls-files .next` 返回 **0 个跟踪文件**，且 Next.js 会在 `.next/` 内写自带 `.gitignore`，所以即便运行也不会让原仓库 `git status` 变脏；但这仍属改动原目录环境，故不在原目录运行。
- 本文件中「改前全部显示具体日期」「改后全部显示 N天前」是**由真实行号 + 真实假数据日期 + 真实系统日期推导**出的预期，并已用 Python 实际算出 696–702 天；但它仍属**预期**而非实测，实测结果由本人填写在第 7 节对比表的「实测显示」列。
- 因此 README 与 `A1-report.md` 中「参数手工修改前后对比」一项标注为**待本人执行**，不记为已完成。
