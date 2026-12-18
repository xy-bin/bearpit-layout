#!/usr/bin/env bash
# Git 镜像代理工具库（由 deploy.sh / setup 脚本 source，不要单独执行）
# 功能：国内服务器直连 GitHub 超时时，自动探测镜像并"实测 fetch"，
#       全部 git 通道失败时再尝试下载源码包兜底。

REPO_URL="https://github.com/xy-bin/bearpit-layout.git"
REPO_PATH="${REPO_URL#https://github.com/}"     # xy-bin/bearpit-layout.git
REPO_DIR="${REPO_PATH%.git}"                     # xy-bin/bearpit-layout

# 镜像按实测推荐顺序排列；gitclone.com 的 URL 形态与其它不同，见 mirror_prefix
GIT_MIRRORS=(
  "https://gh-proxy.org"
  "https://gh-proxy.com"
  "https://gh.llkk.cc"
  "https://hub.gitmirror.com"
  "https://tvv.tw"
  "https://fastgit.cc"
  "https://github.ednovas.xyz"
  "https://gitclone.com"
)

# 源码包模式标记：deploy.sh 据此跳过 git reset
WJDR_TARBALL_MODE=0

mirror_prefix() {
  case "$1" in
    *gitclone.com*) printf '%s/github.com/' "$1" ;;
    *)              printf '%s/https://github.com/' "$1" ;;
  esac
}

# 清除当前仓库所有 insteadOf 代理配置
git_proxy_clear() {
  git config --get-regexp '^url\..*\.insteadof$' 2>/dev/null | awk '{print $1}' | while read -r key; do
    git config --unset-all "$key" 2>/dev/null || true
  done
}

# 真实 fetch 测试（浅拉取，减少数据量；失败时打印前几行错误便于排查）
git_fetch_test() {
  local err
  err="$(mktemp 2>/dev/null || echo /tmp/wjdr-git-fetch.err)"
  if timeout "${GIT_FETCH_TIMEOUT:-180}" git fetch --depth=1 origin main 2>"$err"; then
    rm -f "$err"
    return 0
  fi
  echo "      fetch 错误：" >&2
  sed -n '1,6p' "$err" | sed 's/^/        /' >&2
  rm -f "$err"
  return 1
}

# 逐个镜像：ls-remote 探测 + 真实 fetch 实测，第一个 fetch 成功的留下
git_proxy_setup() {
  local m prefix
  for m in "${GIT_MIRRORS[@]}"; do
    prefix="$(mirror_prefix "$m")"
    printf "  探测 %-30s ... " "$m"
    if timeout 20 git ls-remote "${prefix}${REPO_PATH}" HEAD >/dev/null 2>&1; then
      echo "可用 ✓"
    else
      echo "不可用 ✗"
      continue
    fi

    git_proxy_clear
    git config "url.$prefix.insteadOf" "https://github.com/"
    printf "  实测 fetch %-26s ... " "$m"
    if git_fetch_test; then
      echo "成功 ✓"
      echo "  已切换代理 → $m"
      return 0
    fi
    echo "失败 ✗，继续下一个镜像"
    git_proxy_clear
  done
  return 1
}

# git 协议全挂时的兜底：通过镜像下载 main.tar.gz 覆盖工作区
# 不动 .git / node_modules / 本地密码文件，避免破坏服务器本地状态
git_tarball_fallback() {
  local m prefix url tmp site
  site="${SITE_DIR:-$(git rev-parse --show-toplevel 2>/dev/null || pwd)}"
  for m in "${GIT_MIRRORS[@]}"; do
    case "$m" in *gitclone.com*) continue ;; esac
    prefix="$(mirror_prefix "$m")"
    url="${prefix}${REPO_DIR}/archive/refs/heads/main.tar.gz"
    tmp="$(mktemp 2>/dev/null || echo /tmp/wjdr-src-$$.tar.gz)"
    printf "  尝试源码包 %-27s ... " "$m"
    if curl -fsSL --max-time 180 "$url" -o "$tmp" >/dev/null 2>&1 && tar -tzf "$tmp" >/dev/null 2>&1; then
      tar -xzf "$tmp" --strip-components=1 -C "$site" \
        --exclude='.git' --exclude='node_modules' \
        --exclude='deploy/mysql-pass.txt' --exclude='deploy/node_modules' \
        >/dev/null 2>&1
      rm -f "$tmp"
      echo "成功 ✓（源码包模式）"
      WJDR_TARBALL_MODE=1
      return 0
    fi
    rm -f "$tmp"
    echo "失败 ✗"
  done
  return 1
}

# 确保 fetch 可用：直连/现有代理 → 逐镜像实测 fetch → 源码包兜底
git_ensure_fetch() {
  echo "[git-proxy] 检查 fetch 连通性..."
  WJDR_TARBALL_MODE=0
  if git_fetch_test; then
    echo "[git-proxy] ✅ fetch 正常（直连或现有代理可用）"
    return 0
  fi

  echo "[git-proxy] ⚠️ fetch 失败，自动切换镜像并实测..."
  git_proxy_clear
  if git_proxy_setup; then
    echo "[git-proxy] ✅ 切换镜像后 fetch 恢复正常"
    return 0
  fi

  echo "[git-proxy] ⚠️ git 协议全部失败，尝试源码包兜底..."
  if git_tarball_fallback; then
    echo "[git-proxy] ✅ 源码包更新成功（跳过 git reset）"
    return 0
  fi

  echo "[git-proxy] ❌ 所有通道均不可用，请检查服务器网络或改用手动打包方案"
  return 1
}
