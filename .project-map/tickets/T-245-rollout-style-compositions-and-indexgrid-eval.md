---
id: T-245
title: 全风格推广整页构图（4 ready + indexgrid）、旧资料包去同质化验证与 indexgrid 复评
type: build
status: closed
blocked_by: [T-240, T-241, T-242]
claimed_by: Devin
supersedes:
---

## What to build

按负责人 2026-11-27（EST）决定，把 `T-240` 验证有效的「风格整页构图（`## 整页构图`）」推广到剩余 4 种 `ready` 风格（`precision`、`documentary`、`editorial`、`craftposter`）及候选风格 `indexgrid`，并在**全部使用 `T-190` 旧模拟资料包（`lib/simulated-packs.ts`）**的基线同口径条件下验证构图机制自身的去同质化效果、完成新旧成对盲评并复评 `indexgrid`：

1. **五套风格配方补齐 `## 整页构图` 与离线红绿测试（零 token，先写配方测试再出网）**：
   - 为 `precision`、`documentary`、`editorial`、`craftposter`、`indexgrid` 各补充 3 种整页构图（明确页头与首屏立住方式、区块取舍、先后顺序、栏数比例与内页分流），与 `darkroom`、`neighborly` 共用同一解析与 `submit_page_plan` 严格枚举机制；
   - 严格保留各风格原有识别特征与已通过盲评的视觉语言（含 `editorial` 的 `T-155` 首个滚动内业务入口前置合同、各风格的 `T-237` 列表圆角/标记合同，以及 `indexgrid` 的 `T-241` 单元格 `border`/`gap` 分隔线合同），不修改任何既有 `public/style-previews/*.webp` 缩略图。
2. **控制变量的旧资料包 6 站真实生成与客观结构对比（`SITECRAFT_TOKEN_LIMIT=750000`）**：
   - 本轮 6 个站点全部使用 `lib/simulated-packs.ts` 旧资料包（与 `64.0%` 历史基线完全同口径）：按优先级从高到低依次跑 `industrial/editorial`、`industrial/indexgrid`、`education/craftposter`、`design/indexgrid`、`molding/precision`、`packaging/documentary`；
   - 用 `scripts/diagnose-site-structure.ts --site-ids` 只统计本轮新生成的旧资料包站点，分别与 `64.0%` 旧基线及 `T-240` 含新资料包结果（`43.9%`）并列对比。
3. **隔离 `claude-sonnet-5-5-high` 成对盲评（方案 A 同公司同风格）与条件处置**：
   - 方案 A 基线：`molding/precision` 对 `T-226` `cbb8dd7e`、`packaging/documentary` 对 `T-190` `fd5a142f`（`deepseek-flash`，跨模型声明见下）、`industrial/editorial` 对 `T-240` `7f8cbbfc`、`education/craftposter` 对 `T-235` `8c3225b7`、`industrial/indexgrid` 对 `T-235` `51cbadf9`、`design/indexgrid` 对 `T-226` `b8e3659b`；
   - 两项方法学边界：① `packaging/documentary` 旧版 `fd5a142f` 由 `deepseek-flash` 生成、新版由 `gpt-6.2-sol` 生成，模型不同，胜负不能完全归因于构图机制；② 跨公司客观结构统计只使用本轮新生成站点，再与 `64.0%` 基线及上一轮新资料包 `43.9%` 对比；
   - 若某一种 `ready` 风格输给旧版，回退该风格的构图改动并写清原因；若 `indexgrid` 通过则升级 `ready`，不过则保持 `pending` 写明原因、不重试。

## 既有测试与夹具改动逐项核查清单（回退 `precision`/`craftposter`/`indexgrid` 后共 11 个改动文件）

在按成对盲评结果回退 `precision`、`craftposter` 与底线失败的 `indexgrid` 之后，原本只测显式 `precision` 的 18 个单测与夹具文件（`tests/fixtures/incremental-enrichment.ts`、`t128`、`t129`、`t130-model-usage`、`t130-run-records`、`t135-plan-contract`、`t135-skeletons`、`t138-dom-scope`、`t138-thinking-mode`、`t138-token-repair`、`t169`、`t173-fact-boundary`、`t173-fact-members`、`t173-repair-scope`、`t181`、`t210`、`t221`、`t223`、`t227`）已全部恢复至 `HEAD` 零改动。当前工作树中保留改动的 11 个测试/脚本文件逐一说明如下：

