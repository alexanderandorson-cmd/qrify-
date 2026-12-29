import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
const browser=await chromium.launch({channel:'msedge',headless:true})
const page=await browser.newPage({viewport:{width:1440,height:900},acceptDownloads:true})
const errors=[];page.on('pageerror',e=>errors.push(e.message))
try {
 await page.goto('http://127.0.0.1:5173')
 await page.getByPlaceholder('https://example.com').fill('https://example.com')
 await page.getByRole('button',{name:'Generate QR Code'}).click()
 await page.locator('.qr-mount svg').waitFor()
 for(const format of ['PNG','SVG','JPEG','WEBP']){
  await page.getByLabel('Download format').selectOption(format.toLowerCase())
  const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download',exact:true}).click()])
  assert.ok(download.suggestedFilename().startsWith('qrify-url.'))
  const bytes=await readFile(await download.path())
  const signature={PNG:bytes.subarray(1,4).toString()==='PNG',SVG:bytes.toString('utf8',0,200).includes('<svg'),JPEG:bytes[0]===255&&bytes[1]===216,WEBP:bytes.toString('ascii',8,12)==='WEBP'}
  assert.ok(signature[format],format+' file signature')
 }
 await page.getByRole('button',{name:'dots',exact:false}).first().click()
 await page.getByLabel('Foreground hex').fill('#123456')
 await page.locator('input[type=file]').setInputFiles('src/assets/qrify-logo.png')
 await page.getByAltText('Uploaded center logo').waitFor()
 await page.getByRole('button',{name:'Remove logo'}).click()
 await page.getByText('Advanced settings').click()
 await page.getByRole('tab',{name:'Wi-Fi'}).click()
 await page.getByPlaceholder('My Wi-Fi').fill('Home')
 await page.getByPlaceholder('Network password').fill('password123')
 await page.getByRole('button',{name:'Generate QR Code'}).click()
 await page.locator('.qr-mount svg').waitFor()
 await page.screenshot({path:'work/qrify-desktop.png',fullPage:true})
 await page.setViewportSize({width:390,height:844})
 await page.getByRole('button',{name:'Toggle navigation'}).click()
 await page.getByRole('link',{name:'FAQ',exact:true}).first().click()
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
 assert.deepEqual(errors,[])
 console.log('Browser checks passed: generation, exports, styling, Wi-Fi and mobile navigation.')
} finally {await browser.close()}
