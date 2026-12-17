---
sidebar_position: 4
---

# Skills 与 Tools

## 这一页解决什么

- `{{PROJECT_CORE_NAME}}` 内置了哪些 skill？哪些可以直接拿来用？
- Skill 与 Tool 的边界在哪？
- 怎么限制 / 放开 Agent 能用的工具？
- 怎么挂一个自定义的 MCP server？

## Skill vs Tool — 一句话区分

- **Tool** = “**能做**什么”：写文件、执行 shell、发 HTTP 请求、调 MCP server。粒度细，原子。
- **Skill** = “**怎么做**一件事”：一段写好的 SOP（Markdown + 可选脚本），告诉 Agent “要做 X，按以下步骤、用以下工具、产出以下文件”。粒度粗，可复用。

> 你可以理解为：Tools 是手脚，Skills 是肌肉记忆。

## 当前 Skill 目录

随引擎提供的技能位于 `mira_engine/skills/builtin_skills/`。MIRA Hub 目录里的其他技能需要另行安装。下表是常见示例，实际可用的技能以界面列表为准。

| 当前目录 | 示例 | 用途 |
| --- | --- | --- |
| `medical-image-analysis/` | `medical-image-analysis`、`tools/monai` | 医学影像深度学习与工具 |
| `data_processing/` | `tools/pydicom`、`tools/dicom2nifti`、`tools/nibabel`、`tools/pyradiomics` | 数据整理、转换、特征提取 |
| `ml-statistics/` | `radiomics`、`survival-analysis`、`statistical-analysis`、`scikit-learn` | 影像组学、统计与建模 |
| `research/` | `literature-search`、`literature-review`、`scientific-method`、`paper2mcp`、`paper-reproduce` | 文献检索、综述、研究设计与[论文复现](../ui/mcp.md#from-paper) |
| `visualization/` | `matplotlib`、`seaborn`、`plotly`、`scientific-visualization` | 图表与可视化 |
| `documents/` | `docx`、`pdf`、`pptx`、`scientific-writing` | 文档处理与科研写作 |
| `engineering/`、`tools/` | `test-driven-development`、`skill-creator`、`find-skills`、`memory`、`cron` | 工程与辅助任务 |

旧的 `medical-image-dl-pipeline` 已重组为医学影像分析入口；旧检索名称 `pubmed-search` / `multi-search-engine` 已合并到当前 `literature-search`。找不到旧名称时，选择实际可用的技能，不照旧路径手写调用。

自定义技能可放在项目或工作区的 `.mira/skills/<name>/SKILL.md`；也兼容 `<workspace>/skills/<name>/SKILL.md`。

技能说明不是实验结果或依赖安装证明，仍需核对输入与实际工具执行。

## UI 选择 Skill 与插件

点顶部工具栏的闪电图标打开 **技能插件**，可以启用、停用技能，或从本地目录、ZIP 包安装插件。这里的设置对所有对话和项目生效。启用技能后，不需要每次手动选择，也不会把所有技能的完整说明都放进每条消息。

- **按需加载**：除默认加载的技能外，模型先看到技能名称和简介。Mira 会根据任务或明确的续做请求提示可能相关的技能，模型再按需读取完整说明。匹配到技能不等于已加载。
- **指定本次使用**：点输入区的 **Skill** 搜索并选择，或在消息里输入 `$技能名`（例如 `$pdf`，名称须在可用列表中）。指定的技能无法继续时，Mira 会询问是否允许改用其他方案。
- **查看实际加载情况**：打开对话或项目，点底部状态栏的 **Skill 加载记录**，查看时间、来源及是否只读取了部分内容。加载记录只说明读取了指令，不能证明工具已运行或任务已完成。

模块的技能调用仍受当前执行批准约束。团队委派不能跳过主 Run 的确认或手动实验边界。

### 从 Mira Hub 安装其他技能

1. 在 [Mira Hub](https://hub.mira-intelligence.com/) 找到技能，先看来源、用途和运行要求。`paper2mcp` 在 0.6.0 已内置，不需要重复安装。
2. 复制页面上的安装提示到 Mira 对话，或者下载技能 ZIP，在顶部闪电图标 **技能插件** 中导入。0.6.0 若提示「MIRA Desktop 没有响应」，可直接使用这两种方式，无须重装桌面端。
3. 新建对话，点 **Skill**，搜索技能名称。**技能 ZIP** 在「技能插件」安装；**MCP 服务 ZIP** 则用插头图标进入 [MCP 服务](../ui/mcp.md#from-zip)，不要混用。

## Tool 清单

| Tool | 配置入口 | 是否默认开 | 说明 |
| --- | --- | --- | --- |
| `filesystem` | 内置 | ✅ | `read_file` / `write_file` / `list_dir` 等，按运行时路径策略检查，实验可授权额外只读输入 |
| `exec`（shell） | `tools.exec` | ✅ | 子进程执行，支持超时、后台任务和可选沙箱（Linux `bwrap`、macOS `seatbelt`） |
| `bg` | 引擎按权限提供 | 视角色和策略 | 配合 `exec(background=true)` 查看和停止后台任务 |
| `web` | `tools.web` | ✅ | 抓页面、查搜索引擎 |
| `web.search` | `tools.web.search` | ✅ | 搜索后端：`duckduckgo` / `brave` / `tavily` / `searxng` / `jina` |
| `mcp_<server>_<tool>` | [MCP 服务](../ui/mcp.md) 或 `tools.mcpServers` | 视配置 | 已启用的 MCP 服务提供的工具 |

最小工具配置：

```json
{
  "tools": {
    "restrictToWorkspace": true,
    "exec":  { "enable": true, "timeout": 120, "pathAppend": "" },
    "web": {
      "enable": true,
      "search": { "provider": "duckduckgo", "maxResults": 5, "timeout": 30 }
    }
  }
}
```

> `restrictToWorkspace: true` 启用运行时路径限制。当前实验可通过启动窗口授权额外只读输入，参见 [实验输入](../ui/experiment-inputs.md)。它不是 OS 级沙箱，也不应保证所有外部工具具有相同隔离能力。

## 项目级 Python venv 隔离（`tools.exec.python`）

> v0.6.0 默认使用 **uv 和 Python 3.11**。首次执行 Python 相关命令时，Mira 会在项目目录创建或复用 `.venv/`。旧配置如果明确写了 `"manager": "off"`，则仍由你管理环境。

### 为什么需要它

不开启时，`exec` 工具直接调用父进程 PATH 上的 `python`，多个项目共用同一个全局 site-packages：

- A 项目装了 `torch==2.1`，B 项目要 `torch==2.4`，互相覆盖；
- agent 误装的依赖会留在系统环境里，没办法干净回滚；
- 想换 Python 版本得改 shell rc。

开启后，第一次在某个项目里跑 python 类命令，`exec` 工具会：

1. 在项目目录建 `.venv/`（用 [uv](https://docs.astral.sh/uv/)，速度比 `python -m venv` 快很多）；
2. 有 `pyproject.toml` 时执行 `uv sync`，否则有 `requirements.txt` 时安装该文件中的依赖；都没有就建空 venv，让 agent 按需 `pip install`；
3. 给该项目所有后续子进程把 `<project>/.venv/bin` 注入到 PATH 最前面。

第二次起同一项目就直接复用，不会重复 bootstrap。

### 前置条件

- 确认引擎所在机器能找到 `uv`。使用完整 CLI 时，可运行 `mira runtime info` 核对实际路径和配置。若缺少 `uv`，可用 `brew install uv` 或 `pip install uv` 安装。

### 配置

编辑 `~/.mira/config.json`：

```json
{
  "tools": {
    "exec": {
      "python": {
        "manager": "uv",
        "autoBootstrap": true,
        "venvDir": ".venv",
        "pythonVersion": "3.11",
        "linkMode": "hardlink",
        "cacheDir": "",
        "baselineRequirements": [],
        "rewritePipInstall": false
      }
    }
  }
}
```

字段含义：

| 字段 | 默认 | 说明 |
| --- | --- | --- |
| `manager` | `"uv"` | `"uv"` 使用项目虚拟环境；`"off"` 使用父进程环境；`"system"` 是预留模式 |
| `autoBootstrap` | `true` | 第一次遇到 `python` / `pip` / `pytest` / `jupyter` / `ipython` / `uv` 命令时自动建 venv；关闭后不会自动建立项目 venv；需要预先准备环境，`mira runtime` 的当前命令并不提供通用 create-venv 入口 |
| `venvDir` | `".venv"` | 项目相对路径；可以写绝对路径把所有 venv 集中到外部目录 |
| `pythonVersion` | `"3.11"` | 可指定 `"3.12.4"` 等版本，`""` 让 uv 自动选；本机没有所需版本时可能触发下载 |
| `linkMode` | `"hardlink"` | `hardlink` 最省盘；`clone` 走 APFS / btrfs reflink；`symlink` / `copy` 是兜底 |
| `cacheDir` | `""` | 覆盖 `$UV_CACHE_DIR`；多用户机器或想集中管理时用 |
| `baselineRequirements` | `[]` | 项目里既没 `pyproject.toml` 也没 `requirements.txt` 时，bootstrap 完往 venv 里默认装的包，例如 `["numpy", "pandas"]` |
| `rewritePipInstall` | `false` | `true` 时 `exec` 会把 agent 发的 `pip install ...` / `python -m pip install ...` 改写成 `uv pip install ...`；`pip list` / `pip show` 等只读子命令永远不改写 |

### 验证

```bash
mira runtime info
# Manager: uv
# Auto-bootstrap: True
# Venv dir: .venv
# Pinned python: 3.11
# uv: /opt/homebrew/bin/uv (v0.5.11)

# 跑一次 agent 触发 bootstrap
mira agent -w /path/to/project -m "跑 python -c 'import sys; print(sys.executable)'"

# 应能看到
ls /path/to/project/.venv/bin/python
```

相关 CLI（`mira runtime info` / `cache-prune` / `project-gc` / `install-python`）见 [CLI 命令参考](../../cli-reference.md#mira-runtime)。

## 后台长任务（`exec(background=true)` + `bg` 工具）

`exec` 默认在前台等待结果，`tools.exec.timeout` 默认为 **120 秒**。预计要跑很久时，可以明确要求：“请在后台运行，告诉我任务编号和日志位置，结束后核对退出状态。”

从 v0.3.0 起 `exec` 支持 `background=true`，配合新增的 `bg` 工具实现真正的**后台任务托管**：

- agent 在主 loop 里调 `exec(command="...", background=true, description="...")`：fork 一个 detached 子进程，立刻返回 `{job_id, pid}`，不再受前台 timeout 约束；
- stdout / stderr 实时落到 `<工作目录>/.mira/jobs/<job_id>/{stdout.log, stderr.log}`；
- agent 后续通过 `bg` 工具跨多个 loop 轮次轮询 / tail / wait / kill 这个 job，不会一直阻塞在单次 tool call 上。

### 哪些 loop 启用了 `bg`

- **主 loop**（`mira agent` / `mira research` / gateway / `serve`）：默认 `enable_background=True`，注册 `BackgroundJobRegistry` + 暴露 `bg` 工具。
- **委派任务**：在允许执行命令和使用 `bg` 的角色与策略下，也能启动、查看后台任务。只读评审员不能执行命令。

引擎关闭时 registry 会被 drain，所有还活着的子进程会被 best-effort SIGTERM → SIGKILL，避免孤儿进程。

### `exec(background=true)` 参数

启用后台模式后，`exec` 工具 schema 多出两个字段：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `background` | bool | 默认 `false`。`true` 时启动 detached 任务并立即返回 |
| `description` | string | 可选。给 job 起个人类可读名字，会出现在 `bg list` 里。`background=false` 时忽略 |

### `bg` 工具 actions

```text
action 枚举: list | status | tail | wait | kill
```

| Action | 必需参数 | 行为 |
| --- | --- | --- |
| `list` | — | 列出当前 registry 里所有 job：状态（running / exited）、`job_id`、`pid`、`description`、started_at |
| `status` | `job_id` | 单 job 详情：cwd、command 预览、`exit_code`（若已退出）、`exited_at` |
| `tail` | `job_id` | 取 stdout/stderr 最后 N 行；`tail_lines` 默认 40，最大 1000 |
| `wait` | `job_id` | 阻塞最多 `timeout` 秒（默认 30，最大 600）等待退出。超时会返回 "still running" 让 agent 下一轮再查 |
| `kill` | `job_id` | SIGTERM → 5s 宽限期 → SIGKILL。POSIX 上整个进程组一起杀（spawn 时设了 `start_new_session=True`） |

### 用户视角

后台运行不等于任务成功。请让 Mira 返回任务编号和日志位置，再确认最终退出状态。

- **直接看进度**：去 `<工作目录>/.mira/jobs/<job_id>/` 看实时日志；旧 job 目录由后台任务目录清理逻辑处理。
- **手动杀 job**：如果引擎挂了导致 registry 丢失，按 `pid` 直接 `kill -TERM <pid>`；或重启 mira 后 registry 会从空开始（**job 不持久化跨重启**）。
- **任务进行中想问进度**：用快速对话里的 **追问** 获取已知进展；要它实际打开日志检查，请用 **补充指令**。见[对话中的三种发送方式](../ui/quick-chat.md#任务运行中插问)。

## Web 搜索 provider

| Provider | 备注 |
| --- | --- |
| `duckduckgo` | 默认，无需 key |
| `brave` | 需 `apiKey`；需要相应服务凭据 |
| `tavily` | 需 `apiKey`；适合学术 |
| `searxng` | 自托管 SearXNG 实例，需 `baseUrl` |
| `jina` | 需 `apiKey` |

```json
{ "tools": { "web": { "search": {
  "provider": "brave",
  "apiKey": "BSAxxxxxxxx",
  "maxResults": 8,
  "timeout": 30
}}}}
```

## 让 Agent 走代理（公司网/校园网）

```json
{ "tools": { "web": {
  "proxy": "http://127.0.0.1:7890"
}}}
```

也支持 `socks5://127.0.0.1:1080`。

## SSRF 白名单（Tailscale / 内网）

如果你需要让 Agent 访问内网或 Tailscale，把对应 CIDR 加到 SSRF 白名单：

```json
{ "tools": {
  "ssrfWhitelist": ["100.64.0.0/10", "10.0.0.0/8"]
}}
```

## 挂载自定义 MCP server

在顶部工具栏点插头图标 **MCP 服务**。从 **可安装** 选择服务，或用 **自定义添加** 填写本地命令或远程地址。已有服务包可选 **从压缩包安装**。安装后在 **已安装** 中启用并 **测试连接**，核对可用工具数量。修改从下一条消息起生效。

只安装可信来源的服务。这里的“本地”指引擎所在机器，本地命令也可能联网。使用前请核对数据去向，详见 [MCP 服务](../ui/mcp.md) 和 [隐私设置](../ui/privacy.md)。以下配置供需要手动编辑 JSON 的用户参考。

```mermaid
flowchart LR
    Agent --> MCP
    MCP --> S1["stdio：本地命令<br/>e.g. npx my-tool"]
    MCP --> S2["sse：HTTP+SSE"]
    MCP --> S3[streamableHttp]
```

`tools.mcpServers` 支持 stdio / SSE / streamable-HTTP 三种类型，`type` 留空时根据 `command` / `url` 字段自动推断：

```json
{
  "tools": {
    "mcpServers": {
      "filesystem-extra": {
        "command": "npx",
        "args": ["-y", "@modelcontextprotocol/server-filesystem", "/data/share"],
        "toolTimeout": 30,
        "enabledTools": ["list_directory", "read_text_file"]
      },
      "team-knowledge": {
        "url": "https://mcp.team.example.com/sse",
        "headers": { "Authorization": "Bearer <token>" },
        "enabledTools": ["search_kb", "fetch_doc"]
      }
    }
  }
}
```

每个 MCP server 暴露的 tool 会被以 `mcp_<server>_<tool>` 名字注册到 Agent 工具栈。`enabledTools` 用来：

- `["*"]`：开放该 server 下所有工具（默认）。
- `["search_kb", "fetch_doc"]`：白名单，只暴露这两个。
- `[]`：不注册该服务的任何工具。要保留配置但不连接，设置 `"enabled": false`。

## 验收检查

- [ ] 在输入区指定可用技能并发送消息，能在底部 **Skill 加载记录** 里核对加载情况。
- [ ] 如果已把 `tools.exec.enable` 设为 `false`，确认工具记录里不再出现 `exec`。
- [ ] 在 **MCP 服务 → 已安装** 中测试连接，确认有可用工具，再发一条消息验证所需工具能否完成任务。
