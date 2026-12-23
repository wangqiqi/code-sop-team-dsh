# test-report · scaffold bundle

**用这个**：新项目起步时按本表手写标准布局，生成 Report Contract 与采集/验收脚本骨架（脚手架总则见 `release-ops` 技能 `references/scaffold.md`）。**不是那个**：存量项目按 `pipeline.md` 从既有 verify 日志汇总。

## 标准布局

| 层 | 内容 | 何时复制 |
|----|------|----------|
| **shared** | `config/test-report.yaml` · `docs/test-report.md` · collect/verify 脚本 | 所有栈 |

## 落地后

1. 编辑 `config/test-report.yaml`（`run.suites[]` · `verify.anchors`），结构见 `contract-schema.md`
2. 按栈调整套件命令（默认含 `scripts/verify.sh` · `scripts/test.sh`）
3. Sprint 收尾或发版：跑采集脚本 → **full** 或 **from-logs** 渲染报告
4. L1 验收：跑报告锚点脚本（Contract `verify.l1_script`）
5. 详 SOP → 本目录其余文件（`pipeline.md` · `regen-gates.md` · `tiers.md` 等）
