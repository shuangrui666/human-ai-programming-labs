# 02 · 课程副本基线判定（结论：**暂停创建副本，等待本人确认**）

判定日期：2026-12-15
判定对象：`E:\client` 主仓库的 `pethome-clean` 分支（作业要求「优先评估」）

---

## 一、判定规则（作业原文约束）

> 「优先评估 `E:\client` 的 `pethome-clean`，但**不能仅凭工作区干净就认定它完整**」
> 「如果**无法确认完整性，停止创建副本并说明原因**」
> 「不得通过复制整个目录把旧的 `.git` Worktree 元数据带进新副本」
> 「不要把计划完成说成已经完成」

`E:\client` 工作区确实干净（`git status --porcelain` 对 `pethome-clean` 无输出），但这只说明「工作区 == 该分支提交内容」，**不说明该分支内容足以启动项目**。因此改用「该分支是否跟踪了启动所需文件」来判定。

---

## 二、决定性证据

### 2.1 根目录启动配置核验

```text
$ git -C E:\client ls-tree --name-only pethome-clean -- package.json package-lock.json next.config.js tsconfig.json tailwind.config.js postcss.config.js netlify.toml app public components server docs LICENSE README.md .gitignore
.gitignore
README.md
app
components
package-lock.json
server
```

即 `pethome-clean` 根目录**只有 6 项**被跟踪。**缺失**：

| 缺失文件 | 缺失后果 |
| --- | --- |
| `package.json` | `npm install` / `npm run dev` 直接失败（无脚本、无依赖清单） |
| `next.config.js` | Next.js 自定义配置丢失 |
| `tailwind.config.js` | Tailwind 主题/内容扫描失效，样式全塌 |
| `postcss.config.js` | Tailwind 编译链断裂 |
| `tsconfig.json` | TypeScript/JSX 编译配置丢失 |
| `public/` | 静态资源（图片、字体）全部缺失 |
| `docs/`、`LICENSE` | 文档与许可证缺失 |

### 2.2 全树核验（排除「配置被挪到子目录」的可能）

```text
$ git -C E:\client ls-tree -r --name-only pethome-clean | findstr /i "next.config tailwind.config tsconfig.json postcss.config"
server/tsconfig.json          ← 全树唯一命中，属后端，非前端启动配置
```

作为对照，同一命令在可用基线上的输出：

```text
$ git -C E:\client ls-tree -r --name-only pethome-main-sync-20261115 | findstr /i "next.config tailwind.config tsconfig.json"
netlify.toml
next.config.js
package.json
tailwind.config.js
tsconfig.json
client/next.config.js
client/tailwind.config.js
client/tsconfig.json
server/tsconfig.json
```

### 2.3 完整根目录清单

```text
$ git -C E:\client ls-tree --name-only pethome-clean
.env.example
.gitignore
.vercel
README.md
app
check-netlify-auth.ps1
check-netlify-site.ps1
client
components
deploy_to_netlify.ps1
deploy_to_vercel.bat
package-lock.json
pethome-source-code.zip
push-to-github.js
push-to-github.ps1
src
tsconfig.tsbuildinfo
update-github.ps1
vercel.json
重新构建并部署.bat
（以及若干同类中文 .ps1 / .bat 脚本）
```

分支最近 3 个提交（均为 2026-10-28，作者 shuangrui）：

```text
6990e61 Merge backend code into monorepo structure
eb20f91 Remove build artifacts from tracking
d791b91 移除构建产物 build_content 目录
```

### 2.4 跟踪文件总数

| 分支 | 跟踪文件数 |
| --- | --- |
| `pethome-clean` | **164** |
| `main` | 228 |
| `pethome-main-sync-20261115` | 238 |

---

## 三、判定结论

`pethome-clean` 虽名为 clean、工作区也确实干净，但它：

1. **不含任何前端启动配置**（无 `package.json`、`next.config.js`、`tailwind.config.js`、`tsconfig.json`、`postcss.config.js`）；
2. **不含 `public/`** 静态资源目录；
3. 根目录混有 `pethome-source-code.zip`、`tsconfig.tsbuildinfo`、多份部署/推送脚本等**非源码杂物**；
4. 文件总数比可用基线少 74 个。

→ **无法确认 `pethome-clean` 是完整可启动的前端基线。按作业规则第 3 条，停止创建副本并说明原因。**

---

## 四、候选基线（需本人选择）

| 选项 | 基线 | 提交 | 完整性证据 | 顾虑 |
| --- | --- | --- | --- | --- |
| A | 本地分支 `pethome-main-sync-20261115` | `d96d1e2` | 根级配置全套齐备；即 `E:\Pethome-GitHub` 当前检出内容；含 `docs/` | 同时跟踪根级前端与 `client/` 两套前端（见 `01-asset-audit.md` §3.3） |
| B | 远程 `origin/main` | `14efc83` | 通过 SSH `ls-remote` 确认存在，`ls-tree` 显示配置齐备 | 与本地不一致，需先 `fetch` 才拿到对象；内容未经本地运行验证 |
| C | 本地分支 `main` | `9a5345e` | 配置齐备 | 不跟踪 `docs/` |

**建议 A**：无需任何远程操作即可精确固定到单个提交，且与工作区现状一致，风险最低。

## 五、创建副本时的硬约束（确认基线后执行）

1. 目标目录 `E:\Pethome-Course-Work` —— 已实测 `Test-Path` 返回 `False`（**目录不存在，无覆盖风险**）。
2. 通过**全新 `git clone` + 精确 `checkout` 到选定提交**创建，与 `E:\client` 主仓库完全隔离；**绝不**用目录复制，因此不会带入 `.git/worktrees` 元数据。
3. 保留完整 Git 历史（克隆自带）。
4. **不设置、不推送到原仓库远程**；克隆后立即 `git remote remove origin` 或改为空，避免误推。
5. 远程操作**只能走 SSH**（HTTPS:443 实测超时）。
6. 手工排除 `node_modules/`、`.next/`、`dist/`、`server/dist/`、`server/build-errors.txt`、真实 `.env`（这些本就不在 Git 对象里，克隆不会带出；但后续若从工作区补文件必须警惕）。

---

## 六、本文件尚不具备的证据

- 没有任何一个基线被**实际启动过**。「配置齐备」≠「能跑起来」。第三周作业的最终验收必须补上 `npm install` + `npm run dev` 的真实输出。
