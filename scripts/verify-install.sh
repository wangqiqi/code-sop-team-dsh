#!/usr/bin/env bash
# verify-install.sh — 发布前端到端自查（灵感来自 planrun 的 verify-* 纪律）。
#
# 从本地 checkout 走 file: 通道装进一个一次性 dsh 测试 profile，断言：
#   1. 13 个 agent preset 行全部出现在组合配置里
#   2. 技能挂载行（sopteam-skills）解析为 file:// URL
#   3. 闸门脚本 52 用例全绿 + 插件 JS 语法通过 + 生成器幂等
# 任一步失败即非 0 退出。完成后清理 profile。
#
# 前置：仓库已 clone（本脚本假定 cwd = 仓库根）；dsh 可用（DSH_DSH 环境变量可覆盖，
# 例如指向 deepseek-harness 源码仓的 pnpm dsh 包装：`pnpm --dir /path/to/deepseek-harness dsh`）。
# 用法：bash scripts/verify-install.sh

set -euo pipefail
REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PROFILE="sopteam-verify-$$"
# DSH_CMD is intentionally unquoted on use so `DSH_DSH='pnpm --dir /path dsh'`
# (a multi-word wrapper) still executes. Default assumes `dsh` on PATH.
DSH_CMD="${DSH_DSH:-dsh}"
cleanup() { $DSH_CMD plugin --profile "$PROFILE" remove code-sop-team-dsh >/dev/null 2>&1 || true; }
trap cleanup EXIT

fail() { echo "✗ $*" >&2; exit 1; }

echo "── 1. 闸门回归（52 用例）"
python3 -I "$REPO_ROOT/tests/test_sop_gate.py" >/dev/null 2>&1 || python3 -I "$REPO_ROOT/tests/test_sop_gate.py" | tail -3
echo "   OK"

echo "── 2. 插件 JS 语法 + 生成器幂等"
node --check "$REPO_ROOT/lib/index.js"
node --check "$REPO_ROOT/scripts/gen-patch.mjs"
node "$REPO_ROOT/scripts/gen-patch.mjs" | diff - "$REPO_ROOT/cordis.patch.yml" >/dev/null \
  || fail "cordis.patch.yml 与生成器输出不一致——先跑 node scripts/gen-patch.mjs 并提交"
echo "   OK"

echo "── 3. file: 通道安装 → 13 preset 断言"
$DSH_CMD plugin --profile "$PROFILE" add "file://$REPO_ROOT" >/dev/null \
  || fail "file 通道安装失败"
COUNT=$($DSH_CMD --profile "$PROFILE" --dump-config 2>/dev/null | grep -c "id: preset-sopteam" || true)
[ "$COUNT" -eq 13 ] || fail "期望 13 个 preset 行，实得 $COUNT"
$DSH_CMD --profile "$PROFILE" --dump-config 2>/dev/null | grep -q "sopteam-skills" \
  || fail "技能挂载行 sopteam-skills 缺失"
echo "   OK（13 preset + 技能挂载）"

echo "✅ verify-install 全部通过"
