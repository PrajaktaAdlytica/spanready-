const {chromium}=require('playwright'),assert=require('assert/strict');
(async()=>{const b=await chromium.launch({args:['--enable-gpu','--use-angle=metal'],executablePath:process.env.CHROME_BIN||undefined});
try{
const url='file://'+process.cwd()+'/test.html';
console.log('Chromium',b.version());
for(let [width,height] of [[1440,900],[390,844],[768,1024],[1280,720]]){
 const p=await b.newPage({viewport:{width,height},hasTouch:width<500,isMobile:width<500}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'||(m.type()==='warning'&&!m.text().includes('ReadPixels')))errors.push(m.text().slice(0,400))});p.setDefaultTimeout(9000);
 await p.goto(url);await p.waitForFunction(()=>window.stockReady?.());
 const jump=async t=>{await p.evaluate(t=>{let k=Math.floor(t);scrollTo(0,H*mix(story[k][1],story[k+1][1],t-k));paint()},t);await p.waitForTimeout(65)};
 const shot=async name=>p.screenshot({path:name+width+'.jpg',quality:95});
 await jump(1);
 if(width===1440){
 await p.locator('[data-go="2"].cta').click();await p.waitForFunction(()=>!trip&&active===2);
 }else{for(let t of [1.18,1.28,1.43,1.51,1.68,1.95,2])await jump(t)}
 assert(await p.evaluate(()=>$('tapeStage').classList.contains('liveStock')&&$('reel3d').getContext('webgl2').getError()===0));
 for(let i of [0,1,2,3]){
 let e=p.locator('#tape button').nth(i);
 const r=await e.boundingBox();assert(r.width>40&&r.x>=0&&r.x+r.width<=width,[width,r.x,r.width].join(','));
 if(width===390)await e.tap();else await e.click();
 assert.equal(await e.getAttribute('aria-pressed'),'true');
 }
 await p.mouse.move(1,1);await shot('sheet');
 if(width===390||width===1440){
  await p.locator('#pick').click();await p.waitForFunction(()=>!trip&&active===3);
 }else await jump(3);
 assert.equal(await p.locator('#source').textContent(),'…–J04');
 await p.locator('#reveal').click();await p.waitForTimeout(760);await shot('open');assert.equal(await p.locator('#source').textContent(),'S08–J04');
 await p.locator('#reveal').click();assert.equal(await p.evaluate(()=>cases[0].status),'Reviewed');
 await p.locator('#reset').click();await p.waitForTimeout(610);
 assert.equal(await p.evaluate(()=>review),0);
 await jump(4);assert(await p.locator('#reel3d').isVisible());
 for(let t of [3.35,3,2.56,2,1.75,1.36,1.02,.45,1.025,2])await jump(t);
 await p.locator('#tape .frame').first().focus();await p.keyboard.press('Enter');assert.equal(await p.evaluate(()=>selected),0);
 await p.locator('#motion').click();await p.waitForTimeout(100);assert(await p.locator('#reel3d').isHidden());
 await p.locator('#tape button').nth(1).click();assert.equal(await p.evaluate(()=>selected),1);
 await p.locator('#motion').click();await p.waitForTimeout(100);assert(await p.locator('#reel3d').isVisible());
 await jump(3);await p.locator('#inspect [data-route=demo]').click();await p.waitForSelector('.bench');await p.evaluate(()=>visit(''));await p.waitForFunction(()=>active===3);
 assert.deepEqual(errors,[]);console.log(width,'passed. Frame selection, inspection, reveal/review/reset, reverse, keyboard, reduced motion, return from workbench. No WebGL or console errors.');await p.close()
}
const p=await b.newPage();await p.addInitScript(()=>{let get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(kind,...rest){return kind==='webgl2'?null:get.call(this,kind,...rest)}});await p.goto(url);await p.evaluate(()=>scrollTo(0,story[2][1]*H));await p.waitForSelector('#tape');await p.locator('#tape button').first().click();assert.equal(await p.evaluate(()=>selected),0);console.log('No WebGL fallback passed.');
}finally{await b.close()}})()
