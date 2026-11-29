# Project map

## Destination

2026-10-07 换路线（[T-127](tickets/T-127-route-model-writes-site.md)）：模型直接写站点代码，harness 管版本、提交入口、底线检查和评估。完成标志：新路线在工作台跑通「资料 → 风格 → 生成 → 对话修改 → 版本恢复」，换公司的独立盲评不再判为同一模板、新旧成对盲评选新版（T-143；混排只作参考），用户补充资料后站点能逐步丰富，旧区块库路线已删除。需求见 [intent.md](../docs/project/intent.md)，主线见 [mainline.md](../docs/project/mainline.md)，术语见 [CONTEXT.md](../CONTEXT.md)。 | 3fc2150 |

## Notes

- 规则以 [AGENTS.md](../AGENTS.md) 为准：优先级、生成路径的硬约束、本阶段不做的事、验收、Git。 | 3fc2150 |
- 下一步做什么只看 frontier：`python C:\Users\10240\.gemini\config\skills\project-map\scripts\project_map.py status --root .`（脚本在 project-map skill 里）。开工前在票的 `claimed_by` 写上自己的名字；一次只做一张 build 票。
- 分工与审查：负责人只定方向和需求；开发目录 `D:\_DevelopmentCode\sitecraft-ai`（`SITE_STORE=fs`）与本机 Docker 服务目录 `D:\sitecraft-ai` 分开。执行与审查分开：代码审查、验收审查和页面盲评各自在干净的只读上下文里，由不同于执行者的模型完成（优先 GPT，没有就用别家模型；无其他模型时用同一模型在干净上下文里审并开头标 `same-model review`），只传仓库、候选和契约，不用 `.env.local` 里的应用 key。
- 现状（2026-10-10）：站点代码路线提供生成、对话修改、完整版本与恢复，评估入口为 eval:new-route。T-151 已关闭：中文站满意后可生成英文版（只翻译文字、代码写回 DOM、确定性保真检查、预览切换与 /en 发布、中文改后提示落后），主线 4d8301f。T-153 已关闭：风格卡带真实缩略图，新增「品牌画册」（盲评可区分），版式/信息滑杆分三档且盲评可辨。T-152 已关闭：预览点选区块后写意见或点快捷按钮（更大胆/更克制/精简文字/换个版式），只改选中段并在提交入口核对范围，撤销沿用事实核对。T-148 已关闭：系统底图可在对话中按编号使用；单站成对盲评选无底图原版，故不按风格默认推荐。T-145 已移除旧运行路径和 vendor，主数据 13 站转换与批准的残留清理已完成（2ec5e14）。当前页面质量按 T-143 的换公司与成对比较标准判断；历史见 [plan-history.md](../docs/project/plan-history.md)。
- 查看生成站用 Chrome（[T-011](tickets/T-011-review-browser.md)）。移动端用浏览器的 375 / 768 / 1440 验收。
- 前端工作叠加这两个 skill：`skills/frontend-less-ai-tone/`、`skills/sitecraft-frontend-less-ai-tone/`。

