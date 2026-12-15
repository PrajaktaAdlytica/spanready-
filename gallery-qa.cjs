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
const key=async k=>p.waitForFunction(k=>!trip&&chapter===k&&Math.abs(scrollY-anchors[k][1])<3,k);
const click=sel=>p.locator(sel).first().click();
const jump=async n=>{await p.evaluate(n=>{scrollTo(0,anchors[n][1]);paint()},n);await key(n)};
const target=async k=>p.evaluate(k=>jumpTo(k),k);
await target('roles');await key(6);
if(mode==='live'){
 if(w<700){
  await click('button[aria-label="Next use case"]');await p.waitForTimeout(710);assert.equal(await p.evaluate(()=>galleryRole),2);
  await p.locator('.chosen .stage').tap();assert(await p.evaluate(()=>galleryClosed));await p.locator('.chosen .stage').tap();assert(!await p.evaluate(()=>galleryClosed));await click('button[aria-label="Previous use case"]');
 }else{
  const buttons=p.locator('.selectRole');
  await buttons.first().hover();await p.waitForTimeout(680);
  assert.equal(await p.evaluate(()=>window.tableHover),0);
  await buttons.first().click();assert.equal(await p.evaluate(()=>galleryRole),0);
  await p.mouse.move(0,0);
  await buttons.nth(2).focus();await p.keyboard.press('Enter');assert.equal(await p.evaluate(()=>galleryRole),2);
  await p.locator('.chosen .stage').focus();await p.keyboard.press('Enter');
  assert(await p.evaluate(()=>galleryClosed));await p.keyboard.press('Enter');
  assert(!await p.evaluate(()=>galleryClosed));
  await p.waitForTimeout(540);await p.screenshot({path:'hover-world.jpg',quality:85});
  await click('.chosen a');await p.waitForSelector('.prod3');await p.goBack();await key(6)

 }
 await p.keyboard.press('PageDown');await key(7);await click('.lineup a');await p.waitForSelector('.intake');await p.goBack();await key(7);
 await p.keyboard.press('PageDown');await key(8)
}else{assert(!await p.evaluate(()=>galleryOn()));await jump(8)}
await click('[data-note="1"]');assert.equal(await p.locator('#noteIndex').innerText(),'02 / 03');await p.waitForTimeout(780);
if(mode==='live')await p.screenshot({path:'leaf-'+w+'.jpg',quality:85});
await click('[data-note="-1"]');await target('pricing');await key(9);
await click('#motion');await key(9);await click('#motion');await key(9);
if(mode==='live'){await click('.askPilot');await click('#modal summary');assert(await p.locator('#modal details').first().evaluate(el=>el.open));await p.keyboard.press('Escape')}
else await click('#pricing summary');
await click('#pricing [data-route="pilot"]');await p.waitForSelector('.intake');await p.goBack();await p.waitForFunction(()=>!route&&chapter===9&&Math.abs(scrollY-resume*H)<3);
console.log('restored pricing',await p.evaluate(()=>[Math.round(scrollY),Math.round(resume*H),Math.round(anchors[9][1])]));
if(mode==='live'){
 await p.keyboard.press('PageDown');await key(10);assert(await p.locator('#close .cta').isVisible());
 for(let i=10;i>=5;i--)await jump(i);
 const log=await p.evaluate(()=>{const gl=$('reel3d').getContext('webgl2'),log=[];for(let i=0;i<=90;i++){const y=pilotY+(finalY-pilotY)*i/90;let a=galleryClock(y);if(i&&a<log.at(-1))throw Error('nonmonotonic');log.push(a)}paint();return [log[0],log.at(-1),gl.getError()]});assert.equal(log[2],0);console.log('forward and reverse',w,log)
}
await p.keyboard.press('End');await p.waitForFunction(()=>chapter===11);await click('#credits a[href="#/channel-reconciliation"]');await p.waitForSelector('.prod1');
await click('#siteCredits [href="#/pricing"]');await p.waitForSelector('.priceEdition');
await p.evaluate(()=>jumpTo('pricing'));await key(9);
await p.keyboard.press('Home');await key(0);await click('#intro .cta');await p.waitForSelector('.bench');await p.goBack();await key(0);
console.log('passed',w,mode,errors);await p.close()
}
assert.deepEqual(errors,[])
}finally{await b.close()}
})()
