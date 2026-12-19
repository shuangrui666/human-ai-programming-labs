# 03 · PetHome 核心阈值参数分析与修改方案

> **状态：分析、参数手工修改与修改后运行验证已完成；修改前浏览器实测未完成。**
> 参数由本人在课程副本中手工修改，AI 未代替本人修改源码。
> 修改后已启动 Next.js 开发服务器，并在浏览器中打开 `/community`，实际观察到帖子时间显示为「700天前」。
> 目前已有代码截图、修改差异说明和运行截图；尚未取得修改前的浏览器截图，因此不将理论推算冒充改前实测。
>
> **动手目录（唯一）**：`E:\Pethome-Course-Work`，分支 `course/week01`，基线提交 `d96d1e2`（详见 `04-course-copy-verification.md`）。本文件的取证在原目录 `E:\Pethome-GitHub` 完成（已用 `git rev-parse HEAD:app/community/page.tsx` 核对，两处均为 `747479e7a6b87fa0d968771cbd8fdad0f9cadd68`），但**改动只在副本进行**。

原始取证采集时间：2026-12-15（当时系统日期，`echo %date% %time%` → `2026/12/15 周二 16:05:29.21`）

本次修改后运行验证记录：2026-12-18。该日期对应本次依赖安装、开发服务器启动及浏览器观察，不改变原始取证日期。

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
          → if (days  < 7)  return `${days}天前`   ← 原始阈值 [173]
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
// 修改前：原始阈值
if (days < 7) return `${days}天前`

// 修改后：本人在课程副本中手工修改
if (days < 800) return `${days}天前`
```

| 项目 | 内容 |
| --- | --- |
| 变量/函数 | `formatDate()` 内的局部变量 `days`（由 `hours` 换算而来） |
| 原始阈值所在行 | **第 173 行** `if (days < 7)` |
| 修改后表达式 | `if (days < 800)` |
| 阈值语义 | 「相对时间展示窗口」，单位＝**天**；小于该值显示「N天前」，否则显示具体日期 |
| 谁调用它 | 仅第 288 行（帖子卡片的 `.post-time`），一处调用，影响面单一 |
| 输入数据 | `mockPosts`（第 8–122 行，7 条，`createdAt` 为 2025-01-12 ~ 2025-01-18） |
| 原始值 → 修改值 | **7 → 800** |
| 修改方式 | 本人使用 VS Code 在课程副本中手工修改并保存；AI 未代改源码 |

---

## 4. 改前预期（理论推算，不是浏览器实测）

原始取证时系统日期为 2026-12-15，`mockPosts` 各条距该日期天数（`D:\Python\python.exe` 计算输出）：

| `createdAt` | 定义所在行 | 距 2026-12-15 天数 | 原始阈值 `days < 7` → 理论显示 |
| --- | --- | --- | --- |
| 2025-01-18 | 22 | 696 | `1月18日` |
| 2025-01-17 | 38 | 697 | `1月17日` |
| 2025-01-16 | 54 | 698 | `1月16日` |
| 2025-01-15 | 70 | 699 | `1月15日` |
| 2025-01-14 | 86 | 700 | `1月14日` |
| 2025-01-13 | 102 | 701 | `1月13日` |
| 2025-01-12 | 118 | 702 | `1月12日` |

计算命令与原始输出：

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

**理论结论（改前）**：按 2026-12-15 的日期计算，7 条全部 ≥ 7 天，`days < 7` 恒为假 → 7 张卡片理论上全部显示具体日期（`1月18日` … `1月12日`）。这说明假数据相对当时系统日期已过期，可能导致第 171、172、173 行的相对时间分支无法被这些假数据触发。

**证据边界**：上述结论是根据源码、假数据日期和 2026-12-15 日期计算得到的理论推算；没有对应的修改前浏览器截图，因此不能写成改前实测结果。

---

## 5. 建议值与改后预期

本次将第 173 行的 `7` 改成 **`800`**。

- 理由：原始取证时 7 条数据落在 696–702 天，取 800 留有余量，使这批数据在一段时间内仍能进入相对时间展示分支。
- 语义仍然成立：仍是「相对时间展示窗口」，只是窗口从 7 天放大到 800 天。

**改后理论预期**：在原始计算日期及对应数据条件下，7 条的 `days`（696–702）全部小于 800，理论上会显示「696天前」至「702天前」，而不再显示具体日期。

**修改后实际观察**：2026-12-18，在课程副本启动的开发服务器上打开 `/community`，实际观察到页面中的一条帖子时间显示为「700天前」。运行截图保存在：

`week01/evidence/07-runtime-verification.png`

本次只确认截图中可见的帖子时间，不据此推断七条卡片全部逐条验证通过。

**进阶实验（可选，尚未执行）**：改成 `700` 而不是 `800`，预期只有小于 700 天的记录显示「N天前」，等于 700 天的记录不满足 `< 700`，仍显示具体日期。该实验仅为边界理解建议，不属于本次已完成操作。

---

## 6. 本人手工修改记录（已完成）

1. 确认操作目录为课程副本 `E:\Pethome-Course-Work`，没有在 `E:\Pethome-GitHub` 原目录修改。
2. 使用 VS Code 打开 `E:\Pethome-Course-Work\app\community\page.tsx`。
3. 将原表达式：
   ```tsx
   if (days < 7) return `${days}天前`
   ```
   手工修改为：
   ```tsx
   if (days < 800) return `${days}天前`
   ```
4. 保存文件。修改由本人完成，AI 没有代替本人编辑 PetHome 源码。
5. 修改差异说明保存在 `week01/evidence/06-code-diff.txt`；该文件是修改说明，不应误称为 Git 原始 diff 输出。
6. 代码修改截图保存在 `week01/evidence/05-code-change.png`。
7. 回滚方式（仅供需要时使用）：在课程副本中把 `800` 改回 `7`。不要在原项目目录执行回滚命令。

---

## 7. 实际测试与运行验证

### 7.1 实际运行环境（2026-12-18）

| 项目 | 实测结果 |
| --- | --- |
| 项目目录 | `E:\Pethome-Course-Work` |
| 依赖安装 | `npm ci` 成功，added 486 packages |
| Next.js | 14.2.5 |
| 开发服务器 | `npm run dev` 成功 |
| 本地地址 | `http://localhost:3000` |
| 浏览器页面 | `/community` 正常打开 |