### 一、仅补充 `submit_page_plan` 模拟返回构图字段或网关目录白名单、未改动任何断言预期值（10 个文件）

1. `scripts/t153-real-budget.ts`（第 60 行）：仅在 `T153_BUDGET_DIR` 允许票号数组末尾追加 `'t245'`，未改动任何预算预留或扣费断言。
2. `scripts/t153-model-fixture.ts`（第 26–30 行）：仅在请求 schema 含 `compositionId` 时按 `style` 补齐模拟 `submit_page_plan` 的 `compositionId`（`editorial`/`documentary`/`neighborly`/`darkroom` 填对应 `<style>-*`，其余填 `'style-native'`）与 `compositionReason`，无断言改动。
3. `scripts/t157-model-fixture.ts`（第 43–46 行）：同上，仅在请求 schema 含 `compositionId` 时补齐模拟 `submit_page_plan` 的构图字段，无断言改动。
4. `scripts/t202-model-fixture.ts`（第 45–48 行）：同上，仅在请求 schema 含 `compositionId` 时补齐模拟 `submit_page_plan` 的构图字段，无断言改动。
5. `tests/t136-session-summary.test.ts`（第 36 行）：仅在假服务端 `先给页面大纲` 展开 `fixture.plan`（`documentary`）时补齐 `compositionId: 'documentary-contrast-ledger'` 与 `compositionReason`，长拒因与会话快照断言预期值零改动。
6. `tests/t153-style-preferences.test.ts`（第 24–27 行）：仅在假服务端 `submit_page_plan` 映射中补充 `editorial`/`documentary`/`darkroom` 对应的 `<style>-*` `compositionId`（无构图风格保持 `'style-native'`），风格列表、滑杆三档与缩略图断言预期值零改动。
7. `tests/t158-general-prompts.test.ts`（第 21–25 行）：仅在请求 schema 含 `compositionId` 时为假服务端 `submit_page_plan` 返回补齐构图字段，通用提示词与翻译协议断言预期值零改动。
8. `tests/t184-style-visual.test.ts`（第 28–34 行）：仅将假服务端 `submit_page_plan` 按请求 schema 是否含 `compositionId` 映射对应 `<style>-*` 或 `'style-native'`，视觉层级与核心规范断言预期值零改动。
9. `tests/t186-narrow-wrapping.test.ts`（第 22–27 行）：同上，仅在假服务端 `submit_page_plan` 补齐构图字段，窄屏断行与表格字段行断言预期值零改动。
10. `tests/t188-condition-scope.test.ts`（第 25–30 行）：同上，仅在假服务端 `submit_page_plan` 补齐构图字段，条件贴邻与局部修改断言预期值零改动。

### 二、修改了断言预期值的唯一测试文件及原因说明（1 个文件）

- **`tests/t240-plan-skeleton-dehomogenization.test.ts`**（共 2 处阶段性断言随 `T-245` 推广 `editorial` 整页构图而更新）：
  1. **原第 39–44 行（移除 tracer-bullet 阶段性冻结断言）**：`T-240` 按 `T-242` 曳光弹要求专门断言 `precision`、`documentary`、`editorial`、`craftposter` 四个风格 `readStyleCompositionIds(untouched)` 必须为空且不含 `## 整页构图`。`T-245` 已为 `editorial`（成对盲评胜出保留）及 `documentary` 引入 `## 整页构图`，故移除该「其余 4 风格必须为空」的曳光弹冻结循环，改由 `tests/t245-all-styles-compositions.test.ts` 精确断言当前启用整页构图与已回退风格的集合。
  2. **原第 127–134 行（`editorial` 显式规划预期由 `undefined` 更新为 `'editorial-masthead-index'`）**：`T-240` 时 `editorial` 尚未加构图，故断言 `editorialRes.plan.composition === undefined`；`T-245` 中 `editorial` 盲评胜出保留 3 种整页构图后，`editorial` 规划必填 `editorial-*` 并持久化 `plan.composition`，故更新预期为 `editorialRes.plan.composition?.id === 'editorial-masthead-index'`（上方 `auto` 模式下 `precision` 误填 `darkroom-ledger-matrix` 拒收及填 `'style-native'` 为 `undefined` 的断言均原样保留）。

