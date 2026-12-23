---
name: code-stats-viz
description: 基于 git ls-files 统计代码行数与语言分布、生成提交日历热力图，产出交互式 HTML 到 .dsh/reports/code-stats/；用户说「代码统计」「语言分布」「提交热力图」「仓库有多大」时触发（Code stats dashboard: line counts, language distribution, commit heatmap.）
user-invocable: true
---

# code-stats-viz · 代码统计仪表板

**工具技能**。**用这个**：仓库体量与语言分布、提交活动可视化。**不是那个**：磁盘占用 → `disk`；周报 → `week`；测试报告 → `delivery-contracts` 的测试报告流水线。

基于 `git ls-files`（默认）扫描代码行数，用 ECharts 生成交互式 HTML：**语言饼图/柱状图** · **提交日历热力图** · **小时/周分布** · **可过滤目录与文件类型**。

产出写入 **`.dsh/reports/code-stats/`**（本地、**不提交 git**）。

**Scripts**：本技能自带 `scripts/code_stats_viz.py`（纯标准库，联网加载 ECharts CDN 渲染）。

## 何时进入

- 用户说「代码统计」「代码量」「语言分布」「提交热力图」「仓库有多大」「code stats dashboard」
- Sprint 收尾前想了解仓库结构（辅助 sprint-planner / code-reviewer 角色，不替代 verify）
- `sop-team` 主理人路由命中

## 前置

- **python3**（标准库 + `git` 在 PATH）
- 分析目录为 **Git 仓库**（默认 `git_only`）；非 git 仓用 `--no-git-only`
- 生成 HTML 需联网加载 ECharts CDN（`cdn.jsdelivr.net`）；离线环境仅保留 HTML 文件本地打开可能无图表

## 流程（一次跑完）

### 1. 生成仪表板

```bash
mkdir -p .dsh/reports/code-stats
python3 <技能目录>/scripts/code_stats_viz.py \
  --dir . \
  --output ".dsh/reports/code-stats/$(basename "$(git rev-parse --show-toplevel 2>/dev/null || pwd)")_code_stats.html" \
  --open
```

`<技能目录>` = 本 SKILL.md 所在目录（如 `<插件根>/skills/code-stats-viz`）。

未在 git 仓时，去掉 `basename` 子命令，直接指定输出文件名。

**默认行为**（脚本内置，一般不必改）：

| 项 | 默认 |
|----|------|
| 文件范围 | 仅 **git 跟踪** 文件（`git ls-files`） |
| 排除目录 | `.git` `.vscode` `.trae` `node_modules` `venv` `3rdparty` 等（见脚本 `DEFAULT_EXCLUDE_DIRS`） |
| 跳过后缀 | 模型/二进制/媒体（`.onnx` `.pt` 图片音视频等） |
| 提交统计 | **当前分支** · 最近 **365 天** |
| 子模块 | 自动排除 git submodule 内文件 |

### 2. 常用选项

```bash
# 只统计子目录（文件 + 提交日历均限定）
python3 <技能目录>/scripts/code_stats_viz.py --dir . --subdir sdk

# 全历史 · 所有分支
python3 <技能目录>/scripts/code_stats_viz.py --dir . --all-branches --all-history

# 含未跟踪文件（全目录 walk）
python3 <技能目录>/scripts/code_stats_viz.py --dir . --no-git-only

# 追加排除目录
python3 <技能目录>/scripts/code_stats_viz.py --dir . --exclude-dir vendor --exclude-dir data
```

### 3. 验收

```bash
bash <技能目录>/scripts/verify_code_stats_viz.sh
git status   # .dsh/reports/code-stats/ 不应出现在待提交列表
```

**禁止** `git add .dsh/reports/code-stats/`。

## 与 disk / week 分工

| 技能 | 看什么 |
|------|--------|
| **code-stats-viz** | 代码行数 · 语言 · Git 提交节奏 |
| **disk** | 磁盘占用字节 · 目录体积变动 |
| **week** | 多仓 CHANGELOG 周报文字归纳 |

## 脚本位置

本技能自带 `scripts/code_stats_viz.py`；**勿**在业务仓复制第二份，统一调技能路径。
