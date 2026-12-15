# 01 · 三套 PetHome 资产审计报告

审计日期：2026-12-15
审计方式：**全程只读**（`git rev-parse`、`git ls-files`、`git ls-tree`、`git check-ignore`、`git diff --no-index`、`dir`、`read_file`）。未删除、移动、覆盖、修改任何文件，未执行任何 `reset/clean/checkout/switch/pull/merge/rebase/commit/push`。

---

## 一、结论摘要

| # | 结论 | 依据 |
| --- | --- | --- |
| 1 | `E:\client` 是**主仓库**（完整 `.git` 目录） | `.git` 为目录 |
| 2 | `E:\Pethome-GitHub` 是 `E:\client` 的**链接工作树（worktree）**，不是独立仓库 | `.git` 是**文件**，内容 `gitdir: E:/client/.git/worktrees/Pethome-GitHub` |
| 3 | `E:\server` 是**独立后端仓库**，远程指向另一仓库 `Pethome-backend.git` | `git remote -v` |
| 4 | 三个目录都**没有**已跟踪的 `.env`，克隆不会带出密钥 | `git ls-files "*.env"` 三处均为空 |
| 5 | `pethome-clean` 分支**缺少前端全部启动配置**，不能仅凭工作区干净认定完整 | `git ls-tree`（见 `02-baseline-decision.md`） |
| 6 | 三套后端代码**不同步**，能力规模差异明显 | 文件级 `git diff --no-index` |

---

## 二、目录与 Git 关系

```text
E:\client            主仓库（.git 为目录）
 │   本地分支：main / pethome / pethome-clean / pethome-main-sync-20261115
 │   远程：origin → github.com:shuangrui666/Pethome.git
 ├── worktree ──► E:\Pethome-GitHub   （当前检出 pethome-main-sync-20261115）
 │                 远程：github → git@github.com:shuangrui666/Pethome.git
 │                       origin → https://github.com/shuangrui666/Pethome.git
 └── （同一仓库内含前端 app/ + components/ + 集成后端 server/）

E:\server            独立仓库（.git 为目录）
                     远程：origin → github.com:shuangrui666/Pethome-backend.git
                     分支：main
```

**含义（对初学者的解释）**：一个 Git 仓库可以有多个「工作树」共享同一份历史。`E:\Pethome-GitHub` 与 `E:\client` 共用 `E:\client\.git` 里的同一份提交历史，所以在任一目录里的 `commit` 都会同时进入同一份历史；但两个目录**检出的分支不同**，因此看到的文件内容不一样。这也是为什么复制 `E:\Pethome-GitHub` 整个目录会把指向 `E:\client\.git\worktrees\...` 的链接元数据一起带走，导致新副本的 Git 状态错乱。

### 关键命令与输出

```text
$ type "E:\Pethome-GitHub\.git"
gitdir: E:/client/.git/worktrees/Pethome-GitHub

$ git -C E:\Pethome-GitHub rev-parse --git-common-dir
E:/client/.git

$ git -C E:\client branch --list
  main
  pethome
  pethome-clean
* pethome-main-sync-20261115

$ git -C E:\server remote -v
origin  git@github.com:shuangrui666/Pethome-backend.git (fetch)
origin  git@github.com:shuangrui666/Pethome-backend.git (push)
```

### 各分支 HEAD

| 位置 | 分支 | 提交 |
| --- | --- | --- |
| E:\client | `main` | `9a5345e` |
| E:\client | `pethome` | `d0d69e5` |
| E:\client | `pethome-clean` | `6990e61` |
| E:\Pethome-GitHub | `pethome-main-sync-20261115` | `d96d1e2` |
| E:\server | `main` | `2eb94e5` |

---

## 三、前端结构

### 3.1 `E:\Pethome-GitHub`（分支 `pethome-main-sync-20261115`）技术栈

来自 `package.json`（已读取全文）：

- 名称 `pethome-client`，脚本 `dev: next dev -p 3000`
- `next` 14.2.5、`react` ^18、`react-dom` ^18
- UI/工具：`@radix-ui/*`、`bootstrap`、`react-bootstrap`、`lucide-react`、`react-icons`、`date-fns`、`clsx`、`tailwind-merge`
- 数据/通信：`axios` ^1.7.2、`socket.io-client` ^4.7.5、`echarts`/`echarts-for-react`、`framer-motion`、`embla-carousel-react`、`swiper`
- 构建：`tailwindcss` ^3.4.1、`postcss`、`autoprefixer`、`eslint-config-next` 14.2.5
- 配置文件齐备：`next.config.js`、`tailwind.config.js`、`tsconfig.json`、`postcss.config.js`、`netlify.toml`

### 3.2 前端页面（该分支跟踪的 `app/` 路由）

`adoption`、`auth`、`community`、`donation`、`kindergarten`、`lost-found`、`match`、`medical`、`my-appointments`、`my-orders`、`my-pets`、`prevention`、`profile`、`service`、`shop`、`training`，另有 `app/globals.css`、`app/layout.tsx`、`app/page.tsx`。

### 3.3 ⚠ 结构冗余：同一分支内存在**两套前端**

`pethome-main-sync-20261115` 同时跟踪根级前端与 `client/` 子目录下的另一套前端：

```text
package.json / next.config.js / tailwind.config.js / tsconfig.json / app/ / components/
client/package.json / client/next.config.js / client/tailwind.config.js
client/tsconfig.json / client/next-env.d.ts / client/netlify.toml / client/src/ / client/components/
```

**风险**：`npm run dev` 在根目录跑的是根级 `app/`，`client/` 那份不会被构建；改错副本会导致「改了没效果」。第六节读执行路径时必须先确认活跃实现，不能凭目录名猜。

