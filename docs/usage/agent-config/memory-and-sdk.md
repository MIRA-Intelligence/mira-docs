---
sidebar_position: 7
---

# 记忆与 Python SDK

换一段对话后，Mira 仍可能记得你偏好的报告格式，但不一定记得上一轮实验的每个数值。会话历史和长期记忆是两回事；换一个会话编号也不会清空共享记忆。

## 记忆保存在哪里

MIRA 0.6.0 把共享记忆放在**引擎所在电脑**的数据目录 `MIRA_HOME` 下，默认是 `~/.mira`。例如，默认的共享知识文件是 `~/.mira/mind/MEMORY.md`，不在工作区的 `memory/` 里。若设置过 `MIRA_HOME`，请用实际目录替换 `~/.mira`。

| 想查看什么 | 位置与用途 |
| --- | --- |
| 共享的长期记忆 | `~/.mira/mind/SOUL.md` 记录助手风格，`USER.md` 记录用户偏好，`MEMORY.md` 保存可跨对话使用的知识。三个文件都在 `mind/` 下。 |
| 普通对话的历史摘要 | `~/.mira/mind/history.jsonl`，供后台整理记忆使用，不是完整聊天记录。 |
| 项目记忆 | 项目目录下的 `memory/MEMORY.md` 和 `memory/history.jsonl`，用于跟进项目决策、实验结果和文件位置。 |
| 私密快速对话的记忆 | `~/.mira/private/mind/history.jsonl` 和 `~/.mira/private/mind/MEMORY.md`，与共享记忆分开整理，没有单独的 `USER.md` 或 `SOUL.md`。 |

从旧版升级后，引擎会尝试把原来保存在默认工作区的长期记忆迁到 `mind/`。若在旧位置找不到偏好设置，先检查新目录，不要直接用旧文件覆盖新内容。

普通项目的历史摘要还会写入共享历史，供 Mira 从不同项目中归纳通用经验。**私密项目**的历史摘要留在该项目内，不会再写入共享历史。即使是私密项目，也要留意项目目录本身的共享、备份和同步范围。

私密会话可以使用共享记忆和私密记忆；普通会话不能读取私密记忆。要让普通对话也知道某条偏好，可在 **设置 → 隐私 → 私密记忆** 中核对内容，点 **移到共享记忆** 并确认。只会移动选中的条目，不会公开整段对话。详见 [私密会话与保险库](../ui/privacy.md)。

## 记忆何时更新

对话变长时，引擎会把较早的内容整理成历史摘要；项目还可以在这一步更新自己的 `memory/MEMORY.md`。后台整理任务（Dream）再分批处理新增的历史，分别更新共享和私密长期记忆。所以刚说过的话不一定立刻出现在记忆文件中。整理也会调用模型，私密记忆分开保存不等于只在本机处理。

要复现实验，请保留运行记录、产物和源数据，不要只依赖摘要。

### 手动整理、检查和恢复

1. 在对话中发送 `/dream`。引擎会先整理共享历史，再整理私密历史。`Dreaming...` 表示已启动，`Dream completed` 表示已完成。`Dream: nothing to process.` 通常表示没有待处理的历史，不表示刚发出的每句话都已写进记忆。
2. 发送 `/dream-log` 查看最近一次**共享记忆**的改动。想看更早的版本，先发送 `/dream-restore` 列出最近的版本，再用 `/dream-log <sha>` 预览。把 `<sha>` 换成列表中的版本号。
3. 确认需要恢复时，才发送 `/dream-restore <sha>`。成功后会返回新的版本号，可用 `/dream-log` 检查恢复结果。

**恢复会把三个共享记忆文件一起恢复到所选改动之前的状态。** 如果选择较早的版本，之后的修改也会受影响。首个版本没有更早的状态，不能这样恢复。这些查看和恢复命令不针对私密记忆、项目文件或实验记录。

### 调整自动整理周期

Dream 配置在 `agents.defaults.dream`：

```json
{
  "agents": {
    "defaults": {
      "dream": {
        "intervalH": 2,
        "modelOverride": null,
        "maxBatchSize": 20,
        "maxIterations": 10
      }
    }
  }
}
```

引擎服务运行时，默认每 2 小时整理一次（`intervalH`）。`modelOverride` 可指定整理用的模型；`maxBatchSize` 限制每批处理的历史条数，`maxIterations` 限制编辑阶段的工具调用次数。旧配置如仍有 `cron`，它会优先于 `intervalH` 决定运行时间。

## Python 中调用 MIRA

安装完整 `mira-engine` Python 包并配置 Provider 后：

```python
import asyncio
from mira_engine import Mira

async def main():
    bot = Mira.from_config(workspace="/path/to/project")
    result = await bot.run(
        "读取本项目 README，列出需要补充的运行说明。",
        session_key="sdk:docs-review",
    )
    print(result.content)
    print(result.tools_used)

asyncio.run(main())
```

`Mira.from_config(config_path=None, workspace=...)` 加载配置并可覆盖工作区。`run` 接收消息、会话 key 和可选 hooks，返回 `RunResult`。当前实现将文本写入 `content`；`tools_used` 和 `messages` 仍返回空列表，不应当作完整审计记录。不同 session key 用于隔离对话历史。

SDK 运行一次 Agent 请求不等于启动 UI 的模块流水线。需要读取或控制已有 ModuleRun 时，使用 [workflow CLI](../../cli-reference.md#mira-workflow) 或 [workflow API](../ui/realtime-sync.md)。

## Hooks

从 `mira_engine.agent` 导入 `AgentHook` / `AgentHookContext`，可观察模型迭代、流式输出和工具执行。多个 hooks 按顺序组合，`finalize_content` 的输出传给下一个 hook。

参考：[Python SDK 示例](https://github.com/MIRA-Intelligence/mira/blob/v0.6.0/docs/PYTHON_SDK.md) 与 [0.6.0 记忆实现](https://github.com/MIRA-Intelligence/mira/blob/v0.6.0/mira_engine/agent/memory.py)。