## Acceptance

- [x] 先写并跑红测 `tests/t245-all-styles-compositions.test.ts`（保存红测证据 `artifacts/t245/red-test.log`），再为五套风格补整页构图并通过离线单测与 `npm run typecheck`
- [x] 在授权账本（首轮 `750,000`，重连后保守上限 `730,000`）内完成 6 个旧资料包站点真实生成尝试并按负责人裁决处置（`editorial`/`craftposter`/`precision` 与补跑后的 `documentary` 共 4 站零修补通过；`indexgrid` `0/2` 首轮底线拒收保持 `pending` 并移出当前队列；`documentary` 第一次规划阶段重复 `"products"`，按负责人授权只补跑一次后成功）
- [x] `scripts/diagnose-site-structure.ts --site-ids` 完成分口径客观结构统计：①阶段口径 `35.0%`/`6.7%` 提供旧资料包构图机制的方向性证据，但含已回退 `precision`/`craftposter`，不作为最终上线口径；②现有真实站中实际保留构图的 `darkroom`/`neighborly`/`editorial`/`documentary` 共 5 站（跨公司 9 对）：`plan` 相似度 **`31.3%`**、首页 `HTML` 类型相似度 **`41.7%`**、复合签名 **`13.9%`**，5 种构图各 1 次零塌缩；③票据原定的本轮同口径样本在回退后只剩 `editorial`/`documentary` 两站（跨公司 1 对）：`plan` **`0.0%`**、首页 `HTML` 类型 **`50.0%`**、复合签名 **`25.0%`**，两站同为 `product-atlas` 但构图不同；两个最终口径样本都很小，尤其本轮同口径只有 1 对，不能得出独立结论
- [x] 隔离成对盲评完成：① `indexgrid` 双站因均未通过底线存版，按规保持 `pending` 不进盲评不重试；② 前 3 对由独立 `claude-sonnet-5-5-high` 完成并通过宿主 `transcript.jsonl` 审计（`editorial` 新版胜出保留；`precision` 与 `craftposter` 旧版胜出已按规回退配方）；③ `packaging/documentary` 初次补评因旧版 375px 截图底部截断被验收审查判为无效证据，随后用同一无滚动条整页管线重截新旧两侧并由独立只读 Codex 实例重评，新版胜出并按「新版不输」规则保留
- [x] 完成 `SITE_STORE=fs npm run build`、回归测试、独立只读代码/验收审查、单票 commit 与双分支推送；负责人已明确批准本次在 `claude` 非交互认证与第三方端点不可用时以 Codex 替代审查，该批准仅覆盖本次 `documentary` 补评及本轮审查替代，不改变票据原定模型口径或以后票据的默认要求

## Resolution

- **阶段 1（零 token 配方改造与离线红绿验证，2026-11-27 EST）**：
  - 红测日志：`artifacts/t245/red-test.log`（`RED_EXIT=1`）；绿测与离线回归：`artifacts/t245/offline-typecheck.log`、`artifacts/t245/green-test.log`、`artifacts/t245/offline-tests-with-chrome.log`。
