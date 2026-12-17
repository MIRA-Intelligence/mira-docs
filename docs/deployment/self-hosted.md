---
sidebar_position: 1
---

# 自托管部署（Self-hosted）

## 何时该走自托管

需要把任务和文件放在服务器上时，先看你手头有什么。只用自己的电脑，直接按 [快速开始](../usage/start.md) 装整合包即可。

| 手头有 | 建议方式 | 连接时用什么 |
| --- | --- | --- |
| 能登录服务器的 SSH 账号 | [远程服务器（SSH）](#ssh) | SSH 主机和自己的登录方式 |
| 团队提供的 Mira Server 网址 | [团队服务器](#team-server) | HTTPS 地址和服务器账号、密码 |
| 自己维护的网关或网页客户端 | [已有网关直连](#direct) | API 地址、WebSocket 地址和引擎令牌 |
| 需要容器部署的单个引擎 | [Docker](#docker) | 先确认容器能启动，再通过隧道或 HTTPS 代理接入 |

桌面 0.6.0 的入口在 **设置 → 连接**。SSH 和团队服务器登录需要桌面应用。只做远程连接可装 [standalone](./release-and-package.md#我该下载哪个桌面包)，已有 `bundle` 也能切换。

## 推荐架构

### 自己有服务器账号：远程服务器（SSH） {#ssh}

1. 在自己的电脑上确认能用 `ssh user@host` 登录。把 `user@host` 换成自己的账号和主机，也可以用 `~/.ssh/config` 里的别名。
2. 打开 **设置 → 连接 → 远程服务器（SSH）**。在 **SSH 主机** 填上面的别名或 `user@host`，有自定义端口时可写 `user@host:端口号`。**远程 mira 命令** 先留空，点 **连接**。
3. 第一次连接先和管理员核对主机指纹，再按提示完成登录。如果服务器上没装 Mira 或版本太旧，应用会先展示安装位置和脚本。确认后点 **安装**，也可以选 **手动指定路径**。
4. 等待显示已连接及引擎版本。打开项目或发一条测试消息。此时文件路径指向服务器，模型配置也保存在服务器上。

自动安装需要服务器上有 `uv` 或 Python 3.11+，默认在该用户的 `~/.mira/venv` 环境安装满足最低版本要求的引擎。它不需要管理员权限，也不保证恰好装到 0.6.0。

**要固定版本或已有 Python 环境**：在服务器登录自己的账号，激活目标环境后执行：

```bash
python -m pip install "mira-engine==0.6.0"
mira --version
mira remote setup
```

再回到桌面点 **连接**。`mira remote setup` 让远程登录时也能找到这个环境的 `mira`。仍找不到时，在 **远程 mira 命令** 填服务器上的完整可执行文件路径；手动填了路径后，应用只尝试该路径。

桌面会启动或复用你的引擎，通过 SSH 加密连接并取得所需令牌。**不用对外开放 18790，也不用手动复制令牌。** 点 **断开** 只是断开连接，服务器上的任务可能还在运行。确认没有任务后，停止 SSH 启动的引擎可在服务器执行 `mira remote stop`；系统服务请用 [服务管理命令](./local-engine-service.md)。

### 多人分账号使用：团队服务器 {#team-server}

**成员操作：**

1. 选 **设置 → 连接 → 团队服务器**。只填管理员提供的根地址，例如 `https://mira.example.com`。不要加 `/api`、`/ws` 或其他路径。只有本机测试可用 HTTP。
2. 点 **登录**，输入服务器账号和密码。这里用的不是 Mira AI 账号，也不是模型 API Key。
3. 等待个人工作区启动，检查登录名和服务器。用完共享电脑后点 **退出登录**。如果提示证书不受信任，向管理员索取正确的证书配置说明。

**管理员操作：**

Mira Server 使用 Linux 系统账号，为每个用户以其自己的身份运行引擎。它和把一个 `mira gateway` 分享给所有人不同。下面是 Ubuntu 22.04 / 24.04 的安装入口，需有系统管理权限。

1. 从 [引擎 0.6.0 标签](https://github.com/MIRA-Intelligence/mira/tree/v0.6.0/deploy/mira-server) 取得并审阅 `deploy/mira-server/install.sh`。在该版本源码根目录，用交互终端运行：

   ```bash
   sudo bash deploy/mira-server/install.sh --source pypi --version 0.6.0
   ```

2. 根据环境选内网 HTTPS、公开域名或自有反向代理。内网使用安装器生成的证书时，按服务器上的 `/etc/mira-server/CLIENT-SETUP.txt` 指引设置客户端信任。使用自己的代理时，入口应指向 Mira Server（默认 `127.0.0.1:8740`），不要直接指向个人引擎。
3. 默认 `mira-users` 组可使用个人工作区，`mira-admins` 组可管理团队配置。仅有管理权限的账号可以登录管理，但不能进行个人对话。管理员修改团队模型供应商会影响成员，请先核对界面提示。
4. 从客户端访问 `https://mira.example.com/server/info`（替换为真实域名），确认返回的是 Mira Server 信息。再用普通成员账号登录、打开工作区、发送一条测试消息。

日后运行 `sudo mira-server-install` 管理用户或选择 **Upgrade**。升级前通知成员保存工作：版本变化时，旧引擎会停止，成员重连后才启动新版。需要固定版本时核对安装器显示的目标版本，不要直接接受默认最新版。

详细要求、离线安装和代理模板见 [正式标签的管理员指南](https://github.com/MIRA-Intelligence/mira/blob/v0.6.0/docs/server-edition/mira-server.md)。安装时请选正式版，旧开发分支示例不适用于本次发布。

### 已有网关或浏览器客户端：直连 URL {#direct}

桌面里的 **直连 URL** 已标为「已弃用」。新建远程连接优先选 SSH 或团队服务器。下面用于自己管理的网关、网页客户端及旧连接迁移。

1. 在**运行网关的机器**上，用相同的用户、配置和环境运行 `mira gateway-token`。该命令会显示有效令牌，不要发给其他人或贴到反馈里。
2. 打开 **设置 → 连接 → 直连 URL**，按实际情况填入以下三项，点 **保存**。

   | 字段 | 网关就在这台电脑上 | 已有 HTTPS 代理 |
   | --- | --- | --- |
   | API 地址 | `http://127.0.0.1:18790/api` | `https://mira.example.com/api` |
   | WebSocket 地址 | `ws://127.0.0.1:18790/ws` | `wss://mira.example.com/ws` |
   | 引擎令牌 | 本机网关的令牌 | 代理后方网关的令牌 |

3. 确认能加载项目并收到对话回复。只看到 `/health` 或 `/version` 成功，不能证明已经登录或通过令牌校验。

普通网关默认只监听本机 `127.0.0.1:18790`。如果原来用的是远程明文 `http://`、`ws://`，不要把令牌填进去。暂时无法使用桌面 SSH 模式时，可在本机开隧道：

```bash
ssh -N -L 28790:127.0.0.1:18790 user@host
```

保持终端打开，把表中**本机**两个地址的端口都改成 `28790`，令牌取自**服务器**。隧道断开后需重新建立连接。

<details>
<summary>管理员：令牌、网页来源与反向代理</summary>

- 普通网关的认证顺序是环境变量 `MIRA_GATEWAY_TOKEN`、配置 `gateway.authToken`、自动生成的 `~/.mira/runtime/gateway-token`。只有前两项都没设置时才用文件。桌面整合包默认读取本机文件。
- `mira gateway-token --rotate` 更新的是文件令牌。若实际使用文件，需重启对应网关并更新手填令牌的客户端。环境变量或配置值不会被该命令替换。
- 网关返回 `401` 时检查令牌。出现 `403 origin not allowed` 时，检查浏览器地址栏里的**协议、主机和端口**，不含页面路径。可在网关环境变量 `MIRA_GATEWAY_ALLOWED_ORIGINS` 追加需要的来源，多个用英文逗号分隔；配置项为 `channels.ui.corsOrigins`。更改后重启该网关。
- 默认来源包括 `file://`、`http://localhost:5173`、`http://127.0.0.1:5173`。旧配置若正好是 `["*"]`，加载时会改用默认列表。升级后自托管网页可能需要补上自己的来源。
- 已有 HTTPS 代理请转发 `/version`、`/health`、`/api/`、`/ws` 和 `/ws/` 下的路径（包括 `/ws/workflow/v1`）。保留认证信息、查询参数和 WebSocket 升级请求。避免让代理日志记录完整查询字符串，里面可能含令牌。
- `mira serve` 默认使用 `8900`，提供的是另一个兼容 API，有独立的认证设置，不能当作桌面网关。

详见 [0.6.0 网关认证说明](https://github.com/MIRA-Intelligence/mira/blob/v0.6.0/docs/gateway-auth.md)。

</details>

## 用 Docker 运行单个引擎 {#docker}

`deploy/docker-compose.yml` 是单个引擎的模板，不是上面的多用户 Mira Server。以下命令在引擎 `v0.6.0` 源码的 `deploy/` 目录运行。

### 1) 准备配置与版本

首次使用可把 `.env.example` 复制为 `.env`，已有 `.env` 请保留。检查挂载目录、服务端口和网页来源。源码模板使用宿主机的 `~/.mira`，不要让宿主机引擎和容器同时写这份数据。

### 2) 选择一种服务组合

**从源码构建**时，先检查该标签的 Dockerfile。它只复制部分源码，而 Python 打包还需要 `deploy/mira-server` 和版本信息。若构建上下文缺失这些内容，可能构建失败或显示 `0.0.0`。应先补齐打包输入并核实版本；只需要稳定运行时，优先使用 [Python 安装和本地服务](./local-engine-service.md)。

```bash
docker compose up -d --build mira-gateway
docker compose logs mira-gateway
docker compose exec mira-gateway mira gateway-token
```

**使用预构建镜像**时，先确认镜像仓库中有可用的 `MIRA_AGENT_TAG` 和 `MIRA_UI_TAG`。GitHub 发布标签不代表容器镜像也已发布。确认后再执行：

```bash
docker compose --profile self-hosted pull mira-engine mira-ui
docker compose --profile self-hosted up -d mira-engine mira-ui
docker compose --profile self-hosted exec mira-engine mira gateway-token
```

两组命令只选一组。不要同时启动 `mira-gateway` 和 `mira-engine`。以上令牌命令仅在本地查看，不要分享终端输出。

### 3) 访问网页与网关

模板把网关端口发布到宿主机的 `127.0.0.1:18790`。容器内监听 `0.0.0.0` 不代表要在宿主机上对外开放。`self-hosted` 组合的网页默认在 `http://127.0.0.1:8080`，源码版 `mira-gateway` 不含网页。

在宿主机检查：

```bash
curl http://127.0.0.1:18790/health
curl http://127.0.0.1:18790/version
```

若需要远程打开网页，网页和网关都要经隧道或 HTTPS 代理访问。浏览器里的 `127.0.0.1` 是浏览器所在的电脑。按 [直连设置](#direct) 核对两个地址、网页来源和令牌；不要假定改变 `.env` 就会重写已经构建好的网页。

### 4) 持久化与外部输入

源码组合将宿主机的 `~/.mira` 挂到 `/home/mira/.mira`；镜像组合将命名卷 `mira_data` 挂到 `/root/.mira`。更换组合不会自动迁移数据。备份时还要包括保存在其他目录的项目。

要读取宿主机的实验数据，先把所需目录以只读方式挂进容器，再在界面填写**容器内**的绝对路径。

## 不用 Docker — 直接系统服务

给单个用户注册后台服务见 [本地服务](./local-engine-service.md)。想用桌面 SSH 自动启动个人引擎，不必再注册一份服务。

## 验收检查

- [ ] 已确认连接的是预期主机和账号，能打开自己的工作区。
- [ ] 能发送测试消息，任务进度也能刷新；没有向公网开放普通网关端口。
- [ ] 能重新连接并找到之前保存的项目。团队模式下，用不同成员账号分别验证个人工作区。
- [ ] 备份涵盖配置、工作区、外部项目和容器数据卷，只有授权人员能读取。
