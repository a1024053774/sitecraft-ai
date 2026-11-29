---
id: T-247
title: 重新设计 precision 与 craftposter 整页构图并跨家族盲评
type: build
status: closed
blocked_by: [T-245, T-246]
claimed_by: Devin
supersedes:
---

## What to build

frontier 为空后按负责人 2026-11-29 指示，只针对 T-245 阶段 7 已归纳的构图落败问题，重新设计 `precision` 与 `craftposter` 的整页构图；不顺手改其他风格、不改视觉底线、不改页面 ID/提交入口，也不加「严禁」类补丁规则。`indexgrid` 仍保持 pending，不重启。

1. **零 token 配方改造**：为 `precision` 与 `craftposter` 补回 `## 整页构图`，每套 3 种；只处理以下已证实构图问题：
   - `precision`：上一版把公司简介与沿革过度分流，首页只剩左白右深分栏卡片、缺少工厂自述感；生产页设备表与加工流程在 1440px 只占半宽、右侧大片空白。
   - `craftposter`：上一版入口与课堂流程顺序不像教室自己写的；三科账格过匀；课程页 1440px 左栏大片空白。学习须知小字偏密是构图无关细节，本票不把它当主要目标，也不为其另写禁令。
   - 保留两种风格原有识别特征、色彩/字体/页头合同与 T-237 列表合同；不修改缩略图。
2. **真实生成（4 站，不反复重跑）**：站点生成模型用 `gpt-6.2-sol`。每种风格各在 1 个旧资料包与 1 个新资料包生成一站：`molding/precision`、`metrology/precision`、`education/craftposter`、`luthiery/craftposter`。每项只按当前配方跑一次；schema/底线失败如实记录，不为让新版赢而反复重跑。
3. **跨家族隔离成对盲评**：旧版基线沿用 T-245 方案 A 的同公司同风格旧站；新资料包没有同公司旧版时，以同一资料包在回退后旧配方下生成的对照站为旧版（同属本轮控制变量，如实记录）。盲评模型必须是非 GPT 家族（优先 Claude）；每次只看一对，匿名化候选，评审实例不得读评审包外文件。新版不输才保留，输了就回退并写清原因。
4. **结构统计**：最后用 `scripts/diagnose-site-structure.ts` 的 T-239 口径，只统计实际保留新构图的风格在现有真实站上的结果，写明站点数、跨公司配对数、plan/HTML 类型/复合签名相似度和构图分布；样本少直接写明。
5. **DeepSeek 最小探针**：用 `submit_fact_review` 的顶层 `$defs`/`$ref` schema 发一个最小真实请求，确认 DeepSeek 接受该格式；结果写入 `deploy/docker/README.md` 前置条件。不要部署，不动 `D:\sitecraft-ai`。

## Budget and cost contract

- 本轮新增授权为约 20 美元；累计总预算约 29 美元（其中 T-245 前已花约 9 美元）。
- 每次汇报写「本轮新增 / 截至目前新增 / 累计」三个花费数；新增接近 20 美元即停下询问。
- `gpt-6.2-sol` 按 OpenAI 官方标准短上下文价格核算：普通输入 $2/1M、缓存读 $0.1/1M、30m 缓存写 $2.5/1M、输出 $10/1M；usage 的 input_tokens 含缓存读与缓存写，普通输入须扣除两者。
- Claude 盲评按 CLI 返回的 `total_cost_usd` 实记；DeepSeek 探针按官方当期 cache miss/input 与 output 价格估算并保留 usage。

## Acceptance

- [x] 配方测试先红后绿；typecheck 与相关定向测试通过
- [x] 4 个计划内生成尝试完成或如实失败，预算账本完整、无 in-flight 调用
- [x] 非 GPT 家族隔离成对盲评完成，每次一对；评审审计证明未越权读取
- [x] `precision` 与 `craftposter` 按「新版不输保留，输了回退」处置，原因写清
- [x] T-239 口径只统计实际保留新构图的风格，写明样本数
- [x] DeepSeek `$defs` 最小探针结果写入 `deploy/docker/README.md` 前置条件
- [x] 独立复审模型与实现者不同；通过后单功能提交，推送 `family-kit-assembly` 与 `main` 并核对远端 SHA

### 执行记录（2026-11-29）

