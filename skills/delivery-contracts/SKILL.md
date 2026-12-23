---
name: delivery-contracts
description: >-
  交付七维验收，以及测试报告、使用说明书两份可单独发布文档的契约与流水线（采集→解析→渲染→再生门禁→读者测试），用于 Sprint 收口与发版前交接。
  Seven-dimension delivery acceptance, plus contract & pipeline for publishable test reports and user manuals.
whenToUse: >-
  要交付的 Sprint 或版本。Sprint or version to deliver
user-invocable: true
---
# 交付契约

**用这个**：功能已绿、上线前的七维走查，以及测试报告、使用说明书这两份可单独发布文档的**契约化产出与流水线再生成**。
**不是那个**：自动化脚本红/绿 → `sop-gate` 的 `verify`；写/跑测试 → **qa-engineer** 角色；导航与结构规划 → `ux-design`。

## 两层结构（先分清再用）

| 层 | 回答的问题 | 文件 |
|---|---|---|
| **契约层** | 报告/手册**必须包含什么**才算合格 | `references/test-report-contract.md` · `references/user-manual-contract.md` |
| **流水线层** | 报告/手册**怎么采集、解析、渲染、再生、验收** | `references/test-report/`（7 篇）· `references/user-manual/`（8 篇） |

项目侧 SSOT 读取顺序（两者一致）：`config/test-report.yaml` / `config/manual.yaml`（可提交、适合 CI）→ `.dsh/sop/contracts/test-report.md` / `user-manual.md`（本地 gitignore、会话友好）→ 均无则 `ask_user_question` 收集缺口，按流水线层 schema 面板起草。

母版正文纪律：**零**业务词、零具体套件名/演示账号、零仓库路径；项目值全部走 Contract。

## 何时进入

| 触发 | 动作 |
|------|------|
| task-verify / verify 已绿 | 进入七维走查，不重复跑套件 |
| Sprint Done when 含「delivery 无 Blocker」 | 收尾前完整走一遍 |
| Sprint Done when 含持久化测试报告 / 可发布手册 / QA benchmark | 走对应**流水线**（见下） |
| 用户说「测试报告」「benchmark 报告」 | 测试报告流水线（full / from-logs / refresh） |
| 用户说「使用说明书」「用户手册」「配图重新生成」「walkthrough 截图」 | 使用说明书流水线（storyline + 实机截图 + Reader Test） |
| `/release-ops`（merge / PR）前 | UI/功能 Sprint 建议先走查；发版档可选 full regen |

进入前先读项目特化路径（design token、i18n 库、OpenAPI 位置），并扫 Sprint Goal / Done when。

## 由谁执行

| 角色 | 职责 |
|------|------|
| release-engineer | 主责：定七维结论与严重度，守 Blocker 门禁，出 release 前判定 |
| engineering-steward | 出草稿：按清单逐项取证，起草报告与手册骨架 |
| qa-engineer | 提供测试结果与 walkthrough spec（capture 输入）；不替代行为断言 |
| code-reviewer | `REV-*` 含交付范围时只读复核，复用同一份清单 |

## 七维与两份契约

七维清单是**验收**，两份契约是**可发布产物**；先清单清 Blocker，再按契约成稿。

| 维度 | 判据落点 |
|------|----------|
| 1 视觉一致性 | token、字号、间距、响应式/暗色 |
| 2 i18n 与文案 | locale 真源、术语统一、锚点同步 |
| 3 文档 ↔ 实现 | 双向一致，冲突上报 |
| 4 API 与数据 | 字段、错误码、鉴权、Mock 一致 |
| 5 组件与交互 | 状态完整，无「待办」类注释上生产 |
| 6 可维护性 | 分层正确，最小 diff |
| 7 生产就绪 | 无 debug/mock 残留，日志无 PII |

| 契约 | 前置 | 产物 |
|------|------|------|
| Report Contract | verify 已跑或即将跑 | 测试报告，落 contract `doc_path` |
| Manual Contract | verify 全绿 | 使用说明书 + 实机配图 |

## 测试报告流水线（五段）

