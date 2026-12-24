# Changelog

All notable changes to this project are documented in this file.
格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本遵循 [SemVer 2.0.0](https://semver.org/lang/zh-CN/)。

## [Unreleased]

## [0.4.1] - 2026-12-24

### Fixed

- **`cordis.patch.yml`：`agent-preset-registry` 的再启用从「insert 同 id 重复行」改为 id 定向补丁**（`- id: agent-preset-registry / disabled: false`）。旧写法在 web profile 上会把 web-app 层设置的 `config: { default: standard }` 整体替换为无 config 的重复行，导致未显式选择 preset 的新会话报 `agent-preset/no-default`；id 定向补丁只替换所给字段，各模式层的 config 原样保留。已用真实 loader 补丁算法对 base+web-app、base+headless、base-only 三种组合模拟验证。

### Added

- 声明 `engines.dsh`（`^0.4.0-alpha.1`）：本包用到的 API（skill provider 注册、agent-preset 配置结构、`!!js` 补丁方言）按当前运行版本验证；此前无声明时任意版本均会加载，存在兼容风险。
- `locale/en.json` 与 `locale/zh.json` 显示元数据（`meta.title` / `meta.description`），插件页不再回退到 package.json 的长英文描述。按规范未提供 `meta.detail`（无特性图），详情页回退到 README。

### Changed

- 版本 0.4.0 → 0.4.1；README 的 DSH 版本前置从「≥ 0.2」更新为与 `engines.dsh` 一致。

## [0.4.0] - 2026-12-23

状态目录统一到 `.growing/`（跨 IDE 续接）：三仓从各自平台目录改为与 planrun 同根的 `.growing/`，同一项目在任何平台开工都能续接同一份 plan。

### Changed

- **状态目录统一为 `<项目根>/.growing/`**（原 `.dsh/sop//sop/`）：与 planrun 共用同一根目录，TRAE / ZCode / DSH 任一平台读写的都是同一份 `plan.md`。
- **旧状态目录自动迁移**：首次运行检测到 `.trae/sop/`、`.zcode/sop/`、`.dsh/sop/` 任一旧目录且 `.growing/` 不存在时，自动复制过去（复制语义，原目录原样保留可回退；`SOP_NO_MIGRATE=1` 可关闭）。
- `.gitignore` 条目改为 `.growing/`，等效写法识别同时覆盖旧状态目录（防重复追加）。
- pre-commit 钩子同时检查 `.growing/plan.md` 与旧路径（老项目已装钩子不受影响）。

### Added

- **planrun 写法兼容**：`CLOSE_NOTE` 元数据键放行；文字状态 TODO / DONE / ACTIVE / BLOCKED 自动映射为 ⬜ / ✅ / 🔧（emoji 原样保留）。
- 回归用例 2 条（旧目录自动迁移 / CLOSE_NOTE 与文字状态），总数 52 → 54。

## [0.3.0] - 2026-12-23

跨仓相互吸收升级：吸收姊妹仓 code-sop-team-trae 与 code-sop-team-zcode 的增量能力；DSH 平台对接层（agent preset + 命名派单工具、`cordis.patch.yml`、Discover 索引）保持独立，不退化。

### Added

- **交付流水线两层升级**（吸收自 trae 2.9.0）：`delivery-contracts` 由契约层升级为「契约 + 流水线」两层——测试报告五段流水线（`references/test-report/` 7 篇）与使用说明书六段流水线（`references/user-manual/` 8 篇），含再生门禁与读者测试。
- **数据工具技能 ×3**（吸收自 trae，源自 planrun，纯标准库脚本，报告落 `.dsh/reports/`）：
  - `week` — 扫描工作区各仓 CHANGELOG，按自然周归纳周报
  - `disk` — 磁盘占用快照与两次对比
  - `code-stats-viz` — 代码行数/语言分布/提交热力图交互式 HTML
- `scripts/verify-plugin.sh` — 打包前结构校验（清单/技能/手册/闸门语法/跨平台残留/回归测试/preflight）。
- `bin/sop_gate.py` doctor 已知技能表加入 week / disk / code-stats-viz。

### Fixed

- `bin/sop_gate.py` 钩子文案与测试断言中残留的「ZCode 会话解释器」字样修正为「DSH 会话解释器」（移植遗漏，由新增的跨平台残留检查发现）。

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
- 四道硬闸门 CLI `bin/sop_gate.py`（状态目录 `<项目根>/.growing/`），含 52 个回归用例。
- `scripts/gen-patch.mjs`：成员表 → `cordis.patch.yml` 生成器（产物提交，安装端零构建）。
