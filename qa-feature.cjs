const {chromium}=require('playwright'),{spawn}=require('child_process'),{once}=require('events');
(async()=>{
const b=await chromium.launch({args:process.platform==='darwin'?['--enable-gpu','--use-angle=metal']:['--enable-unsafe-swiftshader'],executablePath:process.env.CHROME_BIN||undefined});
const assert=require('node:assert/strict');
try{
const errors=[];
for (const [w,h,mode] of [[1440,900,'live'],[390,844,'live'],[390,844,'reduce'],[1024,768,'fallback']]){
 const p=await b.newPage({viewport:{width:w,height:h},hasTouch:w<640,reducedMotion:mode==='reduce'?'reduce':'no-preference'});
 if(mode==='fallback')await p.addInitScript(()=>{let get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(kind,...args){return kind==='webgl2'?null:get.call(this,kind,...args)}});
 p.setDefaultTimeout(6500);
 p.on('pageerror',e=>errors.push(e.stack.slice(0,370)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,160))});
 const click=s=>p.locator(s).first().click(),check=()=>assert.deepEqual(errors,[]);
 const wait=async(i,x=0)=>{await p.waitForFunction(([i,x])=>route===paths[i]&&featurePlayer&&Math.abs(featurePlayer.progress()-x)<.005,[i,x]);check()};
 const scene=async (i,x)=>{await p.evaluate(x=>{let room=studio.querySelector('.railSpace');scrollTo(0,x*(room.offsetHeight-innerHeight)/2)},x);await wait(i,x)};
 const path='file://'+process.cwd()+'/'+(process.argv[2]||'SpanReady.html');
 await p.goto(path);await p.evaluate(()=>document.fonts.ready);
 if(w<=980){await click('.menuBtn')}else await click('.menuLinks button');
 await click('#playbill a[href="#/bearing-register"]');
 for(let i=0;i<4;i++){
  if(i)await click('.chapterbar a:nth-child('+(i+1)+')');
  await p.waitForFunction(i=>route===paths[i],i);
  if(mode==='live')await wait(i);
  else assert.equal(await p.locator('canvas.optics').count(),0);
  if(i===0){
   await click('[data-act="station1"]');assert.match(await p.locator('.object').innerText(),/B01 → J01/);
   await click('[data-act="station4"]')
  }
  if(i===1){await p.locator('.scrub').focus();await p.keyboard.press('Home');assert.match(await p.locator('.object output').innerText(),/10:02:00/);await p.keyboard.press('ArrowRight');assert.match(await p.locator('.object output').innerText(),/10:02:02/)}
  if(i===2&&mode==='live'){await click('[data-act="lamp3"]');assert.match(await p.locator('.object output').innerText(),/J04/);await click('[data-act="lamp1"]')}
  if(i===3){await click('[data-act="folder2"]');assert.match(await p.locator('.object').innerText(),/Exceptions/i)}
  if(mode==='live'){
   if(i===0){
    await click('.walkOn');await wait(i,1);
    await p.keyboard.press('PageDown');await wait(i,2);
    await p.keyboard.press('PageUp');await wait(i,1)
   }else await scene(i,1);
   if(i===3){await click('.pauseFilm');await p.waitForSelector('.playFilm');assert(!await p.evaluate(()=>!!featurePlayer));await click('.playFilm');await wait(i)}
   await scene(i,2);
   assert.equal(await p.evaluate(()=>document.querySelector('.optics').getContext('webgl2').getError()),0);
   assert(await p.locator('.shot a').isVisible());
   await click('.shot a');await p.waitForSelector('.bench');
   assert.equal(await p.evaluate(()=>caseID),i===2?1:0);
   await p.goBack();await wait(i,2);await scene(i,0)
  }
  assert(await p.evaluate(()=>document.documentElement.scrollWidth===innerWidth));check();
  console.log(w,mode,i+1,'passed')
 }
 await click('.hero .textBtn');await p.waitForSelector('.intake');await p.goBack();if(mode==='live')await wait(3);
 await click('.nextOffer a');await p.waitForFunction(()=>route===paths[0]);if(mode==='live')await wait(0);
 await click('.mast .logo');await p.waitForFunction(()=>!route&&!featurePlayer);check();
 await p.close()
}
console.log('Product, demo, pilot and home routes passed.')
}finally{await b.close()}
})()
