const {chromium}=require('playwright'),{spawn}=require('child_process'),{once}=require('events');
(async()=>{
const b=await chromium.launch({args:process.platform==='darwin'?['--enable-gpu','--use-angle=metal']:['--enable-unsafe-swiftshader'],executablePath:process.env.CHROME_BIN||undefined});
const assert=require('node:assert/strict'),errors=[];
try{
for(const [w,h,mode] of [[1440,900,'live'],[390,844,'live'],[320,568,'reduce'],[1100,752,'fallback']]){
const p=await b.newPage({viewport:{width:w,height:h},hasTouch:w<700,reducedMotion:mode==='reduce'?'reduce':'no-preference'});
p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,135))});
if(mode==='fallback')await p.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return type==='webgl2'?null:get.call(this,type,...args)}});
await p.goto('file://'+process.cwd()+'/'+(process.argv[2]||'SpanReady.html'));await p.evaluate(()=>document.fonts.ready);
const phone=w<=980;
console.log(w,mode);
const press=async s=>phone?p.locator(s).tap():p.locator(s).click();
const navLink=async (where,slug)=>{
 if(phone)await press(where+' [data-bill=menu]');
 await press((phone?'#playbill':where)+' a[href="#/'+slug+'"]');
 await p.waitForFunction(slug=>route===slug,slug)
};
const trig='#theatre [data-bill='+(phone?'menu':'products')+']';
if(phone)await press(trig);else await p.hover(trig);
await p.waitForSelector('#playbill.litUp');
assert.equal(await p.locator('#playbill .billItem').count(),4);
assert.equal(await p.locator('#playbill canvas').count(),0);
assert.equal(await p.evaluate(()=>document.querySelector('.marquee').getAnimations({subtree:true}).length+document.querySelector('#playbill').getAnimations({subtree:true}).length),0);
await p.keyboard.press('Escape');await p.focus(trig);await p.keyboard.press('ArrowDown');await p.keyboard.press('ArrowRight');
assert.equal(await p.evaluate(()=>document.activeElement.dataset.offer),'1');
await p.keyboard.press('Escape');assert(await p.locator(trig).evaluate(el=>document.activeElement===el));
await navLink('#theatre header','use-cases');
await press('[data-find=rolesView]');await p.waitForTimeout(950);
await p.focus('#role0');await p.keyboard.press('ArrowRight');assert(await p.locator('#file1').isVisible());
for(let i=0;i<4;i++){
 await press('#role'+i);
 assert.equal(await p.locator('.fileView:visible').count(),1);
 assert(await p.locator('#file'+i+' img').evaluate(el=>el.naturalWidth>0));
 assert(await p.locator('#file'+i+' a').evaluate((el,i)=>el.hash==='#/'+paths[i],i));
}
console.log('Static navbar + four role tabs passed');
await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(130);
await navLink('#studio .mast','pricing');
await press('[data-find=termsView]');await p.waitForTimeout(950);
for(const el of await p.locator('.queries summary').all()){await el.click();assert(await el.evaluate(el=>el.parentElement.open))}
await press('.scoreLink');await p.waitForFunction(()=>route==='pilot'&&document.activeElement.matches('.score'));
assert(await p.locator('.score').evaluate(el=>el.getBoundingClientRect().top<innerHeight));
await press('#siteCredits a[href="#/pricing"]');await p.waitForSelector('.priceEdition');
await press('.priceEdition .opening a[href="#/pilot"]');await p.waitForSelector('.intake');
console.log('Pricing, FAQs, scorecard and pilot request passed');
for(const slug of ['bearing-register','channel-reconciliation','hold-point-review','handover-pack','use-cases','pricing','sign-in','about','contact','privacy','demo','pilot']){
 await press('#siteCredits a[href="#/'+slug+'"]');await p.waitForFunction(s=>route===s,slug);
 if(mode==='live'&&await p.locator('.product').count())await p.waitForSelector('.hasFilm .optics');
 await p.waitForTimeout(140);await p.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));
 const info=await p.evaluate(()=>{
 const el=document.getElementById('siteCredits'),ids=[...document.querySelectorAll('[id]')].map(t=>t.id);
 return [el.querySelectorAll('a,button').length,el.inert,Math.floor(Math.abs(el.getBoundingClientRect().bottom-innerHeight)),document.documentElement.scrollWidth,ids.filter((v,i)=>ids.indexOf(v)!==i&&v==='siteCredits').length,el.getAnimations({subtree:true}).filter(a=>a.animationName?.includes('brass')).length]});
 assert.deepEqual(info,[17,false,0,w,0,0],slug+JSON.stringify(info));assert.deepEqual(errors,[]);
}
console.log('Static end credits on all 12 subpages passed');
await press('#siteCredits [data-modal=credits]');await p.waitForSelector('dialog[open]');await p.keyboard.press('Escape');
await press('#siteCredits [data-return-scene="1"]');await p.waitForFunction(()=>!route&&chapter===1);
await navLink('#theatre header','pricing');await press('#siteCredits [data-jump="reviews"]');await p.waitForFunction(()=>!route&&chapter===8);
await navLink('#theatre header','use-cases');await press('#siteCredits .replay');await p.waitForFunction(()=>!route&&scrollY===0);
await press(trig);await press('#playbill [data-offer="1"]');await p.waitForSelector('.prod1');
console.log('Credits, problem, reviews, replay and product links passed');
await p.close();assert.deepEqual(errors,[])
}
console.log('PASS')
}finally{await b.close()}})().catch(e=>{console.error(e.stack.slice(0,680));process.exitCode=1})
