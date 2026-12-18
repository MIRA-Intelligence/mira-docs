// Usage: NODE_PATH=... node scripts/academy/check.cjs http://127.0.0.1:3346
const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const lessons = require('../../src/data/academy.json')
const scripts = [...require('./lessons.json'), ...require('./research.json')]
assert.deepEqual(lessons.map(l=>l.id), scripts.map(l=>l.id))
const origin = new URL(process.argv[2] || 'http://127.0.0.1:3346').origin

async function test(browser, locale, width) {
  const page = await browser.newPage({ viewport: {width, height: 900}, colorScheme: width < 500 ? 'dark' : 'light' })
  page.setDefaultTimeout(origin.startsWith('https:') ? 120000 : 25000)
  const errors = []
  page.on('pageerror', err => errors.push(err.message))
  page.on('response', res => {
    if (res.url().includes('/academy-media/') && res.status() >= 400) errors.push(`${res.url()}: ${res.status()}`)
  })
  const prefix = locale === 'en' ? '/en' : ''
  const deck = `${origin}${prefix}/academy`
  await page.goto(`${deck}#team`, {waitUntil:'domcontentloaded'})
  const video = page.locator('video')
  const ready = async id => {
    await page.waitForFunction(x => {
      const v = document.querySelector('video')
      return v?.currentSrc && new URL(v.currentSrc).pathname.endsWith(`/${x}.mp4`) && v.readyState >= 1
    }, id)
    assert.equal(await video.count(),1)
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
  }
  await ready('team')
  const csv = await page.request.get(`${origin}/academy-media/hospitals.csv`)
  assert.equal((await csv.text()).trim().split(/\r?\n/).length, 5)
  for (const lesson of lessons) {
    await page.locator(`main nav a[href$="#${lesson.id}"]`).click()
    await ready(lesson.id)
    assert.equal(await video.evaluate(v=>new URL(v.currentSrc).searchParams.get('v')),lesson.revision)
    for(const download of await page.locator('main a[download][href*="/practice/"]').all()) {
      const url = await download.getAttribute('href')
      const response = await page.request.get(new URL(url,origin).href)
      assert.equal(response.status(),200,url)
      assert.ok(!response.headers()['content-type']?.includes('text/html'),url)
    }
    assert.equal(await video.evaluate(v=>v.paused),true)
    assert.ok(Math.abs(await video.evaluate(v=>v.duration)-lesson.duration)<0.15)
    const chapters=page.locator('main aside section button')
    assert.equal(await chapters.count(),lesson.chapters.length)
    await video.evaluate(async v => {
      v.muted=true
      await v.play()
    })
    await page.waitForFunction(()=>document.querySelector('video').currentTime>0.3)
    for(const [index,chapter] of lesson.chapters.entries()) {
      await chapters.nth(index).click()
      await page.waitForFunction(t=>{
        const v=document.querySelector('video')
        return !v.seeking && v.currentTime>=t && v.currentTime<t+4 && v.videoWidth===1280
      },chapter.start)
    }
    await video.evaluate(v=>v.pause())
    await page.waitForFunction(()=>Array.from(document.querySelector('video').textTracks).some(t=>t.mode==='showing' && t.cues?.length))
    assert.equal(await video.evaluate(v=>Array.from(v.textTracks).find(t=>t.mode==='showing').language),locale)
    await video.evaluate(v=>{for(const t of v.textTracks) t.mode='hidden'})
    await page.waitForFunction(()=>Array.from(document.querySelector('video').textTracks).every(t=>t.cues?.length))
    const count=scripts.find(s=>s.id===lesson.id).chapters.flatMap(c=>c.steps).length
    const tracks=await video.evaluate(v=>Array.from(v.textTracks,t=>Array.from(t.cues,c=>[c.startTime,c.endTime])))
    assert.equal(tracks.length,2)
    assert.deepEqual(tracks[0],tracks[1])
    assert.equal(tracks[0].length,count)
    for(const [i,[start,end]] of tracks[0].entries()){
      assert.ok(start>=(i?tracks[0][i-1][1]:0) && start<end && end<=lesson.duration)
    }
    const copy=page.locator('main button[aria-label^="复制:"],main button[aria-label^="Copy:"]')
    assert.equal(await copy.count(),({team:3,literature:2,csv:2,project:2,paper2mcp:2})[lesson.id] ?? 1)
    await copy.first().click()
    await page.waitForFunction(()=>document.querySelector('button[aria-label^="已复制:"],button[aria-label^="Copied:"]') || window.getSelection().toString().length>0)
    console.log(locale,width,lesson.id,lesson.duration,'seconds',count,'cues per language')
  }
  await page.goBack()
  await ready(lessons.at(-2).id)
  await page.goForward()
  await ready(lessons.at(-1).id)
  assert.deepEqual(errors,[])
  await page.close()
}

chromium.launch({channel:'chrome'}).then(async browser=>{
  try {
    await test(browser,'zh',1440)
    await test(browser,'en',390)
  } finally {
    await browser.close()
  }
}).catch(e=>{ console.error(e); process.exitCode=1 })