---

## 四、后端三版对比

| 位置 | 模型数 | 路由数 | 启动方式 |
| --- | --- | --- | --- |
| `E:\server\src`（独立仓库） | 15 | 13 | `nodemon --transpile-only src/index.ts` |
| `E:\Pethome-GitHub\server\src` | 15 | 13 | 同上 |
| `E:\client\server\src`（主仓库集成版） | **19** | **22** | 同上 |

三个 `package.json`（`E:\Pethome-GitHub\server\package.json` 与 `E:\server\package.json` **内容完全相同**，名称均为 `pethome-server`）：Express 4、Mongoose 8、Socket.IO 4、jsonwebtoken、bcrypt/bcryptjs、helmet、cors、compression、dotenv、express-validator、multer；含 `seed:shops` / `seed:hospitals` / `seed:rescue-bases` / `seed:posts` / `seed:pets` / `seed:all` 脚本。

### 4.1 文件级差异（`git diff --no-index --name-status`）

| 对比 | 结果 |
| --- | --- |
| `E:\server\src` → `E:\client\server\src` | **26 个纯新增、0 个修改** → 集成版是独立版的**严格超集** |
| `E:\server\src` → `E:\Pethome-GitHub\server\src` | **10 个文件内容不同** + `E:\server` 独有 5 个脚本 |
| `E:\Pethome-GitHub\server\src` → `E:\client\server\src` | **11 个文件内容不同** + 集成版大量新增 + 5 个仅在 `E:\Pethome-GitHub` |

`E:\client\server\src` 相比独立版新增的能力（文件名证据）：`models/Appointment.model.ts`、`models/Message.model.ts`、`models/Order.model.ts`、`models/Prevention.model.ts`，`controllers/analytics|appointment|friend|meetup|message|order|prevention|rescueBase`，`services/payment.service.ts` 等（对应模型 19、路由 22）。

`E:\Pethome-GitHub\server\src` 独有（另两版没有）：`scripts/queryPets.ts`、`scripts/seedLostPet.js`、`scripts/seedLostPet.ts`、`scripts/seedLostPets.ts`、`scripts/seedLostPetsEnhanced.ts` —— 丢失宠物模块的种子脚本。

**结论**：不存在「最新的后端」单一副本。功能最全的是 `E:\client\server`，但丢失宠物相关种子脚本只在 `E:\Pethome-GitHub\server`。课程副本选哪套后端，必须在确认前端基线后单独决定，不能默认「目录名像就用哪个」。

### 4.2 前后端接口覆盖缺口（待第六节验证）

分支 `pethome-main-sync-20261115` 的前端含 `app/my-appointments`、`app/my-orders`、`app/prevention` 页面，而**该分支自带的** `server/src` 只有 15 模型 / 13 路由，无 `Appointment` / `Order` / `Prevention` 模型与对应路由；这些能力只存在于主仓库的 `E:\client\server`。

> 这是**文件清单层面的观察**，尚未运行验证。第六节需实际发起请求确认真实行为，本报告不把它写成「已确认的 bug」。

---

## 五、密钥与环境变量安全

| 检查项 | 结果 |
| --- | --- |
| `git ls-files "*.env"`（E:\client / E:\Pethome-GitHub / E:\server） | **全部为空** → 无任何 `.env` 被 Git 跟踪 |
| `E:\server\.env` | 存在于工作区，10 个键（含 `MONGODB_URI`、`JWT_SECRET`、`REALNAME_API_KEY` 等），**值不在本文件输出** |
| `E:\client\server\.env` | 同上，存在于工作区 |
| `E:\Pethome-GitHub\server\.env` | **不存在**，仅有 `.env.example` |

### ⚠ 已确认的忽略规则缺口

分支 `pethome-main-sync-20261115` 的 `.gitignore` 使用**根锚定**写法（`/node_modules`、`/.next/`、`/out/`、`/build`、`.env`、`.env*.local`、`*.pem`、`*.tsbuildinfo`、`next-env.d.ts`、`.vercel`）。根锚定的 `/node_modules` **不匹配** `server/node_modules`。实测：

```text
$ git -C E:\Pethome-GitHub check-ignore -v server/node_modules server/dist server/build-errors.txt
（无输出 → 三者均未被忽略）

$ Test-Path E:\Pethome-GitHub\server\.gitignore
False   （文件不存在）
```

**当前工作区已体现该缺口**（`git status` 起始快照）：

```text
?? docs/audit/
?? server/build-errors.txt
?? server/dist/
?? server/node_modules/
```

**处置原则**：课程副本必须手工排除 `node_modules/`、`.next/`、`dist/`、`build-errors.txt`、真实 `.env`；若要提交，须先补 `server/.gitignore`。**绝不把真实 `.env` 或任何密钥提交到 GitHub。**

---

## 六、运行环境基线

| 项目 | 版本 |
| --- | --- |
| Node.js | v24.21.0 |
| npm | 11.19.0 |
| Python | 3.14.6 |
| 平台 | win32 / cmd.exe |

---

## 七、本阶段未做的事（如实记录）

- 未启动过前端或后端（未执行 `npm install` / `npm run dev` / `nodemon`），因此「可启动」目前只有**配置文件齐备**这一层证据，尚无运行证据。
- 未连接 MongoDB，后端接口的真实响应未验证。
- 未修改任何源码，未创建课程副本（副本是在本人确认基线之后才创建的，见 `04-course-copy-verification.md`）。
- 未同步远程：`origin/main` 与本地 `pethome-main-sync-20261115`（`d96d1e2`）存在差异，本阶段只用 `ls-remote` 观察，未 `fetch`/`pull`。
