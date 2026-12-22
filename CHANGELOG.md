# Changelog

All notable changes to this project are documented in this file.
格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本遵循 [SemVer 2.0.0](https://semver.org/lang/zh-CN/)。

## [Unreleased]

## [0.2.1] - 2026-12-22

### Added

- CI：`.github/workflows/verify.yml`（52 用例 + 生成器幂等 + file 通道安装断言），README 加徽章。
- **dsh Discover 索引**：`site/index.json`（官方 plugin-market generator 生成 + 双语后处理），`scripts/gen-market-index.sh` 固化再生成，`.github/workflows/site.yml` 发布到 GitHub Pages——Discover 页可直接添加索引源 `https://wangqiqi.github.io/code-sop-team-dsh/index.json`。
- 提交到社区目录：awesome-dsh-plugin（PR #25492）、imsai-sh dsh1024store catalog（PR #1289）、walkinglabs awesome list（PR #182）。

## [0.2.0] - 2026-12-22

### Changed

- Phase 0 需求澄清改为**按风险分级**：生产级功能必须过 product-manager 澄清（吸收 spec-kit `clarify` 门 + MAST 实证：规格问题占多 agent 失败约 41.8%），试验级可直接进规划。
- Phase 1 新增 **analyze 三方对照**步（孤儿 Goal / 越界 TASK / 验收盲区 / Out of scope 夹带），sprint-planner 手册同步加入语义对照清单——`plan-check` 只查结构，语义缺口靠 analyze。
- Phase 2 收尾先 **converge 对照**（重读 Goal / Done when 核对交付物）再跑出口闸——命令验收不证明「做的是当初要的」。
- 调度纪律新增**疑点即停**：上游产出与代码事实矛盾时先核实再传递，阻断错误级联（arXiv:2512.07497）。
- 任务书模板强调**最小上下文传递**（只传必需片段）。

### Added

- `skills/sop-team/references/design-basis.md`：外部思想的逐条映射（MAST / spec-kit / Claude Code 社区 / MetaGPT），README 双语入口。

## [0.1.1] - 2026-12-22

### Added

- bundle 图标 `icon.png`（≤256KiB，dsh manifest 校验通过）。
- 英文版 README（`README.en.md`）与双语语言切换链接。
- `docs/CONNECTORS.md`：MCP 连接器品类占位符说明（dsh 语境适配）。
- `scripts/verify-install.sh`：发布前端到端自查（52 用例 + 生成器幂等 + file 通道安装断言 13 preset）。

## [0.1.0] - 2026-12-22

首个公开版本。移植自 code-sop-team-zcode v2.8.0，按 DeepSeek Harness 机制重写。

### Added

- 13 个 agent preset：主理人 `sopteam`（12 个命名派单工具）+ 12 名成员（权限分级：7 只读 / 4 受限写 / tech-spiker 带 web）。
- 9 个用户技能（slash skill）+ 12 份成员岗位手册（成员子会话 load），由零依赖 SkillProvider 注册。
- 四道硬闸门 CLI `bin/sop_gate.py`（状态目录 `<项目根>/.dsh/sop/`），含 52 个回归用例。
- `scripts/gen-patch.mjs`：成员表 → `cordis.patch.yml` 生成器（产物提交，安装端零构建）。
