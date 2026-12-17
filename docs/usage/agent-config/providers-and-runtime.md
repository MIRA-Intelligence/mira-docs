---
sidebar_position: 3
---

# Provider 与运行时参数

使用 MiraUI 时，**首选「模型供应商」界面配置 Provider、模型和运行参数**。桌面 App 与 Web UI 使用同一操作入口；无须手动编辑配置文件。纯 CLI、部署自动化以及界面尚未提供的字段，再使用下文的高级配置。

## 首选：在 MiraUI 中设置

**[跟着视频配置自己的模型](/academy#models)**：以 DeepSeek 为例，依次完成测试、保存、拉取和主模型切换。

### 1. 打开模型供应商

先确认 UI 已连接引擎，然后选择以下任一入口：

- 顶部工具栏的四格图标，悬停提示 **模型供应商**（英文 **Providers**）。
- **设置 → 连接 → 管理供应商**（英文 **Settings → Connection → Manage providers**）。

左侧可以搜索供应商，列表按 **已启用 / 订阅套餐 / 按量计费** 分组。同一家供应商的套餐与按量接口可能不同，请选与你的账号相符的入口，再打开 **启用**。

![模型供应商设置：供应商、模型列表与活动模型](/img/v060/providers.png)

- 使用 [Mira AI](../ui/mira-ai.md) 时，登录 Mira 账号即可，无须填写 API Key。标为 **当前套餐不含** 的模型不可选；如果使用活动通行证，请直接从活动可用模型中选择。团队服务器模式不显示个人 Mira AI 入口。
- 接入多个 OpenAI 兼容服务时，点 **添加自定义供应商**，分别起一个不重名的名称，填写各自的地址和凭据。**新建的自定义供应商必须先保存，才能测试或拉取模型。**
- 团队服务器上标有 **团队** 的供应商由管理员维护。普通成员可以选用其模型，不能修改团队密钥。

### 2. 填写凭据与地址，测试后保存

| 界面项 | 如何填写 |
| --- | --- |
| **API Key** | 填该供应商的凭据；已配置时留空保留原密钥，不会清除它。界面只显示脱敏预览 |
| **API Base** | 官方服务可按输入框提示留空使用默认地址；代理、私有服务或指定区域填写实际 endpoint |
| **启用** | 将供应商加入已启用组；仍需选定主模型，启用本身不会切换当前模型 |
| **测试连接** | 用当前输入的密钥与地址检查供应商的模型获取能力；不会保存这些输入 |
| 右上角 **保存** | 将变更保存到当前连接的引擎，并返回最新配置 |

已有的 API Key 供应商可先点击 **测试连接**，再点击 **保存**。已有主模型时可先保留它，完成接入保存后再选择新模型。若初次保存报主模型无效，可先在下方「活动模型」填入供应商给出的真实模型 ID，再保存。

**先保存新密钥/地址，再点击「从供应商拉取」**：拉取读取引擎已保存的配置，不使用尚未保存的输入。「连接成功」主要说明模型获取接口可用，并不保证所选模型的生成、工具调用或权限全部可用；最后仍应发起一次简短对话确认。

### 3. 拉取模型，设为主模型，再保存

1. 点击 **从供应商拉取**。返回结果显示在右侧 **可用模型**，不会自动加入自己的模型列表。
2. 对需要的模型点击 **添加**，或点击 **全部添加**。不支持模型列表获取的服务，可在输入框手动填写真实模型 ID 后点击 **添加**。
3. 在已添加的模型行点击 **设为主模型**；也可在下方 **活动模型 → 主模型** 中选择供应商并填写模型。
4. 点击右上角 **保存**，等到「供应商已保存」，再关闭界面。

模型列表是自己的常用模型清单，不是失败时依次尝试的备用列表。通常 **添加** 不会切换主模型；本地 bundle 首次配置时，第一个添加的可用模型可能自动填入主模型。切换供应商后也可能自动选中该供应商列表中的第一项。保存前请核对 **活动模型** 中的供应商和模型 ID。

### 4. 为团队角色分配模型（可选）

在模型行右侧的小箭头打开 **分配角色** 菜单，选择 **设为指导者 / 设为执行者 / 设为评审员**。也可从团队群聊点 **配置角色模型**，在 **活动模型** 中逐项选择供应商和模型，然后 **保存**。

![模型行的主模型与团队角色分配菜单](/img/current/provider-role-menu.png)

*勾选标记表示这项已经使用了当前模型。图中是演示配置。*

- **指导者**：规划方向、决策与任务分配。
- **执行者**：执行批准后的具体任务。
- **评审员**：只读审阅与计划把关。

这些设置供 **团队 Profile** 使用，与是否登录团队服务器无关。各角色可以使用不同供应商。想让角色跟随主模型，把该角色的供应商选回 **自动检测**，清空模型框，看到 **继承（主模型）** 后保存。只改为「自动检测」不会清掉已有的角色模型。详见 [模型选择与候选回退](./model-router.md)。

### 5. 调整运行参数与模型参数（可选）

在消息输入区调整 **推理强度**，选择后会保存到引擎，并非只对本条消息生效。可用档位取决于当前模型和供应商；没有可选档位时保持 **模型默认**。管理员编辑团队默认档位时，使用 **模型供应商 → 运行参数**。

左侧 **运行参数** 可设置最大工具迭代次数、自动模式最大轮次以及工具工作区限制，修改后仍需点击右上角 **保存**。

![智能体运行参数设置](/img/current/provider-runtime.png)

*图中数字是示例值。自动模式最大轮次不是实验次数限制；本次实验的设置见 [实验输入与执行](../ui/experiment-inputs.md)。*

左侧 **模型参数** 可添加按模型名称匹配的请求参数规则：

1. 点击 **添加规则**，填写模型匹配字符串；支持通配符或不区分大小写的子串。
2. 添加参数名并选择 **数字 / 文本 / 布尔 / 忽略（不发送）**。例如某模型不接受 `temperature`，可以设置为「忽略」。
3. 点击 **保存**。规则覆盖内置默认值，按模型名匹配，并非仅作用于当前选中的供应商；只添加服务确实支持的参数。

![按模型匹配的请求参数规则](/img/current/provider-model-params.png)

*图中只为匹配 `deepseek/*` 的模型设置参数。没有特殊需要时保持规则为空。*

### 保存到哪里，何时生效

保存写入的是 **当前连接的引擎配置**：本地模式写本机，远程模式写服务器。使用团队服务器时，注意页面是否标为 **团队设置**：管理员在此处的修改会影响所有团队用户。

当前 gateway 会接收 UI 保存并重新加载运行时配置，常规 Provider/模型修改无需手动重启。保存失败时先处理界面错误、后端连接与文件权限；进行中的任务不应被视为已按新配置重新执行，验证切换请新开一次对话或运行。

OpenAI Codex、GitHub Copilot 等 OAuth 供应商在此页管理模型与绑定，不填写普通 API Key。登录应使用专用引导流程；纯 CLI 使用 `mira onboard --wizard`。

## 高级参考：Provider 清单与配置文件

以下字段面向纯 CLI、批量部署与未暴露在界面中的参数。使用 UI 的用户可在完成上述步骤后跳过 JSON 示例。表中的型号仅为接入示例，不代表当前账号可用目录，优先使用实际返回的模型 ID。

### 内置 Provider 清单

| Provider key | 说明 | 鉴权方式 | 典型 model 字段 |
| --- | --- | --- | --- |
| `miraAi` | [Mira AI](../ui/mira-ai.md) | Mira 账号登录 | 从账号可用模型中选择 |
| `nvidia` / `xai` | NVIDIA / xAI | API key | 按各自接口返回的 ID 填写 |
| `zhipuCodingPlan` / `dashscopeTokenPlan` / `kimiCode` / `minimaxTokenPlan` | 智谱、百炼、Kimi、MiniMax 套餐 | 对应套餐凭据 | 按套餐提供的 ID 填写 |
| `volcengineCodingPlan` / `volcengineAgentPlan` / `byteplusCodingPlan` | 火山引擎 / BytePlus 套餐 | 对应套餐凭据 | 按套餐提供的 ID 填写 |
| `openai` | OpenAI 官方 | API key | `openai/gpt-4o`、`openai/gpt-4o-mini` |
| `anthropic` | Anthropic 官方 | API key | `anthropic/claude-opus-4-5`、`claude-sonnet-4-5` |
| `azureOpenai` | Azure OpenAI（model = deployment 名） | API key + `apiBase` | `azure_openai/<deployment>` |
| `openrouter` | OpenRouter 网关 | API key | `openrouter/anthropic/claude-3.7-sonnet` |
| `aihubmix` | AiHubMix 国际/国内网关 | API key + 可选 `extraHeaders` | `aihubmix/...` |
| `siliconflow` | SiliconFlow 硅基流动 | API key | `siliconflow/Qwen/Qwen2.5-72B-Instruct` |
| `volcengine` / `byteplus` | 火山引擎 / 国际版 | API key | `volcengine/doubao-...` |
| `deepseek` | DeepSeek 官方 | API key | `deepseek/deepseek-chat`、`deepseek-reasoner` |
| `dashscope` | 阿里 DashScope | API key | `dashscope/qwen-max` |
| `zhipu` | 智谱 GLM | API key | `zhipu/glm-4.5` |
| `moonshot` | 月之暗面 Kimi | API key | `moonshot/kimi-...` |
| `minimax` | MiniMax | API key | `minimax/...` |
| `mistral` | Mistral | API key | `mistral/mistral-large-latest` |
| `gemini` | Google Gemini | API key | `gemini/gemini-2.0-flash` |
| `groq` | Groq | API key | `groq/llama-3.1-70b-versatile` |
| `stepfun` | 阶跃星辰 | API key | `stepfun/...` |
| `xiaomiMimo` | 小米 MIMO | API key | `xiaomi_mimo/...` |
| `qianfan` | 百度千帆 | API key | `qianfan/...` |
| `ollama` | 本地 Ollama | 见下方本地示例 | `ollama/qwen2.5:14b`、`llama3.2` |
| `vllm` | 本地 vLLM | 见下方本地示例 | 服务提供的模型 ID |
| `ovms` | OpenVINO Model Server | 按部署要求配置 | `ovms/<model>` |
| `custom` | 任意 OpenAI 兼容 endpoint | 自填 `apiKey` + `apiBase` | `custom/<whatever>` |
| `openaiCodex` | OpenAI Codex（OAuth） | OAuth 登录 | `openai_codex/...` |
| `githubCopilot` | GitHub Copilot（OAuth） | OAuth 登录 | `github_copilot/...` |

> OAuth 凭据由专用登录流程托管，不能按普通 API Key 保存。完整 CLI 可用 `mira onboard --wizard` 登录；预构建 `mira-engine` 本身不能独立完成登录。

### 常见配置文件示例

### OpenAI 官方

```json
{
  "agents": { "defaults": { "provider": "openai", "model": "openai/gpt-4o" } },
  "providers": { "openai": { "apiKey": "sk-..." } }
}
```

### Anthropic 官方

```json
{
  "agents": { "defaults": { "provider": "anthropic", "model": "anthropic/claude-opus-4-5" } },
  "providers": { "anthropic": { "apiKey": "sk-ant-..." } }
}
```

### OpenRouter（一把钥匙调全家）

```json
{
  "agents": { "defaults": {
    "provider": "openrouter",
    "model": "anthropic/claude-sonnet-4-5"
  }},
  "providers": { "openrouter": { "apiKey": "sk-or-v1-..." } }
}
```

> 用 OpenRouter 时 `model` 既可以写 `anthropic/claude-sonnet-4-5`（简短），也可以写 `openrouter/anthropic/claude-sonnet-4-5`（带前缀）。

### Azure OpenAI（注意 model = deployment 名）

```json
{
  "agents": { "defaults": {
    "provider": "azureOpenai",
    "model": "azure_openai/my-gpt-4o-deployment"
  }},
  "providers": {
    "azureOpenai": {
      "apiKey": "<azure-key>",
      "apiBase": "https://my-resource.openai.azure.com"
    }
  }
}
```

### 任意 OpenAI 兼容 endpoint（`custom`）

```json
{
  "agents": { "defaults": { "provider": "custom", "model": "custom/qwen2.5-72b" } },
  "providers": {
    "custom": {
      "apiKey": "<key>",
      "apiBase": "https://my-gateway.example.com/v1",
      "extraHeaders": { "X-Tenant": "lab-skmr" }
    }
  }
}
```

### 本地 Ollama

以下两个示例假设本机服务未开启鉴权。v0.6.0 的模型初始化仍会检查 `apiKey` 是否非空，示例中的 `local` 只是占位值。如果服务要求鉴权，必须改用它签发的真实密钥。

```json
{
  "agents": { "defaults": { "provider": "ollama", "model": "qwen2.5:14b" } },
  "providers": { "ollama": { "apiBase": "http://localhost:11434", "apiKey": "local" } }
}
```

### 本地 vLLM

```json
{
  "agents": { "defaults": { "provider": "vllm", "model": "vllm/Qwen/Qwen2.5-32B-Instruct" } },
  "providers": { "vllm": { "apiBase": "http://localhost:8000/v1", "apiKey": "local" } }
}
```

### OAuth：OpenAI Codex / GitHub Copilot

```bash
mira onboard --wizard
# → 选 openai-codex 或 github-copilot → 浏览器登录
```

不要在 config.json 里写 key——`openaiCodex` / `githubCopilot` 字段不会由普通配置保存流程序列化 OAuth 凭据，token 由专用流程托管。只安装预构建 `mira-engine` 时，请改用原生 UI 引导或先安装完整 `mira` CLI 完成登录。

Azure 适配器当前使用 Responses API，并在资源地址后拼接 `openai/v1/`。`apiBase` 填资源根地址；不再按旧说明设置 `extraHeaders.api-version`。

## `provider: "auto"` 的匹配规则

```mermaid
flowchart TB
    A[读 model 字段] --> B{"模型名前缀？<br/>e.g. anthropic/..."}
    B -- 是 --> C{有密钥、本地服务或账号登录类型？}
    C -- 是 --> P1([使用该 provider])
    C -- 否 --> K
    B -- 否 --> K{"关键词匹配<br/>如 claude / gpt / qwen ?"}
    K -- 有可用匹配 --> P1
    K -- 无可用匹配 --> L{"已配置地址的本地服务？"}
    L -- 有 --> P1
    L -- 无 --> M[最终兜底：第一个有 key 的非 OAuth provider]
    M --> P1
```

同一模型可以从多个网关访问时，建议明确指定 `provider`，避免请求发到其他服务。自动匹配不代表账号已登录或通过鉴权。

## 运行时参数怎么调

| 字段 | 默认 | 调高的代价 | 调低的代价 |
| --- | --- | --- | --- |
| `maxTokens` | `8192` | 单回合更慢、更贵 | 输出可能被截断 |
| `temperature` | `0.1` | 输出更跳 | 输出更死板 |
| `maxToolIterations` | `500` | 允许更多工具调用，可能增加费用 | 长任务可能提前停止 |
| `maxToolResultChars` | `16000` | 上下文吃紧 | 工具输出被截断 |
| `contextWindowTokens` | `65536` | 模型窗口够才有意义 | 早早触发上下文压缩 |
| `reasoningEffort` | `null` | 可能增加耗时与费用 | `null` 使用模型默认值，并不等于关闭推理 |
| `providerRetryMode` | `standard` | `persistent` 死磕同一 provider | `standard` 更早 fallback |

研究/工程任务的常用基线：

```json
{ "agents": { "defaults": {
  "temperature": 0.1,
  "maxTokens": 8192,
  "maxToolIterations": 80,
  "maxToolResultChars": 16000,
  "contextWindowTokens": 128000,
  "reasoningEffort": null,
  "providerRetryMode": "standard"
}}}
```

`reasoningEffort` 没有适用于所有模型的固定档位。只使用当前接入支持的值；不确定时保留 `null`。

## 环境变量（适合 CI / Docker）

`MIRA_*` 可提供未被配置文件显式指定的值，嵌套字段用 `__`。已写在配置文件中的值优先，修改已有模型应在 UI/配置文件中操作；也可在字符串配置中使用 `${VAR}`，由运行时解析。

```bash
export MIRA_AGENTS__DEFAULTS__MODEL="openai/gpt-4o"
export MIRA_AGENTS__DEFAULTS__TEMPERATURE=0.0
export MIRA_PROVIDERS__OPENAI__API_KEY="sk-..."
export MIRA_PROVIDERS__OPENROUTER__API_KEY="sk-or-..."
```

## 验收检查

- [ ] UI 已连接正确的本地或远程引擎；供应商已启用，主模型与接入匹配。
- [ ] 修改后点击 **保存**，重新打开页面仍能看到模型和绑定；已存密钥保持脱敏。
- [ ] **测试连接** 无错误；新密钥/地址已保存后再拉取模型。
- [ ] 新开一次简短对话得到真实回复，确认生成权限与模型 ID；连接测试不能替代这一步。
- [ ] 纯 CLI 用户用 `mira status` 核对配置，再用 `mira agent -m "ping"` 验证实际请求。
