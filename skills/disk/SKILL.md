---
name: disk
description: 结构化采集磁盘占用快照（HOME 与可配置路径表），写入 .dsh/reports/disk-snapshots/，支持对比两次快照变动；用户说「磁盘快照」「空间占用」「哪个目录变大了」时触发（Disk usage snapshots and diffs.）
user-invocable: true
---

# disk · 磁盘快照

**工具技能**。**用这个**：占用快照与对比。**不是那个**：业务代码清理重构 → `quality-checklists`（重构协议与破坏性操作清单）；删除文件永远先请示。

结构化采集磁盘占用，写入 **`.dsh/reports/disk-snapshots/`**（本地、**不提交 git**），支持对比两次快照的变动。

**Scripts**：本技能自带 `scripts/collect-disk.py`（纯标准库），采集表起点 `config/default-paths.json`。

## 何时进入

- 用户说「磁盘快照」「空间占用」「哪个目录变大了」「disk snapshot」
- `sop-team` 主理人路由命中「环境 / 磁盘」类意图（也可派 engineering-steward 时附带）

## 流程（一次跑完）

### 1. 采集快照

```bash
python3 <技能目录>/scripts/collect-disk.py snapshot
```

`<技能目录>` = 本 SKILL.md 所在目录（如 `<插件根>/skills/disk`）。

可选：

- `--home ~` — HOME 目录（默认 `~`）
- `--project-dir .` — 相对路径类条目（`./build` 等）的基准目录
- `--snapshot-dir .dsh/reports/disk-snapshots`（默认已是）
- `--config .dsh/reports/disk-paths.json` — 自定义采集表（可复制本技能 `config/default-paths.json` 为起点）

### 2. 对比变动（需 ≥2 份快照）

```bash
python3 <技能目录>/scripts/collect-disk.py diff
```

输出 `.dsh/reports/disk-snapshots/diff-latest.md`，并打印 Markdown 对比表。

### 3. 查看

```bash
python3 <技能目录>/scripts/collect-disk.py list
python3 <技能目录>/scripts/collect-disk.py report
```

### 4. 确认

```bash
git status   # .dsh/reports/ 不应出现在待提交列表
```

**禁止** `git add .dsh/reports/disk-snapshots/`。

## 快照结构

每次快照为 JSON；默认路径见本技能 `config/default-paths.json`：

| 分组 | 示例 key |
|------|----------|
| 根分区 | `disk.root` |
| Home | `home.cache` · `home.downloads` · `home.config` … |
| IDE | `ide.vscode` |
| 当前项目 | `pkg.build` · `pkg.node_modules` · `pkg.target`（相对 `--project-dir`） |

对比时按 **变动绝对值** 排序。可在 `.dsh/reports/disk-paths.json` 增删路径，**勿写入个人信息**。

## 清理分工

| 工具 | 职责 |
|------|------|
| **disk** | 只读快照 + diff，不做任何清理 |
| 清理执行 | 主理人按 `quality-checklists`（破坏性操作清单）请示后进行，不做自动清理 |

建议：清理前/后各 `snapshot`，清理动作走请示，最后 `diff` 留证。
