---
id: T-253
title: 组内信息密度与主次层级
type: build
status: closed
blocked_by: []
claimed_by: Devin
supersedes:
---

## Problem

T-248 频次诊断中，前两位的宽屏栏宽（T-249，已负结果回退）和移动端可读密度（T-250/T-251，已保留）都已处理。下一个尚未处理、影响最大的问题是“信息密度、层级与重复/碎片化”：同一事项的关键事实、条件和补充说明被拆成重复或互不照应的小块；或者多组信息被压成等权卡片，主次不清。它在 T-245/T-247 的 metrology、craftposter、luthiery 等评审中跨风格出现。

本票只处理组内密度与主次层级，不重试 precision 构图，不处理宽屏空栏，不改硬约束、检查器、页面 ID、提交入口或 LOCAL-EDIT。

## Root-cause layer

根因层：核心 skill 的正向组内排班规则缺口。现有规范强调整页构图、不重复卡片墙、表格语义、条件归属与窄屏节奏，但没有清楚告诉模型：在大纲已定主线和区块顺序内，怎样把同一事项的标题、关键事实/对照表、条件与辅助说明组织成一个主次分明的阅读单元。

不选检查器：本票不新增拒收或硬测量。不选整页构图：避免重蹈“为赢而重排整页主线”的失败经验；干预只顺着大纲既定主线做局部归并、字阶与间距。

## Pre-registered experiment

- 干预：只在 `skills/site-code-core/SKILL.md` 增加一段正向组内阅读单元规则，并加契约测试；措辞不用「严禁」类补丁规则。
- 两对样本：`vetclinic/neighborly`（社区宠物医疗，散点笔记格式）与 `acoustic/editorial`（声学改造，宣传册折页格式）。两者行业、资料格式与风格均不同，且未作为 T-249～T-251 的成对实验组合。
- 每对都用同一资料、同一风格、同一滑杆、同一模型生成旧版（无本票新增段）与新版（有本票新增段）。旧版通过临时移除新增段生成，生成后立即恢复。
- 盲评：DeepSeek 非 GPT 家族，每次只看一对；375/768/1440 都提供，重点判断组内信息密度、主次层级、重复/碎片化，同时检查是否因干预导致首屏或整页主线回退。
- 合计规则：两胜或一胜一平保留；一胜一负按 precision 先例回退；两负直接回退。盲评前补充明确边界：两平、一平一负或任何未达到“至少一胜且无负”的组合都不构成保留证据，按回退处理。不为让新版赢而重跑。
- 若 plan 在 120 秒按新策略超时，或无候选/无版本/无截图，保留证据并停下汇报；不把技术失败当作盲评结果。

## Budget

T-251 一次 quick 两页生成实耗 163,718 total tokens、保守 `$0.500067`；本票四次生成按约 650k total tokens 预估 `$2.0–$2.5`，两次盲评与一次独立复审通常低于 `$0.05`，合计预估 `$2.1–$2.8`，低于 `$5`。预算网关使用显式 `SITECRAFT_TOKEN_LIMIT=700000`。

## Acceptance

- [x] 开跑前自检 `CHROME_PATH`、预算网关与 `SITECRAFT_TOKEN_LIMIT`
- [x] 契约测试先红后绿；回退新增规则后测试失败
- [x] 两对样本各自真实生成旧/新版，并做 DeepSeek 隔离单对盲评
- [x] 按两对合计预登记规则保留或回退，不重跑
- [x] typecheck 与定向测试通过
- [x] 独立复审、单功能提交、推送并核对远端 SHA

## Resolution

结果：**一胜一负，已按预登记规则回退**。

