#!/usr/bin/env bash
# Run against a clean v0.6.0 UI export served by Vite on 127.0.0.1:5186.
set -euo pipefail
cd "$(dirname "$0")/../.."
B="${MIRA_DOCS_BROWSE_BIN:-$HOME/.codex/skills/gstack/browse/dist/browse}"
out=static/img/v060
mkdir -p "$out"
init() {
  "$B" viewport 1160x860 --scale 2
  "$B" goto http://127.0.0.1:5186/@vite/client
  "$B" console --clear >/dev/null
  "$B" eval scripts/screenshots/v060.js
  local data
  data=$(cd "${MIRA_ENGINE_SOURCE:?Use an engine v0.6.0 export}" && "${PYTHON:-python3}" -B - <<'PY'
import json
from mira_engine.config.schema import Config
from mira_engine.mcp_hub.catalog import catalog_payload
from mira_engine.providers.data_terms import terms_for
print(json.dumps(dict(catalog=catalog_payload(), terms=terms_for(Config(), "openai").to_dict())))
PY
  )
  "$B" js "window.docsData=$data; window.docsData.catalog.length"
}
view() { "$B" js "window.docs.show('$1')"; }
shot() { "$B" screenshot "$out/$1.png" --selector "${2:-#demo}"; }
init
if [[ "${1:-}" == init ]]; then exit; fi
view teamIntro
"$B" fill '[data-testid=agent-composer-input]' '@'
"$B" wait '[role=listbox]'
"$B" screenshot static/img/team-mode.png --selector '#demo'
if [[ "${1:-}" == homepage ]]; then exit; fi
clip() { "$B" screenshot "$out/$1.png" --clip "$2"; }
click() { "$B" click "button:text-is(\"$1\")"; }
view account
"$B" wait '[aria-label*="30"] table'
shot account
view redeem
shot redeem 'section[role=dialog]'
view top
"$B" click 'button[aria-label="Mira 账号"]'
clip menu 640,0,316,324
view providers
clip providers 0,0,1160,530
"$B" click 'li:first-child [aria-label="分配角色"]'
"$B" screenshot static/img/current/provider-role-menu.png --selector '[role=menu]'
view providers
"$B" click 'button:has-text("运行参数")'
"$B" screenshot static/img/current/provider-runtime.png --selector '.max-w-xl'
"$B" click 'button:has-text("模型参数")'
"$B" screenshot static/img/current/provider-model-params.png --selector '.max-w-3xl'
view privacy
"$B" wait 'fieldset:has(button[role=switch])'
shot privacy
view vault
"$B" wait 'text=.mira/vault'
shot vault
view outbound
shot outbound '[role=alertdialog] > div'
view mesh
"$B" wait '[aria-label="Hub 地址"]'
shot mesh
shot mesh-permissions 'fieldset .grid:has([aria-label="允许远端节点调用本机工具"])'
view terms
"$B" click 'button[aria-label*="不用于训练"]'
shot terms '[role=dialog]'
view team
"$B" fill '[data-testid=agent-composer-input]' '@'
"$B" wait '[role=listbox]'
shot team
view ask
"$B" js 'const p=document.querySelector("[data-testid=agent-message-stream] p"); const n=p.firstChild; const start=n.textContent.indexOf("辛普森悖论"); getSelection().setBaseAndExtent(n,start,n,start+5); p.dispatchEvent(new MouseEvent("mouseup",{bubbles:true}))'
"$B" wait '[data-testid=selection-floating-bar]'
clip ask 170,46,820,132
view reasoning
"$B" fill '[data-testid=agent-composer-input]' '请解释为什么应当分层比较。'
"$B" js 'document.querySelector("select[aria-label=推理强度]").focus()'
clip reasoning 170,309,820,86
"$B" click 'button[aria-label="普通"]'
clip private-chat 170,138,470,257
view busy
"$B" wait '[data-testid=busy-actions]'
"$B" fill '[data-testid=agent-composer-input]' '目前核对了哪些数字？'
shot busy
view skills
click Skill
"$B" fill 'input[placeholder*="Skills"]' paper
"$B" wait 'button:has-text("paper2mcp")'
clip skills 170,185,820,210
view profile
"$B" fill '[data-testid=custom-profile-name-input]' '统计结果复核'
"$B" fill '[role=dialog] input:not([data-testid])' '专门检查研究设计和统计结论'
"$B" fill '[data-testid=custom-profile-content-input]' $'# 统计结果复核\n请用中文，按“计算表、容易误读的地方、还缺什么证据”三部分回答。\n- 对每个百分比写出分子和分母，合并前先按组比较。\n- 缺少分母就先问我，不用猜测值补齐。\n- 把观察到的差异和因果解释分开，不根据总体比例直接排名。'
shot profile '[role=dialog] > div'
view delivery
"$B" wait 'text=检查并安装'
shot delivery
view mcp
"$B" wait '[aria-label="Time"]'
clip mcp 0,0,1160,506
"$B" click '[aria-label="TotalSegmentator"]'
shot segmentation '[role=dialog] > div.relative'
view mcp
"$B" click '[aria-label="Time"]'
shot time '[role=dialog] > div.relative'
click '调用 MCP 工具'
"$B" fill 'input[aria-label=timezone]' 'Asia/Shanghai'
clip tool 68,24,1024,269
view mcp
"$B" click 'button:has-text("从压缩包安装")'
"$B" fill '[role=dialog] input[placeholder*=zip]' '/data/paper-demo/dist/paper-demo-mcp.zip'
shot bundle '[role=dialog] > div.relative'
click 读取
"$B" wait 'text=入口文件'
shot inspect '[role=dialog] > div.relative'
view models
"$B" viewport 1450x860
click 从供应商拉取
"$B" wait '[aria-label="可用模型"] li:last-child'
"$B" click 'button:has-text("已拉取 4 个模型")'
clip models 0,0,1450,462
view welcome
shot welcome 'section[role=dialog]'
view login
shot login 'section[role=dialog]'
"$B" console --errors