- 公开入口说明与静态工作台演示已交付（T-207 两项返工验收通过）：[T-203](tickets/T-203-readme-entry.md)、[T-207](tickets/T-207-interactive-demo.md)；当前运行方式见 [README](../README.md)，验收与失败证据见各票 Resolution。
- 2026-10-25 单人交付：T-209 英文保真及仓库演示更新、T-205 首次中断恢复、T-208 Windows 部署均已完成；服务在 `D:\sitecraft-ai`，Mac 不构建。T-208 保留 `::marker` 检查，补齐生成指导后真实三页生成、预览批注、撤销、刷新和下载通过，Windows 全量 1221 项及重建持久化、密钥扫描通过，缓存已清理；原失败证据保留。详见 [T-208](tickets/T-208-local-docker.md)。
- 2026-10-28 单人交付：[T-210](tickets/T-210-fact-audit-failure-ownership.md) 已关闭。主体名称与错误路由、受限编号引用、显式检查续跑及检查浏览器图片同源已修复；博思四页原候选真实续跑 v1、局部修改 v2、撤销 v3 与刷新通过。Windows 最终全量 1252 项、入口 18 项、typecheck、build 通过并部署，Mac 未构建；负责人另批准的盲评包创建时钟问题一并修复。原失败、资料、图片和版本保留，本次临时环境与缓存已清理。
- 模型接口格式（2026-11-20 负责人确认）：除 DeepSeek 外支持 OpenAI 兼容、OpenAI Responses 与 Anthropic 兼容格式；只换请求和回复的写法，校验、检查、存版规则不变。实现票 [T-221](tickets/T-221-provider-formats.md) 剩余 5 项审查问题已修复并闭票（2026-11-25 05:51 EST）；真实长文档 `submit_fact_review` 触发 OpenAI strict schema 编译燃料上限的问题已通过 [T-230](tickets/T-230-fact-review-schema-slim.md)（顶层 `$defs`/`$ref` 去重并保留本地 Zod 严格校验，无需放宽 `strict: true`）修复并用 `cbb8dd7e` 真实续跑探针（HTTP 200、存成 v1）验证闭票（2026-11-25 10:17 EST）。
- 2026-11-20：岚坞茶叶样品已放进产品页与 README，并部署到 VPS（[T-222](tickets/T-222-tea-sample-showcase.md)）；当天真实实跑发现的问题登记在 [T-223](tickets/T-223-real-run-findings.md)。工作台演示已换成新版界面和岚坞茶叶站（[T-224](tickets/T-224-demo-new-workspace-tea.md)）。

## Decisions so far

- [T-001 生成路径怎么组页](tickets/T-001-generation-path.md)：样子 → 同族模块 → 整页；一个预览引擎；草稿只走 `commitOperations`（已被 T-048、T-127 先后取代）
- [T-002 页面怎么规划](tickets/T-002-page-planning.md)：用户点名的页面 > 模型按业务规划 > 首页/产品服务/联系；三页不是上限
- [T-003 数据由谁删除](tickets/T-003-data-deletion.md)：只有用户明确选择才删除，不自动清理
- [T-004 需求对齐何时开启、一张卡问几题](tickets/T-004-alignment-default-and-shape.md)：新建站点默认开启；一张卡 1–4 题，一次提交，最多 3 轮
- [T-005 配色怎么给用户选](tickets/T-005-color-sets.md)：6 套色彩集 × 4 个样子的色板，另支持自定义品牌色
- [T-006 行业和样子怎么对应](tickets/T-006-industry-look-recommendation.md)：按行业标推荐和理由，不限制可选范围
- [T-007 生成站视觉从哪里改起](tickets/T-007-visual-sample-first.md)：先用工程工业做样板，重做现有 overlay，再推开；新素材准入在后
- [T-008 工作台怎么布局、用什么主题](tickets/T-008-workspace-layout-theme.md)：方向 B；手机逐题底部抽屉；深浅主题和强调色（已被 T-219 取代）
- [T-009 中英文怎么生成，缺的内容怎么显示](tickets/T-009-bilingual-and-gaps.md)：`{zh, en}` 一起写（「一起生成」已被 T-127 取代：英文在用户满意后再问）；`To be provided`；缺口规则
- [T-010 模拟资料包要多厚，照片用什么许可](tickets/T-010-simulated-pack-thickening.md)：加厚并标为模拟；CC0/公有领域/CC-BY/CC-BY-SA，内容必须对得上
- [T-011 生成站用什么浏览器看](tickets/T-011-review-browser.md)：用 Chrome；预览被拦截时报错并提示
- [T-012 待办以哪里为准](tickets/T-012-todo-source.md)：project-map 取代 plan.md
- [T-013 谁做什么，谁来审核](tickets/T-013-roles-and-review.md)：Claude 做界面，Astra 做逻辑，Grok 做审核和调研；负责人不做审核（已被 T-033 取代）
- [T-033 2026-09-28 起谁做什么](tickets/T-033-roles-after-claude.md)：Kiro 规划执行，Grok 分担执行，跨 harness 互相验收，Codex 盲评，Claude Code 不排工（已被 T-049 取代）
- [T-014 工程工业样板怎么做](tickets/T-014-sample-prototype-first.md)：先出两个方向的原型，盲评选一个，再实现
- [T-015 调研真实工业企业官网的版式](tickets/T-015-real-industrial-site-research.md)：首页是实拍加产品族入口，参数收在范围或选型工具里；没有照片就做不了现场图和证书墙
- [T-017 工程工业样板两个方向的原型](tickets/T-017-engineering-sample-prototypes.md)：盲评选「样本册」（白底产品族卡片、关键参数在卡上、完整参数收起），借用首屏规格条和独立询盘底
- [T-029 其余三个样子是否现在按工程工业样板改](tickets/T-029-push-sample-to-other-looks.md)：要，每个样子一张票，借结构不借外观
- [T-048 生成站怎么摆脱 4 个固定版式](tickets/T-048-generation-direction-block-library-css.md)：区块库 + token + 受限站点样式（已被 T-127 取代）
- [T-051 区块素材与 CSS 校验调研](tickets/T-051-block-material-and-css-guard-research.md)：结构参考 HyperUI、Meraki UI；站点样式走做法 A（结构化规则，不加依赖）；Preline 不用；第一版不用图标
- [T-064 放开自由度之前先量什么](tickets/T-064-quality-baseline-before-freedom.md)：先做绝对质量基线和专家对照，按事先写好的规则判读；不按数量扩布局；撤销要能挑着撤；批注契约等评分后写 spec
- [T-071 评分之后怎么走](tickets/T-071-recommend-per-company-and-block-pool.md)：不再加评分轮次；推荐随公司变；区块布局批量做，每个过 AI 味审查（只看单区块裁切图）才进库；需要新字段的内容区块另写 spec
- [T-078 草稿加新字段](tickets/T-078-new-draft-fields-for-content-blocks.md)：先做商业条款、设备（带数量），结构化字段、模型只按资料抽取、事实检查覆盖；质检流程和沿革第二批
- [T-082 英文页事实核对到什么程度](tickets/T-082-english-fact-fidelity.md)：只做数字 / 代码 / 单位的机械检查，专有名词是否译对记为已知限制
- [T-049 2026-09-29 起谁做什么](tickets/T-049-roles-2026-09-29.md)：Claude 规划验收，Codex/Sonnet 执行（Kiro 已停用），Astra 审代码，gpt-6.1-sol 盲评，Grok 杂活，云端做 T-050–T-052
- [T-084 前端收藏调研之后怎么用](tickets/T-084-threads-research-decisions.md)：批注按 komo 交互骨架加稳定 slot 锚点开工；加 OKLCH 色阶不加色彩集；中文回退 + 英文 OFL 自托管；正文 4.5:1 升硬门；联系/认证图标自制试验；付费 UI 库不用