- **阶段 2（旧资料包 6 站真实运行与预算账本，总授权 `750,000` token，累计实耗计费 `439,177` token，剩余 `310,823` token）**：
  - 首轮 `artifacts/t245/budget-ledger`（上限 `750,000`）在第 1 次 `submit_page_plan` 遇瞬态 `fetch failed`（已计费 `0` token，`terminal-before-stop.json` 确认 `inFlightCalls: 0`）；扣除保守余量后以 `SITECRAFT_TOKEN_LIMIT=730000` 在 `artifacts/t245/budget-ledger-r2` 执行唯一重连运行，14 次上游调用（`gpt-6.2-sol`，`openai-responses`）全部 `HTTP 200`，累计实耗 `439,177` token，停服前写入 `artifacts/t245/budget-ledger-r2/terminal-before-stop.json`（`inFlightCalls: 0`）：
    1. `industrial/editorial`（站点 `00579b0d-33ad-418c-9521-44305c19d7dd`）：**零修补一次通过**（`106,915` token），选定 `editorial-folio-spread` + `product-atlas`；
    2. `education/craftposter`（站点 `f276843c-17e4-41b1-a21e-15712e3b0591`）：**零修补一次通过**（`104,868` token），选定 `craftposter-guild-ledger` + `application-paths`；
    3. `molding/precision`（站点 `62ee9424-cc6e-4f95-bbc0-5de703545d20`，`v1`: `a5563c22-9b9c-430c-b189-1615b9a33b57`）：**零修补一次通过**（`138,010` token），选定 `precision-split-boundary` + `capability-led`；
    4. `industrial/indexgrid`（站点 `7ca88405-5f5a-42cb-a50a-ee788a21bfb4`）：选定 `indexgrid-matrix-sheet` + `product-atlas`（`38,207` token），首轮写页因矩阵 `<dt>` 使用非完整 sr-only `clip-path`（触发 `T-199`「视觉效果 `clip-path` 对比度无法测量，无法核实效果声明修正的完整影响范围」确定性拒收）及 `home/768`、`home/1440` 文字重叠终止，未存版；
    5. `design/indexgrid`（站点 `120ef479-c13b-4f88-827a-336778825396`）：选定 `indexgrid-directory-columns` + `product-atlas`（`36,362` token），首轮写页因顶置 `01 / 02 / 03` 索引带采用 `<ol>` `decimal-leading-zero` 的 `::marker` 在 `375px` 跨单元格背景无法核实实际叠底（触发 `T-241` 伪元素无法核实修正范围确定性拒收）终止，未存版；按规 `indexgrid` 保持 `pending`、回退配方 `01 / 02 / 03` 改动且不重试；
    6. `packaging/documentary`（站点 `e9db71e1-f67a-42ab-9955-ef00eec5854b`）：`submit_page_plan`（`14,815` token）选定 `documentary-contrast-ledger` + `product-atlas`，但 `pages` 数组末尾重复输出了一次 `{"id":"products",...}`（`[home, products, sampling-ordering, products]`），被本地 `planSchema` 页面唯一性校验拦截（`页面大纲格式不正确，方案未保存。`），未进入写页；按规不自行重发。
- **阶段 3（纯旧资料包客观结构诊断，`artifacts/t245/post-eval-diagnosis/structure-diagnosis.{json,md}`）**：
  - 仅统计本轮新生成的 3 个旧资料包站点（`00579b0d`、`f276843c`、`62ee9424`，分属 3 家不同旧包公司，共 3 对跨公司配对）：
    - **旧资料包 + 新构图机制跨公司 `HTML` 首页区块类型相似度**：**`35.0%` (`0.3500`)**——较 `T-239` 旧资料包基线 **`64.0%` (`0.6401`)** 下降 **`29.0` 个百分点**，且比上一轮 `T-240` 含新资料包结果（**`43.9%`**）还低 **`8.9` 个百分点**，支持相似度下降与整页构图机制相关；但 3 站样本很小，不能单独排除样本差异影响；
    - **跨公司 `plan` 大纲序列相似度**：**`40.0%` (`0.4000`)**（基线 `64.9%`，下降 `24.9` 个百分点；`T-240` 为 `33.3%`）；
    - **跨公司 `HTML` 复合结构签名相似度**：**`6.7%` (`0.0667`)**（基线 `19.8%`，下降 `13.1` 个百分点；`T-240` 为 `11.7%`）；
    - **骨架与构图分布零塌缩**：3 个成站分占 3 张不同骨架卡（`product-atlas`、`application-paths`、`capability-led`）与 3 种不同整页构图，且全部去除首页「沿革 + 动态」固定垫底；连同未成站的 3 次规划，6 次旧资料包规划共选出 **6 种互不相同的整页构图**。