# Refresh existing project screenshots in place to preserve their public URLs.
view vault
"$B" viewport 1600x980
"$B" js 'document.getElementById("demo").id="root"'
"$B" eval scripts/screenshots/fixture.js
out=static/img/current
"$B" screenshot "$out/workflow-overview.png" --viewport
"$B" js 'window.__docs.create()'
"$B" fill 'form[role=dialog] input[placeholder^=例]' '定量 MRI 方法比较'
shot create-project 'form[role=dialog]'
"$B" js 'window.__docs.overview()'
"$B" click '[aria-label="调研 启动模块"]'
"$B" fill '#module-run-intent' '比较近三年的定量 MRI 方法，梳理参考标准、验证设计与局限。'
shot research-launch '[role=dialog] > div'
"$B" click '[aria-label="关闭"]'
"$B" click '[aria-label="实验 启动模块"]'
"$B" fill '#module-run-intent' '审核输入数据和参考方法，执行两组内部验证，并记录误差、偏差与失败原因。'
click 手动
"$B" click 'button:has-text("添加停止条件")'
"$B" fill 'input[placeholder^="指标"]' mae_ms
"$B" select '[role=dialog] select' '<'
"$B" fill 'input[placeholder="目标值"]' 30
"$B" fill 'input[placeholder="可选，如 10"]' 2
"$B" fill 'input[placeholder="可选，如 50000"]' 200000
shot experiment-launch '[role=dialog] > div'
shot experiment-input-controls 'fieldset:has(input[placeholder*="study"])'
"$B" click '[aria-label="关闭"]'
"$B" click '[aria-label="结果交付 启动模块"]'
"$B" fill '#module-run-intent' '整理两次实验的误差与偏差，说明局限，并列出下一步验证建议。'
"$B" click 'button:has-text("实验报告")'
shot delivery-launch '[role=dialog] > div'
"$B" console --errors
