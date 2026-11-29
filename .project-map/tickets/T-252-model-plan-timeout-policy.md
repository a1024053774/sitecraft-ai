---
id: T-252
title: 统一模型请求超时策略
type: build
status: closed
blocked_by: [T-251]
claimed_by: Devin
supersedes:
---

## Problem

plan 请求三次在 300 秒整超时，其中一次早于 T-249/T-250；真实用户会遇到长时间等待后才失败。应用内模型请求和预算网关各自写死 `AbortSignal.timeout(300000)`，两层策略可能竞态，也没有按任务类型使用证据化预算。

## Zero-token evidence

`artifacts/t251/sitecraft-plan-task-evidence.json`：179 次 plan 中 172 次成功；成功 plan 最大 45.780 秒、p90 约 20.678 秒，无成功 plan 超过 100 秒。所有模型调用中 write 最大 243.213 秒、facts 最大 192.719 秒，所以原 300 秒对写作/事实核对仍有依据，但不能说明 plan 也需要等满 300 秒。超时是间歇性无响应，不是 T-250 规则的稳定回归。

## Non-goals

- 不自动重试、不后台补跑、不改 plan 提示词。
- 不改事实核对、提交入口、页面 ID、构图或视觉检查硬约束。
- 不为让 T-251 出新版而连续重跑；修复后只允许用已保留的旧版候选对照，重新尝试一次新版生成。

## Implementation contract

- 根因层建立唯一模型超时配置，应用内请求与预算网关都从该配置读取，不再分别写死 300000。
- plan 超时取 120000ms：成功观测最大 45.780 秒的两倍以上，并保留网络/上游波动余量；其他模型用途暂保留 300000ms，因为 write 成功最大 243.213 秒、facts 成功最大 192.719 秒。
- 预算网关在同一配置的应用超时上加小边界宽限，确保真实无响应时应用侧先给出明确超时，网关随后清理上游请求并记账。
- 超时错误必须明确说明秒数、未保存版本、不会自动重试；HTTP/JSON/截断语义不变。
- spec 写入取值证据和公式。

## Acceptance

- [x] 测试先红后绿；回退共享配置或恢复两处写死 300000 后测试失败
- [x] typecheck 与定向测试通过
- [x] T-251 新版只重试一次；若成功，与已保存旧版做 DeepSeek 单对盲评
- [x] 新版赢或打平保留 T-250；新版输则合计一胜一负并回退 T-250
- [x] 独立复审、单功能提交、推送并核对远端 SHA

## Implementation evidence

- `artifacts/t252/red-test.log`：新增测试在共享配置不存在时失败；`artifacts/t252/green-test.log`：实现后 3/3。
- `artifacts/t252/reverse-test.log`：临时恢复两处 `AbortSignal.timeout(300000)` 后定向测试失败；`artifacts/t252/green-after-reverse.log` 恢复修复后 3/3。
- `artifacts/t252/typecheck.log` typecheck 通过；`artifacts/t252/targeted-tests.log` T-252/T-228 定向 9/9。
- T-251 新版重试 plan 10.913 秒成功；未触发新 120 秒 plan 超时。

## Independent review

DeepSeek 独立复审 PASS、无 blocker；原始结果 `artifacts/t252/independent-deepseek-review.json`，提取内容 `artifacts/t252/independent-review-content.json`。非阻断 concern 已核对：旧版复用是同资料/同风格/同滑杆/同模型的已保存候选；网关文案使用应用侧预算秒数，票据与 spec 已说明另有 5 秒清理宽限；成本账本旧 note 已更新；T-251 新版 round 0→round 1 是既有最多两轮检查修正，不是超时自动重试。

## Resolution

closed。统一超时策略保留；T-251 确认新版胜，T-250 规则保留。
