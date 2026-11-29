---
id: T-246
title: 评估页面大纲重复页面 ID 的恢复路径
type: task
status: closed
blocked_by: []
claimed_by: Devin
supersedes:
---

## Problem

T-245 第一次 `packaging/documentary` 真实生成中，`submit_page_plan` 输出的页面数组为 `[home, products, sampling-ordering, products]`，同一页面 ID `products` 重复。零 token 核查确认：`lib/code-site-model.ts` 的 `planSchema.superRefine` 已在大纲 schema 校验阶段强制要求存在 `home` 且页面 ID 唯一，因此该次失败被 `schema.safeParse` 拦截，报「页面大纲格式不正确，方案未保存。」；它没有进入写页、检查或保存，不是后续步骤才出错。

这个保护能避免保存坏方案，但真实用户也可能遇到模型偶发重复页面 ID：当前结果是本次规划直接被拒，用户失去这一轮已消耗的生成尝试。T-245 的补跑未复现；本票只登记问题与恢复路径评估，不在 T-245 内修。

## Boundary check

2026-11-29 零 token 对照 AGENTS.md「生成路径的硬约束」：明确写着 schema 违规「不修补、不重试」的是事实核对与局部写作严格函数；页面大纲没有同样的自动重试禁令。相反，T-205/T-210 已要求首次生成失败后保留资料与来源，并由用户点击后才重新生成。因此本票的恢复方案不改拒收语义、不改硬约束：后台绝不自动重试，只在失败的 plan 任务上提供用户显式点击的 `replan` 动作。


## Invariants

1. 同一站点上，检查对齐状态、作废旧大纲任务、创建新 plan run 必须在同一次站点存储锁的读-改-写临界区内完成；不存在只改其一的并行路径。
2. 并发两次「重新生成大纲」，最终最多一个新 plan run 生效；另一个请求必须拒绝，且没有额外模型调用。
3. replan 请求必须绑定当前失败 run ID；过期、重复或缺失的 run ID 必须拒绝。
4. 若对齐状态已变化或出现新的对齐问题，旧 replan 请求必须拒绝，不能用旧对齐生成。
5. 失败后资料、来源、对齐历史、风格与版式/密度偏好保持不变；刷新只恢复失败说明和按钮，不调用模型。
6. 页面 ID 唯一性校验不放宽；程序不自动改名、不去重、不修补大纲、不后台重试。

## Direction

先零 token 查清真实工作台在这种情况下的可见状态、保留内容与用户能否无歧义重试，再决定恢复合同。可选方向必须先交负责人确认；不得为了绕过校验而静默删除或改写模型给出的重复页面，也不得放宽页面 ID 唯一性。若允许用户重试或续跑，必须明确是否重新调用模型、是否保留大纲/资料、错误文案如何说明这不是用户资料错误。

## Acceptance

- [x] 用本地夹具零真实模型 token 复现重复页面 ID 被大纲 schema 拦截的生产路径，确认不写页、不存版、不损坏既有版本
- [x] 写清真实用户在当前界面看到的错误、保留资料和下一步；负责人已确认最小恢复方案为显式重新生成大纲
- [x] 按确认后的方案补回归测试；页面 ID 唯一性校验不得放宽

## Resolution

实现已完成。零真实模型 token；只使用本地 HTTP 替身。

- `lib/code-site-model.ts`：拒收语义不变。schema 仍拒绝重复页面 ID；仅在拒绝文案中识别重复标识，明确「这一轮没有生成任何页面」。不自动改名、不去重、不修补、不后台重试。失败 run 仍由现有 `modelCalls` 记录 `finishReason` 与结构化 `rawMessage`。
- `lib/code-site-workflow.ts`：新增同一 chat 入口的显式 `replan` 动作，请求必须带当前失败 plan run 的 `replanRunId`。`claimReplanRun` 在 `updateCodeSite` 的同一次站点存储锁临界区内完成：确认没有版本、当前 run 仍是指定失败 plan、没有进行中的对齐问题/授权；随后把该次 replan 标为对齐 inflight，并用新的 plan run 替换当前失败 run。旧 run 保留在 `runs` 历史中。`state`/刷新不调用模型。
- `lib/code-site-store.ts`：`updateCodeSite` 的回调可以异步执行，使上述对齐复核与 run 替换能在同一个站点锁回调中完成；没有新增第二条写站路径。
- `components/code-workspace.tsx`：计划失败面板明确资料、来源、对齐结果和风格已保存，按钮为「重新生成大纲」并提交 `replanRunId`；不再要求回到风格选择。
- `scripts/run-tests.ts` 只为测试服务器显式开启本地替身准入；生产路径不变。

