# 设计依据（Design Basis）

本插件的理念除继承 code-sop-team-zcode、code-sop-team-trae 两个姊妹移植版及 planrun 外，还吸收了公开的多 agent 研究与工程实践。此文档记录「哪个思想 → 落在哪」，便于校对与演进。

## 实证研究

### MAST / MASFT 失败分类（"Why Do Multi-Agent LLM Systems Fail?", arXiv:2503.13657, UC Berkeley）

对 1,642 条多 agent 执行轨迹的标注发现，失败集中在三类：**规格/系统设计问题约 41.8%**、**成员间失配约 37%**、**任务验证问题**。本插件的对应防线：

| 失败类 | 我们的防线 |
|---|---|
| 规格问题（最大头） | Phase 0 按**风险分级**：生产级功能必须过 product-manager 需求澄清，不因"看似清晰"跳过（吸收 GitHub spec-kit 的 `clarify` 门，见下） |
| 成员间失配 | 跨成员信息流**必经主理人中转**、任务书**原文传递勿改写**、**只传必需片段**（最小上下文）、**疑点即停**（上游产出与代码事实矛盾时先核实再传递，阻断错误级联） |
| 任务验证 | 四道硬闸（规划/验收/出口/补丁循环），退出码是唯一判据 |

级联错误（cascading errors，arXiv:2512.07497）研究指出 LLM 流水线会放大初始错误——主理人是本团队里唯一的断链点，`sop-team` SKILL.md 调度纪律第 7 条即此设计。

## 工程实践

### GitHub spec-kit（spec 驱动开发）

- `clarify` 门：spec 批准前的结构化消歧 → **Phase 0 风险分级**（生产级必须澄清）。
- `analyze` 门：spec/plan/tasks 三方一致性对照 → **Phase 1 第 7 步 analyze** 与 sprint-planner 手册的语义对照清单（孤儿 Goal / 越界 TASK / 验收盲区 / Out of scope 夹带）——`plan-check` 只查结构，语义缺口靠 analyze。
- `converge` 思想：实现后回归 spec 核对 → **Phase 2 收尾先 converge 对照**（重读 Goal / Done when 逐条核对交付物）再跑出口闸——命令验收证明「测试过了」，不证明「做的是当初要的」。

### Claude Code 社区 subagent 实践

- Right-size（不过度分解）→ 「13 人是菜单，不是仪仗队」阵容原则。
- Minimize context sharing → 任务书「只传必需原文片段」。
- Standardize output formats → 各成员手册的「输出规范（回传主理人）」节。
- Plan for partial failure → 「复活不重启」（原上下文续派）+ 成员无响应重派一次后如实标注。

### MetaGPT（arXiv:2308.00352）

SOP 编码为角色专业化的提示序列、成员间交换**标准化工件**而非自由聊天 → 任务书模板 + plan.md / ADR / 验收表等工件即通信协议。其 pub-sub 消息板机制**未吸收**：本团的星型拓扑（一切经主理人）更简单、可审计、与四闸体系天然契合。

## 明确不做

- **Workflow hooks 强制编排**（planrun 形态）：单会话 Sprint 纪律是 planrun 的领域，本插件保持纯 prompt 驱动 + 脚本闸门，两插件互补共存。
- **自动恢复/回滚框架**：超出插件职责，交给 DSH 宿主与会话机制。
