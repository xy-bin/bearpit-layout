#!/usr/bin/env bash
# PM2 按需自动重启 —— 后端代码变更或进程离线时才重启 API，否则不动
# 用法：
#   bash deploy/pm2-ensure.sh           # 按需自动重启（默认）
#   bash deploy/pm2-ensure.sh --force   # 强制重启一次
#   bash deploy/pm2-ensure.sh --status  # 只查看状态，不做任何改动
# 调用方：
#   - deploy.sh：每次部署拉取完代码后调用
#   - 宝塔「计划任务」：定时执行，兜底 GitHub Actions 链路故障 / 手动改后端代码
set -e

APP_NAME="wjdr"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SITE_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
HASH_FILE="$SCRIPT_DIR/.pm2-code-hash"
SERVER_JS="$SCRIPT_DIR/server.js"

log() { echo "[pm2-ensure $(date '+%F %T')] $*"; }

# 防止定时任务与部署脚本并发重启
if command -v flock >/dev/null 2>&1; then
  exec 9>"/tmp/wjdr-pm2-ensure.lock"
  flock -n 9 || { log "已有重启任务在执行，本次跳过"; exit 0; }
fi

# 进程是否已注册且 online
pm2_online() {
  pm2 describe "$APP_NAME" 2>/dev/null | grep -i 'status' | grep -qi 'online'
}

# 计算后端代码指纹（只含影响 API 行为的顶层文件；密码文件只取摘要，不落明文）
code_hash() {
  local files=()
  local f
  for f in "$SCRIPT_DIR"/*.js "$SCRIPT_DIR"/package.json "$SCRIPT_DIR"/package-lock.json "$SCRIPT_DIR"/mysql-pass.txt; do
    [ -f "$f" ] && files+=("$f")
  done
  if [ "${#files[@]}" -eq 0 ]; then echo "EMPTY"; return; fi
  md5sum "${files[@]}" 2>/dev/null | LC_ALL=C sort -k2 | md5sum | awk '{print $1}'
}

MODE="${1:-}"

if [ "$MODE" = "--status" ]; then
  ONLINE=0
  if pm2_online; then ONLINE=1; fi
  [ "$ONLINE" -eq 1 ] && log "进程 $APP_NAME：online ✅" || log "进程 $APP_NAME：未运行 ❌"
  log "当前代码指纹：$(code_hash)"
  log "上次记录指纹：$(cat "$HASH_FILE" 2>/dev/null || echo '无（首次运行）')"
  exit 0
fi

CUR_HASH="$(code_hash)"
OLD_HASH="$(cat "$HASH_FILE" 2>/dev/null || echo '')"
ONLINE=0
if pm2_online; then ONLINE=1; fi

if [ "$MODE" = "--force" ]; then
  NEED=1
  log "强制重启模式"
elif [ "$ONLINE" -eq 0 ]; then
  NEED=1
  log "检测到 $APP_NAME 进程未在线，需要拉起"
elif [ -z "$OLD_HASH" ]; then
  NEED=1
  log "首次运行：建立指纹基线并重启一次，确保加载最新代码"
elif [ "$CUR_HASH" != "$OLD_HASH" ]; then
  NEED=1
  log "检测到后端代码变更（${OLD_HASH:0:8} → ${CUR_HASH:0:8}），需要重启"
else
  NEED=0
  log "代码未变更且进程在线，无需重启"
fi

if [ "$NEED" -eq 1 ]; then
  if [ "$ONLINE" -eq 0 ]; then
    log "启动 $APP_NAME ..."
    pm2 start "$SERVER_JS" --name "$APP_NAME"
  else
    log "重启 $APP_NAME ..."
    pm2 restart "$APP_NAME"
  fi

  # 健康自检
  sleep 2
  CHECK=0
  if pm2_online; then CHECK=1; fi
  if [ "$CHECK" -eq 1 ]; then
    log "✅ $APP_NAME 已在线，代码指纹已记录"
  else
    log "❌ $APP_NAME 启动失败，请执行 pm2 logs $APP_NAME 查看原因"
    exit 1
  fi
fi

echo "$CUR_HASH" > "$HASH_FILE" 2>/dev/null || true
log "完成"
