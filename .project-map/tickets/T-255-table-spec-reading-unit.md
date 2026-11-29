---
id: T-255
title: 规格价目对照资料的组内承载形式
type: build
status: closed
blocked_by: []
claimed_by: Devin
supersedes:
---

## Problem

T-253 处理“组内信息密度/层级”后一胜一负，证明宽泛层级提示不稳定。T-248 中下一个仍未处理且更具体的问题是“表格/规格/价目的组织与可读性”：工业规格、设备、价目、课费在多位评审中反复成为胜负关键；排成结构清楚的主对照表或主字段组时显著加分，排平、挤在半宽或条件脱离所属条目时扣分。它与 T-249 的宽屏空栏不同，不要求重排整页，也不要求扩大或缩小首屏。

## Root-cause layer

根因层：核心 skill 的正向表格/字段组选择规则缺口。现有规范详细规定窄屏字段行、表格语义和条件归属，但没有正向说明在大纲既定区块内，什么时候用主对照表、什么时候按事项分字段组，以及价格/规格/时间/限制如何留在所属条目主层。

不选检查器：不新增拒收或测量。不选整页构图：吸取 T-249/T-253 经验，只顺着主线做局部承载形式与密度，不重排首屏或整页。

## Pre-registered experiment

- 干预：只在 `skills/site-code-core/SKILL.md` 增加一段正向“对照资料承载形式”规则，并加契约测试；不用「严禁」类补丁措辞。
- 两对样本：`metrology/precision`（计量校准，旧网页整理稿，量程/条件表）与 `luthiery/craftposter`（提琴修复，口述资料，价目/工时/限制）。行业、资料格式、风格均不同。
- 每对用同一资料、同一风格、同一滑杆、同一模型生成旧版（无本票新增段）与新版（有本票新增段）；旧版通过临时移除新增段生成，生成后立即恢复。
- 盲评：DeepSeek 非 GPT 家族，使用 T-254 修复后的隔离 runner，每次只看一对；375/768/1440 都提供，重点判断规格/价目/条件的组织与可读性，同时检查首屏或整页主线是否回退。
- 合计规则：两胜或一胜一平保留；一胜一负按 precision 先例回退；两负直接回退。盲评前明确边界：两平、一平一负或任何未达到“至少一胜且无负”的组合都不构成保留证据，按回退处理。不为让新版赢而重跑。
- 若 plan 在 120 秒按新策略超时，或无候选/无版本/无截图，保留证据并停下汇报；不把技术失败当作盲评结果。盲评技术失败按 T-254 runner 的隔离重试规则处理，只有完整有效 JSON 才能作为结果。

## Budget

T-253 四次 quick 生成合计 187,832 total tokens、保守 `$0.633297`。本票四次生成预估 `$0.65–$1.00`，两次盲评与复审通常低于 `$0.05`，合计低于 `$1.10`，远低于 `$5`。预算网关使用显式 `SITECRAFT_TOKEN_LIMIT=500000`。

## Acceptance

- [x] 开跑前自检 `CHROME_PATH`、预算网关与 `SITECRAFT_TOKEN_LIMIT`
- [x] 契约测试先红后绿；回退新增规则后测试失败
- [x] 两对样本各自真实生成旧/新版，并用 T-254 runner 做 DeepSeek 隔离单对盲评
- [x] 按两对合计预登记规则保留或回退，不重跑
- [x] typecheck 与定向测试通过
- [x] 独立复审、单功能提交、推送并核对远端 SHA

## Resolution

closed。结果为一胜一负，按预登记规则回退；实现无残留。

- 环境预检通过：`artifacts/t255/preflight-chrome.log` 为 `chrome-ready`；预算网关 limit 500000、dev server 与浏览器路径均正常。
- 契约测试先红后绿：`red-test.log` 8 pass / 1 fail；实现后 `green-test.log` 9/9；临时移除新增规则的反证 `reverse-test.log` 8 pass / 1 fail；恢复后 `green-after-reverse.log` 9/9。
- 旧版两站均生成成功：metrology version `d953e237-2df3-4f4c-a98a-4d140faa5f87`，luthiery version `d6caab46-cdc7-478c-92ed-d96e69af6347`。
- 新版 metrology 生成成功：version `bc4ca485-a7fb-4102-b8a3-38791cc0ccb9`。
- 新版 luthiery 唯一 plan 调用在 120,005ms 按 T-252 策略超时，`httpStatus=null`、`usage=null`，无候选、无版本、无截图；证据在 `artifacts/t255/eval-new-luthiery/private/round.json`。按预登记规则未重试、未盲评，也不把技术失败当作新版落败。
- 因两对样本不完整，实验未产生保留/回退结论。为避免未验证实验留在主工作树，新增核心规则、契约断言和 `t255` 预算白名单已恢复到 HEAD；可恢复副本保存在 `artifacts/t255/new-core-skill.md`、`artifacts/t255/t227-with-t255-assertions.test.ts`、`artifacts/t255/t153-with-t255-whitelist.ts`。是否允许技术补跑由负责人决定。
### 四次 plan 超时零 token 核对（2026-11-29）

