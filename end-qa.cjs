const {chromium}=require('playwright'),{spawn}=require('child_process'),{once}=require('events');
(async()=>{
const b=await chromium.launch({args:process.platform==='darwin'?['--enable-gpu','--use-angle=metal']:['--enable-unsafe-swiftshader'],executablePath:process.env.CHROME_BIN||undefined});
const assert=require('node:assert/strict'),errors=[];
try{
for(const [w,h,mode] of [[1440,900,'live'],[390,844,'live'],[390,844,'reduce'],[980,752,'fallback']]){
const p=await b.newPage({viewport:{width:w,height:h},hasTouch:w<700,reducedMotion:mode==='reduce'?'reduce':'no-preference'});
p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,135))});
if(mode==='fallback')await p.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return type==='webgl2'?null:get.call(this,type,...args)}});
await p.goto('file://'+process.cwd()+'/'+(process.argv[2]||'SpanReady.html'));await p.evaluate(()=>document.fonts.ready);
if(mode==='live')await p.waitForFunction(()=>galleryOn()&&programme.classList.contains('arcade'));
console.log('start',w,h,mode);
 const click=s=>p.locator(s).first().click();
 const end=async()=>p.waitForFunction(()=>chapter===11&&!credits.inert&&Math.abs(scrollY+innerHeight-document.documentElement.scrollHeight)<3);
 const ready=async()=>p.waitForFunction(()=>chapter===10&&Math.abs(scrollY-finalY)<2&&!trip);
 if(mode==='live'){
  await p.evaluate(()=>{scrollTo(0,Math.round(finalY));paint()});await ready();
  await p.keyboard.press('PageDown');await end();
  await p.keyboard.press('PageUp');await ready();
  await click('#next');await end();
  const err=await p.evaluate(()=>$('auditorium').getContext('webgl2').getError());assert.equal(err,0);
 }else{await p.keyboard.press('End');await end()}
 await p.waitForTimeout(230)
 const info=await p.evaluate(()=>[document.documentElement.scrollWidth,credits.querySelectorAll('a,button').length,chapter,credits.getBoundingClientRect().bottom-innerHeight]);
 console.log('credits',info);
 assert.equal(info[0],w);assert.equal(info[1],17);
 if(mode!=='live')await p.screenshot({path:'take-'+mode+'.jpg',quality:82});
 await click('#credits [data-modal="credits"]');await p.waitForSelector('dialog[open]');await p.keyboard.press('Escape');
 await click('#credits a[href="#/channel-reconciliation"]');await p.waitForSelector('.prod1');await p.goBack();await end();
 if(mode==='live'){
  await click('#credits [href="#/pricing"]');await p.waitForSelector('.priceEdition');
  await p.goBack();await end()
 }
 await click('#credits .replay');await p.waitForFunction(()=>chapter===0&&curtainCue<.001&&reverseCue===-1&&scrollY===0);await p.waitForSelector('#intro .cta');
 if(mode==='live')assert(await p.evaluate(()=>document.activeElement.matches('header .logo')));
 assert.deepEqual(errors,[]);console.log('passed',w,mode);await p.close()
}
}finally{await b.close()}
})()
