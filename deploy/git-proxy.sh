#!/usr/bin/env bash
# Git 镜像代理工具库（由 deploy.sh / setup 脚本 source，不要单独执行）
# 功能：国内服务器直连 GitHub 超时时，自动探测可用镜像并切换

# 2026-12 实测可用镜像（失效的 ghproxy.net / ghfast.top 已剔除）
GIT_MIRRORS=(
  "https://gh-proxy.com"
  "https://tvv.tw"
  "https://fastgit.cc"
  "https://github.ednovas.xyz"
  "https://ghproxy.imciel.com"
  "https://xsadwsd.kdns.fr"
)
REPO_URL="https://github.com/xy-bin/bearpit-layout.git"

# 清除当前仓库所有 insteadOf 代理配置
git_proxy_clear() {
  for key in $(git config --get-regexp '^url\..*\.insteadof$' 2>/dev/null | awk '{print $1}'); do
    git config --unset-all "$key" 2>/dev/null || true
  done
}

# 逐个探测镜像，把第一个可用的配成 insteadOf；成功返回 0，失败返回 1
git_proxy_setup() {
  local m
  for m in "${GIT_MIRRORS[@]}"; do
    printf "  探测 %-34s ... " "$m"
    if timeout 20 git ls-remote "$m/$REPO_URL" HEAD >/dev/null 2>&1; then
      echo "可用 ✓"
      git config url."$m/https://github.com/".insteadOf "https://github.com/"
      echo "  已切换代理 → $m"
      return 0
    else
      echo "不可用 ✗"
    fi
  done
  return 1
}

# 真实 fetch 测试（成功则远端引用已更新，deploy.sh 可直接 reset）
git_fetch_test() {
  timeout 180 git fetch origin main >/dev/null 2>&1
}

# 确保 fetch 可用：先直连/现有代理试；失败则清空并自动换镜像重试
git_ensure_fetch() {
  echo "[git-proxy] 检查 fetch 连通性..."
  if git_fetch_test; then
    echo "[git-proxy] ✅ fetch 正常（直连或现有代理可用）"
    return 0
  fi
  echo "[git-proxy] ⚠️ fetch 失败，当前镜像可能失效，自动切换镜像..."
  git_proxy_clear
  if git_proxy_setup && git_fetch_test; then
    echo "[git-proxy] ✅ 切换镜像后 fetch 恢复正常"
    return 0
  fi
  echo "[git-proxy] ❌ 所有镜像均不可用，请检查服务器网络或改用手动打包方案"
  return 1
}