- [T-104 T-084 这批之后做什么](tickets/T-104-after-research-batch.md)：两种盲评（混排猜不出、换公司看不出同模板）；测试真图 + 同风格示意图；vendor 模板只拆区块补 4 个样子；下线模板画廊、入口改工作台；只做静态细节不做动效
- [T-114 手机页脚怎么排](tickets/T-114-mobile-footer-layout.md)：375px 单列；768/1440px 保留同基线，手机检查间距、断行和溢出

- [T-111 验收入口必须拒绝漏测](tickets/T-111-acceptance-observed-coverage.md)：真实CLI、逐图可见与decode、实际DOM和slot覆盖均有独立红绿证据

- [T-115 行业说明如何去冗余](tickets/T-115-industry-description-redundancy.md)：省略无新增事实的复述，保留有效说明，中英文一致且可撤销

- [T-120 冻结验收工具链](tickets/T-120-freeze-verification-chain.md)：验收工具完善属优先级 3，不连开基础设施票、不做哈希 / 字节 / 像素比对；T-110 回到 T-104 原口径

- [T-121 盲评 NO_GO 之后的方向](tickets/T-121-after-blind-no-go.md)：按内容排版、每家骨架不同（已被 T-127 取代）

- [T-127 换路线](tickets/T-127-route-model-writes-site.md)：模型直接写站点代码；核心规范 + 用户选风格；Notion 式版本库、唯一提交入口、四层评估；英文在用户满意后再问；旧区块库路线跑通后删除
- [T-131 站点列表因旧记录读不出而整体 500](tickets/T-131-site-list-legacy-palette-500.md)：不再逐个修旧迁移；读不出的旧记录在列表里明确标「旧记录无法打开」，其余照常
- [T-139 待补充与模拟邮箱](tickets/T-139-placeholders-and-sim-domain.md)：「待补充」照常展示、盲评不计入破绽；模拟邮箱用 luckye.online
- [T-141 用户给什么就做什么](tickets/T-141-build-from-what-user-gives.md)：不默认加报价、邮箱联系和联系页；资料少就做得少，用户补充后再丰富
- [T-143 衡量标准](tickets/T-143-quality-metric.md)：以换公司不像同模板、新旧成对选新为准；混排只作参考
- [T-146 Shaders、good-css、Oil UI 怎么接](tickets/T-146-shaders-goodcss-oilui.md)：shader 只做系统渲染的静态底图；good-css 做成提交入口的机械反馈检查；Oil UI 的方法进规划，验证有效后再做多方向挑选
- [T-156 通用建站的范围](tickets/T-156-general-purpose-scope.md)：任何行业的中小企业与机构展示型官网；不做电商、预约、会员和个人/活动页；拆为 T-157 非工业样本 → T-158 规范通用化 → T-159 非工业风格
- [T-161 预览批注参照 BaoCut](tickets/T-161-baocut-annotation-plan.md)：就地写批注、圈选与多条草稿、多条一次修改，拆为 T-162 → T-163 → T-164；只取 BaoCut 画板批注部分，可参考改编并标注来源，商用前须重写或授权；T-164 改单区块合同，开工前负责人确认
- [T-189 质量方向与模拟资料](tickets/T-189-quality-direction-materials.md)：回到 T-143 标准（成对比较 + company + 固定口径缺口计数，混排只作参考）；模拟资料按企业真实写法重整并补品牌、动态与图片（T-190）
- [T-197 极端窄列拒收](tickets/T-197-extreme-narrow-reject.md)：平均每行不到 2 字的可见文字块改为底线拒收并进修正轮；普通窄列与行长仍只作质量反馈（T-198 实现）
- [T-200 上线方向](tickets/T-200-launch-direction.md)：停止质量开发准备上线；简约产品页与样品；用户自带模型接口，key 与站点数据只存用户浏览器；部署到 1 核 1GB VPS 的 luckye.online 子域名（T-201～T-204）
- [T-206 公网演示与本机 Docker](tickets/T-206-demo-and-local-docker.md)：VPS 不再跑真实建站（满载影响负责人其他业务），sitecraftapp 改为预设数据的交互式演示；真实建站用 Docker 多阶段镜像加 compose 编排 PostgreSQL 部署在负责人本机（T-207、T-208）
- [T-213 两条未接入界面的接口](tickets/T-213-unwired-analyze-and-replies.md)：看图识别与批注回复的对外路由删除，不接入；生成流程内部的助手回复保留（T-217 实现）
- [T-219 工作台与首页改版方向](tickets/T-219-workspace-redesign-direction.md)：以「分步工单」为主体（资料、风格、大纲、生成、修改五步，一步一屏），批注时切换成炭黑画布样式，首页放开重做；只改界面，取代 T-008（T-220 实现）
- [T-226 生成站去同质化与跨风格盲评](tickets/T-226-style-diversity-direction.md)：剥离风格重复套话并改为具体设计配方，解耦默认滑杆 5/6 对风格尺度的覆盖，新增 pending 高反差候选风格与跨风格／全池归簇盲评；第二阶段批 6 站／85 万 token（预算网关支持 OpenAI Responses），字体待盲评后再定
- [T-242 风格整页构图、多样化资料包与拒收统计](tickets/T-242-style-compositions-and-diverse-packs-direction.md)：风格配方自带 2–3 种整页构图并在大纲记录选择与理由（先改 darkroom 与 neighborly 作 tracer bullet，去掉堆砌禁令）；保留旧模拟包不动并新增无「栏目线索」的多样化虚构资料包；先零 token 统计确定性不进修正轮拒收比例
- [T-245 全风格推广整页构图结果](tickets/T-245-rollout-style-compositions-and-indexgrid-eval.md)：`editorial` 与 `documentary` 成对盲评新版不输保留整页构图；`precision` 与 `craftposter` 输给旧版回退；`indexgrid` 因配方诱发不可核实 CSS 保持 pending 并移出当前队列。结构统计分两口径：现有真实站保留风格 5 站小样本；本轮旧包同口径仅 2 站/1 对，样本不足不作独立结论
- [T-248 盲评落败与扣分频次诊断](tickets/T-248-blind-feedback-recurring-issues.md)：跨风格最高残留是宽屏栏宽/留白不受内容支配；首屏业务主线仍重要但 precision 暂停重试。先执行 T-249，T-250 移动端可读密度留 frontier
- [T-249 宽屏栏宽按内容承重试验](tickets/T-249-wide-layout-content-bearing-columns.md)：教育/craftposter 单对新版输给修改前规则且差异来自构图，已按预登记规则回退
- [T-250 移动端可读密度与图注节奏](tickets/T-250-mobile-readable-density-and-captions.md)：industrial/editorial 单对 DeepSeek 盲评新版低置信获胜、768/1440 未见回退，核心正向窄屏媒体/图注排班规则按预登记规则保留
- [T-251 移动端可读密度第二资料包确认](tickets/T-251-confirm-mobile-density-second-pack.md)：restaurant/neighborly 确认对 DeepSeek 盲评新版 medium-confidence 获胜、mobileDecision=true、desktopRegression=none；两对确认均为新版胜，T-250 规则保留
- [T-252 统一模型请求超时策略](tickets/T-252-model-plan-timeout-policy.md)：任务记录证明成功 plan 最大 45.780 秒且无成功 plan 超 100 秒，300 秒整超时是早于 T-250 的间歇无响应；应用与预算网关统一读取 `lib/model-timeout.ts`，plan 120 秒、其他用途 300 秒、网关加 5 秒清理宽限，超时明确报错且不自动重试
- [T-253 组内信息密度与主次层级试验](tickets/T-253-local-information-density-and-hierarchy.md)：`vetclinic/neighborly` 新版胜、`acoustic/editorial` 旧版胜，合计一胜一负；宽泛组内层级提示已按预登记规则回退，无实现残留
- [T-254 盲评调用的固定输出预算与失败隔离](tickets/T-254-isolated-deepseek-blind-review-runner.md)：DeepSeek 盲评固定 low reasoning/12288 输出；失败输出不进重试或汇总，隔离重试有测试反证
- [T-255 规格价目对照资料的组内承载形式试验](tickets/T-255-table-spec-reading-unit.md)：`metrology/precision` 旧版胜、`luthiery/craftposter` 新版胜，合计一胜一负；局部表格/字段组规则已按预登记规则回退，无实现残留
- [T-247 precision/craftposter 构图重设计与盲评](tickets/T-247-redesign-precision-craftposter-compositions.md)：只针对落败构图问题重设计；DeepSeek 非 GPT 家族成对盲评后 `craftposter` 保留新整页构图，`precision` 因新资料包一对旧版构图胜再次回退；DeepSeek `$defs`/`$ref` 探针通过但未部署
- [T-246 大纲重复页面 ID 的恢复](tickets/T-246-plan-duplicate-page-id-recovery.md)：schema 拒收语义不变，不自动改名、去重或后台重试；保留资料、来源、对齐和风格，由用户显式点击绑定失败 run 的「重新生成大纲」，对齐复核、作废旧 run 与创建新 plan run 在站点存储锁同一临界区完成

