const {chromium}=require('playwright'),assert=require('assert/strict');
(async()=>{
const b=await chromium.launch({args:['--enable-gpu','--use-angle=metal'],executablePath:process.env.CHROME_BIN||undefined});
try{
const url='file://'+process.cwd()+'/test.html';
console.log('Chromium',b.version());
for(const [width,height] of [[1440,900],[390,844],[768,1024],[1280,720],[320,568],[1024,768]]){
 const p=await b.newPage({viewport:{width,height},hasTouch:width<500,isMobile:width<500}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'||(m.type()==='warning'&&!m.text().includes('ReadPixels')))errors.push(m.text().slice(0,400))});p.setDefaultTimeout(12000);
 await p.goto(url);await p.waitForFunction(()=>window.dialReady?.());
 const jump=async t=>{await p.evaluate(t=>{if(t<=17.3||!galleryOn())scrollTo(0,H*t+(t>17.3?inserted:0));else{let a=pilotY,b=finalY;for(let n=0;n<22;n++){const y=(a+b)/2;if(galleryClock(y)<t)a=y;else b=y}scrollTo(0,b)}paint()},t);await p.waitForTimeout(55)};
 const shot=async name=>p.screenshot({path:name+width+'.jpg',quality:92});

 await jump(15.11);
 assert.equal(await p.evaluate(()=>product),3);
 if(width===1440||width===390){
  await p.locator('#next').click();await p.waitForFunction(()=>!trip&&active===5);
 }else await jump(17.28);
 const dial=p.locator('#dialTurn');
 assert(await dial.isVisible());
 const box=await dial.boundingBox();
 const btn=p.locator('.beat.right [data-route=pilot]').last();
 const pos=await btn.boundingBox();
 assert(box.y>=0&&box.x>=0&&pos.y+pos.height<=.945*height,'bounds '+JSON.stringify({width,box,pos}));
 assert(box.x+box.width<=pos.x+2||box.y+box.height<=pos.y,'overlap '+JSON.stringify({width,box,pos}));
 await shot('instrument');
 if(width===1440||width===390){
  await dial.focus();await p.keyboard.press('ArrowLeft');await p.waitForTimeout(420);
  const x=box.x+box.width/2,y=box.y+box.height/2;
  await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x-.31*box.width,y,{steps:6});await p.mouse.up();await p.mouse.move(5,6);
  await p.waitForTimeout(140);await shot('turned');
  await btn.click();await p.waitForFunction(()=>route==='pilot');
  await p.goBack();await p.waitForFunction(()=>!route&&active===5);assert(await dial.isVisible());
  await p.locator('#motion').click();await p.waitForTimeout(150);
  assert(await dial.isHidden());assert(await p.locator('.saved-dial').first().isVisible());
  await p.locator('#motion').click();await p.waitForTimeout(160);assert(await dial.isVisible());
 }
 for(const f of [17.69,18.23,18.70])await jump(f);
 await shot('aperture');
 assert(await p.locator('#screen').isVisible());assert(await p.locator('#reel3d').isVisible());assert(await dial.isHidden());
 assert(await p.evaluate(()=>getComputedStyle($('booth')).maskImage.includes('radial-gradient')));
 if(width===1440||width===390){await jump(17.28);await p.keyboard.press('PageDown');await p.waitForFunction(()=>chapter===6);await p.evaluate(()=>jumpTo('pricing'));await p.waitForFunction(()=>Math.abs(scrollY-anchors[9][1])<=2);await p.keyboard.press('PageDown');await p.waitForTimeout(1150);if(await p.evaluate(()=>!trip&&chapter===9))await p.keyboard.press('PageDown');await p.waitForFunction(()=>!trip&&active===6)}else await jump(20.57);
 assert(await p.locator('#reel3d').isHidden());assert(await p.locator('#lastCard').isVisible());
 assert.equal(await p.locator('#lastCard b').textContent(),'Still open');await shot('finale');
 for(const t of [19.76,19.33,18.71,17.28,16.58,15.87,15.11,13.39,9.95,7.58,2.98,0])await jump(t);
 assert(await dial.isHidden());assert(await p.evaluate(()=>!$('reel3d').getContext('webgl2').getError()));
 assert.deepEqual(errors,[]);console.log(width,height,'passed. Handover, dial, iris, theatre and reverse scroll. No console or WebGL errors.');await p.close()
}
for(const mode of ['reduce','offline']){
 const p=await b.newPage({reducedMotion:mode==='reduce'?'reduce':'no-preference',viewport:{width:390,height:844}});
 if(mode==='offline')await p.addInitScript(()=>{let get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(kind,...rest){return kind==='webgl2'?null:get.call(this,kind,...rest)}});
 await p.goto(url);await p.evaluate(()=>{scrollTo(0,H*(motion?story[5][1]:5));paint()});
 await p.waitForSelector(mode==='reduce'?'.saved-dial':'#dial');
 assert(await p.locator('#dialTurn').isHidden());console.log(mode,'fallback passed.');await p.close();
}
}finally{await b.close()}})()
