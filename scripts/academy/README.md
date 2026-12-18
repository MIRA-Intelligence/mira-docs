# MIRA Academy

[课程入口](https://mira-intelligence.github.io/academy) · [项目里程碑](https://github.com/MIRA-Intelligence/mira-docs/milestone/1)

目标是让第一次使用 MIRA 的研究者看完一节短课，就能独立完成一项操作，并知道如何检查结果。每节课有一个能自己动手的目标、一段操作演示和一个结果核对点。

## 制作顺序

1. **P0 视频优先**：[首发三课](https://github.com/MIRA-Intelligence/mira-docs/issues/13)。
   `#start` 从选择安装包到收到首条回复，`#models` 区分测试、保存、拉取与实际推理，
   `#team` 用四组虚构数据比较总体与分层结论。前两节是不同的模型接入路径，可以任选一节再做团队练习。
2. **P0 [科研实践五课](https://github.com/MIRA-Intelligence/mira-docs/issues/15)**：
   `#literature` 文献核对、`#csv` 复算与绘图、`#vault` 私密资料、`#project` 研究报告、
   `#paper2mcp` 研究代码封装。第 08 课使用 MIT 授权的教学源码和手写参考包，
   不是从真实论文自动生成的服务。[查看验证记录](mini-mcp/README.md)。
3. **P1 软件内教学**：[首次启动与跟练](https://github.com/MIRA-Intelligence/mira-docs/issues/14)。
   复用模型设置、课程链接与示例，按真实操作进度推进。能跳过、能重开，不自动消耗额度。

## 修改或重制视频

官网只需 `npm run build`。`static/academy-media/` 中的成片、海报、字幕和练习文件直接发布；
网站构建不会访问语音服务。`src/data/academy.json` 中的时长、章节起点与媒体版本由渲染脚本生成。

**素材与边界**：使用 `mira-ui` 标签 `v0.6.0` 的真实组件和隔离的模拟数据录制操作关键帧，
结合光标、输入过程、界面高亮和讲解图表制作视频。账号、余额、模型测试、对话回复都是示范，
不是实际服务的运行记录。使用同源浏览器路由阻止连接真实引擎，不要用私人浏览器配置录制。
`hospitals.csv` 只有四行虚构统计数，不含个体数据。课件不包含真实密钥、用户文件或授权码。

重制环境：macOS、Chrome、Node.js、Playwright、Python 3.12、FFmpeg（libx264 和 AAC）。
以下命令在文档仓库根目录运行。录制前按[截图说明](../screenshots/README.md)在本机
`127.0.0.1:5186` 运行独立的 UI 标签副本，不需要启动引擎。

```bash
npm install --prefix .drafts/recorder --no-save playwright
export NODE_PATH="$PWD/.drafts/recorder/node_modules"
uv venv --python 3.12 .drafts/academy-env
uv pip install --python .drafts/academy-env/bin/python numpy pillow
python3 -B scripts/academy/mini-mcp/build.py
.drafts/academy-env/bin/python -B scripts/academy/csv-exercise.py
node scripts/academy/capture.cjs
node scripts/academy/capture.cjs --research
```

`lessons.json`、`research.json` 按章节组织，每步是 `[镜头标识, 画面标题, 中文讲稿, 英文字幕]`。
使用 [Doubao Seed TTS 3.0](https://docs.volcengine.com/docs/doubao-voice/seed-tts-3-0-http-streaming?lang=zh)
的 `multi_female_lingling_v3_uranus_bigtts`。只发送中文讲稿，不发送录制帧、文件或用户项目。
整章连续合成，使用返回的字词时间戳在相邻镜头之间切换，不切开句中音频。

**仅首次合成或修改讲稿时**，将 `API_KEY=…` 放在本机 `academy/tts-key.env`，勿提交。
`--synthesize` 会对没有缓存的章节发起收费请求；默认只读取 `.drafts/doubao`，缺少缓存时直接停止。
不要把 `.drafts/` 或 `academy/` 复制到站点的 `static/`。

```bash
# 仅生成指定课程；省略课程 ID 将处理全部课程。
.drafts/academy-env/bin/python -B scripts/academy/render.py --synthesize start
# 仅改画面、字幕时复用已有配音，不发出合成请求。
.drafts/academy-env/bin/python -B scripts/academy/render.py start
```

## 发布检查

用 `npm run build` 构建，另开终端运行 `npm run serve -- --host 127.0.0.1 --port 3346 --no-open`。
在保留 `NODE_PATH` 的终端执行 `node scripts/academy/check.cjs http://127.0.0.1:3346`。
脚本在桌面中文和手机英文视口中验证播放、字幕、章节跳转、切课、浏览器前进后退、复制与练习下载。
再人工抽查字幕未遮挡关键操作。发布后将检查地址改为正式站根地址，复验媒体响应和深链。
