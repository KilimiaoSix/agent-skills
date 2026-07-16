# agent-skills

个人 AI Agent Skill 合集，适用于 **Codex** 与 **Claude Code**。每个 skill 位于 `skills/<skill-name>/`，以 `SKILL.md` 为入口，可按需单独安装。

Personal collection of AI agent skills for Codex and Claude Code. Each skill lives in `skills/<skill-name>/` with a `SKILL.md` entry point and can be installed independently.

## Skill 目录

### 工程方法论与工作流

| Skill | 说明 |
|---|---|
| [enforce-engineering-discipline](skills/enforce-engineering-discipline/) | 本地笔记 + 测试先行的工程纪律工作流（TDD、红绿重构、文档同步） |
| [autonomous-multi-agent-development](skills/autonomous-multi-agent-development/) | 自主多 agent 风格开发工作流：阶段划分、并行 work lane、确认阈值 |
| [subagent-model-router](skills/subagent-model-router/) | Claude Code 专用：派发子 agent 时按任务复杂度选择 fable/opus/sonnet/haiku |
| [goal-prompt-builder](skills/goal-prompt-builder/) | 为 Codex CLI 构建简洁、可审计且不过度限制模型能力的 /goal 指令 |
| [smart-search](skills/smart-search/) | 基于 opencli 的搜索路由方法论：源选择、频率控制、汇报格式 |

### 设计与 UI

| Skill | 说明 |
|---|---|
| [design-doc-to-ui](skills/design-doc-to-ui/) | 需求/设计文档 → 带评审门禁的 UI 原型交付（组内主 skill，详见其 README） |
| [design-doc-to-ui-feishu-doc](skills/design-doc-to-ui-feishu-doc/) | design-doc-to-ui 组：飞书文档输入适配 |
| [design-doc-to-ui-figma-replica](skills/design-doc-to-ui-figma-replica/) | design-doc-to-ui 组：Figma 视觉复刻 |
| [design-doc-to-ui-visual-audit](skills/design-doc-to-ui-visual-audit/) | design-doc-to-ui 组：视觉一致性审计 |
| [design-doc-to-ui-negative-case](skills/design-doc-to-ui-negative-case/) | design-doc-to-ui 组：对照负例包，暴露反模式与缺失状态 |
| [frontend-design-codex](skills/frontend-design-codex/) | 高设计质量前端产出（Anthropic frontend-design 的 Codex 化改写） |
| [svg-board-generator](skills/svg-board-generator/) | 结构化 SVG 架构图/流程板生成器（layered/flow/matrix/hub/swimlane 模板） |

### 文档与办公

| Skill | 说明 |
|---|---|
| [api-doc-writer](skills/api-doc-writer/) | 面向产品的中文 API 契约文档撰写规范 |
| [feishu-block-surgery](skills/feishu-block-surgery/) | 基于 lark-cli v2 的飞书 Docx 局部精准编辑（保结构改写、表格嵌入） |

### 媒体处理

| Skill | 说明 |
|---|---|
| [photo-review-workflow](skills/photo-review-workflow/) | LLM 批量照片美学评审：评分、排名、导出 CSV/XLSX/PDF 精选集 |

## 安装

Claude Code（用户级）：

```bash
git clone --depth 1 https://github.com/KilimiaoSix/agent-skills.git
cp -R agent-skills/skills/<skill-name> ~/.claude/skills/
```

Codex：

```bash
cp -R agent-skills/skills/<skill-name> ~/.codex/skills/
```

按需选装，无需全量安装。各 skill 的依赖（如 `lark-cli`、`opencli`、Python 库）见各自 `SKILL.md`。

## License

仓库整体以 [MIT](LICENSE) 发布，以下两个 skill 为衍生作品并随目录保留其原始许可：

- `frontend-design-codex`：改写自 Anthropic 的 `frontend-design`（Apache 2.0，见目录内 LICENSE/NOTICE）
- `goal-prompt-builder`：基于 win4r 的原始作品（MIT，见目录内 LICENSE）