## Not yet specified

- T-128 之后的新路线批次（等第一批做完再切票）：模板味检测（Impeccable 检测规则）；Hairline 式线稿示意图；
- 生成用模型：先用 deepseek-flash；评估集显示到顶时再由负责人决定是否换。

## Out of scope

- [T-134](tickets/T-134-screenshot-polish.md) 截图打磨：成对 2/4 持平、用量约 2 倍，不合并（2026-10-09）
- [T-149](tickets/T-149-oilui-method-in-planning.md) Oil UI 出发点进规划：联合快速评估新旧成对选新版 1/3，未合并，分支保留（2026-10-10）
- [T-150](tickets/T-150-multi-direction-pick.md) 多方向挑选：依赖 T-149 无效果，按约定关闭（2026-10-10）
- [T-138](tickets/T-138-cut-deepseek-tokens.md) 单站降三分之一不可达：写页关思考盲评 2/2 变差、事实校对关思考 6/6 漏拦；已合并 repair 非思考与快速档，T-142 后快速档单站 91k（-10%）（2026-10-09）
- [T-135](tickets/T-135-reference-skeletons.md) 骨架卡已合并可用；8 组合整轮验收按 T-143 与预算不再跑，快速档用到 2–3 种骨架（2026-10-09）
- [T-132](tickets/T-132-core-spec-good-css.md) 只改规范文字（good-css + 生成感引导）：三种盲评无可测改善，不合并（2026-10-08）
- 公网部署、临时隧道、实机测试：本阶段只做内部 Demo，浏览器设备模式就够了。
- 修本机网络、Docker Registry、外部邮箱送达、生产数据库运维：不影响页面质量。
- 真实客户试点、整体合并 `hlanan886/sitecraft-ai#4`：本阶段只做内部验证。
- 自动清理数据：见 T-003。