### 不变量覆盖与前两轮 FAIL 的对应

- 首轮 FAIL（replan 未绑定失败 run、可能绕过对齐；浏览器未真实证明恢复）：由不变量 2、3、4、5 覆盖，对应端到端、并发、run ID、对齐拒绝与浏览器真实点击测试。
- 第二轮 FAIL（对齐锁与站点 run 锁分离，并发下可绕过新对齐；浏览器不能证明成功进入大纲确认）：由不变量 1、4 覆盖；新增确定性锁竞争测试，在 replan 已排入站点锁后开启新风格问题，释放锁后旧 replan 必须 409 且无模型调用。浏览器测试现在真实刷新、点击按钮，并等待大纲确认卡出现。

### 测试与证据

- `npm run typecheck` 通过：`artifacts/t246-typecheck-final.log`。
- `CHROME_PATH=... npm test -- tests/t246-plan-duplicate-recovery.test.ts` 7/7 通过：`artifacts/t246-test-final.log`。
  1. duplicate page ids reject once, refresh persists recovery, explicit replan reaches outline confirmation
  2. concurrent replan clicks produce one effective run and one rejection
  3. a changed alignment rejects the old replan request without using stale alignment
  4. an alignment change while replan waits for the site lock rejects the stale request
  5. missing and unknown run ids are rejected before any model call
  6. workspace copy exposes direct outline regeneration rather than style realignment
  7. browser refresh and real click recover into outline confirmation at all widths
- 浏览器替身第一次返回重复 `products`、第二次返回合法大纲；路径为拒收 → 刷新 → 真实点击「重新生成大纲」→ 大纲确认卡。最终证据目录：`artifacts/t246/recovery-1795917705281/`。`recovery-375.png`、`recovery-768.png`、`recovery-1440.png`、`outline-confirmation.png` 已逐张打开看过；面板、按钮、无横向溢出和大纲确认卡均正确。
- 端到端记录：`artifacts/t246/recovery-1795917705281/roundtrip.json` 保存失败 run、恢复 run、最终状态和模型调用次数。

### 回退反证

- 移除 `replan` 分支后，6 条行为/浏览器测试全部失败，仅未回退 UI 的静态测试通过：`artifacts/t246-counterfactual-no-replan.log`。
- 回退到修复前的非原子/未绑定 run workflow 后，旧对齐拒绝、确定性锁竞争、缺失/未知 run ID 三条测试失败：`artifacts/t246-counterfactual-nonatomic-final.log`。
- 回退 UI 后，静态 UI 合同与浏览器真实点击测试失败：`artifacts/t246-counterfactual-no-ui.log`。
- 因此每条测试都有至少一种对应修复回退后的失败证据；行为回退不是只靠 409 巧合通过。

### 独立复审记录

- 首轮 `gpt-6.1-terra` FAIL：replan 未绑定失败 run、可能绕过对齐；浏览器测试未真实刷新/点击（`artifacts/t246/independent-review-last.txt`）。
- 第二轮 `gpt-6.1-terra` FAIL：对齐状态与站点 run 分属两把锁，并发下 replan 仍可能绕过新对齐；浏览器点击探针不能证明成功进入大纲确认（`artifacts/t246/independent-review-r2-last.txt`）。
- 最终窄范围核验由未参与实现与前两轮复审的新实例执行，PASS：确认 6 条不变量覆盖前两轮 FAIL 点，最终测试 7/7 通过，无新反例。
