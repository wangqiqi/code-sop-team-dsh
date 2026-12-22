# Changelog

All notable changes to this project are documented in this file.
格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本遵循 [SemVer 2.0.0](https://semver.org/lang/zh-CN/)。

## [Unreleased]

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
