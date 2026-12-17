---
title: 模型选择与候选回退
sidebar_position: 2
---

# 模型选择与候选回退

当前引擎使用默认模型和可选候选列表；团队 Profile 还可分别指定角色模型。旧文档中的 `routeByComplexity`、`routeModel` 和 small/medium/large 配置已不在当前 schema 与运行路径中，不应继续使用。

## 首选通过 UI 选择模型

打开 **模型供应商**，选择与你账号相符的订阅套餐或按量计费服务。使用 [Mira AI](../ui/mira-ai.md) 时先登录，再从账号可用的模型中选择。使用自己的接口时，先保存凭据与地址，再拉取或手动添加模型。

在模型行点 **设为主模型**，或在 **活动模型 → 主模型** 中选择供应商和模型，核对两者匹配后点 **保存**。只需一个模型时，到这里就可以开始对话。详细步骤与截图见 [Provider UI 指南](./providers-and-runtime.md)。

UI 的常用模型列表用于选择和分配模型，不是按顺序执行的候选回退列表。当前 UI 主模型输入是单模型；需要配置多候选时使用下文的高级字段。

## 高级：默认模型与候选

单模型时填写 `agents.defaults.model`。需要候选回退时，该字段可接收按优先顺序排列的模型 ID 数组：

```json
{
  "agents": {
    "defaults": {
      "provider": "custom",
      "model": ["primary-model-id", "backup-model-id"],
      "providerRetryMode": "standard"
    }
  },
  "providers": {
    "custom": {
      "apiBase": "https://gateway.example.com/v1",
      "apiKey": "<key>"
    }
  }
}
```

示例模型 ID 是占位符，替换为服务真实提供的 ID。第一个候选是默认模型；后续候选用于运行时支持的失败回退。所有候选都需要可用的凭据与接入。

显式固定 Provider 时，请填写该接入可用的模型。遇到可重试的错误时，引擎可以尝试下一项，后续请求可能优先使用最近成功的模型。账号余额不足等不可重试的错误不会触发这种回退，需先处理报错。

## 团队角色

在团队群聊点 **配置角色模型**，或打开 **模型供应商 → 活动模型**。可以只给某一个角色指定模型，其余角色跟随主模型。也可以在模型行的 **分配角色** 菜单中直接指定。完成后点 **保存**。

| 角色 | 主要任务 | 模型字段 | Provider 字段 |
| --- | --- | --- | --- |
| 指导者 | 决定方向、分配任务 | `supervisorModel` | `supervisorProvider` |
| 执行者 | 检索、执行实验并汇报 | `studentModel` | `studentProvider` |
| 评审员 | 只读审查证据和结论 | `criticModel` | `criticProvider` |

- **跟随主模型**：清空角色模型，保存后该角色继承主模型、供应商及其候选列表。只填写角色供应商不会单独生效。
- **单独指定**：同时选择角色供应商和模型。角色模型有值时，「自动检测」表示按该模型匹配供应商，不表示跟随主模型。配置文件中的角色模型字段也支持候选列表。

## 检查配置

在 UI 的 Provider 窗口获取模型并测试连接。`mira status` 可查看配置路径、workspace、默认模型、角色模型和本地凭据状态，不能证明上游模型请求已成功。

运行实际任务时，结合日志核对使用的 Provider、模型与错误。不要再寻找旧文档中的 `[router] tier=small` 日志或“effective tiers”输出。

更多配置见 [Provider 与运行时参数](./providers-and-runtime.md)。
