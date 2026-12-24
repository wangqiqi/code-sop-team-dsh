# Code SOP Team for DeepSeek Harness

**简体中文** · [English](README.en.md)

把"聊完就散"的开发协作，变成先规划、可验收、能连跑的团队级工程流程 —— 装进 [DeepSeek Harness（`dsh`）](https://github.com/deepseek-ai/deepseek-harness) 的一个插件。

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![dsh-plugin](https://img.shields.io/badge/topic-dsh--plugin-181717?logo=github)](https://github.com/topics/dsh-plugin)
[![Platform](https://img.shields.io/badge/platform-DeepSeek%20Harness-orange)](#-安装)
[![Python](https://img.shields.io/badge/python-3.8%2B-3776ab?style=flat-square&logo=python&logoColor=white)](#-状态与运行要求)
[![Tests](https://img.shields.io/badge/tests-52%20passing-3fb950?style=flat-square)](tests/test_sop_gate.py)
[![verify](https://github.com/wangqiqi/code-sop-team-dsh/actions/workflows/verify.yml/badge.svg)](https://github.com/wangqiqi/code-sop-team-dsh/actions/workflows/verify.yml)

本插件移植自 [code-sop-team-zcode](https://github.com/wangqiqi/code-sop-team-zcode)（ZCode 平台同名插件），按 DSH 的 **agent preset + skill provider** 机制重写：

- **13 个人格（agent preset）** —— 新会话切换人格，或派单后 `@` 子代理继续聊；
- **12 个技能（slash skill）** —— `/sop-team` 起会、`/sop-gate` 守闸；
- **12 个命名派单工具** —— 主理人一键调团员，权限分级（只读 / 受限写）；
- **四道硬闸门** —— 零依赖 Python CLI（`bin/sop_gate.py`），**退出码是唯一判据**。

无构建步骤、零运行时依赖：`dsh plugin add` 直装即用。

---

## 🎯 它解决什么问题

| 没有 SOP 专家团 | 有了 SOP 专家团 |
|---|---|
| 聊完就散，结论无处落地 | plan.md 冻结目标，四闸把关 |
| 模型一口承诺"已完成" | `task-verify` 真跑验收命令，退出码判真伪 |
| 没规划就动手，返工成灾 | 无 `PLAN_APPROVED` 不许写业务代码 |
| 一个上下文包打天下 | 13 人各司其职，独立上下文出结论 |

**协作格言：一次 plan 批准 · 一次 run 开跑 · 决策才停 · verify 才勾 ✅**

## 👥 团队阵容（13 人 · 4 常驻 + 9 按需）

| 人格（preset id） | 名字 · 职业 | 何时上场 | 写权限 |
|---|---|---|---|
| `sopteam`（主理人） | 齐活林 · 交付总监 | 常驻：路由、编排、守四闸 | plan 元数据 |
| `sopteam-sprint-planner` | 许清楚 · Sprint 规划师 | 常驻：规划、拆任务 | 只写 plan.md |
| `sopteam-code-reviewer` | 严过关 · 代码审查官 | 常驻：review、合并前 | 只读 |
| `sopteam-release-engineer` | 毕达成 · 发版工程师 | 常驻：发版、tag | 版本/CHANGELOG |
| `sopteam-product-manager` | 文知需 · 产品经理 | 需求说不清、MVP 取舍 | 只读 |
| `sopteam-architect` | 梁定边 · 架构师 | 新项目、分层、重构 | 只读 |
| `sopteam-qa-engineer` | 查必现 · 测试工程师 | 验收命令、复现、回归 | 测试文件 |
| `sopteam-security-engineer` | 卫无漏 · 安全工程师 | **必须叫**：登录/密钥/支付/上传 | 只读 |
| `sopteam-ux-designer` | 颜可悦 · UI/UX 设计师 | 新页面、走查、规范 | 只读 |
| `sopteam-data-engineer` | 石不移 · 数据工程师 | **必须叫**：schema/迁移/回滚 | 只读 |
| `sopteam-tech-spiker` | 高见远 · 技术调研员 | 选型、可行性、根因 | 只读 + web |
| `sopteam-morale-booster` | 古小励 · 程序员鼓励师 | 仅情绪节点 | 只读 |
| `sopteam-engineering-steward` | 舒井然 · 工程事务官 | 环境核对、文档草稿 | 草稿可写 |

## 🔧 技能清单（12 个 slash skill）

| skill | 一句话 |
|---|---|
| `/sop-team` | **主理人调度台**：开场问询 → 按阵容派单 → 守四闸 → 收口发版 |
| `/sop-gate` | 四道硬闸执行器（init/status/doctor/gate-check/plan-check/task-verify/verify/approve/…） |
| `/product-spec` | 需求澄清四问、用户故事、可执行验收标准、MoSCoW |
| `/architecture-design` | 边界划分、依赖方向、ADR、技术债记账 |
| `/quality-checklists` | 安全/API/测试/性能/补丁循环/破坏性操作清单 |
| `/stack-conventions` | 各语言框架编码约定与完成判据 |
| `/ux-design` | 信息架构、六态设计、可用性走查 |
| `/release-ops` | Git 纪律、发版四选一、部署手册 |
| `/delivery-contracts` | 交付七维验收、测试报告与使用说明书契约；**流水线层**：报告五段与说明书六段流水线（再生门禁 + 读者测试） |
| `/week` | 扫描工作区各仓 CHANGELOG，按自然周归纳周报 → `.dsh/reports/week-report/` |
| `/disk` | 磁盘占用快照与两次对比 → `.dsh/reports/disk-snapshots/` |
| `/code-stats-viz` | 代码行数/语言分布/提交热力图交互式 HTML → `.dsh/reports/code-stats/` |

另有 12 份**成员岗位手册**（`agents/*.md`）随包内置：成员子会话动手前先 load 同名技能读手册。

## 📦 安装

前置：[DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)（≥ 0.4.0-alpha.1，见 `engines.dsh`）+ Python 3.8+（闸门解释器）。

```sh
dsh plugin add github:wangqiqi/code-sop-team-dsh
# 或固定版本：
dsh plugin add github:wangqiqi/code-sop-team-dsh#v0.4.1
```

装完重启 profile，验证：

```sh
dsh --dump-config | grep sopteam   # 看到 preset-sopteam 等 13 行即成功
```

**也支持从 Discover 页安装**：DSH 插件页开启实验特性 **Custom plugin indexes** → Add index source → 填入：

```
https://znza.top/code-sop-team-dsh/index.json
```

本地开发安装（file 通道）：

```sh
dsh plugin add file:///path/to/code-sop-team-dsh
```

## 🚀 使用

**方式一 · 主理人起会（推荐）**：新会话选 **SOP 团队主理人** preset，或任意会话输入：

```
/sop-team 要做一个 XX 功能
```

主理人会：环境自检 → 卡片问询（人格/项目/需求/阵容/目录）→ 按需派单团员（子代理出现在 @ 菜单的 Subagents 分组，可随时 `@` 追问）→ 四闸把关 → 汇报收口。

**方式二 · 单专家直接开会**：新会话直接选成员 preset（如 `SOP 团队主理人 · 架构师`）——该专家以本职手册与工具权限工作，适合单独咨询。

**四道硬闸门**（主理人亲自守卫，`bin/sop_gate.py` 执行，状态在 `<项目根>/.growing/`）：

| 闸门 | 命令 | 铁律 |
|---|---|---|
| 规划闸 | `gate-check` | 无 `PLAN_APPROVED` 不写业务代码 |
| 验收闸 | `task-verify` | 非 PASS 不标 ✅ 不 commit；描述性验收直接 FAIL |
| 出口闸 | `verify` | Sprint 收尾任务全 ✅ + VERIFY 命令退出码 0 |
| 补丁循环闸 | `followup` | 同一 TASK 失败 ≥2 轮 → 禁止 patch，立 `SPIKE-*` |

## 🗂 仓库结构

```
├── package.json          # dsh.bundle.patch → ./cordis.patch.yml（安装入口）
├── cordis.patch.yml      # 生成物：技能挂载 + 13 个 agent preset
├── lib/index.js          # SkillProvider（零依赖纯 ESM，注册 21 份 markdown）
├── skills/               # 12 个用户技能（slash 可调）
├── agents/               # 12 份成员岗位手册（成员子会话 load）
├── bin/sop_gate.py       # 四闸 CLI（Python 标准库，零第三方依赖）
├── tests/test_sop_gate.py# 52 个回归用例（unittest，零依赖）
└── scripts/gen-patch.mjs # preset 表 → cordis.patch.yml 生成器
```

改动 preset/成员阵容：编辑 `scripts/gen-patch.mjs` 的成员表 → `node scripts/gen-patch.mjs` 重新生成 → 提交。

## ✅ 验证与测试

```sh
python3 -I tests/test_sop_gate.py   # 52 用例：四闸、畸形输入、并发锁、钩子、跨平台
node --check lib/index.js           # 插件入口语法检查
```

## 🧭 设计依据

理念除继承两个姊妹项目外，还吸收了公开研究与工程实践：[MAST 多 agent 失败分类](https://arxiv.org/abs/2503.13657)（规格问题占 41.8% → Phase 0 风险分级；成员间失配 → 主理人星型中转与疑点即停；任务验证 → 四闸）、[GitHub spec-kit](https://github.com/github/spec-kit) 的 clarify / analyze / converge 质量门、Claude Code 社区 subagent 实践与 [MetaGPT](https://arxiv.org/abs/2308.00352) 的工件化通信。逐条映射见 [skills/sop-team/references/design-basis.md](skills/sop-team/references/design-basis.md)。

## 📜 与 planrun / zcode 版的关系

| | 本插件（dsh） | [planrun](https://github.com/wangqiqi/planrun) | [code-sop-team-zcode](https://github.com/wangqiqi/code-sop-team-zcode) |
|---|---|---|---|
| 平台 | DeepSeek Harness | DeepSeek Harness | ZCode |
| 形态 | 13 人格 preset + 9 技能 | 28 工作流技能 + workflow hooks | 12 子代理 + 9 技能 |
| 侧重 | 多角色专家团 · 按需请人 | 单会话 Sprint 纪律 · 可审计 | 同本插件（ZCode 版） |

三者为互补关系，不是替代：dsh 版负责"**专家团**"协作形态，planrun 负责"**单人 Sprint 纪律**"深度。两者可在同一 DSH profile 共存（技能名无冲突）。

## 📜 许可

MIT — 任何人可安装、修改、再分发。闸门判定是工程辅助，不替代专业判断：架构取舍、安全结论与发版决定仍需负责人复核。
