---
sidebar_position: 6
---

# Channel 配置（远程接入）

## 这一页解决什么

- 怎么让 Agent 在 Telegram / Slack / 飞书 / 钉钉 / 邮件 / Web 这些通道里被远程调用？
- 各 channel 怎么配（最小可用配置）？
- 怎么控制谁可以使唤 Agent（白名单 / 群组策略）？

## 全部内置 Channel

| Channel | key | 鉴权 | 群组策略 | 流式输出 |
| --- | --- | --- | --- | --- |
| 桌面/浏览器 UI | `ui` | 网关访问令牌；另检查浏览器来源 | — | ✅ |
| Telegram | `telegram` | Bot Token | `open` / `mention` | ✅ |
| WhatsApp | `whatsapp` | Bridge URL + Token | `open` / `mention` | — |
| Discord | `discord` | Bot Token（OAuth 流） | — | — |
| 飞书 Lark | `feishu` | App ID/Secret + 验证 token | `open` / `mention` | ✅ |
| 钉钉 | `dingtalk` | Client ID/Secret | — | — |
| Slack | `slack` | Bot/App Token | `open` / `mention` / `allowlist` | — |
| 微信社群（Mochat） | `mochat` | — | — | — |
| QQ | `qq` | App ID + Secret | — | — |
| Matrix | `matrix` | homeserver + 账号或 token | `open` / `mention` / `allowlist` | — |
| 邮件（IMAP+SMTP） | `email` | IMAP/SMTP 凭据 | — | — |
| 企业微信 AI Bot | `wecom` | Bot ID/Secret，可选 SDK | — | 依实现 |
| 个人微信 | `weixin` | 扫码获取 token | — | 依实现 |


当前源码可发现 13 个内置 Channel 模块。企微需要其可选 SDK；微信 `weixin` 是个人微信的扫码/长轮询接入，不是公众号回调。能否启用还取决于依赖、凭据与实际平台服务。

## 全局开关

```json
{
  "channels": {
    "sendProgress": true,
    "sendToolHints": false,
    "sendMaxRetries": 3,
    "transcriptionProvider": "groq"
  }
}
```

| 字段 | 含义 |
| --- | --- |
| `sendProgress` | 是否把 Agent 文字进度流式推到 channel |
| `sendToolHints` | 是否把工具调用提示（`read_file("...")`）推过去（默认关，避免打扰） |
| `sendMaxRetries` | 投递失败重试次数（含首发） |
| `transcriptionProvider` | 语音转写后端：`groq` 或 `openai` |

## UI（桌面 / 浏览器，`channels.ui`）

桌面版和浏览器都通过这个通道收发消息和读取项目数据。正常使用桌面整合包无需修改配置。自行部署时，可用下面的示例允许本机开发界面与桌面端访问：

```json
{
  "channels": {
    "ui": {
      "enabled": true,
      "allowFrom": ["*"],
      "corsOrigins": ["file://", "http://localhost:5173", "http://127.0.0.1:5173"]
    }
  }
}
```

| 字段 | 默认 | 说明 |
| --- | --- | --- |
| `enabled` | `false` | 总开关。启动 gateway 会按 UI 启动逻辑处理启用状态；使用 `--no-ui` 可明确禁用，检查实际配置 |
| `allowFrom` | `[]` | 允许连接的客户端 ID / 来源白名单。`["*"]` 放行全部；空列表拒绝消息发送者；不会为全部 REST 接口提供用户鉴权 |
| `corsOrigins` | 上例的三个来源 | 仅允许实际使用的浏览器来源。`["*"]` 会允许任意网站，不建议使用。 |

### Host / port 怎么定？

UI 通道使用网关的地址和端口，默认只监听本机：

```bash
mira gateway                              # 127.0.0.1:18790
mira gateway --host 127.0.0.1 -p 28790    # 改 gateway，UI channel 跟着走
```

