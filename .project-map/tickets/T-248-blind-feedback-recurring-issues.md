---
id: T-248
title: 盲评落败与扣分意见的跨风格频次诊断
type: task
status: closed
blocked_by: []
claimed_by: Devin
supersedes:
---

## Problem

按负责人要求，零真实模型 token 汇总 T-245、T-247 与更早盲评中的落败理由和扣分意见，找出跨风格反复出现的问题，为后续 build 票定优先级。本票只做诊断，不改代码、不调用真实模型。

## Corpus and boundaries

纳入当前直接写站点代码路线相关的可查证材料：T-226 第二阶段 paired/company/diversity 原始盲评文本；T-235 pending 风格 company 盲评；T-238 darkroom/indexgrid 复评；T-240 composition tracer bullet company 盲评；T-245 三对构图成对盲评与 documentary 复评；T-247 四对跨家族成对盲评；T-190 票据主控结论只用于补充失败/拒因背景。

本机没有 T-190 完整 `blind-results` 原始目录，无法把其中三对旧版胜出的详细视觉理由列入频次统计。T-226 前的旧路线/旧评估不代表当前生成机制，只作背景，不计入频次。本地规范化语料在 `artifacts/t248/raw-corpus/`。无效的 slot mixup、截图截断版 documentary 初评和 harness 失败只作过程证据，不计入问题频次。

## Frequency findings

计数单位是“证据条目”：一次盲评文本中同一问题只计一次；同一文本同时提到多个问题分别计数。它是问题面排序，不是严格发生率。

| 类别 | 证据条目数 | 跨风格/跨公司表现 | 代表证据 |
| --- | ---: | --- | --- |
| 首屏与整页入口没有形成该公司业务主线 | 11 | precision、craftposter、indexgrid、darkroom、editorial/documentary 对照中反复出现；新版/旧版都可能犯 | T-238 darkroom 两站同为「导航→左文右图 Hero→三列分类→左题右内容→四列年表→动态」；T-235 indexgrid 两站同为面包屑顶栏+左大题右浮动索引 Hero+年表+日志+四格页脚；T-245 precision 首页分流后不像工厂自述；T-247 metrology 首页范围卡与项目总览重复、首屏重心分散 |
| 宽屏栏宽与留白不受内容支配 | 10 | precision、craftposter、documentary、editorial 均被点名；即使整体胜出的一侧也常留此短板 | T-245 precision 设备表/流程只占半宽、右侧大片空白；craftposter 水彩课左栏大空白；T-247 precision FAQ 右侧留白、craftposter 须知右框/资质框留白、luthiery 工作台右缩进形成左空带；T-245 documentary 旧版三类包装左侧留白 |
| 信息密度、层级与重复/碎片化 | 7 | 课程须知小字偏密、深色条与双栏卡片衔接碎、均等卡片模板感、表格层级平 | T-245 craftposter 学习须知小字偏密；T-247 metrology 三列表格较平、送检页衔接碎，luthiery 旧版均等分块主次偏模板 |
| 表格/规格/价目的组织与可读性 | 6 | 工业规格、设备、价目、课费反复成为胜负关键；排好时显著加分，排平或半宽时扣分 | T-226 注塑 paired 中规格表、选型资料、交期侧卡被认为 B2B 价值高；T-247 precision 校准表格较平，craftposter 修复页价目主栏+侧栏加分 |
| 移动端字号、图注与堆叠节奏 | 6 | 375px 通常不溢出，但字小、图注窄、并排图缩得过小、页面过长仍被扣分 | T-226 设计服务页 375 字小、注塑产品页表格字小；T-245 editorial 旧版 375 两张车间图并排缩小且图注挤成窄条；T-247 craftposter 须知页过长 |
| 对比度/色彩与系统部件边界 | 3 | 盲评中较少直接定胜负，但底线/生成失败中反复出现；多已被检查器或配方处理 | T-190 行业配图说明文字对比度拒收；T-235 darkroom 系统图片署名 summary marker 被全局暗色污染；T-226 服务页图片说明过小且对比度低 |

## Diagnosis

1. “首屏/整页业务主线”仍是最大质量问题，但 T-240～T-247 已经建立整页构图机制，`craftposter` 的新构图也刚凭入口顺序获胜；`precision` 已按负责人要求暂停，不能把它当作继续重跑 precision 的理由。
2. “宽屏栏宽与留白不受内容支配”是当前最高优先级的跨风格残留问题：它在 T-245、T-247 的失败和获胜双方短板中都出现，不限某一个风格，不被现有 overflow/overlap/contrast 底线捕捉，也不完全由整页构图解决。
3. 移动端问题多为“可读性和节奏”而非硬溢出；表格/规格问题重要但常与栏宽问题同因（内容被塞进半宽或侧栏）。对比度更多是检查器/系统部件边界，当前不适合作为下一张质量 build 票。

## Selected build tickets

- T-249（直接执行）：宽屏内容承重与空栏重排。根因层：核心 skill 的正向排班规则缺口；不是检查器硬约束。预估花费 $0.60–$1.20，低于 $5。
- T-250（留 frontier）：移动端可读密度与图注节奏。根因层：核心 skill/局部合同的正向移动端节奏规则缺口，后续可补客观测量。预估花费 $0.80–$1.50。

## Resolution

诊断完成，零真实模型 token。选择先执行 T-249；T-250 留在 frontier。precision 本轮不再重试。