- 配方测试已先红后绿：未加构图前定向文件失败；加入两种风格各 3 个构图后，`node --test tests/t245-all-styles-compositions.test.ts` 两项通过。工作树中的新配方暂存于 `artifacts/t247/precision-new-skill.md` 与 `artifacts/t247/craftposter-new-skill.md`；为生成新资料包旧版对照，运行时 skill 文件暂时恢复到 HEAD 旧配方，baseline r3 完成后必须恢复新配方再生成候选。
- DeepSeek 探针完成：生产同形状严格函数请求接受顶层 `$defs`/`$ref`，HTTP 200、`finish_reason=tool_calls`、唯一调用 `submit_fact_review`，usage 573/370/943；已写入 `deploy/docker/README.md` 前置条件。一次非生产形状的 forced `tool_choice` 预探针因 thinking mode 拒绝，未作为 schema 结论。
- 非 GPT 盲评路径：Claude CLI 代理 `api.luckye.online` 当前 TLS 不可达，`agy` 的 Gemini/Claude 均 403（location）；改用 DeepSeek `deepseek-flash` 视觉 API。它非 GPT 家族，符合跨家族要求；每次 API 请求只放一对候选截图，不让评审进程接触文件系统。
- 基线 harness 事故：r1 因 dev server 未带 `CHROME_PATH`、r2 因旧 dev server 未杀死导致同样错误及一次 EPERM，两轮只产生 unusable control，共 84,728 tokens（保守上限约 $0.290192，含 DeepSeek 探针）；这不是模型构图胜负证据，已修复为单一带 Chrome 的 dev server 后只补跑 control，不作为「为赢而重跑」。
- 盲评汇总规则（在看到结果前登记）：按风格分别判定。该风格两对中只要有一对 reviewer 明确选择旧版且 `compositionDecision=true`，即视为新版落败并回退该风格全部构图；两对均为新版胜或 tie 才保留。tie 不算输；若胜负被 reviewer 归因于非构图细节，也按 tie 处理但记录限制。评审请求失败或输出不可解析则该票 BLOCKED，不为得到想要结果而换题反复评审。
- baseline r3 已成功生成两个新资料包旧配方对照：`luthiery/craftposter`（home、repair）与 `metrology/precision`（home、calibration-items、submission-guide）。随后已恢复新构图配方，并以 `--only molding/precision,metrology/precision,education/craftposter,luthiery/craftposter` 启动 `artifacts/t247/eval-candidates`；首个 molding/precision 方案选中 `precision-factory-brief`。
- 候选生成完成：4/4 generated。`molding/precision`→`precision-factory-brief`；`metrology/precision`→`precision-factory-brief`；`education/craftposter`→`craftposter-class-counter`；`luthiery/craftposter`→`craftposter-ticket-ledger`。eval 的 mixed/company/diversity 审包齐备，round 仍标 INCOMPLETE 仅因外部真实公司对照站截图断言（与本票构图对比无关）。`npm run typecheck` 通过，T-227/T-245 定向测试 11/11 通过。
- 盲评进度：DeepSeek vision 每次 API 请求只含一对。首轮 3/4 成功；`precision-oldpack-molding` 因整页 PNG 高超过 DeepSeek 4096px 上限 HTTP 400，未产生任何评审判断。已登记为 harness 尺寸错误，改用 3000px 高、160px 重叠的竖向切片只补跑该失败 pair；这不是因胜负结果重跑。
- 成本账本：`artifacts/t247/cost-ledger.json`。当前账本口径为 OpenAI 输入全按最高的 30m 缓存写 $2.5/M 的保守上限（无 cache 明细时不会低估普通输入、缓存读或缓存写）、输出 $10/M；T-245 已按 cache 明细精确折算 $1.878294。

## Resolution

已完成。最终花费（保守上限）：本轮新增 $2.028415 / 截至目前新增 $3.906709 / 累计约 $12.906709。

### 结果

- `craftposter` 保留新整页构图：两对均为新版胜且 `compositionDecision=true`。`education` 旧资料包 pair 中，评审认为新版首屏直接服务选课、桌面左右栏填充更有效、课程页信息密度与主次更稳，但优势非压倒性；`luthiery` 新资料包 pair 中，新版首页主辅栏与接修入口顺序更自然，修复页价目主栏加开板侧栏层级更连贯。
- `precision` 再次回退新整页构图：`molding` 旧资料包 pair 新版胜（工厂自述、产能锚点、生产/质检宽度利用更好）；但 `metrology` 新资料包 pair 旧版胜（全宽深色首屏主线更清晰、内页两栏宽屏利用更充分，新版首页范围卡与项目总览重复、首屏重心分散）。按预登记规则，一对明确旧版构图胜即回退该风格全部构图。`precision` 仍是原有 ready 视觉风格，只是不接整页构图章节。
- `indexgrid` 未触碰，仍 pending。

### 生成与盲评证据

