---
sidebar_position: 3
---

# 本地服务（mira-engine）

**装的是 `MIRA-bundle`？** 打开 **设置 → 连接 → 本机 → 刷新状态**。如果「运行中」和「健康」都是「是」，就可以去 [接入模型、发第一条消息](../usage/start.md)。不需要再装一次引擎。

**自己装的引擎？** 只用 `mira agent` 不需要后台服务。要让桌面或其他客户端在你关掉终端后还能连接，才需要注册服务。远程主机请看 [SSH 与团队服务器](./self-hosted.md)。

## 安装和启动有什么区别？ {#两层心智模型}

| 层 | 命令 | 用途 |
| --- | --- | --- |
| 注册 | `install-service` / `uninstall-service` | 安装或移除服务定义与自启动 |
| 运行 | `start` / `stop` / `restart` / `status` | 管理已经安装的实例 |
| 配置 | `config.json`、桌面设置 | 更换模型用 [模型供应商](../usage/agent-config/providers-and-runtime.md)；手改文件后重启正在使用的引擎 |

## 一次安装

已按 [快速开始](../usage/start.md) 安装 Python 包的用户，在原来的 Python 环境中操作。先关掉之前手动运行的 `mira gateway`，再执行：

```bash
mira-engine install-service --host 127.0.0.1 --port 18790
mira-engine start
mira-engine status
```

看到 `running` 和 `healthy` 都为真，说明服务已启动。0.6.0 允许先启动网关，再用桌面配置模型。`standalone` 没有内置引擎，连接自己管理的服务请看 [直连设置](./self-hosted.md#direct)。

| 平台 | 服务定义 | 权限说明 |
| --- | --- | --- |
| macOS | `~/Library/LaunchAgents/com.projectmira.engine.plist` | 当前用户 LaunchAgent |
| Linux | `~/.config/systemd/user/mira-engine.service` | 用户服务；登出后常驻需配置 linger |
| Windows | `MiraEngine` | WinSW 系统服务，安装/启停通常需要管理员权限 |

Windows 建议直接使用整合包。手工安装 Windows 服务还需要 WinSW；用管理员权限安装时，确认下面的 `USERPROFILE` 指向实际使用 Mira 的用户目录：

```powershell
mira-engine install-service --home "$env:USERPROFILE" --config "$env:USERPROFILE\.mira\config.json"
```

`--home` 指操作系统用户目录，数据目录是其下的 `.mira`；它不是 `MIRA_HOME` 的同义参数。更改服务注册的 host、port 或引擎路径时才需要重新安装定义。

## 启动、停止、重启

```bash
mira-engine status
mira-engine start
mira-engine stop
mira-engine restart
```

- **start**：已运行时不杀进程，等待该实例自己的 gateway 通过健康检查。
- **stop**：等待进程树退出；macOS 会卸载当前 launchd job，避免 KeepAlive 立即拉起，但保留 plist 和下次登录自启动。
- **restart**：同一生命周期锁内先停后启；停止失败不会再启动替代实例，沿用已有配置与端口。
- **status**：分别显示已安装、已加载（macOS）、运行中和健康；服务注册但反复崩溃不代表运行正常。

如果停止后还有另一个 gateway 占用端口，工具会报告该实例的配置路径，不会自动杀掉它。要永久移除自启动，请使用 `uninstall-service`。

## 在桌面 UI 中操作

在 **设置 → 连接 → 本机** 中：

1. 点 **刷新状态**，看「已安装」「运行中」「健康」和配置路径。
2. 已安装但没有运行，点 **启动引擎**。如果提示「引擎需要配置」，先去 **管理供应商**，不要反复重启。
3. 需要 **停止引擎** 或 **重启引擎** 时，先确认没有正在进行的任务，再点 **确认**。操作会断开连接，任务不保证自动恢复。

浏览器不能管理本机服务。远程引擎请在运行它的主机上管理。

## 改配置后如何生效

直接编辑引擎配置后，用：

```bash
mira-engine restart
mira-engine status
```

旧版 macOS 的 `start` 曾会强制重启。0.6.0 对已启动的服务只做检查；普通配置变更无需重新注册。

## 为什么换个端口仍然启动失败？

同一份数据目录（`MIRA_HOME`，默认为 `~/.mira`）只能有一个引擎在运行。系统服务、手动启动和 SSH 连接可能用的是同一份数据。

- 退出码 `3`：已有引擎占用数据目录。先核对提示里的主机和端口，能复用就直接连接。
- 退出码 `4`：端口被占用。先确认是哪个服务，不要随意结束其他程序。

不要手动删除 `engine.lease` 或锁文件来启动第二份引擎。需要切换启动方式时，先正常停止原实例。

## 独立启动的 gateway

用 `mira gateway` 启动的实例可能不属于已安装的系统服务。控制它时选择相同 `MIRA_HOME`：

```bash
MIRA_HOME=/path/to/mira-data mira-engine status --gateway
MIRA_HOME=/path/to/mira-data mira-engine stop --gateway --port 18790
MIRA_HOME=/path/to/mira-data mira-engine start --gateway --port 18790
MIRA_HOME=/path/to/mira-data mira-engine restart --gateway --port 18790
```

`start --gateway` 恢复先前停止时保存的启动方式，不负责首次创建实例。首次运行仍用 `mira gateway`。只有一个实例时可省略 `--port`；一次启停保持相同选择参数。

Windows 旧 detached gateway 可能不能可靠接收优雅停止信号。确认接受中断后，可针对经过身份校验的独立进程使用 `stop --gateway --port 18790 --force`；系统服务不需要 `--force`。

## 日志、诊断、升级与卸载

| 要做什么 | 操作 |
| --- | --- |
| 看最近日志 | `mira-engine logs`，默认服务日志为 `~/.mira/logs/agent-service.log` |
| 检查服务 | `mira-engine doctor` |
| 导出诊断文件 | `mira-engine doctor --export`，默认保存在 `~/.mira/runtime/diagnostics/`。分享前先检查隐私信息 |
| 更新桌面或引擎 | 根据安装方式选择 [升级步骤](./release-and-package.md#upgrade)，不要用 pip 更新整合包 |
| 永久移除自己注册的服务 | 确认任务结束后先用 `mira-engine stop`，再用 `mira-engine uninstall-service`。这不是删除项目或清空配置的操作 |
