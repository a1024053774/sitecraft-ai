---
id: T-249
title: 宽屏栏宽按内容承重并消除空阅读列
type: task
status: closed
blocked_by: []
claimed_by: Devin
supersedes:
---

## Problem

T-248 判定当前最高优先级的跨风格残留问题是：桌面宽屏下栏宽和留白不按内容承重分配。盲评反复点名设备表/流程只占半宽、课程或须知页空半栏、FAQ/资质框右侧留白、工作台缩进形成空带。即使整页构图方向正确，模型仍会为保持栅格或卡片形式留下没有阅读任务的空栏。

本票只处理这个根因，不重试 precision 构图，不改事实、页面 ID、提交入口或视觉底线硬约束，不加「严禁」类补丁规则。

## Root-cause layer

根因层：**核心 skill 的正向排班规则缺口**。现有核心规范要求按整页构图、不重复卡片墙、窄屏折叠和表格语义，但没有正向说明桌面多列何时成立、规格/价目/设备等对照资料何时应得足主栏或通栏、侧栏事实不足时怎样并入主阅读线。

检查器只作已有底线验证；本票不把空白面积变成拒收，不改 hard constraint。

## Direction

在 `skills/site-code-core/SKILL.md` 增加一小段正向规则：桌面栏宽按内容承重分配；规格、设备、价目、课程/服务明细等需要对照的资料优先获得足够主栏或通栏；侧栏只承载真实存在且能独立成组的信息；侧栏事实不足时并入主栏/票面/字段行，保持连续阅读线。措辞保持正向，不写「严禁」。

同步补契约测试，证明核心规范包含该规则并随写页提示加载。局部修改暂不追加同一规则，避免扩大范围；如果盲评证明有效，后续再评估是否进入 LOCAL-EDIT。

## Acceptance

- [x] 测试先红后绿；typecheck 与定向测试通过
- [x] 用 `education/craftposter` 以修改后规则真实生成一站，与 T-247 生成的 `25c370ff` / `6a64f78f`（同资料、同风格、修改前规则）做隔离成对盲评；评审模型不是 GPT 家族，每次只看一对
- [x] 新版不输才保留；输了回退本票规则并记录原因，不为胜出反复重跑
- [x] 独立复审模型与实现者不同家族；通过后单功能提交，推送 `family-kit-assembly` 与 `main` 并核对远端 SHA

## Budget

预估 OpenAI 生成约 60k–100k prompt tokens + 5k–10k completion tokens，按保守上限约 $0.20–$0.35；DeepSeek 盲评约 $0.01–$0.03；独立复审约 $0.01–$0.03；合计预估 $0.25–$0.45，最高不超过 $1.20，低于 $5。实际执行时负责人追加要求把第一次 usage=null 的超时调用也按保守口径计入；该项估算 $0.703803，是超出原预估区间的主要原因，实际小计仍低于 $1.20 上限。

## Resolution

结果：**输了，已回退**。

- 第一轮 `artifacts/t249/eval-candidate` 的 plan 调用在客户端 300 秒超时，`usage=null`；该轮证据原样保留。第二轮使用新的 `artifacts/t249/eval-candidate-r2` 目录，并给 dev server 与 eval 同时补上实际 `CHROME_PATH`；先用 `artifacts/t249/chrome-preflight.log` 证明浏览器检查能启动、求值并关闭。此次重跑不是结果导向重跑，因为第一轮没有产生可比较候选。
- 第二轮真实生成成功：`education/craftposter` site `3053256d-b5fb-4ec9-b3af-1ab5bf2f61a5` / version `b0436fc9-ce88-4a55-bd3e-63386b506c9b`。对照为 T-247 修改前规则的 `25c370ff-9fa2-4832-ae00-fccd4dcdb252` / `6a64f78f-74c5-4123-a1a6-f8e4fca4b812`。
- 测试先红后绿：加断言而未加规则时 `artifacts/t249/red-test.log` 为 8 pass / 1 fail；加入规则后 T-227/T-245 定向 11/11 通过。盲评落败后已回退核心规则与断言，回退后 `artifacts/t249/post-revert-tests.log` 仍 11/11 通过，`artifacts/t249/post-revert-typecheck.log` 通过。
- DeepSeek `deepseek-flash` 非 GPT 家族盲评一次一对，HTTP 200、`finishReason=stop`、`compositionDecision=true`；A/B 角色只在本地 manifest 中解盲。A 是旧版、B 是新版，评审选 A（旧版），理由：旧版紧凑品牌栏后立即进入选课主视觉，课程入口与练习信息同屏，桌面双栏使用充分，课程页右栏填充较完整；新版巨幅品牌头在每页占去首屏，首页业务入口被压后，课程页右栏较大空置，学习须知虽更线性但整体头重。证据：`artifacts/t249/blind-results.json`、`artifacts/t249/unblinded-report.json`。
- 按预登记规则回退 `skills/site-code-core/SKILL.md` 与 `tests/t227-style-recipes.test.ts` 中的本票改动；最终代码没有宽屏规则差异，只保留诊断/票据/map 记录。`precision` 未重试，`indexgrid` 未触碰；未改硬约束、检查器、页面 ID、提交入口或 LOCAL-EDIT。
- 成本账本：`artifacts/t249/cost-ledger.json`。第一轮超时调用按负责人要求以输入上限 19,377 token + max output 65,536 token 估算 `$0.703803`；第二轮真实生成按保守 cache-write 口径 `$0.301202`；DeepSeek 盲评 `$0.008459`；本轮小计 `$1.018221`：超时估算 `$0.703803`、成功生成 `$0.301202`、盲评 `$0.008459`、两轮独立复审 `$0.004757`；其中 `$0.703803` 是 usage=null 的估算值。超时估算中的 bytes/2 只是输入 token 上限估计方法，美元金额仍按估算 token 数乘以 token 单价计算。
- 独立复审第一轮 FAIL，主要要求补充无实现残留、第一轮无候选、A/B 解盲与成本口径证据；已在账本和复审材料中补强。第二轮 DeepSeek 独立复审 PASS、无 blocker，证据：`artifacts/t249/independent-deepseek-review-r2.json`。复审提到的两点非 blocker 已处理：账本与票据成本已同步；第二轮 eval 的 `INCOMPLETE` 只来自外部真实公司对照截图断言（`education/1` 对照截图含未加载图片），与本次同公司 A/B 构图盲评无关。
- 无实现残留证据：`artifacts/t249/no-residue-evidence.txt`；其中 skill/test diff 为空，`.claude/` 是未跟踪本机配置，不纳入提交。T-248/T-249/T-250 与 MAP 是本次诊断及试验记录，属于本提交范围。
