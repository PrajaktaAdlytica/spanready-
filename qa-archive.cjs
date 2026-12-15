const {chromium}=require('playwright'),assert=require('assert/strict');
(async()=>{
const b=await chromium.launch({args:['--enable-gpu','--use-angle=metal'],executablePath:process.env.CHROME_BIN||undefined});
try{
const url='file://'+process.cwd()+'/test.html';
console.log('Chromium',b.version());
for(const [width,height] of [[1440,900],[390,844],[768,1024],[1280,720],[320,568],[1024,768]]){
 const p=await b.newPage({viewport:{width,height},hasTouch:width<500,isMobile:width<500}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'||(m.type()==='warning'&&!m.text().includes('ReadPixels')))errors.push(m.text().slice(0,400))});p.setDefaultTimeout(12000);
 await p.goto(url);await p.waitForFunction(()=>window.archiveReady?.());
 const jump=async t=>{await p.evaluate(t=>{scrollTo(0,H*t);paint()},t);await p.waitForTimeout(55)};
 const shot=async name=>p.screenshot({path:name+width+'.jpg',quality:92});
 const check=async i=>{
  await p.waitForFunction(i=>!trip&&active===4&&product===i,i);
  assert.equal(await p.locator('#list button').nth(i).getAttribute('aria-pressed'),'true');
  assert(await p.locator('#reel3d').isVisible());
  assert(await p.evaluate(()=>!$('reel3d').getContext('webgl2').getError()));
  const r=await p.locator('#openFile').boundingBox(),s=await p.locator('#fileTab'+i).boundingBox();
  assert(r.y+r.height<height*.94&&r.x+r.width<=width&&s.y>=.069*height,JSON.stringify({r,s,width}));
  if(width<800)assert(r.y+r.height<=s.y+5,JSON.stringify({r,s,width}));
 };
 await jump(7.58);await p.locator('#reveal').click();await p.waitForTimeout(580);await p.locator('#reveal').click();
 await jump(8.99);await shot('dock');
 await jump(9.95);await check(0);await shot('register');
 if(width===1440||width===390){
   await p.locator('#fileTab1').click();await check(1);await shot('chart');
   await p.locator('#next').click();await check(2);
   await p.keyboard.press('PageUp');await check(1);
   await p.keyboard.press('PageDown');await check(2);
   await p.locator('#list button').last().click();await check(3);
   await p.locator('#openFile').click();await p.waitForFunction(()=>route==='handover-pack');
   await p.goBack();await check(3);
   await p.locator('#motion').click();await p.waitForTimeout(100);
   assert(await p.locator('#reel3d').isHidden());assert(await p.locator('#offers .folder').isVisible());
   await p.locator('#list button').nth(1).click();assert.equal(await p.locator('#product').textContent(),'Channel Reconciliation');
   await p.locator('#motion').click();await check(1);
 }else{await jump(11.67);await check(1);await shot('chart');await jump(13.39);await check(2)}
 await jump(15.11);await check(3);await shot('pack');await jump(17.28);assert(await p.locator('#dialTurn').isVisible());
 for(const f of [15.11,13.39,11.67,9.95,9.34,9.01,7.58,5.78,2.98,0,7.58])await jump(f);
 assert.equal(await p.evaluate(()=>review),2);assert.equal(await p.locator('#source').textContent(),'S08–J04');
 assert.deepEqual(errors,[]);console.log(width,height,'passed. Four dashboard states, open reviewed case, reverse travel, bounds and no console/WebGL errors.');await p.close()
}
for(const mode of ['reduce','offline']){
 const p=await b.newPage({reducedMotion:mode==='reduce'?'reduce':'no-preference',viewport:{width:390,height:844}});
 if(mode==='offline')await p.addInitScript(()=>{let get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(kind,...rest){return kind==='webgl2'?null:get.call(this,kind,...rest)}});
 await p.goto(url);await p.evaluate(()=>{scrollTo(0,H*(motion?fileStart:4));paint()});await p.waitForSelector('#offers .folder');
 await p.locator('#list button').last().click();await p.waitForFunction(()=>!trip&&product===3);await p.locator('#detail').click();await p.waitForFunction(()=>route==='handover-pack');console.log(mode,'fallback passed.');await p.close();
}
}finally{await b.close()}})()
