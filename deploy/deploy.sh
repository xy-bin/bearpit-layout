#!/usr/bin/env bash
# 服务器上执行：拉取最新代码 + 重启 API 服务
# 由 GitHub Actions 通过 SSH 调用，也可手动运行：bash /var/www/wjdr/deploy/deploy.sh
set -e

SITE_DIR=/var/www/wjdr
cd "$SITE_DIR"

echo "[$(date '+%F %T')] 开始部署"
git fetch origin main
git reset --hard origin/main

# 后端零依赖，无需 npm install；重启即可加载新代码
sudo systemctl restart wjdr
sudo systemctl is-active --quiet wjdr && echo "wjdr 服务已重启 ✓"

echo "[$(date '+%F %T')] 部署完成"