详文：`references/test-report/`（`pipeline.md` 五段 · `contract-schema.md` · `report-template.md` · `parse-sources.md` · `tiers.md` · `regen-gates.md` · `scaffold-bundle.md`）。

1. **读 Contract** — 无则 `ask_user_question` + 按 `contract-schema.md` 起草
2. **执行或复用日志** — 按 Contract `run.suites[]` 跑命令，或 `--from-logs` 解析 `run.log_dir` 已有 `*.log`
3. **解析** — 按 `parse-sources.md` 提取 PASS/FAIL · 计数 · 墙钟 · skip 说明
4. **渲染** — 填 `report-template.md` 结构 → 写入 `report.doc_path`；更新版本头 / sprint / commit
5. **验收** — L1 锚点脚本 + 可选 `.dsh/sop/archive/reviews/` 摘要（非 SSOT）

运行模式：**full**（发版档/要最新数字）· **from-logs**（刚跑完 verify 省墙钟，须标注 log 时间戳）· **refresh**（仅改元数据）。再生档位与硬门禁见 `regen-gates.md`：**plan VERIFY 全绿后才准写「全部 PASS」**；分层映射见 `tiers.md`（对齐 `quality-checklists/references/test-layers.md`）。

## 使用说明书流水线（六段）

详文：`references/user-manual/`（`pipeline.md` · `manual-contract-schema.md` · `extract-sources.md` · `capture-profiles.md` · `regen-gates.md` · `reader-test.md` · `storyline-template.md` · `scaffold-bundle.md`）。

1. **读 Contract** — 无则 `ask_user_question` + 按 `manual-contract-schema.md` 起草
2. **提取 / 学习** — 按 `extract-sources.md` 优先级补全 storylines · shots
3. **门禁** — 项目 verify / `sop_gate.py task-verify` 全绿后才 regen（发版档）；见 `regen-gates.md`
4. **Capture regen** — 按 `capture.profile` 跑 walkthrough → sync assets → 更新 doc（**仅** `storylines[].shots` 列出的实机图）
5. **示意图** — 概念/数据流类图号 → 正文内嵌 **Mermaid**；**不**进 walkthrough · **不**默认 `mmdc` 导 PNG
6. **验收** — L1 脚本（文件/链接）+ L2 Reader Test（`reader-test.md`）

Capture Profile 分流（`capture-profiles.md`）：`web-fullstack` / `web-spa-only` / `electron` / `flutter` / `native-window`；未指定时有 DOM/可访问树 → Playwright 系，仅窗口像素 → `native-window`。

## 流水线纪律（两份产物通用）

- 契约类产物为自动生成，**禁止手写**，保留文件头生成标记
- 无套件 exit 0 / 无 verify 绿仍写「全部 PASS」「配图已更新」→ 禁止
- 用报告/手册生成替代 **task-verify** 或七维 Blocker 清零 → 禁止
- 无 Contract 时编造矩阵行/故事线而不标 `inferred` → 禁止
- 新项目起步：按各自 `scaffold-bundle.md` 布局手写骨架（脚手架总则见 `release-ops`）

## 不通过怎么处理

| 严重度 | 处理 |
|--------|------|
| Blocker | 不可 merge/上线；修复或用户书面接受风险 |
| High | 本 Sprint 内修 |
| Medium | 可开 issue，不挡 release |
| Low | 风格 / nit |

- 每条一行：`严重度 · file:line · 发现 · 建议`。
- 文档与实现冲突：标 `Decision needed`（文档说法 · 实现现状 · 建议 · 等你决策），不擅自改 spec。
- 某维跳过（如单语产品）须在报告中写明理由。

## If MCP Connectors Available

If **文档协作** is connected (钉钉文档 / Notion / 飞书文档):
- 验收清单、测试报告与使用说明书直接发布成团队可见文档，不必手工导出

If **项目跟踪** is connected (Jira / Linear / Teambition):
- 把交付项与遗留问题同步为 issue 并回写验收结论

If no connectors available:
- 产出落本地 Markdown 文件并在会话里汇报（默认行为，功能不打折）
