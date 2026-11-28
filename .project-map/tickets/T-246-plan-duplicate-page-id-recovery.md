---
id: T-246
title: 评估页面大纲重复页面 ID 的恢复路径
type: task
status: open
blocked_by: []
claimed_by:
supersedes:
---

## Problem

T-245 第一次 `packaging/documentary` 真实生成中，`submit_page_plan` 输出的页面数组为 `[home, products, sampling-ordering, products]`，同一页面 ID `products` 重复。零 token 核查确认：`lib/code-site-model.ts` 的 `planSchema.superRefine` 已在大纲 schema 校验阶段强制要求存在 `home` 且页面 ID 唯一，因此该次失败被 `schema.safeParse` 拦截，报「页面大纲格式不正确，方案未保存。」；它没有进入写页、检查或保存，不是后续步骤才出错。

这个保护能避免保存坏方案，但真实用户也可能遇到模型偶发重复页面 ID：当前结果是本次规划直接被拒，用户失去这一轮已消耗的生成尝试。T-245 的补跑未复现；本票只登记问题与恢复路径评估，不在 T-245 内修。

## Direction

先零 token 查清真实工作台在这种情况下的可见状态、保留内容与用户能否无歧义重试，再决定恢复合同。可选方向必须先交负责人确认；不得为了绕过校验而静默删除或改写模型给出的重复页面，也不得放宽页面 ID 唯一性。若允许用户重试或续跑，必须明确是否重新调用模型、是否保留大纲/资料、错误文案如何说明这不是用户资料错误。

## Acceptance

- [ ] 用本地夹具零 token 复现重复页面 ID 被大纲 schema 拦截的生产路径，确认不写页、不存版、不损坏既有版本
- [ ] 写清真实用户在当前界面看到的错误、保留资料和下一步；若现有恢复路径不足，提出最小修复方案并先由负责人确认
- [ ] 按确认后的方案补回归测试；页面 ID 唯一性校验不得放宽