- **阶段 4（隔离 `claude-sonnet-5-5-high` 方案 A 成对盲评与回退处置，`artifacts/t245/blind-paired-audit.json`、`artifacts/t245/unblinded-paired-report.json`）**：
  - 独立临时目录无项目绑定会话 `141b7228-46af-4b0c-9cc9-a50e4a99c43c`（`claude-sonnet-5-5-high`），宿主 `transcript.jsonl` 审计通过：`outsideAccessesCount = 0`、`uniquePngsReadCount = 36/36`、`missingPngs = []`、`maxSamplesPerTurn = 1`；
  - 3 对同公司同风格解盲结果（`currentWins: 1, previousWins: 2`）：
    1. **`industrial/editorial`（`f4d6e940d4e0`）：新版胜出（保留构图）**——盲评选新版 `1001a819c29b`（`00579b0d`，`editorial-folio-spread`），指出新版首页直立「重载减速机」配产品导览面板、配套记录与车间质检，业务对应清晰且 `375px` 单列堆叠与整行图注完整，而旧版 `7f8cbbfc` 首页口号化、`375px` 并排车间图过小且待补充占空列；
    2. **`molding/precision`（`aefb922a4511`）：旧版胜出（已回退 `skills/site-code-precision/SKILL.md`）**——盲评选旧版 `adab69e914f6`（`T-226` `cbb8dd7e`），原因是新版 `precision-split-boundary` 将公司简介与沿革全部分流后，首页仅剩左白右深分栏卡片，缺少工厂自述感，且生产页设备表与加工流程在 `1440px` 只占半宽、右侧留大片空白，更像通用卡片表格模板；
    3. **`education/craftposter`（`36901a4b5b9e`）：旧版胜出（已回退 `skills/site-code-craftposter/SKILL.md`）**——盲评选旧版 `0a148f789ccd`（`T-235` `8c3225b7`），原因是旧版首页从「最近的练习选课」与课堂流程切入更像教室自己写的、课程页图文左右交替，而新版 `craftposter-guild-ledger` 三科账格结构过于一致、课程页水彩课在 `1440px` 左栏留大块空白、学习须知页小字偏密；
    4. **`packaging/documentary`（初次未进入盲评，补跑后见阶段 5）**：新版 `e9db71e1` 因单次规划重复页面 ID 未生成页面（注：其方案 A 基线 `fd5a142f` 为 `T-190` `deepseek-flash` 跨模型旧站，即便成对胜负也不能完全归因于构图机制）。

- **阶段 5（负责人授权的唯一一次 `packaging/documentary` 补跑与预算终态，2026-11-28 EST）**：
  - 复用 `artifacts/t245/budget-ledger-r2`（保守上限 `730,000`），补跑前累计 `439,177`；本轮仅 `t245-r2-documentary-retry-once` 一次，3 次上游调用全部 `HTTP 200`：`submit_page_plan` `14,490`、`write-or-repair` `25,182`、`submit_fact_review` `100,893`，合计 `140,565`；账本最终 `17` 次调用、累计实耗 **`579,742`**、剩余 **`150,258`**，停服前 `terminal-before-stop.json` 确认 `inFlightCalls: 0`。
  - 补跑站点 `a0f64e84-69f8-42e5-8a71-7b82a0b678cc` / `v1 ebf30c78-f44c-44b4-9aa0-43083a18d915`：选定 `documentary-contrast-ledger` + `product-atlas`，页面 `[home, products, sampling-ordering]` 无重复 ID，**零修补一次通过底线检查**。
  - 页面 ID 协议核查（零 token，`artifacts/t245/zero-token-followup-findings.json`）：`lib/code-site-model.ts` 的 `planSchema.superRefine` 已强制 `home` 存在且页面 ID 唯一；第一次失败是在大纲 schema 校验阶段被拦截，未进入写页或保存，不是后续步骤才炸。真实用户也可能遇到模型偶发重复 ID；虽然校验会拒绝本次规划且不保存坏方案，用户仍会失去这一轮生成尝试，因此已登记 [T-246](T-246-plan-duplicate-page-id-recovery.md) 评估恢复路径，本轮不修。
