---
id: T-251
title: 移动端可读密度第二资料包确认
type: task
status: closed
blocked_by: [T-250]
claimed_by: Devin
supersedes:
---

## Problem

T-250 的移动端可读密度与图注节奏规则只靠 `industrial/editorial` 一对低置信盲评保留。负责人要求用一个没用过的、行业与资料格式都不同的资料包补一对确认样本，避免把单次低置信结果当成稳定结论。

## Pre-registered experiment

- 对照组合：`restaurant/neighborly`，quick 档生成首页与菜单两页。行业（餐饮）与资料格式（菜品、价目、到店须知）不同于 T-250 的工业规格资料；本轮未在 T-245～T-250 的成对盲评中使用过该组合。
- 旧版：临时移除 T-250 在核心 skill 中新增的窄屏媒体/图注排班段后生成一站；生成完成后立即恢复。除该段外不改任何规则、检查器、构图或资料。
- 新版：恢复完整 T-250 规则后，用同一资料、同一风格、同一滑杆、同一模型生成一站。
- 盲评：DeepSeek 非 GPT 家族，一次只看这一对；375 为主要验收档，同时核对 768/1440 是否回退。
- 预登记结果处理：新版赢或打平就保留 T-250 规则；新版输，就与上一对合计为一胜一负，按 precision 先例回退 T-250 的核心规则与对应测试断言。只补这一对，不再加跑；不为让新版赢而重跑。
- 若发生无候选/无版本/无截图的环境或 harness 失败，原样保留证据并停下汇报，不把技术失败当作盲评结果。

## Cost estimate

T-250 `industrial/editorial` 成功生成实耗 117,442 total tokens、保守估算 `$0.369325`。餐饮 quick 两页预计同级或略低；两轮生成加一次 DeepSeek 盲评预估 `$0.75–$0.95`，复审后仍低于 `$5`，新增总额远低于剩余额度。预算网关使用显式 `SITECRAFT_TOKEN_LIMIT`，开跑前自检 `CHROME_PATH` 与服务环境。

## Acceptance

- [x] 开跑前写明结果处理规则（已预登记在本票）
- [x] 旧版与新版各生成一站，盲评一次一对且不用 GPT 家族
- [x] 按预登记规则保留或回退，不重跑
- [x] 独立复审、单功能提交、推送并核对远端 SHA

## Resolution

closed。T-250 规则保留。

### 第一次新版尝试：BLOCKED，未形成比较结果

- 旧版生成成功：`artifacts/t251/eval-old/private/round.json`，site `15bf5638-71e4-4bbc-9358-86f5449aa36b`，version `b76defd2-33cc-4b4e-b9e1-8bab00408b03`，页面为 `home`、`menu`；模型调用为 plan 13,455、write 20,670、facts 79,179 total tokens。
- 第一次新版生成未产生候选：`artifacts/t251/eval-new/private/round.json` 记录 `blocked`，site `86015786-c31f-493d-b8ea-b2487f92188b`，无 version、无页面截图；唯一 plan 调用 301,414ms 后中止，`usage=null`。这不是盲评失败，不能按“新版输”处理。
- 环境预检已做：`artifacts/t251/preflight-chrome.log` 显示 `chrome-ready`；dev server 与预算网关均已收到 `CHROME_PATH`/显式 token limit，失败不是 T-249 那类漏传浏览器路径。

### Plan 超时零 token 证据（2026-11-29）

- 扫描 `.sitecraft-data/code-sites` 去重后的 179 次 plan 调用，证据表在 `artifacts/t251/sitecraft-plan-task-evidence.json`；172 次成功、7 次非成功。
- 成功 plan 没有一次达到 100 秒：最大 45.780 秒，p90 约 20.678 秒；成功输入最大 14,820 prompt tokens，推理 token 最大 299。
- 300 秒整超时已有 3 次：2026-11-26 `darkroom`（早于 T-249/T-250）、T-249 `education/craftposter`、T-251 `restaurant/neighborly` 新版；另有 4 次 plan 在 5–104 秒收到 502。
- T-249 同一新版规则第一次超时、第二次同输入成功 15.451 秒；T-250 新规则在 industrial/editorial 连续两次约 12 秒成功。因此证据不支持“新规则稳定导致 plan 变慢”。
- T-251 旧版 restaurant/neighborly plan 为 10.813 秒、12,731 prompt tokens、110 reasoning tokens；第一次新版超时无 usage，不能证明推理变多。预算估算输入上限旧版 36,739、新版 37,206，差 467，输入只小幅增加。
- 结论：既不是 T-250 规则造成的稳定回归，也不是旧版正常 plan 经常接近 300 秒；问题是早于 T-250 已出现的间歇性上游/传输无响应。按产品问题开 T-252 修超时策略。

### 确认结果（2026-11-29，T-252 修复后一次重试）

- T-252 修复后只重试新版一次；生成成功：site `70f6df6f-d6ee-42f4-9ecd-75bf635129fd`，version `06344768-ec9c-4842-9018-b946c484039b`，页面 `home`、`menu`。plan 10.913 秒、13,600 total tokens、32 reasoning tokens，再次说明此前 300 秒超时不是稳定慢 plan。
- 旧版复用本轮已保存候选，不重新生成；它是在同一资料、风格、滑杆、模型下临时移除 T-250 规则得到的版本 `b76defd2-33cc-4b4e-b9e1-8bab00408b03`。
- DeepSeek 单对盲评：A=旧版、B=新版；winner=B（新版），confidence=medium，mobileDecision=true，desktopRegression=none。完整报告在 `artifacts/t251/unblinded-report.json`。
- 按预登记规则保留 T-250。结合 T-250 首对 low-confidence 胜与本确认对 medium-confidence 胜，目前两对均为新版胜；未触发 precision 式一胜一负回退。
- 375/768/1440 对照拼图已逐张打开检查：新版 375 分组、行距和说明可读性更好，页面更长但未隐藏说明；768/1440 双栏和页脚信息稳定，无可见桌面回退。
- 第一次无候选证据继续保留在 `artifacts/t251/eval-new`；成功重试在 `artifacts/t251/eval-new-r2`。未连续重跑。
- 花费账本在 `artifacts/t251/cost-ledger.json`；DeepSeek 独立复审与 T-252 合并进行，PASS、无 blocker。
