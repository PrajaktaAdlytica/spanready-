const {chromium}=require('playwright'),assert=require('assert/strict');
(async()=>{const browser=await chromium.launch({args:['--enable-gpu','--use-angle=metal'],executablePath:process.env.CHROME_BIN||undefined});
try{
const url='file://'+process.cwd()+'/test.html';
console.log('Chromium',browser.version())
for(let [width,height] of [[1440,900],[390,844]]){
 const p=await browser.newPage({viewport:{width,height},hasTouch:width<500,isMobile:width<500}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'||(m.type()==='warning'&&!m.text().includes('ReadPixels')))errors.push(m.text().slice(0,400))});p.setDefaultTimeout(7500);
 await p.goto(url);await p.waitForSelector('#moon.hasGlobe');
 const jump=async t=>{await p.evaluate(t=>{scrollTo(0,H*story[1][1]*t);paint()},t);await p.waitForTimeout(85)};
 const snap=async name=>p.screenshot({path:name+width+'.jpg',quality:95});
 await p.locator('#next').click();await p.waitForFunction(()=>!trip&&active===1&&Math.abs(scrollY-H*story[1][1])<2);
 await p.waitForTimeout(160);await snap('end');
 const ctl=p.locator('.reelTurn');let r=await ctl.boundingBox();let x=r.x+r.width*.5,y=r.y+r.height*.48;
 assert(await p.evaluate(([x,y])=>document.elementFromPoint(x,y).matches('.reelTurn'),[x,y]));
 if(width>500){
  await ctl.focus();await p.keyboard.press('ArrowRight');await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x-r.width*.49,y+16,{steps:5});await p.waitForTimeout(120);await snap('side');await p.mouse.up();await p.mouse.move(4,4)
 }else{
  await p.touchscreen.tap(x,y);
  const session=await p.context().newCDPSession(p);
  const touch=(type,yy)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:yy===null?[]:[{x,y:yy}]});
  await touch('touchStart',y);
  for(let i=1;i<7;i++){await touch('touchMove',y-20*i);await p.waitForTimeout(44)}
  await touch('touchEnd',null);await p.waitForTimeout(250);assert(await p.evaluate(()=>scrollY>H*story[1][1]+40))
 }
 for(const t of [.88,.71,.60,.51,.39,.31,0,.34,.40,.5,.57,.62,.77,.90,1]){
  await jump(t);const result=await p.evaluate(()=>{const a=$('moon').getBoundingClientRect(),b=$('reel3d').getBoundingClientRect();return [a.x+a.width/2-b.x-b.width/2,a.y+a.height/2-b.y-b.height/2,a.width-b.width*.875/.993,$('reel3d').getContext('webgl2').getError()]});
  if(t>.39&&t<.66)assert(Math.max(...result.map(Math.abs))<.1,result.join(','));
  assert.equal(result[3],0);if(t===.5)await snap('match');
 }
 await p.locator('#motion').click();assert(await p.locator('.beat .saved-halo').isVisible());assert(await ctl.isHidden());
 await p.locator('#motion').click();await ctl.waitFor();await p.locator('#next').click();await p.waitForFunction(()=>active===2);await p.waitForTimeout(670);assert(await ctl.isHidden());
 await p.evaluate(()=>visit('demo'));await p.waitForSelector('.bench');await p.evaluate(()=>visit(''));await p.waitForFunction(()=>active===2);await jump(0);await p.locator('.moonTurn:not(.reelTurn)').waitFor();assert.deepEqual(errors,[]);console.log(width,'passed',width<500?'tap + touch scroll':'keyboard + drag','registration within 0.1px, reverse, pause, gallery exit, demo, return. No console or WebGL errors.');await p.close()
}
const p=await browser.newPage();await p.addInitScript(()=>{let get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(kind,...rest){return kind==='webgl2'?null:get.call(this,kind,...rest)}});await p.goto(url);await p.evaluate(()=>scrollTo(0,story[1][1]*H));await p.waitForSelector('#halo');assert.equal(await p.locator('#reel3d').count(),0);console.log('No-WebGL fallback passed.')
}finally{await browser.close()}})()
