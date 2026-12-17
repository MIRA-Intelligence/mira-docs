---
title: MIRA 0.6.0 新功能图解
sidebar_position: 1
description: 从三轮团队讨论开始，试用 Mira AI、Paper2MCP、私密会话和局域网组网。附操作截图和可直接复制的示例。
---

# MIRA 0.6.0 新功能图解

**2026 年 12 月 17 日发布** · [下载桌面版](https://github.com/MIRA-Intelligence/mira-ui/releases/tag/v0.6.0) · [查看引擎版本](https://github.com/MIRA-Intelligence/mira/releases/tag/v0.6.0)

第一次用 Mira？从[安装与第一次对话](./usage/start.md)开始。如果已经能聊天，下面的第一个例子不需要准备文件，也不用先配置三个模型。

## 让三个 AI 角色开一次组会

点 **对话 → 新建对话 → 团队**。在同一条对话里，**每次发一条，等对方答完再发下一条**：

1. `@Student 下面是虚构的康复人数/总人数。医院 X 轻症 81/90、重症 4/10；医院 Y 轻症 10/10、重症 45/90。请算出两家医院各自的总体康复率。`
2. `@Critic 有人说总体数字越高，轻症和重症的结果就都越好。请用刚才的数据检验这句话。`
3. `@Supervisor 请用三句话解释为什么分组后的排名反过来了。`

![快速对话选择团队后，三种角色的消息及输入 @ 弹出的成员菜单](/img/v060/team.png)

总体看 X 是 85%，Y 是 55%；分开看，轻症和重症两组都是 Y 高。想知道为什么？看[完整算式和群聊示例](./usage/ui/quick-chat.md)。评审员平时没有异议可以不发言，需要明确意见时请单独点名。

## 不用自己申请 API Key

在 **设置 → 账号** 登录，核对浏览器里的登录码，再选择 **Mira AI**。有活动兑换码？点头像 → **兑换码**。活动积分单独显示，别只看普通积分。到 **模型供应商 → Mira AI → 从供应商拉取**，可用模型会排在前面。

![Mira AI 页面右侧显示本次可以选择的模型和当前套餐未包含的模型](/img/v060/models.png)

[登录、兑换和核对用量](./usage/ui/mira-ai.md) · [使用自己的模型服务](./usage/agent-config/providers-and-runtime.md)

## 让论文里的代码变成可重复调用的工具

从 **Skill** 中选择内置的 **paper2mcp**，给它可信的论文源码和一个小目标，例如“先跑通图 2 的计算”。生成服务包后，在交付卡上点 **检查并安装**，确认入口和依赖。下次想核对论文数值，用 **paper-reproduce** 调用已安装的工具。

![对话里生成的 MCP 压缩包和检查并安装入口](/img/v060/delivery.png)

**生成、安装、复现是三件事。** 只想体验工具，可以先[查询上海时间](./usage/ui/mcp.md#try-time)。已有源码则看[从论文生成 MCP](./usage/ui/mcp.md#from-paper)。做影像分割可直接[安装 TotalSegmentator](./usage/ui/mcp.md#segmentation)。

## 任务还在跑，也能问进度

看不懂一句话？选中文字，点 **?** 在侧边查看解释，或点 **向 Mira 提问** 把它带回主对话。任务执行中，选 **追问** 只问进度，选 **补充指令** 调整接下来的工作，另一件事则选 **排队新任务**。

![任务进度显示已完成与进行中的工作，输入框上方可以选择发送方式](/img/v060/busy.png)

[快速对话与任务停止](./usage/ui/quick-chat.md) · [把常用要求保存成自定义 Profile](./usage/ui/run-mode-and-profile.md)

## 处理未公开资料或使用另一台电脑

| 你想做的事 | 先做这一步 |
| --- | --- |
| 确认模型是否保留数据 | 点击底部模型名旁的盾牌，查看[供应商条款](./usage/ui/privacy.md)。**私密会话仍会把上下文交给当前模型**。 |
| 只让 Mira 在私密会话中查阅特定目录 | 在 **设置 → 保险库** 添加文件夹，再[检查会话与外发权限](./usage/ui/privacy.md)。 |
| 在笔记本上发出请求，让实验室电脑执行 | 打开 **设置 → 局域网组网**，选择[局域网配对或同账号中继](./usage/ui/mesh.md)。先用非敏感目录测试。 |
| 继续以前的研究项目 | 先备份项目，查看[旧项目与运行记录](./usage/ui/task-plan-and-status.md)。 |

## 升级与截图说明

本次桌面端和引擎均为 **0.6.0 正式版**。单机使用选带引擎的 `MIRA-bundle`；使用 `MIRA-standalone` 时，请同时核对所连引擎是否已升级到 0.6.0。参见[下载安装包与升级](./deployment/release-and-package.md)。

本页和新功能教程使用 0.6.0 界面截图。账号、积分、对话、工具状态和设备均为演示数据，不能作为实验结果或服务连通性的证明。

## 之前的更新：2026 年 10 月

| 变化 | 阅读入口 |
| --- | --- |
| 既有 Provider UI 文档补齐，作为首选配置方式 | [模型供应商 UI](./usage/agent-config/providers-and-runtime.md) |
| 从任意模块开始，选择候选创建新分支 | [模块总览](./usage/ui/pipeline-view.md) |
| 模块自己的执行批准、修改与多轮澄清 | [确认与继续](./usage/ui/interactions.md) |
| 每次实验启动时选择手动/自动，逐个实验结束后确认 | [实验输入与执行](./usage/ui/experiment-inputs.md) |
| 额外输入路径：本次实验和子智能体只读访问 | [输入路径](./usage/ui/experiment-inputs.md#额外输入路径) |
| 原生实验记录成为候选，交付文件归为同一交付物 | [实验详情](./usage/ui/experiment-detail.md)、[结果交付](./usage/ui/result-center.md) |
| 明确项目名称、父目录、最终目录并确认复用 | [项目管理](./usage/ui/project-queue.md) |
| 对话/项目文件夹、对话批量操作、转项目与 Skill 选择 | [快速对话](./usage/ui/quick-chat.md) |
| 本地引擎启动、停止、重启及健康状态 | [本地服务](./deployment/local-engine-service.md) |
| 新模块状态由 `module.json` 管理 | [状态与存储](./usage/ui/task-plan-and-status.md) |
| `mira workflow` 当前已实现的命令 | [CLI 参考](./cli-reference.md#mira-workflow) |

部分旧教程保留了当时的界面示意图；按钮位置以当前版本为准。
