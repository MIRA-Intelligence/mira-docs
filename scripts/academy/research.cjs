// The browser is already isolated by capture.cjs. All application state here
// is illustrative. The actual numerical checks run outside of this fixture.
const fs = require('node:fs/promises')

module.exports = async function research({page,show,find,button,area,composer,shot,type}) {
  const chat = find('#demo')
  async function fresh() {
    await show('teamIntro')
    await page.evaluate(async () => {
      const {useChatStore:c}=await import('/src/stores/chatStore.ts')
      c.getState().setChatProfile('chat-demo','research')
    })
  }
  async function choose(name, query, scene) {
    await button('Skill').click()
    await find('input[placeholder*="Skills"]').fill(query)
    const choice = page.getByRole('button',{name:`$${name}`,exact:true})
    await shot(scene,chat,choice)
    await choice.click()
  }
  await fresh()
  await shot('research', chat, button('科研'))
  await choose('literature-search','literature','searchSkill')
  await type('litPrompt', chat, composer, '请找 Simpson 1951 年在 JRSS Series B 发表的列联表交互作用论文。列出题名、卷期、页码、DOI、出版社和 Crossref 链接。')
  await type('litCheck',chat,composer,'二阶交互作用为零，就足以分别检验三个边际表吗？请注明依据是书目、摘要还是正文，看不到全文就标明正文未核。')
  await fresh()
  await type('csvPrompt',chat,composer,'请只读检查 /data/demo/hospitals.csv，列出列名、行数和各组人数。检查分母是否为正、分子是否超过分母。')
  await type('csvCompute',chat,composer,'按医院分别合计人数，再算总体康复率。列出每组的分子、分母和算式，并额外计算等权假设值。')
  await type('csvPlot',chat,composer,'把两家医院的康复率画成并排柱状图。标出百分比，纵轴从零开始，单独标记等权假设。保存 rates.csv 和 rates.png。')

  await page.evaluate(() => {
    window.docsData = {terms: {provider:'openai',provider_name:'OpenAI',training:'no',retention_days:30,
      origin:'builtin',verified_at:'2026-12',source:'https://platform.openai.com/docs/guides/your-data'}}
  })
  await show('terms')
  const badge = find('button[aria-label*="不用于训练"]')
  await shot('termsButton', area(947,786,473,74), badge)
  await shot('vaultLog',area(0,786,475,74),button('发送记录'))
  await fresh()
  await button('普通').click()
  await shot('vaultChat',chat,button('设为私密'))
  await page.evaluate(async () => {
    const {usePrivacyStore:p}=await import('/src/stores/privacyStore.ts')
    p.getState().notePrivate('chat-demo')
  })
  await type('vaultPrompt',chat,composer,'只用保险库工具读取 academy-note.txt，列出三个主题，不引用原文，不搜索网络。')
  await page.evaluate(async () => {
    const {usePrivacyStore:p}=await import('/src/stores/privacyStore.ts')
    p.setState({privateSessions:{}})
  })
  await show('vault')
  await shot('vaultSettings', chat, button('添加'))
  await show('outbound')
  await shot('vaultOutbound',find('[role=alertdialog] > div'),button('拒绝'))

  await fresh()
  await page.evaluate(async () => {
    const {useAgentStore:a}=await import('/src/stores/agentStore.ts')
    a.setState({logsByProject:{'chat-demo':[{
      id:'outline',type:'response',timestamp:'2026-12-17T02:10:00Z',
      content:'建议用相同的验证样本，分别计算基线方法和替代方法的平均绝对误差，再比较两次结果。'
    }]}})
  })
  await page.getByRole('button',{name:/转为研究项目/}).click()
  await shot('promote',chat,find('[role=menu]'))
  await fresh()
  await choose('paper2mcp','paper','paperSkill')
  await type('paperPrompt',chat,composer,'把 /data/demo/mae-source 封装成 MCP，保留原始 mae.py，用 example.json 对照原函数与工具结果，附 USAGE.md。')
  await show('delivery')
  await shot('deliveryCard',find('[data-testid=delivery-card]'),button('检查并安装'))

  // Input schema and arguments come from the same teaching exercise as the ZIP.
  const example = JSON.parse(await fs.readFile('scripts/academy/mini-mcp/source/example.json','utf8'))
  await page.evaluate(() => {
    const original = window.fetch
    const array = {type:'array',minItems:1,items:{type:'number'}}
    window.fetch = async (input,init) => {
      const path = new URL(input.url||input,location.href).pathname
      if (path==='/api/mcp') return Response.json({catalog:[],locked:false,servers:[{
        name:'mae',catalog_id:'',bundle:'mae',description:{zh:'平均绝对误差'},enabled:true,
        transport:'stdio',command:'python',args:['server.py'],url:'',env_keys:[],header_keys:[],
        enabled_tools:['*'],tool_timeout:30,status:{state:'connected',tools:['mae'],error:''},
      }]})
      if (path==='/api/mcp/bundles') return Response.json({token:'demo',name:'mae',
        entry:'server.py',entry_candidates:['server.py'],python:'3.11',requirements:'',
        env:{},inputs:[],tool_timeout:30,source:'manifest',skipped_entries:0})
      if (path==='/api/mcp/servers/mae/manifest') return Response.json({ok:true,server:'mae',manifest:null})
      if (path==='/api/mcp/servers/mae/tools') return Response.json({ok:true,server:'mae',timeout:30,tools:[{
        name:'mae',description:'Mean absolute error of two equally long lists in matching order.',
        input_schema:{type:'object',properties:{actual:array,predicted:array},required:['actual','predicted']},
      }]})
      return original(input,init)
    }
  })
  await show('mcp')
  await find('button:has-text("从压缩包安装")').click()
  await find('input[type=file]').setInputFiles('static/academy-media/practice/mcp/mae-mcp.zip')
  const modal = find('[role=dialog] > div.relative')
  await shot('maeRead',modal,button('读取'))
  await button('读取').click()
  await shot('maeInspect',modal,button('安装'))
  await show('mcp')
  await button('mae').click()
  await button('调用 MCP 工具').click()
  await button('JSON 模式').click()
  await find('textarea').fill(JSON.stringify(example,null,2).replace(/\[\s+([0-9,\s]+?)\s+\]/g,(_,values)=>'['+values.replaceAll(/\s+/g,' ')+']'))
  await shot('maeCall',area(198,24,1024,448),button('调用'))

  await show('vault')
  await page.evaluate(()=>{document.getElementById('demo').id='root'})
  const projectFixture = await fs.readFile('scripts/screenshots/fixture.js','utf8')
  await page.evaluate(`(async()=>{${projectFixture}})()`)
  await find('[aria-label="实验 启动模块"]').click()
  await find('#module-run-intent').fill('比较两种方法的平均绝对误差，核对单位和验证数据，记录两次实验。')
  await button('手动').click()
  const dialog = find('[role=dialog] > div')
  const rect = await dialog.boundingBox()
  await shot('manualMode',area(rect.x,rect.y,rect.width,409),button('手动'))
  const limit = find('input[placeholder="可选，如 10"]')
  await limit.fill('2')
  await shot('budget',area(rect.x,rect.y+rect.height-372,rect.width,372),limit)
  await page.evaluate(()=>window.__docs.approval())
  await shot('approval',find('#docs-screenshot > div > div:nth-child(2)'))
  await page.evaluate(()=>window.__docs.manual())
  await shot('continueManual',find('#docs-screenshot > div > div:nth-child(2)'))
  await page.evaluate(()=>window.__docs.overview())
  const candidate = find('[aria-label*="EXP-002"]')
  await candidate.click()
  await shot('branch',area(230,44,1190,510),candidate)
}
