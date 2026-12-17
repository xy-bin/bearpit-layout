# WJDR 工具站迁移到自有服务器

目标环境：Ubuntu/Debian，大陆已备案域名 `wjdr.xybin.top`，需要 git push 自动部署。
架构：Nginx 托管静态文件 + Node 服务跑 `/api` + JSON 文件替代 Cloudflare KV。
后端**零第三方依赖**（只用 Node 内置模块），服务器上无需 `npm install`，避免原生模块编译问题。

---

## 第 0 步：迁移前必须知道的两件事

1. **管理口令不变**：`deploy/server.js` 里的 `ADMIN_HASH` 与原 Worker 完全一致，迁移后你原来的管理口令继续可用，无需重设。若日后要改口令，见文末「改管理口令」。
2. **域名保持不变最省事**：全站攻略图片是绝对地址 `https://wjdr.xybin.top/guides/...`。只要继续用这个域名，什么都不用改；如果换新域名，需全项目批量替换该字符串（小程序里的 `utils/guides-data.js`、`pages/calendar/calendar.js` 同理）。

---

## 第 1 步：本机导出 Cloudflare KV 数据（关键，别漏）

KV 里存着你的名单、接龙、配置。**不导出就迁移 = 数据全丢**。

在本机项目根目录（你平时 `wrangler deploy` 的那个目录）确保已登录：

```bash
npx wrangler login
node deploy/export-kv.js
```

会生成 `deploy/kv-backup.json`。这是全市数据快照，妥善保管。

---

## 第 2 步：服务器初始化（在服务器上执行）

以下用 root 或有 sudo 权限的账号。假设站点目录 `/var/www/wjdr`。

### 2.1 安装环境

```bash
sudo apt update
sudo apt install -y nginx git certbot python3-certbot-nginx curl
node -v     # 必须 >= 20（用到内置 fetch / AbortSignal.timeout）；若低于 20，按 2.2 升级
```

> 后端零依赖，所以**不需要装 npm 和编译工具**，这比原生模块方案省事很多。

### 2.2 如果未装 Node 或版本低于 20（Ubuntu 22.04 默认源版本偏低）

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
node -v     # 确认 v22.x
```

### 2.3 拉取代码

```bash
sudo mkdir -p /var/www/wjdr
sudo chown -R $USER:$USER /var/www/wjdr
cd /var/www/wjdr
git clone https://github.com/xy-bin/bearpit-layout.git .
```

（私有仓库需用个人访问令牌：clone 时用户名填 GitHub 用户名、密码填 token。）

### 2.4 导入数据

把本机导出的 `kv-backup.json` 上传到服务器 `deploy/` 目录（用 scp 或宝塔文件管理）：

```bash
# 在本机执行，IP 换成你的服务器
scp deploy/kv-backup.json root@你的服务器IP:/var/www/wjdr/deploy/
```

导入到 SQLite：

```bash
cd /var/www/wjdr/deploy
node import-kv.js
# 看到「已导入 N 条」即成功
```

### 2.5 注册 systemd 服务（让 API 常驻、开机自启）

```bash
sudo cp /var/www/wjdr/deploy/wjdr.service /etc/systemd/system/wjdr.service
# 若你的站点路径不是 /var/www/wjdr，先编辑 service 文件里的路径
sudo systemctl daemon-reload
sudo systemctl enable --now wjdr
sudo systemctl status wjdr      # 应显示 active (running)
```

验证 API 本机可用：

```bash
curl http://127.0.0.1:8787/api/data?key=fortress
# 返回 JSON（不是 connection refused）即正常
```

---

## 第 3 步：Nginx + HTTPS

```bash
sudo cp /var/www/wjdr/deploy/nginx.conf.example /etc/nginx/sites-available/wjdr
sudo ln -s /etc/nginx/sites-available/wjdr /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

签免费 HTTPS 证书（域名已备案、且已解析到本机 IP 才能成功）：

```bash
sudo certbot --nginx -d wjdr.xybin.top
```

