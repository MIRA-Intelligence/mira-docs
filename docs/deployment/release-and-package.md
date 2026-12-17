---
sidebar_position: 2
---

# 打包与发布（Web / Desktop / Engine）

**2026 年 12 月 17 日，桌面版和引擎均已发布 0.6.0 正式版。** [桌面下载页](https://github.com/MIRA-Intelligence/mira-ui/releases/tag/v0.6.0) 提供安装包，[引擎下载页](https://github.com/MIRA-Intelligence/mira/releases/tag/v0.6.0) 面向自行部署的用户。

## 我该下载哪个桌面包

在桌面下载页展开 **Assets**，从以下四个文件里选一个。第一次在自己电脑上使用，选第一列安装包。

| 电脑 | 在本机用，含引擎 | 连接已有引擎，只装界面 |
| --- | --- | --- |
| 苹果芯片 Mac | `MIRA-bundle-0.6.0-mac-arm64.dmg` | `MIRA-standalone-0.6.0-mac-arm64.dmg` |
| Windows x64 | `MIRA-bundle-0.6.0-win-x64-setup.zip` | `MIRA-standalone-0.6.0-win-x64-setup.zip` |

- **Mac**：打开 `.dmg`，把 MIRA 拖进「应用程序」。
- **Windows**：先全部解压，再双击里面的 `-setup.exe` 安装程序。带引擎的版本需要安装系统服务，可能要求管理员确认。
- **Linux、Intel Mac、Windows ARM64**：这次没有对应桌面安装包。Linux 的独立引擎文件不能当成桌面应用打开。

`bundle` 会检查并按需安装、更新、启动配套的本机引擎。`standalone` 不包含引擎，适合连接 SSH、团队服务器，或自己管理的网关。安装好后见 [首次启动与接入模型](../usage/start.md)。

## 从旧版升级到 0.6.0 {#upgrade}

先让正在运行的任务结束，备份引擎使用的数据目录（默认 `~/.mira`）及存放在其他位置的项目。备份里可能有凭据，请妥善保管。**不要清空数据目录或重置配置来升级。**

### 桌面版

1. 打开 **设置 → 应用更新 → 检查更新**。要用正式版，保持 **接收预览版（rc / beta）** 关闭。旧版没有这个入口时，直接打开上面的桌面下载页。
2. 提示有更新时点 **下载** 会打开发布页面，并不会直接完成安装。选与原来相同的类型和平台，下载后退出 MIRA，再安装新版本。
3. 用 `bundle` 的，在 **设置 → 连接 → 本机** 等待引擎检查完成，点 **刷新状态**，确认显示版本 `0.6.0` 且运行正常。
4. 用 `standalone` 的，还要更新实际连接的引擎。使用团队服务器时请管理员处理。仅更新桌面不会更新远程主机。

### 自己用 pip 安装的引擎

在**原来的 Python 环境**中升级。若是已注册的后台服务，先执行 `mira-engine stop` 并确认停止成功。前台运行的 `mira gateway` 用 `Ctrl+C` 停止；只用 `mira agent` 则无需停服务。

```bash
python -m pip install --upgrade "mira-engine==0.6.0"
mira --version
```

- 已注册的服务：再运行 `mira-engine start`、`mira-engine status`。
- 前台网关：重新执行原来的启动命令。
- SSH 启动的独立引擎：升级前用 `mira remote stop`，升级后运行 `mira remote setup`，再从桌面重新连接。
- 团队服务器：由管理员使用 [团队安装器](./self-hosted.md#team-server) 统一升级，不要在个人环境里另装一份来替换它。

`mira-engine upgrade --package mira-engine` 适用于已注册的 Python 服务，按包源升级，**不固定为 0.6.0**。不要对桌面整合包、独立可执行文件使用这个命令，也不要把包名误写成 `mira`。

### 升级后检查

打开原来的项目，确认保存位置和历史记录正确，再新建对话发一句话。已有模型配置正常时，不一定出现欢迎窗口。

若能看到版本却提示未授权，先看 [网关令牌与连接方式](./self-hosted.md#direct)。旧客户端可能没有发送引擎令牌。自托管网页还要核对允许的网页来源。**不要通过公开端口或关闭认证来修复连接。**

## 制品类型一览

[引擎 0.6.0](https://github.com/MIRA-Intelligence/mira/releases/tag/v0.6.0) 的 Assets 中有以下文件。普通桌面用户不用下载第二遍。

| 文件 | 用途 |
| --- | --- |
| `mira_engine-0.6.0-py3-none-any.whl` | Python 安装包，包含用户命令 `mira` 和服务管理命令 `mira-engine` |
| `mira_engine-0.6.0.tar.gz` | Python 源码发行包 |
| `mira-engine-macos-arm64` | 苹果芯片 Mac 的独立引擎 |
| `mira-engine-linux-x86_64` | Linux x86_64 的独立引擎 |
| `mira-engine-windows-x86_64.zip` | Windows x64 的引擎目录，解压后保留整个目录 |
| `SHA256SUMS.txt` | 按文件名核对下载文件的 SHA-256 校验值 |

独立引擎提供服务管理命令，不能替代完整的 `mira` 命令行。Windows 整合包还带有注册系统服务用的 WinSW，不能仅复制 `mira-engine.exe`。

## 兼容性矩阵

本次配对以桌面仓库的 [0.6.0 兼容性清单](https://github.com/MIRA-Intelligence/mira-ui/blob/v0.6.0/compatibility.json) 为准。桌面会检查引擎返回的版本和接口协议，并读取运行配置。

### 字段含义

| 清单字段 | 0.6.0 的值 | 意义 |
| --- | --- | --- |
| `release_train` | `2026.12` | 本次联合发布批次 |
| `ui` | `0.6.0` | 桌面版本 |
| `agent` | `0.6.0` | 整合包使用的引擎版本 |
| `min_agent_for_ui` | `0.6.0` | 本版界面要求的最低引擎版本 |
| `api_contract` | `v1` | 双方应使用相同的接口协议 |

历史说明：旧文档里 2026 年 10 月的引擎 `0.3.5rc1`、桌面 `0.4.5rc1` 是当时的预发布组合，不是本次安装要求。无需先装旧候选版再升级。更多见 [版本更新](../updates.md)。

## UI 构建命令

以下供维护者使用。在 `mira-ui` 仓库运行 `npm ci` 后按需选择一条命令。

| 命令 | 输出 |
| --- | --- |
| `npm run build:web` | 网页静态文件 `dist/`，仍需连接引擎 |
| `npm run build:electron` | 桌面构建目录 `dist-electron/` |
| `npm run build:desktop` | 依次构建 Web 和 Electron |
| `npm run dist` | 当前平台的独立界面安装包，输出到 `release/` |
| `npm run dist:bundle:mac` / `npm run dist:bundle:win` | 对应平台的整合包，输出到 `release-bundle/` |

发布流程按标签写入桌面版本，再按 `compatibility.json` 中的 `agent` 固定内置引擎。源码 `package.json` 里的版本不能用来判定正式安装包版本。手工复现本次整合包时，应核对桌面版本并将 `MIRA_ENGINE_RELEASE_TAG` 设为 `v0.6.0`。

## Engine 发布到 PyPI

Python 项目名为 `mira-engine`，使用 `hatch-vcs` 从 Git 标签取得版本。[引擎发布工作流](https://github.com/MIRA-Intelligence/mira/blob/v0.6.0/.github/workflows/agent-release.yml) 在 Linux、macOS、Windows 上测试和打包，使用可信发布（Trusted Publishing）向 PyPI 发布 Python 包，另将平台文件与校验和放到 GitHub Release。

### 校验本地版本

在干净的 Python 3.11+ 环境中按版本安装，检查 `mira --version`。服务用户还要检查**正在运行**的版本。普通本机网关默认可用以下命令查看：

```bash
curl http://127.0.0.1:18790/version
```

核对 `agent_version` 与 `api_contract`。`/version` 不需要令牌，能返回版本不代表已通过业务接口认证。

### 本地校验

在桌面仓库核对清单格式和桌面版本，参数不带 `v` 前缀：

```bash
node scripts/validate-compatibility.mjs --file compatibility.json --require-ui 0.6.0
```

### 发布前核对

1. 先确认引擎标签、包源安装和各平台文件，再核对桌面清单及最低版本。
2. [桌面发布工作流](https://github.com/MIRA-Intelligence/mira-ui/blob/v0.6.0/.github/workflows/desktop-release.yml) 在打包前校验清单和标签；整合包还要能取得指定的引擎资产。
3. 两仓发布后，可用引擎仓库的 `release-train.yml` 核对配对。接口不兼容时应同步更新双方协议及测试，不能只修改显示版本。

## 预发布与 Windows 载荷

预览版需要单独选择对应标签，不能用「最新正式版」链接代替。Windows 工作流先生成安装程序，再把它打进 `-setup.zip`。本地 ARM64 测试构建不等于提供该平台的正式安装包。

## Docker 镜像与发布的区别

Compose 的 `self-hosted` 组合引用了容器镜像，但上述两个发布工作流不负责发布这些镜像。GitHub 有标签不代表镜像仓库也有同名版本。部署前单独确认，或参考 [源码构建路径](./self-hosted.md#docker)。

## 验收检查（每次发版）

- [ ] 引擎可按版本安装，实际运行版本与发布标签一致。
- [ ] 桌面清单校验通过，整合包使用配对引擎，正式版未标为预发布。
- [ ] 逐一核对本次发布平台的文件、校验和、安装与旧版升级。
- [ ] 整合包能启动本机引擎；独立界面能登录远程端。连接后能打开已有项目并收到模型回复。
