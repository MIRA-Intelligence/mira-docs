// Render keyframes from the release UI. All provider, account and chat results
// are fixtures; the controller below cannot send a real chat or install anything.
const { chromium } = require('playwright')
const fs = require('node:fs/promises')
const base = 'http://127.0.0.1:5186'
const out = '.drafts/academy-frames'

async function capture(browser) {
  const page = await browser.newPage({ viewport: { width: 1420, height: 860 }, deviceScaleFactor: 2 })
  page.setDefaultTimeout(4500)
  await page.route('**/*', route => {
    const u = new URL(route.request().url())
    return u.origin === base && !u.pathname.startsWith('/api') ? route.continue() : route.abort()
  })
  const fixture = await fs.readFile('scripts/screenshots/v060.js', 'utf8')
  const frames = {}
  const init = async () => {
    await page.goto(base + '/@vite/client')
    await page.evaluate(`(async()=>{${fixture}})()`)
  }
  const show = name => page.evaluate(n => window.docs.show(n), name)
  const find = s => page.locator(s).first()
  const button = name => page.getByRole('button', { name, exact: true }).first()
  const area = (x, y, width, height) => ({ x, y, width, height })
  const composer = find('[data-testid=agent-composer-input]')
  const dialog = find('section[role=dialog]')
  // Store the control's coordinates in the cropped image, not page coordinates.
  async function shot(id, region, focus, index = 0) {
    await page.evaluate(async () => {
      await document.fonts.ready
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    })
    const rect = region.boundingBox ? await region.boundingBox() : region
    let target
    if (focus) {
      await focus.waitFor({ state: 'visible' })
      const box = await focus.boundingBox()
      target = [box.x - rect.x, box.y - rect.y, box.width, box.height]
      if (target[0] < -2 || target[1] < -2 || target[0]+box.width > rect.width+2 || target[1]+box.height > rect.height+2)
        throw new Error(`${id}: cropped target: ${target} in ${JSON.stringify(rect)}`)
    }
    const file = `${id}-${index}.png`
    await page.screenshot({ path: `${out}/${file}`, clip:rect, animations:'disabled', caret:'hide' })
    const group = frames[id] ??= { targets: [], files: [] }
    group.targets.push(target)
    group.files.push(file)
    if (index === 0) console.log(id, rect.width, rect.height, target || '')
  }
  async function type(id, region, control, value) {
    const n = Math.min(12, value.length)
    for (let i = 0; i <= n; i++) {
      await control.fill(value.slice(0, Math.ceil(i * value.length / n)))
      await shot(id, region, control, i)
    }
  }
  await fs.mkdir(out, { recursive:true })
  await init()
  if (process.argv.includes('--research')) {
    await require('./research.cjs')({page,show,find,button,area,composer,shot,type})
    await fs.writeFile(`${out}/research.json`,JSON.stringify(frames,null,2))
    return
  }
  await show('account')
  await find('[aria-label*="30"] table').waitFor()
  await show('welcome')
  await page.evaluate(async () => {
    const { useAccountStore:a } = await import('/src/stores/accountStore.ts')
    a.setState({ phase:'signedOut', account:null, dialog:'onboarding' })
  })
  await shot('welcome', dialog)
  await shot('signin', dialog, page.getByRole('button',{name:/使用 Mira 账号登录/}))
  await shot('own', dialog, button('使用我自己的 API Key'))
  await show('login')
  await shot('login', dialog, page.getByText('DEMO-1234'))
  await init()
  await show('top')
  await button('Mira 账号').click()
  await shot('balance', area(875, 0, 350, 330), find('[role=dialog]'))
  await page.evaluate(async () => {
    const {useAccountStore:a}=await import('/src/stores/accountStore.ts')
    a.setState({login:{status:'authorized'},switchOffer:{provider:'DeepSeek',model:'mira_ai/deepseek-v3.2'},dialog:'signIn'})
  })
  await page.evaluate(async () => {
    const {createRoot}=(await import('/node_modules/.vite/deps/react-dom_client.js')).default
    const {createElement:h}=(await import('/node_modules/.vite/deps/react.js')).default
    const {MiraAccountDialog}=await import('/src/components/account/MiraAccountDialog.tsx')
    createRoot(document.body.appendChild(document.createElement('div'))).render(h(MiraAccountDialog))
  })
  await button('切换到 Mira AI').waitFor()
  await shot('switch', find('[aria-labelledby=mira-account-dialog-title]'), button('切换到 Mira AI'))
  await init()
  await show('models')
  await button('从供应商拉取').click()
  await find('[aria-label="可用模型"] li').waitFor()
  await page.getByRole('button',{name:/已拉取 4 个模型/}).click()
  await shot('eligible', area(294, 60, 1126, 392), find('[aria-label="可用模型"]'))

  await show('teamIntro')
  const chat = find('#demo')
  await page.evaluate(async () => {
    const {useChatStore:c}=await import('/src/stores/chatStore.ts')
    c.getState().setChatProfile('chat-demo','research')
  })
  await shot('providerIcon', chat, button('模型供应商'))
  await shot('teamButton', chat, button('团队'))
  await shot('chat', chat, composer)
  const prompt = '请只回答：连接正常'
  await type('type', chat, composer, prompt)
  await shot('send', chat, find('[data-testid=agent-send]'))
  const reply = async (speaker, content) => {
    await composer.fill('')
    await page.evaluate(async ([speaker, content]) => {
      const { useAgentStore:a }=await import('/src/stores/agentStore.ts')
      a.setState({logsByProject:{'chat-demo':[{id:'result',type:'response',content,timestamp:'2026-12-17T02:10:00Z',
        metadata: speaker ? {speaker,message_kind:speaker==='critic'?'critique':'chat'} : {}}]}})
    }, [speaker,content])
  }
  await reply(null, '连接正常')
  await shot('reply', chat, page.getByText('连接正常', { exact:true }).last())
  await type('askModel', chat, composer, '17 + 25 等于多少？只回答数字。')
  await reply(null, '42')
  await shot('modelReply', chat)
  await page.evaluate(async () => {
    const { useAgentStore:a }=await import('/src/stores/agentStore.ts')
    a.setState({logsByProject:{}})
  })
  await button('团队').click()
  await composer.fill('@')
  await find('[role=listbox]').waitFor()
  await shot('mention', chat, find('[role=listbox]'))
  await composer.fill('')
  const roles = [
    ['student','@Student 虚构数据：康复人数/收治人数。X 轻症 81/90，重症 4/10；Y 轻症 10/10，重症 45/90。请合计人数，计算总体康复率。','医院 X：(81 + 4) / (90 + 10) = **85%**。医院 Y：(10 + 45) / (10 + 90) = **55%**。'],
    ['critic','@Critic 总体更高，是不是代表轻症和重症两组都更好？请逐组核对。','轻症：X 90%，Y 100%。重症：X 40%，Y 50%。分开看，两组都是 Y 更高。'],
    ['supervisor','@Supervisor 为什么总体排名和分组排名相反？还缺少什么证据？','这是辛普森悖论。两家医院的轻症占比不同，分别是 90% 和 10%。不能只凭总体比例判断治疗效果。'],
  ]
  for (const [role,question,answer] of roles) {
    await type(role,chat,composer,question)
    await reply(role,answer)
    await shot(role+'Reply',chat,find(`[data-testid=team-bubble-${role}]`))
  }

  await init()
  await page.evaluate(() => {
    const original = window.fetch
    const ids = ['deepseek/deepseek-chat','deepseek/deepseek-reasoner']
    window.fetch = async (input, init) => {
      const path = new URL(input.url || input, location.href).pathname
      if (path === '/api/providers/deepseek/models') return Response.json({provider:'deepseek',models:ids,cached:false})
      if (path === '/api/providers/deepseek/test') return Response.json({ok:true,model_count:2})
      if (path !== '/api/config') return original(input,init)
      const data = await (await original(input)).json()
      // Only demonstration values, never read an engine config or talk to a provider.
      const saved = init?.method === 'POST'
      Object.assign(data.providers.deepseek, { models: ids.slice(0,1),
        api_key_preview: saved?'sk…demo':null, api_key_configured: saved })
      if (saved) Object.assign(data.runtime,JSON.parse(init.body).runtime)
      return Response.json(data)
    }
  })
  await show('providers')
  const key = find('input[type=password]')
  await key.waitFor()
  await shot('provider',area(0,60,1010,405),find('[aria-label="禁用供应商"]'))
  const configBox=area(284,72,726,375)
  await type('key',configBox,key,'sk-demo-not-a-key')
  await shot('base',configBox,find('input[placeholder*="deepseek.com"]'))
  await shot('test',configBox,button('测试连接'))
  await button('测试连接').click()
  await shot('save',area(256,0,1164,440),button('保存'))
  await button('保存').click()
  await find('text=已保存密钥').waitFor()
  await shot('fetch', configBox,button('从供应商拉取'))
  await button('从供应商拉取').click()
  const add = find('[aria-label="可用模型"] button:text-is("添加")')
  await add.waitFor()
  await shot('add',area(941,50,479,270),add)
  await add.click()
  const primary=page.getByRole('button',{name:'设为主模型',exact:true}).last()
  await shot('primary',area(286,280,728,268),primary)
  await primary.click()
  await shot('saved',area(265,0,1155,492),button('保存'))
  await fs.writeFile(`${out}/frames.json`,JSON.stringify(frames,null,2))
}

chromium.launch({channel:'chrome'}).then(async browser=>{
  try { await capture(browser) } finally { await browser.close() }
}).catch(error=>{ console.error(error); process.exitCode=1 })
