const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const {pathToFileURL} = require('node:url')
const path = require('node:path')
;(async () => {
  const browser = await chromium.launch({channel:'chrome',headless:true})
  try {
    const page = await browser.newPage({reducedMotion:'reduce'})
    page.setDefaultTimeout(4000)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('requestfailed',r=>errors.push(r.url()))
    await page.goto(pathToFileURL(path.resolve(process.argv[2] || 'index.html')).href)
    await page.evaluate(()=>document.fonts.ready)
    for(const [width,height] of [[1440,900],[1366,768],[912,768],[390,844],[360,740],[768,1024],[320,640],[1024,768],[430,932],[600,720]]) {
      await page.setViewportSize({width,height})
      await page.screenshot({path:'.tools/home'+width+'.png'})
      const metrics = await page.evaluate(()=>{
        const rect=s=>document.querySelector(s).getBoundingClientRect()
        return [document.documentElement.scrollWidth,rect('.portrait').top-rect('.actions').bottom]
      })
      console.log(width,metrics)
      assert.equal(metrics[0], width)
      if (width<=760) assert(metrics[1]>0)
    }
    await page.setViewportSize({width:1280,height:800})
    await page.click('.intro [data-open=how]')
    await page.click('#how a')
    await page.screenshot({path:'.tools/demo.png'})
    assert.match(await page.textContent('#tone'),/impatient/)
    for(const mode of ['Friendly','Direct','Professional']) {
      await page.getByRole('button',{name:mode,exact:true}).click()
      assert.match(await page.textContent('#result'),/report/)
    }
    await page.click('#copy')
    assert.equal(await page.textContent('#copy span'),'Copied!')
    await page.click('#clear')
    assert(await page.isDisabled('#copy'))
    await page.fill('#message','Send me the contract immediately!!!')
    assert.match(await page.textContent('#tone'),/urgent/)
    assert.match(await page.textContent('#result'),/contract/)
    for(let i=0;i<4;i++) {
      await page.click('.small [data-open=examples]')
      await page.locator('#examples button').nth(i).click()
      console.log(await page.textContent('#tone'),await page.textContent('#result'))
    }
    await page.click('.back')
    await page.click('.menu')
    await page.click('#menu [data-open=about]')
    await page.keyboard.press('Escape')
    assert(!await page.isVisible('#panel'))
    await page.emulateMedia({reducedMotion:'no-preference'})
    await page.mouse.move(1200,200)
    await page.waitForTimeout(350)
    await page.screenshot({path:'.tools/look.png'})
    await page.mouse.move(100,480)
    await page.waitForTimeout(1150)
    await page.click('.portrait')
    await page.waitForTimeout(80)
    await page.screenshot({path:'.tools/blink.png'})
    assert.deepEqual(errors,[])
    console.log('Tests passed')
  } finally { await browser.close() }
})().catch(e=>{console.error(e);process.exitCode=1})
