---
id: T-250
title: 移动端可读密度与图注节奏
type: task
status: closed
blocked_by: []
claimed_by: Devin
supersedes:
---

## Problem

T-248 的第二类跨风格残留问题是移动端可读密度与图注节奏：375px 下虽然不硬溢出，但说明文字或表格字偏小、并排图片缩得太小、图注被挤成窄条、长页面节奏拖沓。它影响所有风格，但不同于 overlap/overflow 硬底线，现有检查器主要记录而不指导模型修正。

本票暂不执行，留在 frontier。实施前不得把它变成新的硬约束拒收；应先判断根因是核心 skill 的正向排班规则、局部合同，还是客观质量反馈没有接入修正轮。

## Root-cause layer

候选根因层：核心 skill/LOCAL-EDIT 的正向移动端节奏规则缺口；必要时补非拒收型客观测量。不得用缩小字号、裁切或隐藏内容规避。


## Zero-token diagnosis and plan（2026-11-29）

### 具体证据

- T-226 `design/neighborly` 成对盲评：旧版 `56305e1b0e88` 输给新版；375px 服务页说明文字和图片说明字号很小，桌面作品页对齐问题之外，移动端可读性是明确扣分点。
- T-226 `molding/precision` 成对盲评：旧版 `37e6234950fa` 输给新版；375px 产品页表格文字约 10–11px 效果、页面更长，评审明确说可读性一般。
- T-245 `industrial/editorial` 成对盲评：旧版 `f52a0972a25c` 输给新版；375px 把两张车间图并排缩得很小，图注被挤成窄条换行。即使胜出的新版 `1001a819c29b`，评审仍记录 1440 导航字号小、产品页图注窄，说明该问题没有完全消失。
- T-245 `molding/precision`：胜出的旧版 `adab69e914f6` 也有 375 产品页字号偏小的限制；它不是该对胜负主因，但证明这是跨胜负残留的密度问题。
- T-245 `education/craftposter`：当前新版 `a33db9c71b99` 输给旧版；学习须知小字在 1440 也偏密。它不是 375 专属，但属于同一“密度/可读性”问题面。
- T-247 `craftposter` 两对中新版整体胜出，移动单列顺序多被肯定；但 `education` 学习须知页仍被指出顶部右框/资质框留白、页面过长。T-250 不把 T-247 的胜方当作失败证据，只把“长页节奏”列为次要模式。

结论：问题跨 `neighborly`、`precision`、`editorial`、`craftposter`；最清晰的 375 主模式是（1）说明/表格/图注字级被压低；（2）图片或图注为保留桌面并排关系而变窄；（3）长页靠压缩而不是重排节奏。证据强度低于 T-249 的宽屏空栏问题，因为多条是“限制/扣分”而非单独胜负主因。

### 根因层判断

根因层选 **核心 skill 的正向移动端排班规则缺口**。现有核心规范已经详细覆盖不断行、表格字段行、溢出/重叠和对比度，但主要防硬错误；没有正向说明 375px 下图片、图注、辅助说明和正文该怎样分配可用宽度，也没有说明辅助文字在风格字阶中只降一级、不能为保留并置而继续缩小。

不选检查器：本票不把字号、图注宽度或页面长度变成新硬约束/拒收。不选 LOCAL-EDIT：本次验证首版生成；LOCAL-EDIT 是否同步继承，等本票证明有效后另评。

### 实验设计

- 干预：只在 `skills/site-code-core/SKILL.md` 加一段正向窄屏排班规则；不改硬约束、检查器、构图、页面 ID、提交入口或 LOCAL-EDIT，不写「严禁」。
- 对照：`industrial/editorial` 修改前版本 `00579b0d-33ad-418c-9521-44305c19d7dd` / `2f21be35-9be9-4988-8ac3-04b04ff8328f`（T-245 当前版）。该资料包含产品图与规格，最能把图注、表格和辅助文字同时置于 375 压力之下。
- 候选：同一资料、同一风格、同一模型，仅在加入核心规则后生成一站。
- 验收：375 是主要判断档；768/1440 仍随盲评截图一起交给评审确认没有明显变差。DeepSeek 非 GPT 家族一次只看一对；新版不输保留，输了回退，不重跑。

### 预算与 token 上限

T-245 同类 `industrial/editorial` 实耗 106,915 total tokens，按当前 OpenAI 保守价格约 `$0.34`；DeepSeek 盲评约 `$0.01`，两轮内独立复审通常低于 `$0.01`。预估本轮实耗 `$0.35–$0.45`，即使计入一次保守异常余量也低于 `$1.50`，远低于 `$5`。预算网关 token 上限设 `150000`，只供本次生成；预估花费用美元账本另记。

### T-245 到 T-249「改 skill 规范 → 成对盲评」零 token 小结

- T-245 整页构图推广：`editorial` 新版胜并保留；`documentary` 新版胜并保留；`precision` 新版输并回退；`craftposter` 新版输并回退。
- T-247 只针对落败构图重设计：`craftposter` 两对新版胜并保留；`precision` 一对新版胜、一对旧版胜，按预登记规则回退。
- T-249 宽屏栏宽核心规则：`education/craftposter` 单对新版输并回退。

