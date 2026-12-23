---
name: week
description: 扫描工作区各仓库 CHANGELOG.md，按自然周归纳生成周报，写入 .dsh/reports/week-report/；用户说「周报」「本周总结」「总结最近一周的成果」时触发（Weekly report from workspace CHANGELOG files, summarized by week number.）
user-invocable: true
---

# week · 周报

**工具技能**。**用这个**：汇总多仓 CHANGELOG 周报。**不是那个**：本仓认知沉淀 → `sop-team` 主理人收尾时的 `learn.md` 蒸馏（engineering-steward 负责）；打版 → `release-ops`。

扫描工作区各仓库 **CHANGELOG.md**，归纳后写入 **`.dsh/reports/week-report/第{N}周任务总结.md`**（本地、**不提交 git**）。

**Scripts**：本技能自带 `scripts/collect-week.py`（纯标准库），验收脚本 `scripts/verify_collect_week.sh`。

## 何时进入

- 用户说「周报」「本周总结」「总结最近一周的成果」
- `sop-team` 主理人路由表命中「周报 / 汇报」类意图

## 周范围

| 今天 | 统计区间 |
|------|----------|
| 周一～周四 | 本周一 ～ **今天** |
| 周五～周日 | 本周一 ～ **本周日** |

周号：**年内第 N 周**（包含 1 月 1 日的那一周为第 1 周）。

## 流程（一次跑完）

### 1. 采集

```bash
python3 <技能目录>/scripts/collect-week.py --format meta
python3 <技能目录>/scripts/collect-week.py --format raw
```

`<技能目录>` = 本 SKILL.md 所在目录（如 `<插件根>/skills/week`）。

可选：

- `--workspace <dir>` — 默认**当前工作目录**；多仓扫描须显式传入根目录或用 **`AskUserQuestion`** 确认
- `--today YYYY-MM-DD` — 测试用

### 2. 归纳并写入

```bash
mkdir -p .dsh/reports/week-report
```

输出：`.dsh/reports/week-report/第{N}周任务总结.md`（同周已存在则覆盖）。

**不要**只粘贴 CHANGELOG 原文。结构：

```markdown
# 第 {N} 周任务总结（{start} ～ {end}）

> 自动生成 · 来源：工作区 CHANGELOG

## 本周概览
## 按项目
## 亮点
## 风险 / 遗留
## 下周建议
```

- **本周概览**：3～5 条，跨项目主题
- **按项目**：有进展的仓库各一小节（版本 + 日期 + 要点）
- 中文为主；无条目时在概览说明

### CHANGELOG 格式兼容

采集器识别版本节分隔符：**ASCII `-`** · **en dash `–`** · **em dash `—`**（规范仍为 `-`）。

验收：`bash <技能目录>/scripts/verify_collect_week.sh`

### 3. 确认

```bash
git status   # .dsh/reports/ 不应出现在待提交列表
```

**禁止** `git add .dsh/reports/`。

## 与 release-ops 的关系

- **release-ops**：各仓库写 CHANGELOG（数据源）
- **week**：只读聚合，不打 tag
