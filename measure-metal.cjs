const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({args:['--enable-gpu','--use-angle=metal'],executablePath:process.env.CHROME_BIN||undefined});
 try{
 for(const [width,height,deviceScaleFactor] of [[1440,900,1],[390,844,2]]){
 const p=await b.newPage({viewport:{width,height},deviceScaleFactor});
 await p.goto('file://'+process.cwd()+'/test.html');
 await p.waitForFunction(()=>window.houseReady?.()&&window.dialReady?.());
 const r=await p.evaluate(async()=>{
  const samples=[],times=[];
  const desc=$('auditorium').getContext('webgl2');
  const gpu=desc.getParameter(desc.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL);
  if(gpu.includes('SwiftShader'))return {gpu};
  const gl=$('auditorium').getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info');
  let prev;for(let j=0;j<35;j++){
   const ts=await new Promise(requestAnimationFrame);
   if(j>3)samples.push(ts-prev);
   prev=ts;const t0=performance.now();
   scrollTo(0,H*story[1][1]*(.007+j*.0127));
   if(j>3)times.push(performance.now()-t0)
  }
  const x=samples.sort((a,b)=>a-b);
  return {renderer:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),median:x[15],p95:x[29],n:x.length,load:performance.getEntriesByType('navigation')[0].loadEventEnd}
 });
 console.log(width,height,deviceScaleFactor,'animated scroll, browser frame interval in milliseconds',JSON.stringify(r));await p.close();
 }
 }finally{await b.close()}
})()
