const {chromium}=require('playwright'),{spawn}=require('child_process'),{once}=require('events');
(async()=>{
const b=await chromium.launch({args:process.platform==='darwin'?['--enable-gpu','--use-angle=metal']:['--enable-unsafe-swiftshader'],executablePath:process.env.CHROME_BIN||undefined});
const assert=require('node:assert/strict');
try{
 const page=await b.newPage({viewport:{width:1280,height:800}});
 page.setDefaultTimeout(6500);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('file://'+process.cwd()+'/'+(process.argv[2]||'SpanReady.html'));await page.evaluate(()=>document.fonts.ready);
 for(const [width,height] of [[320,568],[375,667],[390,844],[430,932],[640,360],[844,390],[768,1024],[980,750],[981,700],[1024,768],[1151,730],[1280,720],[1440,900],[1920,1080]]){
 await page.setViewportSize({width,height});await page.waitForTimeout(155);
 const check=await page.evaluate(()=>{
 const rects=Array.from(document.querySelector('header').children).filter(el=>el.offsetWidth).map(el=>el.getBoundingClientRect());
 return [rects.every((r,i)=>r.left>=0&&r.right<=innerWidth&&(!i||rects[i-1].right<=r.left)),document.documentElement.scrollWidth===innerWidth,document.querySelector('header .menuBtn').offsetWidth>0]
 });
 const button='header [data-bill='+(check[2]?'menu':'products')+']';
 await page.click(button);await page.waitForSelector('#playbill.litUp');
 const fit=await page.evaluate(()=>{const m=document.querySelector('#playbill'),r=m.getBoundingClientRect();return [m.scrollWidth===m.clientWidth,r.right<=innerWidth+1&&r.left>=-1,r.bottom<=innerHeight+1]});
 console.log(width,height,check[2]?'compact':'desktop',check.slice(0,2).concat(fit).every(Boolean)?'PASS':JSON.stringify({check,fit}));
 await page.keyboard.press('Escape');
 }
 for(const w of [1280,390]){
 await page.setViewportSize({width:w,height:850});
 const compact=w<980;
 const base=compact?'#playbill':'header';
 for(const r of ['about','pilot','sign-in','demo','use-cases','pricing','bearing-register','channel-reconciliation','hold-point-review','handover-pack']){
 const product=await page.evaluate(r=>paths.includes(r),r);
 if(compact||product)await page.click('header [data-bill='+(compact?'menu':'products')+']');
 const selector=(product?'#playbill .billItem':base+' a')+'[href="#/'+r+'"]';
 await page.click(r==='demo'&&!compact?'header [data-route="demo"]':selector);
 await page.waitForFunction(r=>route===r,r);await page.waitForTimeout(120);
 const dead=await page.evaluate(()=>[...document.querySelectorAll('a[href^="#/"],[data-route]')].filter(a=>{const slug=a.dataset.route||a.hash.slice(2);return slug&&!paths.includes(slug)&&!Object.hasOwn(titles,slug)}).map(a=>a.outerHTML.slice(0,80)));
 assert.deepEqual(dead,[]);
 await page.click('.mast .logo');await page.waitForFunction(()=>!route&&scrollY===0);
 }
 await page.evaluate(()=>{scrollTo(0,document.documentElement.scrollHeight);paint()});await page.click('#credits a[href="#/about"]');
 await page.click('.mast .logo');await page.waitForFunction(()=>!route&&scrollY===0);
 console.log(w,'All header destinations, logo return from footer and internal URL checks passed')
 }
 assert.deepEqual(errors,[]);console.log('PASS');
}finally{await b.close()}})().catch(e=>{console.error(e.stack.slice(0,460));process.exitCode=1})
