# MAE · 参考 MCP 服务 1.0.0

MIRA Academy 第 08 课的原创教学参考包（MIT，见 `LICENSE`）。这是预先编写的封装示例，不是运行 Paper2MCP 让模型生成的结果，也不是真实论文复现。数据为虚构的三次候车时间，方法见 [模拟研究](STUDY.md)。

`server.py` 把工具 `mae` 的两个参数原样传给 `mae.py` 中的 `mae`。该文件与 `mae-source.zip` 内的原文件相同。可以先对照源码，再检查 [安装清单](mira-mcp.json) 和 [运行说明](USAGE.md)。

本包只演示本机 stdio 下的初始化、心跳、列工具和调用工具（MCP 2025-06-18）。无第三方运行依赖、端口或账号。它是最小教学实现，不是通用 MCP 框架。