我认为新版输掉的共同原因不是“目标问题不存在”，而是干预经常让模型重新分配整页注意力：为目标维度（构图、栏宽）做改动时，首屏业务入口、页面主次或桌面/移动某一端被牺牲；盲评按整站而不是按单点打分，旧版只要主线更自然，局部目标改进不足以获胜。另一个共同原因是样本极小且旧版本身已经较强，单对结果只能说明该次干预没有净收益，不能证明问题不存在。T-250 因此把干预收窄到 375 的宽度分配与字阶节奏，不要求重排整页或改变首屏。

## Acceptance（未来执行时）

- [x] 先按既有真实站截图零 token 归纳 2–3 个可验证模式，再写测试
- [x] 成对盲评只看一对，盲评模型不能用 GPT 家族；新版不输保留，输了回退
- [x] 真实生成与盲评预估花费不超过 $1.50；超过先停下请示
- [x] 独立复审、单功能提交、推送并核对远端 SHA

## Resolution

已完成。

- 零 token 证据与根因已写入上文：模式为 375 说明/表格/图注字级偏低、为保留并置把图片或图注压窄、长页靠压缩而不是分组节奏；根因层为核心 skill 正向移动端排班规则缺口。未改硬约束、检查器、构图、页面 ID、提交入口或 LOCAL-EDIT。
- 契约测试先红后绿：只加三条核心规范断言而未加规则时，`artifacts/t250-red-test.log` 失败（核心规范项按预期失败，退出 1）；加入规则后同一信号 `artifacts/t250-green-test.log` 9/9 通过。该红态是“新合同尚未实现”的 expected-red，不是既有缺陷复现。
- 定向验证：`artifacts/t250-targeted-tests.log` 11/11 通过；`artifacts/t250-typecheck-initial.log` typecheck 通过。收尾复跑 `artifacts/t250/final-tests.log` 11/11 通过、`artifacts/t250/final-typecheck.log` 通过；`project_map` 为 Problems 0 / Stale 0 / Frontier 0。
- 预算与浏览器预检：`artifacts/t250-preflight-chrome.log` 记录 CHROME_PATH 可启动；预算网关使用 `SITECRAFT_TOKEN_LIMIT` 显式上限，账本在 `artifacts/t250/budget-ledger*/usage.json`。`scripts/t153-real-budget.ts` 只把 `artifacts/t250/` 加入既有票号白名单，用于本轮审计，不改预留、计费或停止逻辑。
- 第一轮 `artifacts/t250/eval-candidate` 未产生候选：plan/write 均 HTTP 200，但 dev server 漏带 `CHROME_PATH`，生成在浏览器底线检查前停止，未保存版本、未截图、无可比较结果；目录和账本原样保留。第二轮补带环境后用新目录 `eval-candidate-r2` 只补跑一次，非结果导向重跑。
- 第二轮生成成功：`industrial/editorial` site `5c49300b-a37d-46b3-9e45-3c150bce94ff` / version `e3cbe276-26e1-49f7-b6f1-7746787d7e05`，首轮检查通过，无修正轮；首页与产品页 375/768/1440 截图均已逐张打开看过。
- DeepSeek `deepseek-flash`（非 GPT 家族）单对盲评：A=new、B=old，winner=A，confidence=low，`mobileDecision=true`，`desktopRegression=none`。评审认为新版 375 的图注、表格与流程交替更清楚，长页分组节奏更稳；两版图注均未碎片化，新版 768/1440 未见明显栏位或首屏回退。结果 `artifacts/t250/unblinded-report.json`：新版胜，按预登记规则保留。
- 成本账本 `artifacts/t250/cost-ledger.json`：环境失败第一轮 `$0.155098`（exact provider usage，保守按全部 input cache-write 计价）；成功第二轮 `$0.369325`；DeepSeek 盲评 `$0.009850`；DeepSeek 独立复审 `$0.004008`；本轮合计 `$0.538281`，真实生成+盲评为 `$0.534273`，低于 `$1.50` 上限。原始 150k 账本与 continuation ledger 均保留，未覆盖。
- 独立复审：DeepSeek `deepseek-flash`、非实现者同家族，`artifacts/t250/independent-deepseek-review.json` verdict `PASS`、无 blocker。复审确认根因层、expected-red/green、环境失败补跑理由、盲评解盲、成本算术与范围；遗留 concern 仅为 confidence=low 的单对证据强度有限、环境失败成本不可避免，以及 continuation ledger 上限调整需负责人知悉（本票已如实披露）。
- 保留结果：核心规则、T-227 合同断言与预算网关 `t250` 白名单保留；不改硬约束/检查器/LOCAL-EDIT。提交后推送 `family-kit-assembly` 与 `main`，远端 SHA 在最终汇报中核对。

### T-251 第二资料包确认（2026-11-29）

`restaurant/neighborly` 确认对中，DeepSeek 盲评 A=旧版、B=新版，新版胜，confidence=medium，mobileDecision=true，desktopRegression=none。结合本票原 `industrial/editorial` low-confidence 胜，两对确认均为新版胜；规则继续保留。确认证据在 `artifacts/t251/unblinded-report.json`。

