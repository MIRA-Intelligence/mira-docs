// Run with gstack browse eval on the isolated UI tag's /@vite/client page.
// Do not load App, connect a socket, or use an existing user configuration.
return (async () => {
  if (location.origin !== 'http://127.0.0.1:5186') throw Error('Use the isolated Vite host')
  const realFetch = window.fetch.bind(window)
  window.fetch = async () => new Response(null, { status: 503 })
  const { wsClient } = await import('/src/services/websocket.ts')
  wsClient.disconnect()
  wsClient.send = () => {} // AgentPanel requests chat history on mount.
  document.body.replaceChildren()
  const css = document.createElement('link')
  css.rel = 'stylesheet'
  css.href = '/src/styles/globals.css'
  document.head.append(css)
  const refresh = (await import('/@react-refresh')).default
  refresh.injectIntoGlobalHook(window)
  window.$RefreshReg$ = () => {}
  window.$RefreshSig$ = () => type => type
  window.__vite_plugin_react_preamble_installed__ = true
  const { createElement: h } = (await import('/node_modules/.vite/deps/react.js')).default
  const { createRoot } = (await import('/node_modules/.vite/deps/react-dom_client.js')).default
  const host = document.createElement('main')
  host.id = 'demo'
  document.body.append(host)
  const root = createRoot(host)
  const store = async name => (await import(`/src/stores/${name[0].toLowerCase()}${name.slice(1)}Store.ts`))[`use${name}Store`]
  const settings = await store('Settings')
  const ui = await store('Ui')
  const account = await store('Account')
  const apiUrl = location.origin + '/api'
  const { MockMiraAccountEngine, mockRuntimePayload } = await import('/src/test/mockMiraAccountEngine.ts')
  const engine = new MockMiraAccountEngine({ apiUrl, signedIn: true })
  const eventModels = ['deepseek-v3.2', 'qwen3-max']
  engine.me.event_model_ids = eventModels
  engine.me.event_passes = [{
    status: 'active', starts_at: null, ends_at: '2027-01-31T15:59:00Z',
    remaining_units: 2500000, allowed_models: eventModels,
  }]
  engine.me.balance.units = 10000000
  engine.me.plan = { id: 'pro', name: 'Pro', period_end: null }
  const config = mockRuntimePayload('mira_ai', 'mira_ai/deepseek-v3.2')
  config.model_params = [{ pattern: 'deepseek/*', params: { temperature: 0.1 } }]
  config.runtime.max_tool_iterations = 500
  config.model_params = [{ pattern: 'deepseek/*', params: { temperature: 0.1 } }]
  config.runtime.max_tool_iterations = 500
  for (const role of ['supervisor', 'student', 'critic']) {
    config.runtime[role + '_provider'] = 'auto'
    config.runtime[role + '_model'] = null
  }
  const deepseek = {
    configured: true, enabled: true, display_name: 'DeepSeek', api_key_configured: true,
    api_key_preview: 'sk…demo', api_key_required: true, default_api_base: 'https://api.deepseek.com',
    api_base_required: false, is_oauth: false, is_local: false, api_base: null,
    models: ['deepseek/deepseek-chat', 'deepseek/deepseek-reasoner'],
  }
  config.providers.deepseek = deepseek
  config.providers.custom = { ...deepseek, display_name: 'Custom', api_base_required: true,
    default_api_base: null, configured: false, api_key_configured: false, api_key_preview: null, models: [] }
  const mesh = {
    node_id: 'lab-mac', enabled: true, connected: true, state: 'connected',
    allow_inbound_tools: true, allow_vault_access: false, offline_sandbox_available: true,
    exposed_tools: ['read_file', 'list_dir'], peer_count: 2, remote_peer_count: 1,
    hub_url: 'ws://192.168.1.20:18795/mesh/ws',
    hub: { running: true, enabled: true, port: 18795, urls: ['ws://192.168.1.20:18795/mesh/ws'] },
    relay: { auto_join: false, signed_in: true, connected: false, enabled: false, state: 'disabled' },
  }
  const peer = {
    node_id: 'lab-gpu', display_name: 'lab-gpu', is_self: false, connected_at: 1, last_seen: 1,
    capabilities: { platform: 'Linux x86_64', hostname: 'lab-gpu', tools: ['read_file', 'list_dir'], accept_inbound: true,
      mira_version: '0.6.0', workspace: '/data/work', tags: [], max_transfer_mb: 20 },
  }
  const time = {
    name: 'time', catalog_id: 'time', icon: '🕒', description: { zh: '获取当前时间并进行时区换算。' },
    homepage: '', enabled: true, transport: 'stdio', command: 'uvx', args: ['mcp-server-time'], url: '',
    env_keys: [], header_keys: [], tool_timeout: 30, enabled_tools: ['*'],
    status: { state: 'connected', tools: ['get_current_time', 'convert_time'], error: '' },
  }
  const delivery = { id: 'a'.repeat(32), sha256: 'b'.repeat(64), size: 16400, name: 'paper-demo-mcp.zip',
    path: 'dist/paper-demo-mcp.zip', kind: 'mcp_bundle', verification: 'verified', python: '3.11' }
  const json = data => Response.json(data)
  const calls = []
  window.fetch = async (input, init) => {
    const url = new URL(input.url || input, location.href)
    if (url.origin !== location.origin) throw Error('External fetch blocked')
    if (!url.pathname.startsWith('/api')) return realFetch(input, init)
    const path = url.pathname.slice(4)
    calls.push(path)
    if (path === '/mcp/bundles' && init?.method === 'POST') return json({
      token: 'example', name: 'paper-demo', entry: 'server.py', entry_candidates: ['server.py'],
      python: '3.11', requirements: 'requirements.txt', env: {}, inputs: [], source: 'inferred',
      tool_timeout: 60, skipped_entries: 0,
    })
    if (init?.method && init.method !== 'GET') throw Error('Write blocked')
    if (path === '/account/usage') {
      const usage = await (await engine.fetch(input, init)).json()
      usage.models = [{ model: 'deepseek-v3.2', ...usage.totals }]
      return json(usage)
    }
    if (path === '/account' || path.startsWith('/account/')) return engine.fetch(input, init)
    if (path === '/profiles') return json({ profiles: [], templates: {} })
    if (path === '/config') return json(config)
    if (path.endsWith('/skill-plugins')) return json({ plugins: [{
      id: 'builtin-skills', enabled: { effective: true },
      skills: ['paper2mcp', 'paper-reproduce', 'literature-search'].map(name => ({ id: name, name, enabled: { effective: true } })),
    }] })
    if (path.endsWith('/attachments/' + delivery.id)) return json(delivery)
    if (path === '/mcp') return json({ catalog: window.docsData.catalog, servers: [time], locked: false })
    if (path === '/mcp/servers/time/manifest') return json({ ok: true, server: 'time', manifest: null })
    if (path === '/mcp/servers/time/tools') return json({ ok: true, server: 'time', timeout: 30,
      tools: [{ name: 'get_current_time', description: 'Get current time in a specific timezone',
        input_schema: { type: 'object', required: ['timezone'], properties: { timezone: { type: 'string', description: 'IANA timezone name' } } } },
      { name: 'convert_time', description: 'Convert time between timezones', input_schema: { type: 'object', properties: {} } }] })
    if (path === '/providers/mira_ai/models') {
      const ids = [...eventModels, 'demo-large', 'demo-reasoning']
      return json({ provider: 'mira_ai', models: ids.map(id => 'mira_ai/' + id), cached: false,
        model_details: ids.map(id => ({ id, config_model: 'mira_ai/' + id, allowed: eventModels.includes(id) })) })
    }
    if (path === '/mesh/status') return json(mesh)
    if (path === '/mesh/peers') return json({ self_node_id: mesh.node_id, peers: [peer] })
    if (path === '/mesh/nodes') return json({ nodes: [] })
    if (path === '/status') return json({ vault_protection: { complete: true } })
    if (path === '/vault') return json({ paths: [], roots: [
      { path: '/Users/demo/.mira/vault', default: true, exists: true, readable: true, warnings: [], source: null },
    ], allowed_roots: [], platform: 'darwin' })
    if (path === '/private-memory') return json({ content: '', facts: ['写报告时，请先列出研究样本的纳入标准。'] })
    if (path === '/sandbox/allowlist') return json({ network: 'none', enabled: true,
      network_choices: ['full', 'proxy', 'none'], backend: 'seatbelt', preset: ['pypi.org', 'files.pythonhosted.org'],
      llm_hosts: [], hosts: [], admin_hosts: [] })
    return new Response(null, { status: 404 })
  }
  const base = { language: 'zh', theme: 'light', deploymentMode: 'localBundle', apiUrl,
    engineStatus: 'compatible', runtimeConfig: config }
  settings.setState(base)
  settings.getState().setTheme('light')
  await account.getState().refresh({ force: true })
  const component = async (folder, name, props = {}) => {
    const mod = await import(`/src/components/${folder}/${name}.tsx`)
    return h(mod[name], { lang: 'zh', ...props })
  }
  const show = async name => {
    root.render(null)
    await new Promise(requestAnimationFrame)
    host.style.cssText = 'margin:auto;padding:20px;width:740px;background:var(--color-bg-secondary);color:var(--color-text-primary)'
    host.className = 'space-y-4'
    let node
    if (name === 'account') node = await component('account', 'AccountPanel')
    if (name === 'delivery') node = await component('agent', 'DeliveryCards', { sessionId: 'chat-demo', files: [delivery] })
    if (name === 'top') {
      host.style.cssText = 'width:100%;background:var(--color-bg-primary)'
      node = await component('layout', 'TopBar')
    }
    if (name === 'welcome' || name === 'login') {
      settings.setState({ engineStatus: 'setup_required' })
      account.setState({ phase: 'signedOut', account: null, dialog: 'onboarding',
        login: name === 'login' ? { status: 'pending', user_code: 'DEMO-1234', expires_at: Date.now() + 300000 } : null })
      node = await component('account', 'MiraAccountDialog')
    }
    if (name === 'redeem') {
      account.getState().openRedeem()
      node = await component('account', 'RedeemDialog')
    }
    if (name === 'models' || name === 'providers') {
      Object.assign(config.runtime, name === 'providers' ? { provider: 'deepseek', model: deepseek.models[0] }
        : { provider: 'mira_ai', model: 'mira_ai/deepseek-v3.2' })
      ui.getState().openProviders()
      node = await component('providers', 'ProvidersPage')
    }
    if (name === 'privacy' || name === 'vault') node = await component('settings', 'EnginePrivacySettings', { page: name })
    if (name === 'mesh') node = await component('settings', 'LanMeshSection')
    if (name === 'outbound') {
      ;(await store('OutboundConfirm')).setState({ queue: [{ id: 'demo', expiresAt: Date.now() + 120000,
        kind: 'web', tool: 'web_search', target: 'https://www.google.com/search', summary: 'Simpson’s paradox in multicenter studies', attachments: [] }] })
      node = await component('agent', 'OutboundConfirmDialog')
    }
    if (name === 'mcp') {
      ui.setState({ mcpOpen: true })
      node = await component('mcp', 'McpPage')
    }
    if (name === 'profile') {
      ;(await store('Profiles')).setState({ modalOpen: true, supported: true, editingSlug: null })
      node = await component('profiles', 'CustomProfileModal')
    }
    if (name === 'terms') {
      host.style.cssText = 'position:fixed;bottom:0;width:100%'
      settings.setState({ runtimeConfig: { ...config, runtime: { ...config.runtime,
        provider: 'openai', model: 'openai/gpt-5.4', data_terms: window.docsData.terms } } })
      node = await component('layout', 'StatusBar')
    }
    if (['team', 'teamIntro', 'ask', 'reasoning', 'skills', 'busy'].includes(name)) {
      const intro = name === 'teamIntro'
      ;(await store('Profiles')).setState({ modalOpen: false })
      const id = 'chat-demo'
      const runtime = { ...config.runtime, provider: 'openai', model: 'openai/gpt-5.4',
        reasoning_effort: 'medium', reasoning_effort_options: ['low', 'medium', 'high'] }
      settings.setState({ ...base, runtimeConfig: { ...config, runtime } })
      const agent = await store('Agent')
      ;(await store('Project')).setState({ appMode: 'normal', selectedTaskId: null })
      ;(await store('Chat')).setState({ workspaceKey: config.projects_root, activeChatId: id,
        chats: [{ id, title: intro ? '快速对话' : '两家医院的数据比较', agentProfile: intro || name === 'team' ? 'team' : 'research', createdAt: 1, updatedAt: 1 }] })
      const messages = [
        ['student', '合并轻症和重症病例，医院 X 的总体康复率为 **85%**，医院 Y 为 **55%**。'],
        ['critic', '分别看轻症和重症，Y 都高出 10 个百分点。X 的轻症占 90%，Y 只有 10%。'],
        ['supervisor', '这是辛普森悖论。两家医院的病例构成不同，仅凭总体康复率不能判断哪家治疗更有效。'],
      ]
      const logs = (name === 'team' ? messages : [[null, '总体趋势与各组内的趋势相反，这种现象叫作辛普森悖论。比较前先看每组的样本量。']])
        .map(([speaker, content], i) => ({ id: `msg${i}`, content, type: 'response', timestamp: new Date(2026, 11, 17, 10, i).toISOString(),
          metadata: speaker ? { speaker, message_kind: speaker === 'critic' ? 'critique' : 'chat' } : {} }))
      agent.setState({ connected: true, logsByProject: { [id]: intro || name === 'busy' ? [] : logs },
        streamingBySession: { [id]: name === 'busy' },
        activeTurnIdBySession: { [id]: 'example' },
        subagentWaitBySession: name === 'busy' ? { [id]: { elapsedSeconds: 85, tasks: [
          { id: 'a', label: '核对样本量', status: 'ok' },
          { id: 'b', label: '检查分组差异', status: 'running', step: 3, phase: 'tools', tool: 'read_file' },
        ] } } : {},
      })
      host.style.cssText = `margin:auto;width:820px;height:${name === 'team' ? 615 : 395}px;display:flex;flex-direction:column;background:var(--color-bg-primary)`
      if (intro) Object.assign(host.style, { width: '690px', height: '355px' })
      host.className = ''
      node = h('div', { className: 'flex flex-col h-full' },
        await component('pipeline', 'PipelineProgress'), await component('agent', 'AgentPanel'))
    }
    if (!node) throw Error(`Unknown view: ${name}`)
    root.render(node)
    await document.fonts.ready
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
    return name
  }
  window.docs = { show, calls }
  return 'ready'
})()