按提示填邮箱、同意条款。Certbot 会自动把 443 配置里的证书路径写好。之后访问 `https://wjdr.xybin.top` 应该能看到首页。

> Certbot 证书 90 天过期，系统已自动配置续期，可用 `sudo certbot renew --dry-run` 验证。

---

## 第 4 步：配置 git push 自动部署

原理：GitHub 收到 push → Actions 通过 SSH 连到服务器 → 执行 `deploy.sh`（拉取代码 + 重启服务）。

### 4.1 服务器生成专用 SSH 密钥

```bash
sudo -u www-data ssh-keygen -t ed25519 -C "wjdr-deploy" -f /var/www/.ssh/wjdr_deploy -N ""
cat /var/www/.ssh/wjdr_deploy.pub        # 复制这串公钥
```

### 4.2 把公钥加入 GitHub 仓库的 Deploy Key

GitHub 仓库 → Settings → Deploy keys → Add deploy key：
- Title 随意（如 `wjdr-server`）
- Key 粘贴上面的公钥
- **勾选 "Allow write access"**（因为 deploy.sh 要 git reset）

### 4.3 生成私钥与 known_hosts，存入 GitHub Secrets

```bash
sudo cat /var/www/.ssh/wjdr_deploy        # 复制完整私钥（含 BEGIN/END 行）
ssh-keyscan github.com                    # 复制输出
```

GitHub 仓库 → Settings → Secrets and variables → Actions → New repository secret，添加 4 个：

| Secret 名 | 值 |
| --- | --- |
| `SERVER_HOST` | 服务器公网 IP |
| `SERVER_USER` | `www-data` |
| `SERVER_SSH_KEY` | 上面复制的完整私钥 |
| `SERVER_PORT` | `22`（若改过 SSH 端口则填实际值） |

### 4.4 让 www-data 能执行部署与重启

```bash
# 允许 www-data 免密重启 wjdr 服务
sudo visudo -f /etc/sudoers.d/wjdr
# 写入一行：
www-data ALL=(ALL) NOPASSWD: /bin/systemctl restart wjdr
```

（`deploy.sh` 里已使用 `sudo systemctl restart wjdr`，与上面的免密配置对应，无需再改。）

### 4.5 测试自动部署

本机随便改点东西 push 一下，到 GitHub 仓库的 Actions 页看是否绿色成功。成功后服务器内容会自动更新。

---

## 迁移后核对清单

- [ ] `https://wjdr.xybin.top` 打开首页正常
- [ ] 联盟数据/接龙数据在（KV 导入成功）
- [ ] 管理员口令可解锁、能发布数据
- [ ] 活动日历能加载（服务端代理 wjgl.store）
- [ ] 小程序日历/攻略图能加载（域名未变则自动可用）
- [ ] git push 后 Actions 自动部署成功

---

## 常见问题

**改管理口令**：口令哈希 = SHA256(`wbs1:` + 口令)。在服务器执行：
```bash
node -e "console.log(require('crypto').createHash('sha256').update('wbs1:你的新口令').digest('hex'))"
```
把输出的 64 位字符串替换 `deploy/server.js` 和 `worker.js` 里的 `ADMIN_HASH`，重启 `systemctl restart wjdr`。

**日历数据不更新**：服务端会缓存 6 小时，且上游 wjgl.store 不可用时回退旧数据。手动清缓存：
```bash
node -e "const f='/var/www/wjdr/deploy/data/kv.json';const s=require(f);for(const k of Object.keys(s))if(k.startsWith('cal:'))delete s[k];require('fs').writeFileSync(f,JSON.stringify(s));"
```

**新旧并行过渡**：可以先把新站跑在另一个域名/端口验证，确认无误再把主域名解析切过来；切换前注意 Cloudflare 那边的 DNS 代理要关掉（灰云）才能让域名指向你的服务器 IP。

**数据备份**：数据就一个文件 `deploy/data/kv.json`，定期 `cp` 或加 cron 即可。注意自动部署用的是 `git reset --hard`，只影响 git 跟踪的文件，`data/` 已被 `.gitignore` 排除，不会被覆盖。