- **阶段 6（`packaging/documentary` 截图证据修复、重新隔离盲评与保留决定，`artifacts/t245/documentary-unblinded-report-v2.json`）**：
  - 初轮评审包只含匿名 `comparison-review`，12 张 1440/375 截图直接附着；第一次独立评审把完整长页截图误判为截断，第二次在澄清「整页截图自然高度不同、页尾完整收尾不算截断」后选择新版。但后续 behavioral acceptance review 发现旧版 `73e2ca58c73d/p03/375.png` 底部「图片来源与许可」实际被截断；按盲评提示该图应判无法判定，因此 `artifacts/t245/documentary-unblinded-report.json` 不再作为有效验收证据，只保留为过程记录。
  - 零 token 复查确认：Windows headless Chrome 经典滚动条占用布局宽度，`captureBeyondViewport` 整页截取时底部切片与 layout metrics 不一致；同一旧版 375px 打样页隐藏滚动条后高度由 `5786px` 变为 `5809px`，底部留白完整。随后用 `artifacts/t245/build-t245-documentary-pair-v2.mjs` 对新旧两侧执行**同一无滚动条整页截图管线**（只隐藏滚动条 chrome，不改页面内容），生成 `artifacts/t245/documentary-paired-eval-v2/comparison-review`；`artifacts/t245/documentary-pair-v2-bottom-contact.png` 逐图确认 12 张评审图底部均完整收尾。
  - 票据原定 `claude-sonnet-5-5-high`；本机 `claude` CLI 非交互会话无法使用 first-party OAuth，已配置第三方 Claude 端点 `api.luckye.online` 当前 NXDOMAIN/TLS 不可达，`agy` 后端返回 403。负责人已明确批准本次以 Codex 替代审查，范围仅限本次 `documentary` 补评及本轮审查替代；重评使用独立只读 Codex 实例 `gpt-6.1-terra`（`--sandbox read-only`、临时目录、事件流无 shell/文件访问，`artifacts/t245/documentary-blind-codex3-audit.json`）。这是评审模型偏差，已与页面生成模型的跨模型边界分开记录；同时 `gpt-6.1-terra` 与新版生成模型 `gpt-6.2-sol` 同属 GPT 模型家族，评审独立性弱于跨模型家族评审，该限制纳入结论，不重做。
  - 重新解盲：`6d3b062ee755` 为新版 `a0f64e84`（`gpt-6.2-sol`），`904fb8eacd90` 为旧版 `fd5a142f`（`deepseek-flash`）；评审选新版。理由：新版首页用并列台账直接呈现三类包装的规格、起订量和交期，产品页分类锚点和规格表便于查找，打样页按选型资料 → 签样 → 生产核对 → 交付分段；桌面正文行长适中、手机端栏目顺序清晰。旧版桌面首页三类包装区域左侧留白较大，打样页切纸机图片与交付包装说明并置、信息关联不够直观。
  - 按负责人「新版不输就保留」规则，**保留 `skills/site-code-documentary/SKILL.md` 整页构图**。方法学边界保留：旧版 `fd5a142f` 由 `deepseek-flash` 生成、新版由 `gpt-6.2-sol` 生成，胜负不能完全归因于整页构图机制。
