# MIRA Academy

[课程入口](https://mira-intelligence.github.io/academy) · [项目里程碑](https://github.com/MIRA-Intelligence/mira-docs/milestone/1)

目标是让第一次使用 MIRA 的研究者看完一节短课，就能独立完成一项操作，并知道如何检查结果。每节课有一个能自己动手的目标、一段操作演示和一个结果核对点。

## 制作顺序

1. **P0 视频优先**：[首发三课](https://github.com/MIRA-Intelligence/mira-docs/issues/13)。
   `#start` 从选择安装包到收到首条回复，`#models` 区分测试、保存、拉取与实际推理，
   `#team` 用四组虚构数据比较总体与分层结论。前两节是不同的模型接入路径，可以任选一节再做团队练习。
2. **后续视频**：Skill 与文献调研、Vault 与私密会话、从 CSV 到图表与报告，
   再到完整研究项目、Paper2MCP、TotalSegmentator 和多机组网。各课提供可公开分发的材料；
   没有实际验证的实验结果不作为成功演示。
3. **P1 软件内教学**：[首次启动与跟练](https://github.com/MIRA-Intelligence/mira-docs/issues/14)。
   复用模型设置、课程链接与示例，按真实操作进度推进。能跳过、能重开，不自动消耗额度。

## 修改或重制视频

官网只需 `npm run build`。`static/academy-media/` 中的成片、海报、字幕和练习文件直接发布；
网站构建不必下载模型。`src/data/academy.json` 的时长与章节时间点由渲染脚本生成，不手工估算。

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
node scripts/academy/capture.cjs

uv venv --python 3.12 .drafts/academy-env
uv pip install --python .drafts/academy-env/bin/python sherpa-onnx==2.0.4 numpy pillow
(
  cd .drafts
  gh release download tts-models -R k2-fsa/sherpa-onnx -p kokoro-int8-multi-lang-v1_1.tar.bz2
  echo '259c9c8bc906d6078e4e0570421885dabb68b539c2f970fcbb890a58eeaf3e9c  kokoro-int8-multi-lang-v1_1.tar.bz2' | shasum -a 256 -c - &&
    tar -xjf kokoro-int8-multi-lang-v1_1.tar.bz2
)
.drafts/academy-env/bin/python scripts/academy/render.py
```

旁白使用 [Kokoro 1.1 中文模型](https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh)
（Apache-2.0）在本机合成。模型、原始音频和帧保留在忽略的 `.drafts/` 中。
`lessons.json` 按章节组织，每步是 `[镜头标识, 画面标题, 中文讲稿, 英文字幕]`。
调整讲稿后重跑渲染；调整示例数据时同步检查页面练习、截图、字幕与答案。

## 发布检查

用 `npm run build` 构建，另开终端运行 `npm run serve -- --host 127.0.0.1 --port 3346 --no-open`。
在保留 `NODE_PATH` 的终端执行 `node scripts/academy/check.cjs http://127.0.0.1:3346`。
脚本在桌面中文和手机英文视口中验证播放、字幕、章节跳转、切课、浏览器前进后退、复制与练习下载。
再人工抽查字幕未遮挡关键操作。发布后将检查地址改为正式站根地址，复验媒体响应和深链。
