# 部署与发布

**只想在自己的电脑上用 Mira？** 从 [快速开始](../usage/start.md) 下载带引擎的 `MIRA-bundle`，不用另装 Python 或 Docker。已有旧版，先看 [升级到 0.6.0](./release-and-package.md#upgrade)。

桌面应用用来操作，引擎负责执行任务、读写文件。**先确定引擎跑在哪台机器上**，再选下面的步骤。

| 我想做什么 | 从这里开始 |
| --- | --- |
| 让自己的引擎在后台运行，或处理启动失败 | [本地服务](./local-engine-service.md) |
| 用桌面应用连接自己有账号的服务器 | [远程服务器（SSH）](./self-hosted.md#ssh) |
| 团队成员各自登录，在服务器上使用各自的工作区 | [团队服务器](./self-hosted.md#team-server) |
| 在容器里运行单个引擎，或维护已有的网页入口 | [Docker 与反向代理](./self-hosted.md#docker) |
| 核对安装包、版本配对，或从源码打包 | [打包与发布](./release-and-package.md) |

不要把同一个引擎令牌分给多个人当账号。普通网关没有给每人分配独立工作区；需要分开管理时请选择团队服务器。
