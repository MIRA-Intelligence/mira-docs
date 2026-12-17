---
sidebar_position: 5
---

# 实验执行与 Automation Policy

在总览的 **实验启动窗口** 设置执行模式、验收模式、停止条件和预算。这些选项只用于本次运行。需要亲自审核方案或控制每次实验时，启动前选 **手动**。

![实验启动时设置模式与预算](/img/current/experiment-launch.png)

*窗口底部的停止条件、实验最大次数和 Token 上限，对应下方示例中的三个设置。*

## 执行模式与衔接

- **手动**：批准范围后执行一个实验。实验结束后，查看结果和建议的下一步，决定再做一个还是 **结束并汇总**。选择结束后，剩余计划会标为跳过，不再执行。
- **自动**（默认）：按批准的范围连续执行。带倒计时的澄清或批准表单在 **10 秒** 内未作答时，引擎会自动选推荐项并继续，批准表单的推荐项是批准。点 **取消自动选择** 可让当前表单等你回答。
- **实验验收模式** 决定完成时检查哪些记录与证据。总览 **模块完成后** 只控制下游衔接。两者都不决定是否逐次确认。

详见 [实验输入与执行](../ui/experiment-inputs.md) 与 [确认与继续](../ui/interactions.md)。

## 本次 Run 的目标与预算

下面是运行配置结构，**不是全局 `config.json` 的 Agent 默认字段**：

```json
{
  "module_data": {
    "experiment_execution_mode": "manual",
    "experiment_contract_version": 1,
    "automation_policy": {
      "logic": "AND",
      "goals": [
        { "metric": "mae_ms", "operator": "<", "value": 30 }
      ],
      "maxExperiments": 2,
      "maxTokens": 200000
    }
  }
}
```

| 字段 | 用法与边界 |
| --- | --- |
| `experiment_contract_version` | `1` 为兼容（默认），`2` 为严格；与 `experiment_execution_mode` 并列，不放在 `automation_policy` 内 |
| `logic` | AND 为全部指标达标，OR 为任一指标达标；只组合指标，不改变预算限制 |
| `goals` | 可选的停止指标。名称、单位和数值范围应与实际结果一致，比较符为 `>`、`>=`、`<`、`<=`、`==` |
| `maxExperiments` | 可选正整数。登记新实验时检查的硬上限；子实验也占名额，更新同一记录不重复计数，开始前就跳过的计划不占名额 |
| `maxTokens` | 可选正整数。本次运行的 Token 预算，不是单次请求的输出长度限制，也不保证到达该值时立即停止计费 |

例如，上面的目标是 `mae_ms < 30`，最多登记两个占用名额的实验。每次实验完成或失败后，Mira 会根据结果重新评估下一步：继续、调整计划、增加子实验、跳过或收尾。指标达标是收尾依据，不是实时监控脚本的开关。即使已达标或用完实验名额，仍可能需要确认、处理剩余计划并汇总结果。

## 旧研究入口的兼容范围

`mira research` 仍支持 `--mode`、`--max-tokens`、`--max-experiments`，用于旧研究编排 metadata。CLI 的 `--mode auto` 不会独立驱动 UI 的多轮续作。

旧 `ResearchAgentLoop` 的续轮上限来自 `agents.defaults.autoMaxRounds`，当前默认 100。这与一次模型请求中的 `maxToolIterations`，以及新实验 Run 的执行模式都不同。

旧项目在打开模块总览时会尝试一次性导入 `task_plan.json`。导入后，新模块的执行与收尾以各自的运行记录为准。详见 [状态与存储](../ui/task-plan-and-status.md) 和 [CLI 参考](../../cli-reference.md#mira-research)。