- baseline controls：新资料包旧配方对照在 `artifacts/t247/eval-baseline-newpacks-r3` 生成 2/2；旧资料包对照复用 T-226 `molding/precision`（`cbb8dd7e` / `de875f7c`）与 T-235 `education/craftposter`（`8c3225b7` / `3c0a3f25`），两侧均为 `gpt-6.2-sol` 生成。
- 候选：`artifacts/t247/eval-candidates` 4/4 generated。`molding/precision`→`precision-factory-brief`（site `1fcaaecd`, version `de3c6b44`）；`metrology/precision`→`precision-factory-brief`（site `518b7114`, version `2a9a9de9`）；`education/craftposter`→`craftposter-class-counter`（site `25c370ff`, version `6a64f78f`）；`luthiery/craftposter`→`craftposter-ticket-ledger`（site `b5593d57`, version `430dd94c`）。eval 的 mixed/company/diversity 审包齐备；round 标 INCOMPLETE 仅因外部真实公司对照站截图断言，与本票成对盲评无关。
- 盲评：DeepSeek `deepseek-flash` 视觉 API，非 GPT 家族。每次请求只含一对候选，候选仅标 A/B；评审没有文件系统访问权。结果与 unblind 映射在 `artifacts/t247/blind-results.json`、`artifacts/t247/unblinded-report.json`。
- harness 说明：`precision-oldpack-molding` 首次请求因整页 PNG 高超 DeepSeek 4096px 上限被 HTTP 400 拒绝，未产生评审判断；只把同一 pair 以 3000px 高、160px 重叠竖切片补送一次。这不是因胜负结果重跑。其他三对首轮成功。
- r1/r2 baseline harness 事故（dev server 未带/未生效 `CHROME_PATH` 与旧 server 未杀死）只产生 unusable control，没有用于胜负；r3 才是新资料包旧配方对照。

### 验证与统计

- 配方定向先红后绿；precision 回退决策也先写反证并确认失败，再回退后转绿。`npm run typecheck` 通过；`tests/t245-all-styles-compositions.test.ts` 与 `tests/t227-style-recipes.test.ts` 合计 11/11 通过。
- T-239 口径只统计实际保留整页构图的风格：`darkroom`、`neighborly`、`editorial`、`documentary`、`craftposter` 共 7 个现有真实站，跨公司 19 对；`plan` 类型相似度 `36.9%`、首页 HTML 类型相似度 `49.1%`、复合签名相似度 `16.2%`；7 种构图各 1 次。样本仍小，只作当前状态记录。证据：`artifacts/t247/final-structure-retained/structure-diagnosis.json`。
- DeepSeek 探针通过并写入 `deploy/docker/README.md`：生产同形状严格函数接受顶层 `$defs`/`$ref`，HTTP 200、`finish_reason=tool_calls`、唯一调用 `submit_fact_review`，usage 573/370/943；证据 `artifacts/t247/deepseek-schema-probe-result.json`。未部署，未触碰 `D:\sitecraft-ai`。


### 独立复审首轮 FAIL 后的补强

- precision 最终状态证据：配方文件已恢复为 HEAD 原文，工作树不再有 `skills/site-code-precision/SKILL.md` diff；这不是保留残留构图，而是按规则移除新增章节。
- 结构分布明细：7 站/19 对中构图各 1 次，分别为 `darkroom-ledger-matrix`、`darkroom-rail-showcase`、`neighborly-errand-guide`、`editorial-folio-spread`、`documentary-contrast-ledger`、`craftposter-class-counter`、`craftposter-ticket-ledger`；逐站明细在 `artifacts/t247/final-structure-retained/structure-diagnosis.json`。
- 盲评隔离审计：DeepSeek vision API 评审实例无文件系统/工具访问权；每次 HTTP 请求只含一对，候选仅 A/B。逐 pair 请求图片数、切片数、字节数、finishReason 与结果哈希在 `artifacts/t247/blind-audit.json`。
- `precision` 语义补测：auto 模式下 `style-native` 接受且不持久化 composition、foreign compositionId 拒绝；显式 `style=precision` 时 schema 本身不含 composition 字段，foreign ID 属合同外字段且不得持久化。最终测试 11/11、typecheck 通过。
- 文档矛盾已修：mainline 明确 T-245 时点与 T-247 时点；README 明确探针满足下次更新前置条件但本次未部署。

### 成本口径

- OpenAI 生成没有 cache 明细，本轮按输入全部最高 30m cache-write $2.5/M + 输出 $10/M 的保守上限记账，实际可能更低；DeepSeek 按 peak 价格保守记账。
- 当前详细账本：`artifacts/t247/cost-ledger.json`。

### 独立复审结论

DeepSeek `deepseek-flash`（非实现者 GPT 家族）第一轮 FAIL；已按 blocker 补文档口径、precision 状态证据、结构逐站分布、盲评审计与 composition-less precision 边界测试。第二轮 PASS、无 blocker；证据 `artifacts/t247/independent-deepseek-review-r2.json`。复审关切 artifacts 不进 git：这些是本地评估证据目录，按仓库规则本就不提交。
