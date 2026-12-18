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

# 拉取代码：先直连/现有代理，失败时自动探测并切换国内镜像
if [ -f "$SCRIPT_DIR/git-proxy.sh" ]; then
  source "$SCRIPT_DIR/git-proxy.sh"
  git_ensure_fetch || { echo "部署失败：git fetch 不可用"; exit 1; }
else
  echo "未找到 git-proxy.sh，退回直连 fetch"
  git fetch origin main || { echo "部署失败：git fetch 不可用"; exit 1; }
fi

if [ "${WJDR_TARBALL_MODE:-0}" = "1" ]; then
  echo "源码包模式：工作区已直接覆盖，跳过 git reset"
else
  git reset --hard origin/main
fi

# 后端依赖 mysql2：仅当 node_modules 不存在时安装（避免每次拉取都装）
if [ ! -d "$SITE_DIR/deploy/node_modules/mysql2" ]; then
  echo "安装后端依赖..."
  cd "$SITE_DIR/deploy"
  npm install --omit=dev --no-audit --no-fund
  cd "$SITE_DIR"
fi

# 按需重启 PM2：后端代码变更或进程离线才重启，静态资源更新不打断 API
bash "$SCRIPT_DIR/pm2-ensure.sh"
echo "[$(date '+%F %T')] 部署完成"
