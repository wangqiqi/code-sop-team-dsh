# Code SOP Team for DeepSeek Harness

English · [简体中文](README.md)

Turn ad-hoc coding sessions into a planned, verifiable, team-driven engineering workflow — as one [DeepSeek Harness (`dsh`)](https://github.com/deepseek-ai/deepseek-harness) plugin.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![dsh-plugin](https://img.shields.io/badge/topic-dsh--plugin-181717?logo=github)](https://github.com/topics/dsh-plugin)
[![Platform](https://img.shields.io/badge/platform-DeepSeek%20Harness-orange)](#-install)
[![Tests](https://img.shields.io/badge/tests-52%20passing-3fb950?style=flat-square)](tests/test_sop_gate.py)

Ported from [code-sop-team-zcode](https://github.com/wangqiqi/code-sop-team-zcode) (the ZCode edition), rebuilt on DSH's **agent preset + skill provider** seams:

- **13 agent presets** — switch persona per session, or `@` a member subagent after dispatch;
- **9 slash skills** — `/sop-team` to convene, `/sop-gate` to run the gates;
- **12 named delegation tools** — the orchestrator dispatches members with graded permissions (readonly / restricted-write);
- **Four hard gates** — a zero-dependency Python CLI (`bin/sop_gate.py`); **the exit code is the only judge**.

No build step, no runtime dependencies: `dsh plugin add` and you are done.

## Install

Prerequisite: [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) (≥ 0.4.0-alpha.1, see `engines.dsh`) and Python 3.8+ (gate interpreter).

```sh
dsh plugin add github:wangqiqi/code-sop-team-dsh
# or pin a version:
dsh plugin add github:wangqiqi/code-sop-team-dsh#v0.4.1
```

Restart the profile, then verify:

```sh
dsh --dump-config | grep sopteam   # 13 preset rows means success
```

**Also installable from the Discover tab**: enable the experimental **Custom plugin indexes** bundle in the DSH Plugins page → Add index source → `https://znza.top/code-sop-team-dsh/index.json` (the account-level GitHub Pages domain redirects `github.io` URLs, which dsh rejects for index sources — use the custom domain).

## Usage

Pick the **SOP 团队主理人** (orchestrator) preset for a new session, or type in any session:

```
/sop-team <the feature to build or the problem to solve>
```

The orchestrator runs: environment preflight → card-by-card questioning (persona · project · requirement · roster · directory) → member dispatch as needed → four hard gates → closing report. Delegated members appear under `@` → Subagents.

## The four hard gates

| Gate | Command | Iron rule |
|---|---|---|
| Planning | `gate-check` | No business code without `PLAN_APPROVED` |
| Acceptance | `task-verify` | Non-PASS ⇒ no ✅, no commit; descriptive acceptance fails |
| Exit | `verify` | Sprint close requires all tasks ✅ + VERIFY exit code 0 |
| Patch loop | `followup` | 2+ failures on one TASK ⇒ no more patches, open a `SPIKE-*` |

State lives at `<project root>/.growing/` (gitignored by `init`).

## The team

| Preset | Persona | When |
|---|---|---|
| `sopteam` | 齐活林 · Delivery Director | Always on: routing, orchestration, gates |
| `sopteam-sprint-planner` | 许清楚 · Sprint Planner | Always on: freeze goals into TASKs |
| `sopteam-code-reviewer` | 严过关 · Code Reviewer | Always on: review before merge |
| `sopteam-release-engineer` | 毕达成 · Release Engineer | Always on: version, CHANGELOG, tag |
| `sopteam-product-manager` | 文知需 · Product Manager | Unclear requirements, MVP trade-offs |
| `sopteam-architect` | 梁定边 · Architect | Boundaries, dependencies, ADRs, debt |
| `sopteam-qa-engineer` | 查必现 · QA Engineer | Executable acceptance, reproduction, regression |
| `sopteam-security-engineer` | 卫无漏 · Security Engineer | **Mandatory**: auth, keys, payments, uploads |
| `sopteam-ux-designer` | 颜可悦 · UI/UX Designer | New pages, audits, design systems |
| `sopteam-data-engineer` | 石不移 · Data Engineer | **Mandatory**: schema, migration, rollback |
| `sopteam-tech-spiker` | 高见远 · Tech Spiker | Option comparison, feasibility, root cause |
| `sopteam-morale-booster` | 古小励 · Morale Booster | Emotional checkpoints only |
| `sopteam-engineering-steward` | 舒井然 · Engineering Steward | Env consistency, repo hygiene, drafts |

Member handbooks ship in `agents/*.md` and are loaded by each member session via the same-named skill.

## Repository layout

```
├── package.json          # dsh.bundle.patch → ./cordis.patch.yml (install entry)
├── cordis.patch.yml      # generated: skill provider mount + 13 agent presets
├── lib/index.js          # SkillProvider (dependency-free plain ESM, 21 documents)
├── skills/               # 9 user skills (slash-invocable)
├── agents/               # 12 member handbooks (loaded by member sessions)
├── bin/sop_gate.py       # four-gate CLI (Python stdlib only)
├── tests/test_sop_gate.py# 52 regression cases (unittest, zero-dependency)
└── scripts/              # gen-patch.mjs generator · verify-install.sh self-check
```

Edit the member table in `scripts/gen-patch.mjs`, run `node scripts/gen-patch.mjs`, commit.

## Design basis

Beyond the two sibling projects, the design absorbs public research and practice: the [MAST multi-agent failure taxonomy](https://arxiv.org/abs/2503.13657) (spec issues ≈ 41.8% → risk-tiered clarification; inter-agent misalignment → orchestrator star topology and stop-on-doubt; verification → four gates), GitHub [spec-kit](https://github.com/github/spec-kit)'s clarify / analyze / converge quality gates, Claude Code community subagent practices, and [MetaGPT](https://arxiv.org/abs/2308.00352)'s artifact-mediated communication. Full mapping: [skills/sop-team/references/design-basis.md](skills/sop-team/references/design-basis.md).

## Relation to the sibling projects

| | This plugin (dsh) | [planrun](https://github.com/wangqiqi/planrun) | [code-sop-team-zcode](https://github.com/wangqiqi/code-sop-team-zcode) |
|---|---|---|---|
| Platform | DeepSeek Harness | DeepSeek Harness | ZCode |
| Shape | 13 agent presets + 12 skills | 28 workflow skills + hooks | 12 subagents + 12 skills |
| Focus | Multi-expert team, on-demand | Single-session sprint discipline | Same team (ZCode edition) |

Complementary, not competing: skill names do not collide, so this plugin and planrun can coexist in one DSH profile.

## License

MIT. The gates assist engineering discipline; they do not replace professional judgment — architectural trade-offs, security conclusions and release decisions still need human review.
