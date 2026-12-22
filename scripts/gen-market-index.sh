#!/usr/bin/env bash
# gen-market-index.sh — regenerate site/index.json for the dsh Discover tab.
#
# Uses the official plugin-market generator from a deepseek-harness checkout
# (the npm CLI package does not ship it), then post-processes titles into
# bilingual LocalizedText. Commit the regenerated site/ afterwards; the
# site.yml workflow publishes it to gh-pages.
#
# Env:
#   DSH_CHECKOUT  path to a deepseek-harness repo (default: /home/saida/work/deepseek-harness)
#   GITHUB_TOKEN  optional; enables the github_stars metric
#   PROXY         optional http proxy for GitHub access, e.g. http://127.0.0.1:7897
#
# Usage: bash scripts/gen-market-index.sh

set -euo pipefail
REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DSH_CHECKOUT="${DSH_CHECKOUT:-/home/saida/work/deepseek-harness}"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

printf '%s\n' 'https://github.com/wangqiqi/code-sop-team-dsh' > "$WORK/plugins.txt"

env ${PROXY:+https_proxy="$PROXY" http_proxy="$PROXY"} \
  ${GITHUB_TOKEN:+GITHUB_TOKEN="$GITHUB_TOKEN"} \
  pnpm --dir "$DSH_CHECKOUT" --filter @deepseek-ai/dsh-plugin-market-generator start \
  --input "$WORK/plugins.txt" --output "$REPO_ROOT/site/index.json" \
  --title 'Code SOP Team for DeepSeek Harness'

python3 - "$REPO_ROOT/site/index.json" <<'EOF'
import json, sys, pathlib

path = pathlib.Path(sys.argv[1])
doc = json.loads(path.read_text(encoding='utf-8'))
doc['description'] = {
    'en': 'Curated dsh plugins by wangqiqi.',
    'zh': 'wangqiqi 维护的 dsh 插件精选。',
}
for plugin in doc.get('plugins', []):
    if plugin.get('name') == 'code-sop-team-dsh':
        plugin['title'] = {'en': 'Code SOP Team', 'zh': '代码工程 SOP 专家团'}
        plugin['description'] = {
            'en': plugin.get('description', ''),
            'zh': '13 人工程 SOP 专家团：12 个成员 agent preset（@ 提及或派单）+ 主理人技能，'
                  '四道硬闸强制先规划、可验收、能连跑。',
        }
path.write_text(json.dumps(doc, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print('post-processed:', path)
EOF