- 干预只为核心 skill 的正向组内阅读单元规则；未改硬约束、检查器、构图、页面 ID、提交入口或 LOCAL-EDIT，也未使用「严禁」措辞。测试先红后绿：`artifacts/t253/red-test.log` 在未实现时失败；实现后 `artifacts/t253/green-test.log` 9/9；临时移除规则后 `artifacts/t253/reverse-test.log` 8 pass / 1 fail；恢复后 `artifacts/t253/green-after-reverse.log` 9/9。
- 环境预检通过：`artifacts/t253/preflight-chrome.log` 为 `chrome-ready`；预算网关显式 `SITECRAFT_TOKEN_LIMIT=700000`，账本在 `artifacts/t253/budget-ledger/usage.json`，四轮合计 187,832 total tokens，远低于预留。
- 四次真实生成均成功：`vetclinic/neighborly` 旧版 `fe3b006d-245d-42fb-a8a8-0c7ea05768e8` / `bcd26ae3-ad97-4fdd-a3ed-9948d4fecee4`，新版 `9fad2872-1314-4eb9-808e-1fbdd432cc08` / `f8aa8eb3-1a57-4ad3-822e-269e274d9dbe`；`acoustic/editorial` 旧版 `11b8f2c8-28fb-43ce-b9fb-d353c67756f0` / `05d97450-b690-4f8d-bb49-7cbe242c3928`，新版 `aa597183-b0b6-47ca-a025-22937770821b` / `e3a7ead9-bb2e-4d69-ab80-2b7e3133ff8f`。`acoustic` 两轮 eval 的 `INCOMPLETE` 只来自外部对照页转场截图断言，生成候选本身均为 `generated` 且有版本与截图。
- 盲评技术过程如实保留：r1 原始多图请求中 vetclinic 传输 EOF、acoustic 因 8192 输出上限全耗在 reasoning 而无有效 JSON；r2 改为同分辨率三档拼图后两对仍 `finish_reason=length` 且无有效 JSON，其中 vetclinic 仅有 68 字符残缺开头，缺 confidence、reason 与回归字段，不能作为结果。两次文件分别保存为 `blind-results-invalid-r1/r2.json`。r3 只把 DeepSeek `reasoning_effort` 调为 low，图片、A/B 分配、评审准则不变，首次得到完整有效 JSON；这是技术失败后的补采，不是根据有效胜负结果重跑，但残缺开头曾泄露不完整 winner 字段，已作为方法限制披露。
- r3 DeepSeek `deepseek-flash` 非 GPT 家族、每次请求只看一对：`vetclinic/neighborly` A=new 胜，confidence=medium，`densityDecision=true`，`mainlineRegression=none`；`acoustic/editorial` B=old 胜，confidence=medium，`densityDecision=true`，`mainlineRegression=none`。完整解盲在 `artifacts/t253/unblinded-report.json`。
- 合计一胜一负，按预登记 precision 先例回退。核心 skill 与 T-227 实验断言已恢复为修改前状态，`git diff` 对这两个文件为空；`artifacts/t253/post-revert-tests.log` 定向 11/11 通过，`artifacts/t253/post-revert-typecheck.log` 通过。最终无提示词实现残留；实验用 `t253` 预算白名单也已随负结果移除，审计证据保留在 gitignored artifacts 中。
- 落败含义：`vetclinic` 新版把诊疗项目、收费明细和资质组成更清楚层级而胜；`acoustic` 新版反而把构造做法、要求与周期平铺、低频陷阱/吸声/扩散三列等权，旧版归并更清楚而胜。说明这类宽泛组内层级提示不稳定，可能按资料形态产生相反效果；不继续重跑。
- 成本账本 `artifacts/t253/cost-ledger.json`：含无效盲评技术轮、有效盲评和独立复审的合计 `$0.701077`。未改硬约束，未触发 120 秒 plan 超时。
- 独立复审：DeepSeek `deepseek-flash`、非实现者同家族，`artifacts/t253/independent-deepseek-review.json` verdict `PASS`、无 blocker。复审接受 r3 作为前两轮无有效 JSON 后的首次完整结果，同时要求披露 r2 残缺 winner 泄露与 reasoning_effort 限制；本票已如实披露。