## Living docs

| Doc | Covers | Verified |
| --- | --- | --- |
| [AGENTS.md](../AGENTS.md) | `package.json`, `lib/code-site*.ts`, `lib/provider-http-error.ts`, `app/api/**`, `scripts/run-tests.ts`, `scripts/test-identity.ts`, `lib/storage-directory.ts`, `scripts/test-summary-reporter.mjs`, `next.config.ts`, `scripts/t167-runner-regressions.ts`, `scripts/t167-build-trace-regression.ts` | 79615fde |
| [CONTEXT.md](../CONTEXT.md) | `lib/alignment.ts`, `lib/code-site*.ts`, `lib/annotations.ts`, `lib/storage-directory.ts` | 79615fde |
| [README.md](../README.md) | `package.json`, `docker-compose.yml`, `deploy/**`, `lib/code-site-store.ts`, `scripts/import-legacy-site-code.ts`, `scripts/run-tests.ts`, `scripts/test-identity.ts`, `lib/storage-directory.ts`, `scripts/test-summary-reporter.mjs`, `next.config.ts`, `scripts/t167-runner-regressions.ts`, `scripts/t167-build-trace-regression.ts` | 79615fde |
| [docs/project/intent.md](../docs/project/intent.md) | `.project-map/tickets/T-127-*.md`, `.project-map/tickets/T-141-*.md`, `.project-map/tickets/T-145-*.md`, `.project-map/tickets/T-151-*.md`, `.project-map/tickets/T-152-*.md` | 9bcf59b |
| [docs/project/mainline.md](../docs/project/mainline.md) | `lib/code-site*.ts`, `lib/provider-http-error.ts`, `skills/site-code-*/SKILL.md`, `skills/site-code-core/SKELETONS.md`, `skills/site-code-core/LOCAL-EDIT.md`, `scripts/import-legacy-site-code.ts`, `lib/storage-directory.ts` | 79615fde |
| [docs/project/spec.md](../docs/project/spec.md) | `lib/alignment.ts`, `lib/conversation-store.ts`, `app/(workspace)/**`, `app/api/**`, `lib/code-site*.ts`, `lib/provider-http-error.ts`, `lib/simulated-packs.ts`, `fixtures/simulated-packs/**`, `tests/fixtures/company-images/**/manifest.json`, `scripts/eval-new-route.ts`, `scripts/eval-set-report.ts`, `skills/site-code-core/LOCAL-EDIT.md`, `scripts/import-legacy-site-code.ts`, `scripts/run-tests.ts`, `scripts/test-identity.ts`, `lib/storage-directory.ts`, `scripts/test-summary-reporter.mjs`, `next.config.ts`, `scripts/t167-runner-regressions.ts`, `scripts/t167-build-trace-regression.ts` | 79615fde |
| [docs/project/error-catalog.md](../docs/project/error-catalog.md) | `lib/user-errors.ts` | 00a083e |
| [deploy/vps/README.md](../deploy/vps/README.md) | `deploy/vps/**`, `demo/**`, `scripts/t207-*.mjs` | 12f915b |