- **阶段 7（零 token 落败理由分类与最终保留风格结构统计，`artifacts/t245/zero-token-followup-findings.json`）**：
  - `precision` 与 `craftposter` 各只有一对样本，回退依据偏弱；不重跑。既有理由分类：`precision` 主要输在构图本身（首页分流后缺少工厂自述感、生产页半宽设备表/流程加右侧大片空白）；`craftposter` 也主要输在构图本身（入口与课堂流程顺序、三科账格过匀、课程页 1440 左栏空白），另有少量构图无关细节（学习须知小字偏密）。
  - 之前 `35.0%` 含已回退 `precision`/`craftposter` 新构图站，不代表最终上线状态。最终统计拆成两个口径，不再混写：①现有真实站中实际保留构图的风格共 5 站（`darkroom` 2、`neighborly` 1、`editorial` 1、`documentary` 1；跨公司配对 9 对）：`plan` 类型相似度 **`31.3%`**、首页 `HTML` 类型相似度 **`41.7%`**、复合结构签名 **`13.9%`**；骨架分布 `product-atlas 3 / capability-led 1 / custom 1`，5 种构图各 1 次零塌缩。该口径回答「当前保留下来的机制在现有真实站上的分布」，但不是票据原定的本轮同口径样本。②本轮同口径且最终保留构图的站点只有 `00579b0d`（`editorial`）与 `a0f64e84`（`documentary`）两站（跨公司 1 对）：`plan` **`0.0%`**、首页 `HTML` 类型 **`50.0%`**、复合签名 **`25.0%`**；两站同为 `product-atlas` 但构图分别为 `editorial-folio-spread` 与 `documentary-contrast-ledger`。样本仅 2 站/1 对，明显不足，不能作为独立效果结论；若未来回退 `documentary`，本轮同口径甚至只剩 1 站、无跨公司配对。
  - 构图输入依赖性零 token 证据（`artifacts/t245/composition-input-dependence-evidence.json`）：既有真实 `submit_page_plan` 响应中，同一风格不同资料并未输出固定构图——`darkroom` 包装资料选 `darkroom-ledger-matrix`、提琴修复资料选 `darkroom-rail-showcase`；`indexgrid` 工业资料选 `indexgrid-matrix-sheet`、设计服务资料选 `indexgrid-directory-columns`，理由分别引用横向比选/维修判断、两类减速机/三项服务等资料特征。该证据能反驳「同风格固定构图、完全忽略资料」的常数实现，但未逐一隔离单个输入字段；`indexgrid` 仅作规划行为证据，不改变其已回退且保持 `pending` 的处置。
  - `indexgrid` 两轮均因配方诱发检查器无法核实的 CSS（非完整 sr-only `clip-path`、跨底色 `::marker`）首轮即被底线拒收；继续保持 `pending`，已从当前生成队列拿掉，本轮不再消耗 token，是否重启由负责人以后决定。
- **阶段 8（工程门控、证据修复复审与收尾，2026-11-28 EST）**：
  - 工程验证：`artifacts/t245/final-typecheck.log`（`tsc --noEmit` 通过）、`artifacts/t245/final-tests.log`（定向 74/74 通过）、`artifacts/t245/final-build.log`（`SITE_STORE=fs npm run build` 编译与静态生成通过）；候选冻结前 `git diff --check` 无行尾/空白错误。
  - 独立审查均使用负责人批准的本次 Codex 替代，两个复审实例模型均为 `gpt-6.1-terra`：首轮 `design-integrity` FAIL（票据未记录批准范围）与 `behavioral-acceptance` FAIL（documentary 旧版 375px 截图截断、结构统计混入非本轮样本）；修复后 `artifacts/t245/design-integrity-review-r2-last.txt` 为 **PASS**，`artifacts/t245/behavioral-acceptance-review-r2-last.txt` 仅剩资料变化影响构图选择的证据不足而 INCOMPLETE；补充 `artifacts/t245/composition-input-dependence-evidence.json` 后，`artifacts/t245/behavioral-acceptance-review-r3-last.txt` 为 **PASS**。
  - 复审保留的限制已如实记录：同风格不同资料的真实规划响应能反驳固定构图/忽略资料的常数实现，但不能逐一隔离单个输入字段；各风格成对质量样本小，`documentary` 仍受新旧生成模型不同边界限制；documentary 重新盲评与两项代码/验收复审均使用 `gpt-6.1-terra`，与新版生成模型 `gpt-6.2-sol` 同属 GPT 模型家族，评审独立性弱于跨模型家族评审。
  - 收尾项目地图（T-245 关闭后、T-246 登记前）：`artifacts/t245/project-map-status-final.log` 显示 `Problems (0)`、`Stale living docs (0)`、`Frontier (0)`，无 claimed 票；后续 T-246 只作为未认领开放票进入 frontier。
