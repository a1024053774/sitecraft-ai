---
id: T-254
title: 盲评调用的固定输出预算与失败隔离
type: build
status: closed
blocked_by: []
claimed_by: Devin
supersedes:
---

## Problem

T-253 的 DeepSeek 盲评先出现传输 EOF，随后两轮因 thinking 推理耗尽 8192 输出上限而没有完整 JSON；其中一轮还泄露了残缺 winner 字段。虽然无效输出未用于解盲结论，但流程没有预先固定 reasoning_effort 与足够输出上限，也没有把失败轮输出从后续尝试和汇总中程序化隔离，削弱盲评可信度。

## Root-cause layer

根因层：评估 harness 的盲评 runner 是票内临时脚本，缺少固定调用合同和失败隔离语义。不是生成模型、提示词、检查器或产品硬约束问题。

## Implementation contract

- 建立可复用 `scripts/deepseek_blind_review.py`：盲评请求固定 `reasoning_effort='low'`、`max_tokens=12288`。取值证据：T-250/T-251 成功盲评 completion 约 3k；T-253 首次完整有效低推理盲评单对最大 8,098 completion，12288 保留约 1.5 倍余量；DeepSeek 文档允许 thinking 模式更高输出上限。
- 每次调用都是无会话状态的全新 payload；失败（transport、非 200、非 stop、无完整 JSON）只记录状态、错误类别、usage/cost 等元数据，丢弃全部输出正文，不进入下一次请求，也不进入最终汇总。
- 技术失败后的重跑只允许是同一 pair 的全新隔离实例；有效 JSON 一旦产生即停止，不按胜负重跑。
- 测试证明：第一轮残缺 winner 不出现在第二轮请求、失败记录或最终汇总中。

## Acceptance

- [x] 测试先红后绿；用注入上一轮残缺输出的反证证明测试能失败
- [x] typecheck 与定向测试通过
- [x] 独立复审、单功能提交、推送并核对远端 SHA

## Resolution

closed。保留可复用 runner：`scripts/deepseek_blind_review.py` 固定 `reasoning_effort='low'`、`max_tokens=12288`、每次单 pair 全新单轮 payload；技术失败最多一次同 pair 隔离重试，失败输出正文只存在当次局部变量，不写入失败元数据、重试请求或最终汇总。有效结果不按胜负重跑。

证据：实现前 `artifacts/t254/red-test.log` 为 exit 1；实现后 `green-test.log` 2/2；向重试 payload 注入上一轮残缺 winner 的反证 `reverse-test.log` 为 exit 1 且断言明确命中泄露；恢复后 `green-after-reverse.log` 2/2。`typecheck.log` exit 0，T-227/T-245 定向 11/11。

独立 DeepSeek 复审 PASS、无 blocker。非阻断 concern：`.env.local` commented-key 读取方式是本机 harness 约定；`extract_json` 可接受前后噪音；隔离重试固定为 2 次，技术失败与内容失败类别可从 `errorKind` 区分。复审成本计入 `artifacts/t254/cost-ledger.json`，本轮 T-254 新增 `$0.002019`。

