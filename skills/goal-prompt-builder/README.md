# goal-prompt-builder for Codex

> 为 Codex CLI 0.128+ 生成简洁、可审计且不过度限制模型能力的 `/goal` 命令。

简体中文 · [English](README_EN.md)

## 能做什么

- 把模糊的长期任务转换成可直接复制的 `/goal`。
- 用目标、范围和可验证证据定义完成状态。
- 仅在确有依据时添加 `Constraints` 与 `Stop if`。
- 保留模型正常的仓库探索、工具选择、方案设计、任务拆分、测试、重试和必要关联修改能力。
- 将完整最终回复（包括 `/goal`、说明和 Markdown）限制在 4,000 个字符以内。
- 仅在用户明确提供预算或要求预算建议时加入 token budget。

## 核心原则

Goal 应明确“要达到什么结果”和“如何证明完成”，不应预先写死实现路径。

- `Scope` 表示主要工作区域，不默认作为穷举式文件白名单。
- `Constraints` 只承载用户要求、项目规则、权限、安全、兼容性、明确非目标或已证实边界。
- `Done when` 验证结果和行为，不规定模型必须按什么步骤实现。
- `Stop if` 只用于需要新授权、权威要求冲突、重大不可逆风险或确实无法继续的条件。
- 测试失败或首次方案失败通常应触发诊断与迭代，而不是立即停止。
- 场景模板是可裁剪菜单，不是必须逐项照抄的清单。

默认结构：

```text
/goal <objective>.

Scope: <primary area and intended outcome>.

[Optional] Constraints:
  - <material boundary>

Done when:
  1. <verifiable outcome or artifact>

[Optional] Stop if:
  - <authority, conflict, irreversible-risk, or impossible-state condition>
```

## 安装

```bash
git clone --depth 1 https://github.com/KilimiaoSix/agent-skills.git
mkdir -p ~/.codex/skills
cp -R agent-skills/skills/goal-prompt-builder ~/.codex/skills/
```

如需在 Claude Code 中帮助编写 Codex `/goal`，可安装到：

```bash
mkdir -p ~/.claude/skills
cp -R agent-skills/skills/goal-prompt-builder ~/.claude/skills/
```

## 使用

```text
Use $goal-prompt-builder to design a goal for migrating auth from v1 to v2.
```

```text
帮我为这个仓库新增 OAuth 登录编写一个可审计、不过度限制实现方式的 /goal。
```

## 内置场景

包含 Refactor、Feature、Batch、Archaeology、UI Audit、Gatekeeper 与 Custom 模板，并按任务实际风险裁剪。

## 致谢与许可

基于 win4r 的 [`goal-prompt-builder`](https://github.com/win4r/goal-prompt-builder) 适配，采用 MIT License。
