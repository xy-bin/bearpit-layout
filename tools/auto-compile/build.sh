#!/bin/bash
# 一键自动编译小程序：node tools/auto-compile/auto-build.js
# 用法：bash tools/auto-compile/build.sh
DIR="$(cd "$(dirname "$0")" && pwd)"
node "$DIR/auto-build.js" "$@"
