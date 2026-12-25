const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict')
const {chromium}=require('playwright')
const sites={ponte:'.'}
async function check(browser,site,root,file,width){
 const p=await browser.newPage({viewport:{width,height:850},serviceWorkers:'block'})
 p.setDefaultTimeout(3500)
 const origin='http://localhost:8765', errors=[],external=new Set(),missing=new Set()
 function local(u){
  let f=path.resolve(root,'.'+decodeURIComponent(u.pathname))
  if(!fs.existsSync(f)||!fs.realpathSync(f).startsWith(root+path.sep)||f.slice(root.length).includes('/.'))return
  if(fs.statSync(f).isDirectory())return local(new URL(u.pathname.replace(/\/?$/,'/index.html'),origin))
  return f
 }
 await p.route('**/*',r=>{
  const u=new URL(r.request().url())
  if(r.request().method()!=='GET'){errors.push('non-GET');return r.abort()}
  if(u.origin!==origin){external.add(u.hostname);return r.abort()}
  const f=local(u)
  if(!f){missing.add(u.pathname);return r.fulfill({status:404})}
  return r.fulfill({path:f})
 })
 p.on('pageerror',e=>errors.push(e.name))
 p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('ERR_FAILED'))errors.push('console')})
 try{
  await p.goto(origin+'/'+file,{waitUntil:'domcontentloaded'})
  await p.waitForTimeout(700)
  const metrics=await p.evaluate(()=>({
   overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),
   noAlt:document.querySelectorAll('img:not([alt])').length,
   domMs:Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd),
   links:[...document.links].filter(a=>a.origin===location.origin).map(a=>a.href)}))
  metrics.unnamed=await p.getByRole('button',{name:'',exact:true}).count()+await p.getByRole('link',{name:'',exact:true}).count()
  for(const href of metrics.links){
   const u=new URL(href)
   if(!local(u))missing.add(u.pathname)
   else if(u.pathname==='/'+file&&u.hash&&!await p.evaluate(h=>!!document.getElementById(h),decodeURIComponent(u.hash.slice(1))))missing.add(u.hash)
  }
  metrics.links=metrics.links.length
  console.log(site,file,width,JSON.stringify(metrics))
  if(metrics.overflow>1||metrics.noAlt||metrics.unnamed)errors.push('layout/accessibility review')
  await p.keyboard.press('Tab')
  assert(await p.evaluate(()=>document.activeElement!==document.body))
  if(site==='ponte'){
   const start=async()=>{await p.click('.ponte-launcher');await p.locator('dialog button.ponte-action').first().click()}
   await start()
   await p.click('dialog [type=submit]')
   assert(await p.locator('dialog :invalid').count())
   for(let i=0;i<2;i++){
    for(const el of await p.locator('dialog input,dialog textarea').all())await el.fill('TestOnly123')
    await p.click('dialog [type=submit]')
   }
   assert.equal(new URL(await p.getAttribute('dialog a[href*="wa.me"]','href')).search,'')
   assert((await p.getAttribute('dialog a[href^="mailto"]','href')).includes('TestOnly123'))
   await p.keyboard.press('Escape');await start()
   assert.equal(await p.inputValue('#ponte-product'),'')
  }
 }catch(e){errors.push(e.message.slice(0,890))}
 finally{
  await p.close()
  console.log('issues',JSON.stringify([...errors,...missing]),'blocked external hosts',external.size)
  if(errors.length||missing.size)process.exitCode=1
 }
}
;(async()=>{
 if(process.argv[2]&&!Object.hasOwn(sites,process.argv[2]))throw Error('Invalid project')
 const browser=await chromium.launch({channel:process.env.CI?undefined:'chrome',args:['--disable-background-networking']})
 try{
 for(const [site,dir] of Object.entries(sites)){
  if(process.argv[2]&&site!==process.argv[2])continue
  for(const file of site==='ponte'?['index.html','index-en.html','china-desk.html']:['index.html'])
   for(const width of [390,1440])await check(browser,site,fs.realpathSync(process.env.SITE_ROOT||dir),file,width)
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,180));process.exitCode=2})
