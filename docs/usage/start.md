---
sidebar_position: 1
hide_table_of_contents: true
---

import {
  ScenarioPickerProvider,
  ScenarioPicker,
  Scenario,
  ScenarioFallback,
} from '@site/src/components/ScenarioPicker';

# 快速开始

第一次用 Mira，选 **在这台电脑上用**。下载带引擎的桌面安装包，登录 Mira 账号或接入自己的模型，发一条消息就能检查是否装好。

喜欢边看边操作？打开 **MIRA Academy** 的[安装与第一次对话](/academy#start)。如果已有 API Key，可直接看[用自己的密钥配置模型](/academy#models)。

本文对应 **2026 年 12 月 17 日发布的桌面版和引擎 0.6.0 正式版**。已经安装了旧版？先看 [升级说明](../deployment/release-and-package.md#upgrade)。

<ScenarioPickerProvider defaultScenario="desktop-local">

<ScenarioPicker
  question="你想在哪里用 Mira？"
  scenarios={[
    {
      id: 'desktop-local',
      emoji: '🖥️',
      title: '在这台电脑上用',
      subtitle: '苹果芯片 Mac 或 Windows x64。不用装 Python。',
      badge: '推荐',
    },
    {
      id: 'desktop-remote',
      emoji: '☁️',
      title: '连接服务器',
      subtitle: '已有团队服务器地址，或者能用 SSH 登录远程电脑。',
    },
    {
      id: 'cli',
      emoji: '⌨️',
      title: '只用命令行',
      subtitle: '在终端运行 Mira，适合 Linux 用户或编写脚本。',
    },
    {
      id: 'cli-and-ui',
      emoji: '🧰',
      title: '命令行 + 桌面',
      subtitle: '自己安装和管理本机引擎，再连接桌面界面。',
    },
    {
      id: 'dev',
      emoji: '🛠️',
      title: '源码开发',
      subtitle: '在本机运行和调试两个仓库的 0.6.0 源码。',
    },
  ]}
/>

<ScenarioFallback>

点上面一张卡片查看对应步骤。只需完成一种方案。

</ScenarioFallback>

<Scenario id="desktop-local" title="🖥️ 在这台电脑上用">

### 1. 下载 `MIRA-bundle`

打开 [桌面版 0.6.0 下载页](https://github.com/MIRA-Intelligence/mira-ui/releases/tag/v0.6.0)，在页面下方的 **Assets** 中选一个文件。`bundle` 已经包含负责执行任务的引擎。

| 电脑 | 下载文件 | 怎么确认机型 |
| --- | --- | --- |
| 苹果芯片 Mac | `MIRA-bundle-0.6.0-mac-arm64.dmg` | 苹果菜单 → 关于本机，芯片是 Apple M 系列 |
| Windows x64 | `MIRA-bundle-0.6.0-win-x64-setup.zip` | 设置 → 系统 → 系统信息，系统类型显示基于 x64 的处理器 |

这次没有 Intel Mac、Linux 或 Windows ARM64 的桌面安装包。可改选上方的 **只用命令行**，或在受支持的电脑上连接服务器。不要下载页面底部的 Source code 来安装桌面版。

### 2. 安装并首次启动

- **Mac**：双击 `.dmg`，把 MIRA 拖到「应用程序」，再从「应用程序」打开。若系统拦截，先核对下载来源和单位的安装要求。
- **Windows**：右键 `.zip` → **全部解压**，打开解压后的文件夹，双击文件名以 `-setup.exe` 结尾的安装程序，按提示安装。安装本机服务时可能需要管理员确认。

打开 MIRA，等它检查、安装或更新本机引擎。正常情况下不用填服务器地址或令牌。若一直停在「引擎启动中」，打开 **设置 → 连接 → 本机 → 刷新状态**，按 [启动失败排查](../faq/troubleshooting.md#1-ui-无法连接后端) 处理。

### 3. 选一种方式接入 AI

首次连接时，如果还没配置模型或缺少密钥，并且账号功能可用，应用会提示 **欢迎使用 Mira**。已有可用模型可以直接跳到第 4 步。

**没有 API Key：用 Mira 账号登录。**

1. 点 **使用 Mira 账号登录（赠送积分）**。没看到欢迎窗口时，也可以打开 **设置 → 账号**。
2. 在浏览器里核对登录码，确认与应用显示的一致后再同意登录。回到 MIRA 等待结果。
3. 如果询问是否切换主模型，想用 Mira AI 就点 **切换到 Mira AI**；想继续用原模型则点 **保持不变**。已登录的用户也可能直接看到 **使用 Mira AI**。

<img src="/img/v060/welcome.png" width="440" alt="欢迎窗口：选择 Mira 账号登录或使用自己的 API Key" />

右上角出现头像后，点击 **账号设置** 可以查看余额和可用的活动积分。详见 [Mira AI 账号与积分](./ui/mira-ai.md)。

**已有自己的 API Key 或本地模型：用自己的供应商。**

1. 点 **使用我自己的 API Key**，或打开 **设置 → 连接 → 管理供应商**。
2. 选中并启用供应商，按页面提示填 API Key 和服务地址（API Base），点 **保存**。本地模型要先在引擎所在的机器上启动模型服务，或填它能访问的地址。
3. 点 **测试连接**，再点 **从供应商拉取**。在「可用模型」中添加一个有权限使用的模型。如果服务不支持拉取，就手动填服务提供的模型 ID。
4. 点 **设为主模型**，再次 **保存**。如果首次保存就提示主模型无效，在「活动模型」里填入供应商提供的模型 ID 再保存。详细步骤见 [模型供应商设置](./agent-config/providers-and-runtime.md)。

![在模型供应商页面配置自己的服务并选择模型](/img/v060/providers.png)

### 4. 发第一条消息

在左侧选择 **对话 → 新建对话**，输入：

> 请用三句话介绍你能帮我做什么，不要读取文件或运行命令。

收到正常回复，就说明桌面、引擎和模型都已连通。只想问问题，到这里就可以了。若提示积分不足、模型不可用或密钥错误，见 [模型接入排查](../faq/troubleshooting.md#model-access)。

本机运行引擎不等于模型也在本机。使用云端模型时，对话和用于回答的文件片段可能发给模型服务。处理敏感资料前先看 [私密会话](./ui/privacy.md)。

### 5. 需要保存任务和结果时，再建项目

1. 在左侧切到 **项目**，点 **新建项目**，填名称，核对保存位置后点 **创建项目**。
2. 先试 **调研**。例如输入「帮我比较三种常见的笔记整理方法，列出各自适合的场景」。如果出现确认表单，核对范围后再继续。
3. 要做实验时，可在启动窗口选择手动或自动。第一次建议选手动，逐次查看结果，决定继续还是结束并汇总。
4. 需要报告时，选中这次的结果并启动 **结果交付**。打开生成的文件核对内容。不必每次都从调研开始，也不用把所有步骤都做完。

![创建项目时先核对完整路径，示例为定量 MRI 方法比较](/img/current/create-project.png)

继续了解 [快速对话](./ui/quick-chat.md)、[实验输入](./ui/experiment-inputs.md) 和 [结果交付](./ui/result-center.md)。

</Scenario>

<Scenario id="desktop-remote" title="☁️ 连接服务器">

### 1. 下载 `MIRA-standalone`

从 [桌面版 0.6.0 下载页](https://github.com/MIRA-Intelligence/mira-ui/releases/tag/v0.6.0) 的 **Assets** 下载只带界面的安装包。已经有 `bundle` 的用户可以直接切换连接方式。

- **苹果芯片 Mac**：`MIRA-standalone-0.6.0-mac-arm64.dmg`，打开后把 MIRA 拖到「应用程序」。
- **Windows x64**：`MIRA-standalone-0.6.0-win-x64-setup.zip`，全部解压后运行里面的 `-setup.exe` 安装程序。

### 2. 在「设置 → 连接」里选择

`standalone` 不带引擎。初次打开若提示找不到本机引擎，直接进入连接设置。

| 你拿到的信息 | 选哪一项 | 怎么填 |
| --- | --- | --- |
| 团队给的 Mira Server 网址和账号 | **团队服务器** | 填根地址，如 `https://mira.example.com`，不要加 `/api`；点 **登录**，使用服务器账号和密码 |
| 自己能用 SSH 登录服务器 | **远程服务器（SSH）** | 填 SSH 主机别名或 `user@host`，点 **连接**。首次连接先向管理员核对主机指纹。若提示安装引擎，确认主机和安装位置后再决定 |
| 只有一对 API、WebSocket 地址和引擎令牌 | **直连 URL**（已弃用） | 仅用于维护已有连接。先看 [直连与令牌设置](../deployment/self-hosted.md#direct)，不要通过明文网络发送令牌 |

### 3. 检查是否连对了

等状态显示已连接或工作区启动完成，核对主机和登录账号。打开 **对话 → 新建对话**，发送「你好，请用一句话回答」。如果没有可用模型，SSH 用户可在 **管理供应商** 设置；团队用户先向管理员确认可用模型。

项目、模型配置和任务都在所连接的引擎上。需要填写文件路径时，使用服务器能看到的路径。更多见 [自托管部署](../deployment/self-hosted.md)。

</Scenario>

<Scenario id="cli" title="⌨️ 只用命令行">

### 1. 安装 `mira-engine`

准备 Python 3.11 或更高版本。新建一个独立环境，避免影响其他 Python 项目。

**macOS / Linux：**

```bash
python3 -m venv ~/.venvs/mira
source ~/.venvs/mira/bin/activate
python -m pip install "mira-engine==0.6.0"
mira --version
```

**Windows PowerShell：**

```powershell
py -3.12 -m venv "$HOME\.venvs\mira"
& "$HOME\.venvs\mira\Scripts\Activate.ps1"
python -m pip install "mira-engine==0.6.0"
mira --version
```

Windows 示例使用 Python 3.12，按已安装版本调整。重新打开终端后，只需再次执行对应的激活命令。

### 2. 选模型并保存

```bash
mira onboard --wizard
```

按向导选择供应商、完成登录或填写密钥，选择能用的模型，最后确认保存。默认配置文件是 `~/.mira/config.json`。已有配置的用户如果改用 `mira onboard`，看到 `Overwrite?` 时选 **N** 保留原值。

需要单独登录 Mira 账号可用 `mira account login`，没有浏览器的服务器可加 `--no-browser`，再在自己的浏览器里按提示确认。用 `mira account status` 查看账号和推荐模型。**登录不等于切换主模型**，仍需检查向导中的模型选择。

### 3. 发第一条消息

```bash
mira status
mira agent -m "请用一句话介绍你能做什么"
```

`mira status` 用来核对配置和工作区；收到正常回复才说明模型可以调用。想连续对话，直接运行 `mira agent`。只用命令行不用启动网关。

后续见 [命令行参考](../cli-reference.md)、[配置文件示例](#provider-config-ref) 和 [本地服务](../deployment/local-engine-service.md)。

</Scenario>

<Scenario id="cli-and-ui" title="🧰 命令行 + 桌面">

### 1. 安装并启动自己的引擎

使用 Python 3.11 或更高版本，先激活自己的虚拟环境，在终端运行：

```bash
python -m pip install "mira-engine==0.6.0"
mira --version
mira gateway --host 127.0.0.1 --port 18790
```

保持这个终端打开。0.6.0 可以先启动网关，再到界面选模型。已经使用 [本地服务](../deployment/local-engine-service.md) 的用户不要重复启动。

### 2. 连接桌面界面

1. 按 [安装包清单](../deployment/release-and-package.md#我该下载哪个桌面包) 安装 `MIRA-standalone`。它不管理你在终端启动的网关。
2. 另开一个终端，激活同一个 Python 环境，运行 `mira gateway-token`。令牌只给自己的客户端用，不要发到聊天里。
3. 在 **设置 → 连接 → 直连 URL** 中填写 API 地址 `http://127.0.0.1:18790/api`、WebSocket 地址 `ws://127.0.0.1:18790/ws` 和 **引擎令牌**，点 **保存**。这是连接自己管理的本机网关的方式；跨机器请优先选 SSH。
4. 若尚未配置模型，在欢迎窗口登录 Mira 账号或用 [自己的模型供应商](./agent-config/providers-and-runtime.md)。新建对话发一句「你好」验证。

前台网关可在原终端按 `Ctrl+C` 停止。要在关掉终端后继续使用，请改为 [后台服务](../deployment/local-engine-service.md)。

</Scenario>

<Scenario id="dev" title="🛠️ 源码开发">

### 1. 启动引擎

准备 Git、Python 3.11+、Node.js 20 和 npm。在独立 Python 环境中运行：

```bash
git clone --branch v0.6.0 --recurse-submodules https://github.com/MIRA-Intelligence/mira.git
cd mira
python -m pip install -e ".[dev]"
mira gateway --host 127.0.0.1 --port 18790
```

### 2. 启动界面

在原来的父目录另开终端：

```bash
git clone --branch v0.6.0 https://github.com/MIRA-Intelligence/mira-ui.git
cd mira-ui
npm ci
npm run dev
```

打开终端给出的地址（默认 `http://localhost:5173`）。用桌面窗口调试则改为 `npm run dev:electron`。

用引擎所在环境运行 `mira gateway-token`，在 **设置 → 连接 → 直连 URL** 中保存令牌。默认端点是 `http://127.0.0.1:18790/api` 和 `ws://127.0.0.1:18790/ws`。改用其他端口时，核对 `VITE_API_URL`、`VITE_WS_URL` 及引擎允许的网页来源。

### 3. 测试与打包

在引擎仓库运行 `python -m pytest`，在界面仓库运行 `npm test`。发布相关命令见 [打包与发布](../deployment/release-and-package.md)。

</Scenario>

</ScenarioPickerProvider>

## `mira-engine` 和 `mira` 有什么区别？ {#mira-engine-install}

`mira-engine` 是 Python 包名。安装后，`mira` 用来对话、配置和启动网关，`mira-engine` 用来管理后台服务。只装桌面整合包，不代表终端里也能直接输入这些命令。

[引擎下载页](https://github.com/MIRA-Intelligence/mira/releases/tag/v0.6.0) 另有独立运行文件，适合只需要服务管理命令的部署。要用 `mira onboard`、`mira agent` 或 `mira remote setup`，请选上面的 **只用命令行**，安装 Python 包。

## Provider 高级配置文件参考 {#provider-config-ref}

一般用 [模型供应商页面](./agent-config/providers-and-runtime.md) 或 `mira onboard --wizard` 即可。只有需要手工维护配置时，才把下面的字段合并到实际使用的 `config.json`。先备份，不要覆盖整份文件。

<details>
<summary>示例：使用本机 Ollama</summary>

先安装并启动 [Ollama](https://ollama.com/)，用 `ollama list` 查看实际的模型名称。下面假设已经有 `qwen2.5:14b`，且模型服务与引擎在同一台机器上。

```json
{
  "agents": {
    "defaults": { "provider": "ollama", "model": "qwen2.5:14b" }
  },
  "providers": {
    "ollama": { "apiBase": "http://127.0.0.1:11434" }
  }
}
```

</details>

<details>
<summary>示例：使用 OpenRouter</summary>

把占位文字换成自己账号可用的模型 ID 和密钥。不要把配置文件提交到代码仓库。

```json
{
  "agents": {
    "defaults": { "provider": "openrouter", "model": "供应商提供的模型ID" }
  },
  "providers": {
    "openrouter": { "apiKey": "你的API密钥" }
  }
}
```

</details>

手改配置后，如果网关正在运行，先确认任务可以中断，再 [重启对应引擎](../deployment/local-engine-service.md)。需要浏览器授权的账号请用登录流程，不要把登录码写成 API Key。

## 下一步去哪

- [快速对话](./ui/quick-chat.md) · [项目和任务状态](./ui/task-plan-and-status.md) · [结果交付](./ui/result-center.md)
- [模型选择与回退](./agent-config/model-router.md) · [技能与工具](./agent-config/skills-and-tools.md) · [MCP 工具](./ui/mcp.md)
- [远程部署](../deployment/self-hosted.md) · [常见问题](../faq/troubleshooting.md) · [版本更新](../updates.md)
