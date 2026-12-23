# user-manual · scaffold bundle

**用这个**：新项目起步时按本表手写标准布局，生成 Manual Contract 与脚本骨架（脚手架总则见 `release-ops` 技能 `references/scaffold.md`）。**不是那个**：存量项目直接按 `extract-sources.md` 从 IA/E2E 提取。

## 标准布局

| 层 | 内容 | 何时复制 |
|----|------|----------|
| **shared** | `config/manual.yaml` · `docs/user-guide.md` · sync/verify 脚本 | 所有栈 |
| **web** | Playwright manual walkthrough · `playwright.manual.config.ts` | SPA + API / 纯前端栈 |

## 落地后

1. 编辑 `config/manual.yaml`（角色 · 故事线 · shot 列表），结构见 `manual-contract-schema.md`
2. Web 栈：`npm i -D @playwright/test` · 加 `test:e2e:manual` script
3. 实现 UI 后：`MANUAL_WALKTHROUGH_ENABLED=1` regen
4. 详 SOP → 本目录其余文件（`pipeline.md` · `regen-gates.md` · `reader-test.md` 等）
