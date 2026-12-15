const {chromium}=require('playwright'),assert=require('assert/strict'),fs=require('fs');
(async()=>{
 const b=await chromium.launch({args:['--enable-gpu','--use-angle=metal'],executablePath:process.env.CHROME_BIN||undefined});
 try{
 const url='file://'+process.cwd()+'/test.html';
 const errors=[];
 const p=await b.newPage({viewport:{width:1440,height:900}});
 p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error'||(m.type()==='warning'&&!m.text().includes('ReadPixels')))errors.push(m.text().slice(0,200))});
 p.on('requestfailed',r=>errors.push(r.url().slice(0,120)));
 await p.goto(url);await p.waitForFunction(()=>window.houseReady?.()&&window.stockReady?.()&&window.dialReady?.()&&$('moon').classList.contains('hasGlobe'));
 console.log('Chromium',b.version(),fs.statSync('test.html').size,'bytes, local file');
 console.log(await p.evaluate(()=>{const gl=$('auditorium').getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info');return [ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),window.houseStats]}));
 const jump=t=>p.evaluate(t=>{const k=Math.min(Math.floor(t),5);const f=mix(story[k][1],story[k+1][1],t-k);if(t<=5||!galleryOn())scrollTo(0,f*H+(t>5?inserted:0));else{let a=pilotY,b=finalY;for(let n=0;n<22;n++){const y=(a+b)/2;if(galleryClock(y)<f)a=y;else b=y}scrollTo(0,b)}paint()},t);
 const shot=name=>p.screenshot({path:'house-'+name+'.jpg',quality:89});
 async function check(t){
  await jump(t);
  const result=await p.evaluate(()=>{const e=$('moon').getBoundingClientRect(),s=$('screen').getBoundingClientRect();return {on:!$('auditorium').hidden,overlap:[Math.round(e.x+e.width*.5),Math.round(e.y+e.height*.5),Math.round(s.x),Math.round(s.y),Math.round(s.width),Math.round(s.height)],outside:e.left<s.left-2||e.right>s.right+2||e.top<s.top-2||e.bottom>s.bottom+2,error:$('auditorium').getContext('webgl2').getError(),width:document.body.scrollWidth}});
  assert(result.on&&result.error===0&&!result.outside&&result.width<=p.viewportSize().width+1,JSON.stringify([p.viewportSize(),t,result]));return result.overlap;
 }
 for(const [width,height] of [[1440,900],[390,844],[768,1024],[320,568],[1920,840],[844,390]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(150);
  const front=await check(0);await shot(width+'-in');
  const c=await p.locator('#intro .cta').boundingBox();
  assert(c.y+c.height<height-25,JSON.stringify([width,c]));
  const target=p.locator('.moonTurn').first();
  assert(await target.isVisible());assert(await p.evaluate(()=>{const r=$('moon').getBoundingClientRect();return document.elementFromPoint(r.x+r.width*.5,r.y+r.height*.5).closest('.moonTurn')!==null}));
  if(width===1440){await target.focus();await p.keyboard.press('ArrowRight');await p.mouse.move(10,10);await p.locator('#intro .cta').click();await p.waitForSelector('.bench');await p.goBack();await p.waitForFunction(()=>!route&&active===0)}
  const mid=await check(.184);await shot(width+'-aisle');
  await check(.323);await check(.439);
  await jump(.6);assert(await p.locator('#auditorium').isHidden());assert(await p.locator('#reel3d').isVisible());
  await jump(5.421);assert(await p.locator('#auditorium').isHidden());assert(await p.locator('#reel3d').isVisible());
  await check(5.521);await check(5.781);
  const reverse=await check(5.98-(.184-.006)/.449*.467);
  assert(mid.every((x,i)=>Math.abs(x-reverse[i])<=2),[width,mid,reverse].join(' '));
  assert.deepEqual(front,await check(6));
  assert(await p.locator('#lastCard').isVisible());await shot(width+'-out');
  if(width===390||width===1440){
   await p.locator('#motion').click();await p.waitForTimeout(180);assert(await p.locator('#auditorium').isHidden());assert.equal(await p.locator('.staticScene canvas').count(),0);
   await p.locator('#motion').click();await p.waitForTimeout(120);assert(await p.locator('#auditorium').isVisible());
   await p.keyboard.press('Home');await p.waitForFunction(()=>active===0&&!trip&&scrollY===0);await p.waitForTimeout(90)
  }
  console.log(width,height,'passed. Hero and footer, Moon target, aisle and reverse match, passage into reel, return from dial.');assert.deepEqual(errors,[]);
 }
 await p.setViewportSize({width:1280,height:720});await jump(.13);
 await p.evaluate(()=>{$('auditorium').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()});
 await p.waitForFunction(()=>!window.houseReady());assert(await p.locator('#seating').isVisible());
 console.log('Context loss switched to the illustrated theatre.');
 await p.close();
 for(const mode of ['reduce','fallback']){
  const f=await b.newPage({reducedMotion:mode==='reduce'?'reduce':'no-preference',viewport:{width:390,height:844}});
  if(mode==='fallback')await f.addInitScript(()=>{const old=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...rest){return k==='webgl2'?null:old.call(this,k,...rest)}});
  await f.goto(url);
  await f.waitForSelector(mode==='reduce'?'#intro .seating':'#seating');
  assert(await f.locator('#auditorium').isHidden());
  assert(await f.locator('#intro .cta').isVisible());await f.screenshot({path:'house-'+mode+'.jpg',quality:86});
  await f.locator('#intro .cta').click();await f.waitForSelector('.bench');console.log(mode,'passed. Opened the demo.');await f.close()
 }
 }finally{await b.close()}
})()