远程使用优先选桌面端的 **远程服务器（SSH）**，无需对外开放网关端口。要连接两台已经运行的引擎，用[组网](../ui/mesh.md)。如果只是连接失败，先看[故障排查](../../faq/troubleshooting.md#1-ui-无法连接后端)。

### 推荐配置

| 场景 | `allowFrom` | `corsOrigins` |
| --- | --- | --- |
| 个人本机 / 只跑桌面 app | `["*"]` | 使用默认值 |
| 团队远程共享一台 mira（受信内网） | `["*"]` | `["https://mira.team.lan"]` |
| 公网暴露（不推荐，请优先走 Tailscale / VPN） | 具体 client ID 列表 | 具体 origin 列表 |

> `allowFrom` 不是登录机制。网关令牌控制的是整个引擎的访问，不隔离不同用户的文件。多人使用需要独立账户和工作区时，请看[自托管与团队部署](../../deployment/self-hosted.md)。

### 验收检查

```bash
# 后端起来
mira gateway -v

# 另开一个终端
curl http://127.0.0.1:18790/api/health     # 应返回 200
```

健康检查不需要令牌，返回 200 只表示服务可达。手动接入时还需在界面配置正确的网关令牌，再用一条普通对话验证连接。

## Telegram（最简单）

1. 找 [@BotFather](https://t.me/BotFather) 新建 bot，记下 token。
2. 写到 `~/.mira/config.json`：

```json
{
  "channels": {
    "telegram": {
      "enabled": true,
      "token": "1234567:ABC...",
      "groupPolicy": "mention",
      "reactEmoji": "👀",
      "streaming": true,
      "streamEditInterval": 0.6,
      "allowFrom": ["your_username", "123456789"]
    }
  }
}
```

3. 启动：

```bash
mira gateway        # gateway 起来后 telegram 自动连
mira channels status
```

4. 在私聊里 `@bot 帮我查一下最新的 RSNA 综述`；群里 `@` 一下 bot。

`groupPolicy`：
- `open`：群里任何消息都响应（聊天群少用）。
- `mention`：必须 `@` bot 才响应（推荐）。

`allowFrom`：使用 numeric user ID，或平台传入的 username 字符串（不加 `@`）。空数组拒绝访问；明确开放所有发送者才用 `["*"]`。

## 飞书

```json
{
  "channels": {
    "feishu": {
      "enabled": true,
      "appId": "cli_...",
      "appSecret": "...",
      "encryptKey": "...",
      "verificationToken": "...",
      "groupPolicy": "mention",
      "reactEmoji": "THUMBSUP",
      "streaming": true,
      "allowFrom": ["ou_xxx", "ou_yyy"]
    }
  }
}
```

需要在 [飞书开放平台](https://open.feishu.cn) 后台：
- 创建企业自建应用，记下 `appId` / `appSecret`。
- 启用机器人能力，订阅 `im.message.receive_v1`。
- 事件接收方式使用长连接；当前代码由 Lark WebSocket 客户端接收，不提供旧文档的 `/feishu/events` HTTP 回调。
- 加密 key / 验证 token 在“事件订阅”页拷贝。

## Slack

```json
{
  "channels": {
    "slack": {
      "enabled": true,
      "botToken": "xoxb-...",
      "appToken": "xapp-...",
      "mode": "socket",
      "groupPolicy": "mention",
      "groupAllowFrom": ["C01234567"],
      "replyInThread": true,
      "allowFrom": ["U01234567"],
      "dm": { "enabled": true, "policy": "open" }
    }
  }
}
```

当前仅实现 `mode: "socket"`，需要 Bot Token 和 App Token；不支持把 mode 改成 Events API。

## 邮件（适合后台跑长任务，让 Agent 把结果发回邮箱）

```json
{
  "channels": {
    "email": {
      "enabled": true,
      "consentGranted": true,
      "allowFrom": ["researcher@example.com"],
      "pollIntervalSeconds": 30,

      "imapHost": "imap.example.com",
      "imapPort": 993,
      "imapUsername": "agent@example.com",
      "imapPassword": "...",
      "imapUseSsl": true,
      "imapMailbox": "INBOX",

      "smtpHost": "smtp.example.com",
      "smtpPort": 587,
      "smtpUsername": "agent@example.com",
      "smtpPassword": "...",
      "smtpUseTls": true,

      "fromAddress": "agent@example.com",
      "subjectPrefix": "Re: ",
      "autoReplyEnabled": true,
      "maxBodyChars": 12000,
      "maxAttachmentSize": 10485760,
      "maxAttachmentsPerEmail": 5,
      "allowedAttachmentTypes": ["pdf", "csv", "png", "jpg"]
    }
  }
}
```

> `consentGranted: true` 是显式授权，避免误把 Mira 接到生产邮箱。

## Matrix（端到端加密的去中心化群聊）

```json
{
  "channels": {
    "matrix": {
      "enabled": true,
      "homeserver": "https://matrix.org",
      "userId": "@agent:matrix.org",
      "password": "...",
      "e2eeEnabled": true,
      "allowFrom": ["@researcher:matrix.org"],
      "groupPolicy": "mention",
      "groupAllowFrom": ["!roomid:matrix.org"]
    }
  }
}
```

## 发送者与群组限制

通用 `allowFrom` 中，空列表拒绝全部发送者，`["*"]` 明确开放全部；具体 ID 列表只允许匹配的发送者。Telegram 还支持当前实现的 ID/username 匹配。

Slack 与 Matrix 等通道还会检查 DM/群组策略、房间/频道名单和是否提及机器人。满足群策略不等于绕过通用发送者名单；按具体通道配置并分别验证允许与拒绝的账号。

CORS 和客户端自报 ID 不是 REST 用户鉴权。团队共享后端应使用实际部署的访问控制，不能把这套消息过滤当作项目级权限隔离。

## 排障 checklist

- 配完没反应？先看 `mira channels status`，再看 `~/.mira/logs/agent-service.log` 中对应 channel 的报错。
- Telegram 收不到消息？多半是 `allowFrom` 没把你自己加进去。
- 飞书无法接收？检查应用 ID/Secret、长连接事件订阅、权限和允许的用户 open_id。
- 长消息被截断？看 `channels.<name>.maxBodyChars`（邮件）或对应平台限制。

详见 [FAQ §7](../../faq/troubleshooting.md)。

## 验收检查

- [ ] `mira channels status` 显示对应 channel 已启用；实际连接以 gateway 日志与收发消息为准。
- [ ] 在被允许的对话里说一句话，Agent 能返回实际回复（不接 streaming 时为整段，接了 streaming 时为流式）。
- [ ] 切到不被允许的账号说话，Agent 不响应（不要把白名单测试当成 bug）。
