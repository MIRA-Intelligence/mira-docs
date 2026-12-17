---
sidebar_position: 9
---

# 状态、文件与旧项目兼容

新模块和从旧项目导入的模块都以各自的运行记录为准。旧项目根目录中的 `task_plan.json` 是导入来源，不会随新模块的进度更新。

## 当前模块项目

```text
<project>/
  .mira/
    project.json                    # 项目元信息与 workflow
    events.jsonl                    # 持久化事件顺序
    modules/<run-id>/
      module.json                   # 本次 ModuleRun 的权威状态
      checkpoint.json               # 已保存的检查点
      attempts/<attempt-id>.json    # 每次执行尝试
    artifacts/<artifact-id>/
      artifact.json                 # 类型、来源、哈希与文件引用
      payload.*                     # 发布的内容
  result/exports/                   # UI 默认请求的交付路径
```

| 字段 | 界面含义 |
| --- | --- |
| `module_type` | 调研、规划、实验或交付类型 |
| `status` | 本次 Run 的生命周期 |
| `module_data.interaction` | 当前待回答表单 |
| `module_data.interaction_history` | 已保存的交互与决定 |
| `module_data.experiments` | 该 Run 的原生实验记录 |
| `inputs` / `outputs` | 明确继承和发布的 Artifact 引用 |
| `module_data.parent_run_id` / `upstream_selection` | 下游分支来自哪个 Run / 候选 |
| `revision` | 状态修订号；提交旧版本会冲突，需要重新加载 |

项目 manifest 的模块索引用于总览；具体运行状态以对应 `module.json` 为准。UI 通过引擎命令修改状态，不建议直接编辑这些文件。

## ModuleRun 的状态

| 状态 | 你应该做什么 |
| --- | --- |
| `created` | 草稿，尚未排队 |
| `queued` | 已排队，检查是否需要开始执行 |
| `running` | 正在执行，查看当前操作和输出 |
| `waiting_input` | 查看确认、澄清或继续表单；自动实验若显示倒计时，到时会选推荐项，需要自己决定时点 **取消自动选择** |
| `paused` | 检查暂停原因，再决定恢复 |
| `completed` | 检查发布的结果与文件，再继续下游 |
| `failed` | 看错误与已有记录，决定重试或新分支 |
| `cancelled` | 本次运行已取消，保留历史 |

`pending_control` 表示暂停/取消已请求但尚未到达安全边界。点击按钮不意味着任意外部进程已立即终止。

一次 Run 可经历多次 Attempt，例如回答表单后从检查点继续。Attempt 不是一个新的科学实验，实验数量以登记的记录为准。

## 旧 task_plan 项目

用 v0.6.0 引擎打开旧项目的模块总览时，引擎会尝试一次性导入项目根目录的 `task_plan.json`。无需手动转换。升级前仍建议备份整个项目，尤其是原始数据和交付文件。

1. 引擎保留原文件，并将计划副本存到 `.mira/legacy/task_plan.json`。这个副本不包含整个项目。
2. 有可用内容的调研、规划、实验、结果阶段分别生成一个已完成的模块运行。原有多条实验记录归在同一个实验 Run 中。导入的 Run 标为 `completed` 表示历史资料已导入，不表示重新执行过实验或批准了计划草稿。
3. 如果项目内的交付文件可读取，导入时会保存该文件；找不到可用文件时，可能只有结果摘要。继续前请核对实验记录与附件。
4. `.mira/legacy_import.json` 中的 `status` 为 `complete` 后，再次打开不会重复导入。修改原计划也不会同步到已导入的 Run。想继续研究，请从总览选中已有候选，创建新的下游运行。

旧版 `/api/plan` 仍可读取旧计划。以下示例用于识别旧结构：

```json
{
  "phase": "experiment",
  "experiments": [],
  "result": {
    "output_path": "result/exports/experiment_report.md",
    "output_type": "report",
    "summary": "阶段结果总结"
  }
}
```

旧计划的字段要求可查 `/api/plan/contract`。新模块不能通过修改旧 `task_plan.status` 收尾。

## 排查状态不一致

1. 确认 API 地址、workspace 和当前项目路径，避免比较不同后端。
2. 先查待输入表单、Run 状态与 `pending_control`。旧项目显示为空时，核对根目录的 `task_plan.json` 是否可读、格式是否正确，再查导入标记和引擎日志。不要删除标记来强制重导。
3. 刷新项目，必要时重连 UI；引擎用快照与持久化事件重建状态。
4. 对照日志、`module.json` 和文件是否存在，不只看聊天中的“完成”。

更多协议细节见 [实时同步](./realtime-sync.md)。
