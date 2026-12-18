# WJDR 工具站部署文档（宝塔面板 + MySQL 版）

> 适用环境：阿里云 ECS + 宝塔面板 + Nginx + PM2 + MySQL，域名 `wjdr.xybin.top`（已备案）
> 架构：Nginx 托管静态文件 + Node 服务跑 `/api` + MySQL 替代 Cloudflare KV
> 本文档为**当前生产环境实测版**，已包含迁移与后续运维踩过的所有坑（Git 代理、OCR 敏感目录、路径自动探测）。

---

## 目录

- [一、架构与环境](#一架构与环境)
- [二、首次部署](#二首次部署)
- [三、数据迁移（Cloudflare KV → MySQL）](#三数据迁移cloudflare-kv--mysql)
- [四、git push 自动部署](#四git-push-自动部署)
- [五、Git 代理：解决服务器连不上 GitHub](#五git-代理解决服务器连不上-github)
- [六、Nginx 关键配置与踩坑](#六nginx-关键配置与踩坑)
- [七、日常运维](#七日常运维)
- [八、常见问题排查](#八常见问题排查)
- [九、附录：文件清单与命令速查](#九附录文件清单与命令速查)

---

## 一、架构与环境

| 组件 | 方案 | 说明 |
| --- | --- | --- |
| 服务器 | 阿里云 ECS | 公网 IP，宝塔面板管理 |
| 站点目录 | `/www/wwwroot/wjdr` | 宝塔默认路径，git 仓库根目录 |
| Web 服务 | Nginx（宝塔） | 托管静态文件，`/api/` 反代到 Node |
| API 服务 | Node.js ≥ 20 + PM2 | 进程名 `wjdr`，监听 `127.0.0.1:8787` |
| 数据库 | MySQL | 库 `wjdr`，账号 `wjdr`，数据存 `kv` 表 |
| HTTPS | TrustAsia 证书 | 宝塔申请，强制 HTTPS |
| 自动部署 | 宝塔 WebHook（主）/ GitHub Actions（备用） | push → WebHook/SSH → `deploy.sh` → git 代理拉取 → pm2 重启 |
| 代码仓库 | `xy-bin/bearpit-layout` | main 分支 |

**关键事实（不要改错）：**
- 管理口令哈希 `ADMIN_HASH` 与原 Worker 完全一致，迁移后原口令继续可用。
- 全站攻略图片是绝对地址 `https://wjdr.xybin.top/guides/...`，换域名需全项目替换（含小程序 `utils/guides-data.js`、`pages/calendar/calendar.js`）。
- MySQL 密码只存在服务器 `deploy/mysql-pass.txt`，已被 `.gitignore` 排除，不会进 git。

---

## 二、首次部署

### 2.1 宝塔环境准备

1. 软件商店安装 **PM2 管理器**（自带 Node；若版本 < 20 需升级到 22）。
2. 网站 → 添加站点 → 域名 `wjdr.xybin.top`，根目录 `/www/wwwroot/wjdr`（纯静态，不用建 PHP）。
3. 数据库 → 添加数据库 → 库名 `wjdr`、用户名 `wjdr`、密码自定义（记下密码）。
4. SSL → 申请 Let's Encrypt 或上传 TrustAsia 证书 → 开启「强制 HTTPS」。
5. 站点配置文件 → 按[第六章](#六nginx-关键配置与踩坑)加 `/api/` 反代和静态资源规则。

### 2.2 拉取代码

```bash
cd /www/wwwroot/wjdr
git clone https://github.com/xy-bin/bearpit-layout.git .
```

> **服务器连不上 GitHub？** 国内 ECS 直连 443 常超时，先按[第五章](#五git-代理解决服务器连不上-github)配代理再 clone，或本地打包上传。

### 2.3 安装后端依赖 + 配置数据库密码

```bash
cd /www/wwwroot/wjdr/deploy
npm install --omit=dev --no-audit --no-fund
cp mysql-pass.example.txt mysql-pass.txt
echo '你的数据库密码' > mysql-pass.txt     # 只写一行密码，不带引号/注释/空格
```

> 宝塔 PM2 面板无法填环境变量，所以用 `mysql-pass.txt` 传密码。`server.js` 和 `import-kv.js` 会自动读取；等价环境变量 `MYSQL_PASSWORD`，两者都存在时以环境变量为准。

### 2.4 启动 API 服务（PM2）

宝塔 PM2 管理器 → 添加项目：
- 启动文件：`/www/wwwroot/wjdr/deploy/server.js`
- 项目名：`wjdr`
- 或命令行：

```bash
cd /www/wwwroot/wjdr/deploy
pm2 start server.js --name wjdr
pm2 save
```

验证 API 本机可用：

```bash
curl http://127.0.0.1:8787/api/data?key=fortress
# 返回 JSON 即正常
```

### 2.5 Nginx 配置

见[第六章](#六nginx-关键配置与踩坑)。配置完 `nginx -t && nginx -s reload`，访问 `https://wjdr.xybin.top` 应看到首页。

---

## 三、数据迁移（Cloudflare KV → MySQL）

**KV 里存着名单、接龙、配置。不导出就迁移 = 数据全丢。**

### 3.1 本机导出 KV

```bash
# 本机项目根目录，先登录
npx wrangler login
node deploy/export-kv.js
# 生成 deploy/kv-backup.json（全市数据快照）
```

> Wrangler 4.x 坑：必须加 `--remote`；`--namespace-id` 有 bug 报 namespace not found（脚本改用 `--binding KV_DATA` 读配置）；`--json` 已废弃。脚本已处理。

### 3.2 上传并导入 MySQL

```bash
# 本机执行，IP 换成服务器
scp deploy/kv-backup.json root@服务器IP:/www/wwwroot/wjdr/deploy/

# 服务器执行（表会自动创建，也可用 schema.sql 手动建）
cd /www/wwwroot/wjdr/deploy
node import-kv.js
# 看到「已导入 N 条」即成功
```

---

## 四、git push 自动部署（当前使用宝塔 WebHook）

当前实际链路：本机 `git push` → GitHub Webhook POST → 宝塔 WebHook 服务（如 `http://服务器IP:24713/hook`）→ 服务器执行 `deploy.sh` → git 代理拉取 → pm2 按需重启。

### 4.1 宝塔配置

宝塔面板 → WebHook（或计划任务里的 Hook）→ 添加：

- 名称：`wjdr-deploy`
- 脚本内容：

```bash
cd /www/wwwroot/wjdr && bash deploy/deploy.sh
```

添加后复制宝塔生成的 Hook URL（形如 `http://47.95.178.191:24713/hook`）。

### 4.2 GitHub 配置

仓库 → Settings → Webhooks → Add webhook：

- Payload URL：粘贴宝塔 Hook URL
- Content type：`application/json`
- Secret：留空（宝塔 WebHook 不校验签名）
- Which events：`Just the push event`
- SSL verification：HTTP 地址保持默认 `Enable` 即可

> Webhooks 页面的绿色勾和「Last delivery was successful」只表示 GitHub 的 POST **成功送达**，**不代表服务器脚本执行成功**。是否真的部署成功，要看宝塔 WebHook 的「执行日志」。

### 4.3 GitHub Actions（可选）

`.github/workflows/deploy.yml` 保留作备用 SSH 部署通道。未配置 `SERVER_HOST / SERVER_USER / SERVER_SSH_KEY` 三个 Secrets 时会自动**跳过**（显示 warning，不再红叉）；配齐后会照常 SSH 执行 `deploy.sh`。当前以宝塔 WebHook 为准，不需要配这些 Secrets。

### 4.4 测试

本机 push 后，看宝塔 WebHook 执行日志，正常应出现 `实测 fetch ... 成功` 或 `源码包更新成功`，最后 `部署完成`。

---

## 五、Git 代理：解决服务器连不上 GitHub

国内 ECS 直连 `github.com:443` 常超时（报 `Failed to connect to github.com port 443 after ... ms: Couldn't connect to server`），导致代码一直停在旧版本。**解决方法：用国内镜像做 git URL 重写。**

### 5.1 一键配置（推荐）

1. 把 `output/setup-git-proxy.sh` 上传到站点目录 `/www/wwwroot/wjdr/`。
2. 执行：

```bash
cd /www/wwwroot/wjdr && bash setup-git-proxy.sh
```

脚本会自动：探测 6 个镜像 → 配置 URL 重写 → fetch 验证 → 同步最新代码（含带自动切换的 `deploy.sh`）。

### 5.2 自动切换机制

`deploy/git-proxy.sh` 提供镜像探测库，`deploy.sh` 每次部署时：
1. 先用现有配置 `git fetch --depth=1 origin main`（浅拉取，减少数据量）；
2. 失败则清空旧配置，逐个镜像做 `ls-remote` 探测，**并真实 fetch 实测**，只有 fetch 成功的镜像才保留；某个镜像探测通过但 fetch 失败时，会自动清掉配置继续试下一个；
3. git 通道全失败时，自动通过镜像下载 `main.tar.gz` 覆盖工作区（不动 `.git`、`node_modules`、数据库密码文件），并跳过 `git reset`；
4. 以上全失败才报错退出，并打印 fetch 错误前几行便于排查。

> 旧版只看 `ls-remote` 探测通过就切换，结果 fetch 仍失败且不再试下一个镜像，日志会出现"探测可用 → 所有镜像均不可用"，已修复。

**所以镜像失效不用手动处理**——下次部署会自动实测切换并带回退。

### 5.3 手动配置 / 撤销

```bash
# 手动指定某个镜像（选一个能用的）
cd /www/wwwroot/wjdr
git config url."https://gh-proxy.com/https://github.com/".insteadOf "https://github.com/"

# 查看当前代理
git config --get-regexp '^url\..*\.insteadof$'

# 撤销代理
git config --unset-all url."https://gh-proxy.com/https://github.com/".insteadOf
```

**2026-12 实测可用镜像**（按推荐顺序，失效的已剔除）：

```
https://gh-proxy.org        # 官方新域名，首选
https://gh-proxy.com        # 旧域名，仍可用
https://gh.llkk.cc
https://hub.gitmirror.com
https://tvv.tw
https://fastgit.cc
https://github.ednovas.xyz
https://gitclone.com         # URL 形态为 /github.com/...，脚本已兼容
```

> `ghproxy.net`、`ghfast.top` 已失效，不要用。镜像站会变动，脚本每次探测实际可用性，不需死记。

### 5.4 兜底：镜像全挂时手动同步

若所有镜像都不可用，本地打包上传（项目 `output/` 下有 `site-sync-*.tar.gz` 增量包和 `server-fix.sh`）：

```bash
# 本地打包（项目根目录执行）
# 把变更文件和 OCR 运行时打进 site-sync 包，上传服务器站点目录

# 服务器执行
cd /www/wwwroot/wjdr && bash server-fix.sh
```

---

## 六、Nginx 关键配置与踩坑

### 6.1 `/api/` 反向代理

在宝塔站点配置文件的 `server { }` 里加（**不要用宝塔的「反向代理」面板**，那是整站代理；要手动编辑配置文件只代理 `/api/`）：

```nginx
location /api/ {
    proxy_pass http://127.0.0.1:8787;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

### 6.2 ⚠️ 大坑：宝塔默认屏蔽 `runtime` 目录，导致 OCR 识别组件 404

**现象**：地心推演/OCR 页面报「识别组件加载失败」，`earth/runtime/battle-ocr/` 下资源全 404，但文件确实在磁盘上、权限正常。

**根因**：宝塔 Nginx 配置里有一条默认安全规则：

```nginx
location ~* /(\.git|...|node_modules|runtime)/ { return 404; }
```

`runtime` 被当成敏感目录屏蔽，OCR 资源正好在 `earth/runtime/` 下，全被拦。Cloudflare Pages 时代没有这条规则，迁移到宝塔后才暴露。

**修复**（从屏蔽列表删掉 `runtime`）：

```bash
cd /www/server/panel/vhost/nginx
cp wjdr.xybin.top.conf wjdr.xybin.top.conf.bak
sed -i 's#|node_modules|runtime)/#|node_modules)/#' wjdr.xybin.top.conf
nginx -t && nginx -s reload
```

验证（外网复测，4 个资源都应 200）：

```bash
curl -s -o /dev/null -w "%{http_code} %{size_download}\n" https://wjdr.xybin.top/earth/runtime/battle-ocr/api.js
# 期望：200 62961
```

> **注意**：宝塔面板「保存站点设置」可能重建 conf 把这条规则加回来。若 OCR 又 404，重跑上面 sed。永久方案：把 `earth/runtime` 目录改名（如 `ocr-runtime`），并同步改 `earth/index.html`、`mini-tools/battle.html` 里的 `ocr-bundle` root 路径。

### 6.3 本机 curl 测试的假象

服务器本机 `curl http://127.0.0.1/...` 若不带 Host 头，会命中宝塔默认站点（root `/www/server/nginx/html`），显示 404，**不代表站点真的 404**。本机测试要带域名头：

```bash
curl -s -o /dev/null -w "%{http_code}\n" -H 'Host: wjdr.xybin.top' http://127.0.0.1/earth/runtime/battle-ocr/api.js
```

或直接外网复测 `https://wjdr.xybin.top/...` 更可靠。

---

## 七、日常运维

### 7.1 数据备份

数据在 MySQL 的 `wjdr` 库 `kv` 表，定期 mysqldump：

```bash
mysqldump -h127.0.0.1 -uwjdr -p wjdr kv > kv-backup-$(date +%F).sql
```

> 自动部署用 `git reset --hard`，只影响 git 跟踪的文件，MySQL 数据在库里不受影响；`kv-backup.json`、`mysql-pass.txt` 已被 `.gitignore` 排除，不会被覆盖。

### 7.2 管理口令

口令哈希 = SHA256(`wbs1:` + 口令)。在服务器执行：

```bash
node -e "console.log(require('crypto').createHash('sha256').update('wbs1:你的新口令').digest('hex'))"
```

把输出的 64 位字符串替换 `deploy/server.js` 和根 `worker.js` 里的 `ADMIN_HASH`，重启 `pm2 restart wjdr`。

### 7.3 更新最新数据

改了各工具 `default-data.js` 并 push 后，用户需在网页端点「更新最新数据」（界面改数据则自动同步）。

### 7.4 PM2 按需自动重启（后端代码变更自动生效）

`deploy/pm2-ensure.sh` 会计算后端代码指纹（`deploy/*.js`、`package*.json`、`mysql-pass.txt` 的摘要），与上次快照对比后决定动作：

- **后端代码变了** → 自动 `pm2 restart wjdr`
- **进程没在跑**（崩溃/误停）→ 自动 `pm2 start`
- **代码没变且进程在线** → 不重启，避免打断正在进行的 API 请求

`deploy.sh` 每次拉取完代码都会调用它；重启后有健康自检，失败会提示查看日志。指纹快照存在 `deploy/.pm2-code-hash`（不入 git），脚本带并发锁，定时任务与部署同时触发不会重复重启。

**宝塔定时兜底（强烈建议配置）**：服务器连不上 GitHub 时 GitHub Actions 不会触发，此时靠定时任务检测本地代码变化：

- 宝塔面板 → 计划任务 → 添加任务
- 任务类型：`Shell 脚本`
- 名称：`PM2自动重启`
- 执行周期：每 5 分钟
- 脚本内容：

```bash
bash /www/wwwroot/wjdr/deploy/pm2-ensure.sh
```

这样无论是 git push 自动部署、手动上传改了 `server.js`，还是进程意外退出，都会在 5 分钟内自动恢复。

手动命令：

```bash
cd /www/wwwroot/wjdr
bash deploy/pm2-ensure.sh           # 按需重启
bash deploy/pm2-ensure.sh --force   # 强制重启一次
bash deploy/pm2-ensure.sh --status  # 只看状态，不改任何东西
```


---

## 八、常见问题排查

| 现象 | 排查方向 |
| --- | --- |
| 页面 404、静态资源缺失 | ①服务器代码是否最新（看有无新改动特征）；②git fetch 是否成功（连不上 GitHub 见第五章）；③Nginx `runtime` 等敏感目录屏蔽（6.2）；④本机 curl 假象（6.3） |
| API 报数据库连接失败 | `mysql-pass.txt` 密码是否正确；MySQL 是否运行；`pm2 logs wjdr` 看报错 |
| 日历数据不更新 | 服务端缓存 6 小时；上游 wjgl.store 不可用时回退旧数据。手动清缓存：`mysql -h127.0.0.1 -uwjdr -p wjdr -e "DELETE FROM kv WHERE k LIKE 'cal:%';"` |
| SSL/TLS 证书问题 | 微信客户端证书链严格，用国内 CA（TrustAsia）。验证：`curl -s -o /dev/null -w "%{ssl_verify_result} %{http_code}" https://wjdr.xybin.top/` 应 `0 200` |
| 小程序 request 报错 | 合法域名须配 `https://wjdr.xybin.top`（已保存并提交）；GET 不能带 content-type + 手写 query（会触发 `request:fail path not allowed`）；POST 参数 act 走 query+body 双传兼容新旧服务器 |
| 自动部署没生效 | 看宝塔 WebHook 执行日志（GitHub Webhook 页面只代表送达）；服务器 `pm2 logs`；`git config --get-regexp insteadof` 看代理是否还在 |
| 后端代码改了但没生效 | 执行 `bash deploy/pm2-ensure.sh`，或确认宝塔「PM2自动重启」定时任务在跑；`pm2 logs wjdr` 看是否报错 |
| 宝塔面板改配置后 OCR 又 404 | 6.2 的 `runtime` 屏蔽规则被加回，重跑 sed 或做永久改名方案 |

---

## 九、附录：文件清单与命令速查

### 9.1 部署相关文件

| 文件 | 用途 |
| --- | --- |
| `deploy/server.js` | Node API 服务（`/api/data`、`/api/chain/*`、`/api/calendar/schedules`） |
| `deploy/db.js` | MySQL 连接池（读 `mysql-pass.txt` 或 `MYSQL_PASSWORD`） |
| `deploy/schema.sql` | `kv` 表结构 |
| `deploy/import-kv.js` | 导入 KV 备份到 MySQL |
| `deploy/export-kv.js` | 本机导出 Cloudflare KV |
| `deploy/deploy.sh` | 自动部署脚本（自动探测目录 + git 代理 + pm2 重启） |
| `deploy/git-proxy.sh` | Git 镜像代理探测库（自动切换核心） |
| `deploy/pm2-ensure.sh` | PM2 按需自动重启（代码指纹 + 进程自检，支持宝塔定时兜底） |
| `deploy/mysql-pass.txt` | 数据库密码（服务器本地，不入 git） |
| `deploy/nginx.conf.example` | Nginx 配置示例 |
| `deploy/wjdr.service` | systemd 服务文件（PM2 方案不用，留作备选） |
| `.github/workflows/deploy.yml` | GitHub Actions 自动部署 |
| `output/setup-git-proxy.sh` | Git 代理一键配置脚本 |
| `output/server-fix.sh` | 手动增量包修复脚本 |

### 9.2 命令速查

```bash
# 部署 / 更新代码
cd /www/wwwroot/wjdr && bash deploy/deploy.sh

# 看 API 日志
pm2 logs wjdr

# 重启 API（无条件）
pm2 restart wjdr

# 按需自动重启（代码变更/进程离线才重启，推荐挂宝塔定时任务）
bash deploy/pm2-ensure.sh
bash deploy/pm2-ensure.sh --force
bash deploy/pm2-ensure.sh --status

# 配 / 查 Git 代理
bash setup-git-proxy.sh
git config --get-regexp '^url\..*\.insteadof$'

# 清日历缓存
mysql -h127.0.0.1 -uwjdr -p wjdr -e "DELETE FROM kv WHERE k LIKE 'cal:%';"

# 备份数据
mysqldump -h127.0.0.1 -uwjdr -p wjdr kv > kv-backup-$(date +%F).sql

# 外网验证 OCR 资源
curl -s -o /dev/null -w "%{http_code} %{size_download}\n" https://wjdr.xybin.top/earth/runtime/battle-ocr/api.js
```

---

*文档版本：2026-12-18 · 基于宝塔面板 + MySQL 生产环境实测整理*
