# 第 08 课 · MAE 1.0.0 制作与验证记录

`source/` 是教学仓库。`service/` 只存参考包特有的文件；构建时从同一份源码复制 `mae.py`、模拟研究、输入、版本和 MIT 许可证。教学材料及构建、验证脚本均按 [MIT](source/LICENSE) 授权。没有真实论文、真实观测或通过 Paper2MCP 调用模型生成服务的环节。

## 重建与验收

在文档仓库根目录运行。第一步只需 Python 3.11，输出 `static/academy-media/practice/mcp/{mae-source,mae-mcp}.zip`。第二步是维护者可选的集成测试，仅用于自己构建的包：需要本地 `uv`、已装好引擎依赖和 `mcp` 的 Python 3.11，以及包含 `mira_engine/` 的已解包 0.6.0 发布目录。

```sh
python3 -IB scripts/academy/mini-mcp/build.py
env -i PATH="$PATH" python3 -IB scripts/academy/mini-mcp/verify.py /path/to/unpacked-release
```

学员无需引擎或 SDK 即可分别在两个解压目录执行 `python3 mae.py` 和 `python3 -B check.py`。不要直接在 `service/` 中运行，那里没有打包时复制的共享文件。

## 实测结果

使用提供的 0.6.0 引擎代码、CPython 3.11.15、uv 0.11.16、MCP Python SDK 1.28.1。临时 `HOME`、`MIRA_HOME` 和缓存，`UV_OFFLINE=1`、`UV_PYTHON_DOWNLOADS=never`。

- `stage_archive` → `read_plan`：来源 `manifest`，名称 `mae`，入口 `server.py`，Python `3.11`，超时 30 秒，无依赖文件、环境变量或输入项，跳过 0 项。
- `install_bundle` 创建独立 `.venv`；安装后的 `mae.py` 与源码 ZIP 内逐字节相同。`check.py` 输出 `tools=['mae']  original=2.0  MCP=2.0`。
- SDK 按安装器返回的配置启动 stdio，协商协议 `2025-06-18`，服务版本 `1.0.0`，`tools/list` 仅返回 `mae`。`tools/call` 与原函数比对如下，文本与结构化结果均已检查。

| actual | predicted | 原函数 | structuredContent |
| --- | --- | ---: | --- |
| `[10,20,30]` | `[12,19,33]` | 2.0 | `{"result":2.0}` |
| `[10,20,30]` | `[10,20,30]` | 0.0 | `{"result":0.0}` |
| `[10,20,30]` | `[10,20,31.5]` | 0.5 | `{"result":0.5}` |

另测不等长、两个空数组、布尔元素，均返回 `isError=true`。未测试桌面 UI、聊天调度或完整 MCP 协议兼容性；未注册持久服务。
