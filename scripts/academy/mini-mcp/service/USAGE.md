# 离线核对 `mae`

只需本机 Python 3.11。将 `mae-mcp.zip` 解压到单独的空目录，在含 `server.py` 的目录中运行（Windows 可用 `py -3.11`）：

```sh
python3 -B check.py
```

脚本启动本地子进程，通过 stdio 列出工具，再把 `example.json` 中的参数分别交给原函数和工具。预期：

```text
tools=['mae']  original=2.0  MCP=2.0
```

工具名 `mae`，参数为等长、非空的有限数值数组：

```json
{"actual": [10, 20, 30], "predicted": [12, 19, 33]}
```

工具的文本结果为 `2.0`，`structuredContent` 为 `{"result": 2.0}`。将 `predicted` 改成 `[10, 20, 30]`，重跑应得到两个 `0.0`。改成 `[10, 20]` 应报长度错误。

## 可选：交给 MIRA 0.6.0

选择完整的 **`mae-mcp.zip`** 安装，核对名称 `mae`、入口 `server.py`、Python `3.11`、无依赖文件、无环境变量输入。安装器需要本地 `uv` 和可发现的 Python 3.11 才能离线建环境。若缺少解释器，安装器可能尝试下载；严格离线练习可只做上面的检查。

其他支持该版本协议的 stdio 客户端也可直接用 `python3 server.py` 启动。单独运行服务会等待客户端输入，不会自动显示答案。上述检查不依赖模型；在聊天中请求模型选用工具是另外一步。
