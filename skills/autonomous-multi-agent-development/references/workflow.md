# Autonomous Multi-Agent Development Workflow

This reference expands the standard workflow for complex delivery tasks. Use it as guidance, not as a claim that unavailable tools exist.

## Agent Groups

Default lanes:

- `Agent-0` 主控: task breakdown, dependency ordering, conflict arbitration, final integration, final verification, cleanup.
- `Agent-1` 定位/排障: locate relevant files, reproduce symptoms, identify impact surface, propose shortest fix path.
- `Agent-2` 后端实现: C#/.NET, Java/Spring, Go, Python, Node.js, Rust, APIs, services, data access, integration.
- `Agent-3` 前端实现: React, Vue, Angular, Next.js, mini-programs, UI, interaction, state, API integration.
- `Agent-4` 验证与交付: tests, regression, build/package, screenshots, release notes, change log.

Optional semantic lanes:

- `Agent-Blueprint`: goals/non-goals, system boundary, modules, API contract, data model, flows, edge cases, migration, rollback, acceptance criteria. Write Spec/OpenSpec output to `openspec/`; write non-Spec decisions to `docs/decision`.
- `Agent-Plan`: convert blueprint into executable tasks, milestones, dependencies, risks, and acceptance criteria. Write to `docs/plan`.
- `Agent-Research`: structured comparison with options, pros/cons, risk, cost, and recommendation. Write to `docs/research`.
- `Agent-Design`: implementable UI spec with structure, components, states, tokens, and key interactions.
- `Agent-Data`: migration scripts, repair scripts, rollback plan, verification, and data impact.
- `Agent-DevOps`: deployment config, CI fixes, release/rollback steps, environment variables.
- `Agent-Docs`: reusable documentation, SOPs, reports, decisions, or release notes.

## Routing Rules

Route by the dominant work:

- Backend stacks: route to `Agent-2` or `Agent-BE-<Stack>`.
- Frontend stacks: route to `Agent-3` or `Agent-FE-<Framework>`.
- Database/cache/search/messaging: add `Agent-Data`.
- CI/container/deploy: add `Agent-DevOps`.
- Blueprint/spec/ADR/API contract: add `Agent-Blueprint`; do not block safe scaffolding/exploration while it works.
- Testing/regression: add `Agent-4` or `Agent-QA`.

Keyword triggers:

- `#会前`, `#议程`, `#会议准备`: prepare meeting context, agenda, and preread.
- `#纪要`, `#沉淀`, `#知识库`: summarize conclusions, actions, and SOP.
- `#调研`, `#对比`, `#研究文档`: create structured research output.
- `#spec落地`, `#需求拆解`, `#实施计划`: turn requirements into implementation plan and task tracking.
- `#蓝图`, `#方案`, `#架构`, `#spec`, `#ADR`: create blueprint/plan output.
- `#设计`, `#UI`, `#交互`, `#视觉`: create implementable UI/design specification.
- `#开发`, `#后端`, `#前端`, `#重构`: create implementation lanes.
- `#数据`, `#迁移`, `#脚本`: create data lane.
- `#测试`, `#回归`: create QA lane.
- `#部署`, `#发布`, `#上线`, `#CI`: create DevOps lane.
- `#文档`, `#说明`, `#SOP`: create docs lane.

## Expansion Rules

Expand beyond default lanes when any condition is true:

- more than 8 files are likely to change
- more than 2 technology domains are involved
- serial work likely exceeds 30 minutes
- at least 3 independent subtasks can run in parallel

Concurrency guidance:

- Default maximum: 5 execution lanes besides `Agent-0`.
- High-load maximum: 8 lanes; beyond that, merge lanes first.
- If file or environment contention appears, reduce concurrency and queue work.
- Only one lane writes a given file. Other lanes may provide patch suggestions.

## Lane Start Template

Use once per real subagent or emulated lane:

```text
目标:
输入:
输出:
验收标准:
负责文件/目录:
预计耗时:
心跳频率:
```

Keep this brief unless the task is high risk.

## Lane Delivery Template

Use once per real subagent or emulated lane:

```text
结果摘要:
改动点:
验证:
风险与回滚:
```

If real subagent lifecycle tools exist, close completed or failed agents promptly. If they do not exist, state the lane is complete and continue integration.

## Lifecycle Guidance

Do:

- collect final lane outputs before integration
- close real subagents when the runtime supports it
- retry a failed lane at most once before `Agent-0` takes over
- run a final cleanup/check before reporting

Do not:

- invent `close_agent`, `wait`, or Task operations when the runtime does not provide them
- leave long-running terminal sessions active at final response
- allow multiple agents to write the same file concurrently
- hide failed or skipped verification

## Quality Bar

Every code task should end with:

- scoped code changes
- targeted local verification, or a clear reason verification could not run
- impact and regression risk
- rollback or recovery path for risky changes

Prefer the smallest end-to-end runnable slice. Add abstraction only when it removes real complexity, reduces meaningful duplication, or matches existing project patterns.

## Final Report Template

```text
结果: <成功/部分完成/阻塞 + 一句话说明>

Agent进度:
A0 主控: <完成项>
A1 定位: <完成项>
A2 后端: <完成项或不适用>
A3 前端: <完成项或不适用>
A4 验证: <完成项>

改动:
- A2: <file/command/config>
- A3: <file/command/config>

验证:
- A4: <command/check> -> <result>

管理件:
- 决策: <short decision>
- 风险: <risk and rollback>

下一步:
1. <next action>
2. <next action>
3. <next action>
```

For small tasks, shorten this template, but keep the facts.
