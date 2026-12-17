#!/usr/bin/env bash
# 服务器上执行：拉取最新代码 + 安装依赖 + 重启 API 服务
# 宝塔面板环境（PM2 管理器），可手动运行：bash /www/wwwroot/wjdr/deploy/deploy.sh
set -e

# 自动定位站点根目录（脚本所在 deploy/ 的上一级），避免路径写死导致部署静默失败
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SITE_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$SITE_DIR"
echo "站点目录：$SITE_DIR"

echo "[$(date '+%F %T')] 开始部署"
git fetch origin main
git reset --hard origin/main

# 后端依赖 mysql2：仅当 node_modules 不存在时安装（避免每次拉取都装）
if [ ! -d "$SITE_DIR/deploy/node_modules/mysql2" ]; then
  echo "安装后端依赖..."
  cd "$SITE_DIR/deploy"
  npm install --omit=dev --no-audit --no-fund
  cd "$SITE_DIR"
fi

pm2 restart wjdr || pm2 start "$SITE_DIR/deploy/server.js" --name wjdr
echo "[$(date '+%F %T')] 部署完成"