依赖安装时 npm 审计提示 19 vulnerabilities（6 moderate、11 high、2 critical）。本次没有执行 `npm audit fix` 或 `npm audit fix --force`，也没有擅自升级依赖。

首次启动时，3000 端口被原 PetHome 项目的开发服务器占用。确认占用进程来自 `E:\Pethome-GitHub` 后，在用户同意下停止了该开发服务器，随后课程副本成功启动。该过程没有修改原项目源文件。

### 7.2 修改后运行验证

| 验证项目 | 实际结果 |
| --- | --- |
| 修改后的阈值 | `days < 800` |
| 浏览器页面 | `/community` |
| 实际观察到的帖子时间 | `700天前` |
| 页面是否正常打开 | 是 |
| 是否观察到修改后的相对时间格式 | 是 |
| 证据 | `week01/evidence/07-runtime-verification.png` |

### 7.3 改前与改后对比的证据边界

- 改前显示具体日期：由原始代码、假数据日期和 2026-12-15 日期计算推导，未进行浏览器实测。
- 改后显示「700天前」：已通过浏览器实际观察并截图。
- 因此，本次完成了修改后运行验证，但没有完成严格的改前、改后双阶段浏览器实测。
- 当前运行截图只证明截图中可见的帖子时间显示，不代表七张卡片均已逐条记录，也不代表分类切换测试已完成。

---

## 8. 为什么这个参数适合本周练习

- **单数字、单位明确**：只改一个整数，单位是「天」，学生能一句话说清它管什么。
- **改动即可见**：纯前端渲染逻辑，不依赖数据库、登录态、后端服务。
- **影响面单一**：`formatDate` 全文件只有第 288 行一处调用。
- **容易回滚**：只需把 `800` 改回 `7`。
- **顺带暴露两个真实工程事实**：① 假数据过期会让代码分支无法被当前数据触发；② 基于 `new Date()` 的阈值会随系统日期变化，边界值不可复现 —— 这正是「为什么需要写测试」的例子。

---

## 9. 已完成与尚未完成的验证

### 9.1 已完成

- 已完成参数分析和候选参数淘汰。
- 本人已在课程副本 `E:\Pethome-Course-Work\app\community\page.tsx` 中手工将 `days < 7` 修改为 `days < 800`。
- 已保存代码修改截图：`week01/evidence/05-code-change.png`。
- 已保存修改差异说明：`week01/evidence/06-code-diff.txt`。该文件是说明性记录，不是 Git 原始 diff。
- 已执行 `npm ci`，安装 486 个软件包。
- 已执行 `npm run dev`，Next.js 14.2.5 开发服务器成功启动。
- 已在浏览器打开 `/community`，页面正常显示。
- 已实际观察到一条帖子时间显示为「700天前」。
- 已保存运行截图：`week01/evidence/07-runtime-verification.png`。

### 9.2 尚未完成

- 修改前的浏览器实际显示没有截图，不能将理论计算结果当作实测结果。
- 尚未逐条记录七张帖子卡片的实际时间。
- 尚未完成分类切换后的额外检查。
- 尚未完成同伴反馈（如课程任务要求）。

### 9.3 本次操作边界

- PetHome 源码参数由本人手工修改，AI 未代替本人修改源码。
- 本次依赖安装、开发服务器启动和浏览器验证是在课程副本 `E:\Pethome-Course-Work` 中进行。
- 没有在 `E:\Pethome-GitHub`、`E:\client` 或 `E:\server` 中修改源码。
- 没有执行 `npm audit fix`、`npm audit fix --force`，没有擅自升级依赖。
- 本文件只记录已发生的操作和可见证据；未完成的测试继续标记为未完成。

---