| 事件 | 票/场景 | 新旧版 | 风格/资料包 | 超时 plan 输入 token | 同资料另一侧 plan |
| --- | --- | --- | --- | --- | --- |
| 2026-11-26 darkroom | T-235 普通评估生成，早于本轮实验规则 | 非新旧对照 | `packaging/darkroom` | usage=null，exact unknown | 同包后续成功 plan 16.367s/12,124 prompt tokens，后续另有 21.109s/12,321 与 14.728s/13,549 |
| T-249 第一次 | 宽屏栏宽实验 | 新版 | `education/craftposter` | usage=null；上层输入上限估算 19,377，非 exact | 旧版 15.399s/12,789；同新版补跑 15.451s/12,930，新旧 exact 差 141（约 1.1%） |
| T-251 第一次 | 移动端密度确认 | 新版 | `restaurant/neighborly` | usage=null；inputUpper 37,206 | 旧版 10.813s/12,731；同新版补跑 10.913s/12,911；inputUpper 差 467（约 1.3%），exact 差 180（约 1.4%） |
| T-255 第一次 | 对照资料承载实验 | 新版 | `luthiery/craftposter` | usage=null；inputUpper 31,648 | 旧版 11.548s/10,619；旧版 inputUpper 31,244，新旧 inputUpper 差 404（约 1.3%） |

结论：四次中三次落在实验新版，但不是稳定的新规则慢 plan：T-249/T-251 同一新版输入补跑都在约 11–15 秒成功；darkroom 超时早于这些实验规则；可比较的新旧输入差只有约 1.1–1.4%，不构成“明显更大”。证据更符合 T-252 已确认的间歇性上游/传输无响应。按负责人规则，只允许补跑 `luthiery/craftposter` 新版一次；若再次 120 秒超时，T-255 回退，不再重试。

- 花费账本在 `artifacts/t255/cost-ledger.json`：三次成功生成 `$0.474388`，超时保守估算 `$0.399120`，合计 `$0.873508`。



### 补跑与最终盲评（2026-11-29）

按四次超时核对结论，只补跑 `luthiery/craftposter` 新版一次：生成成功，version `7c3a6465-909f-450f-8d23-515bd99436b9`；plan 12.584 秒、10,765 prompt tokens、126 reasoning tokens。第一次超时证据保留在 `eval-new-luthiery`，成功补跑在 `eval-new-luthiery-r2`。

DeepSeek 非 GPT 家族盲评使用 T-254 runner，`reasoning_effort=low`、`max_tokens=12288`；两对均首次 `finish=stop` 返回完整 JSON，无失败轮、无技术重跑。A/B 解盲：metrology A=旧版/B=新版，luthiery A=旧版/B=新版。

- `metrology/precision`：winner=A，即旧版胜；confidence=medium，`tableDecision=true`，`mainlineRegression=none`。理由：旧版把三项设备能力放进带表题的同一分组表，设备名作行头，规格、量程、限制与字段紧邻，三档阅读关系较稳；新版顶部三项设备仅作横排列头、正文再分块，逐项对照的完整行列感较弱。
- `luthiery/craftposter`：winner=B，即新版胜；confidence=high，`tableDecision=true`，`mainlineRegression=none`。理由：新版把换弓毛做成带表题、行头与完整行列的价目表，并把开板修复按伤情、排期、收费确认分字段组；旧版同类价格和条件多嵌在列表或段落中，逐项比较和条件对照较弱。

合计一胜一负，未达到“至少一胜且无负”的保留边界，按预登记 precision 先例回退。核心 skill、T-227 断言和 `t255` 预算白名单已恢复到 HEAD；`git diff` 为空，无实现残留。临时实现副本仅保留在 `artifacts/t255/` 作为审计材料。回退后 T-227/T-245 定向 11/11 通过，typecheck 通过。DeepSeek 独立复审 PASS、无 blocker；非阻断意见是超时输入只能给保守上限、超时成本是估算值。完整成本账本 `artifacts/t255/cost-ledger.json` 合计 `$1.071423`，其中本轮汇报前已计 `$0.873508`，本次补跑/盲评/复审新增 `$0.197915`。
