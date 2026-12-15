const {chromium}=require('playwright'),assert=require('assert/strict');
(async()=>{
const b=await chromium.launch({args:['--enable-gpu','--use-angle=metal'],executablePath:process.env.CHROME_BIN||undefined});
try{
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('file://'+process.cwd()+'/test.html');await p.waitForFunction(()=>window.archiveReady?.()&&window.dialReady?.());
 for(const [width,height] of [[1440,900],[390,844]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(120);
  const readings=await p.evaluate(()=>{
   const readings=[];
   for(const f of [0,.22,.41,.67,1,1.2,1.52,1.7,2,2.4,2.67,3]){
    scrollTo(0,H*(fileStart+f*fileStride));paint();
    const b=$('fileTab3').getBoundingClientRect(),a=archiveCamera(4);
    readings.push([b.x,b.y,a.cx,a.cy,a.width])
   }
   return readings
  });
  for(const r of readings)assert.deepEqual(r,readings[0]);
  await p.locator('#openFile').click();await p.waitForSelector('.packet');await p.locator('.slip').hover();await p.waitForTimeout(500);
  assert(await p.evaluate(()=>['.packet','.slip','.sleeve','.prod3 .object'].every(s=>getComputedStyle(document.querySelector(s)).transform==='none')));
  await p.goBack();await p.waitForFunction(()=>!route);console.log(width+'px: steady frame and tabs at 12 scroll positions, straight detail page on hover.')
 }
 assert.deepEqual(errors,[])
}finally{await b.close()}
})()
