const {chromium}=require('playwright'),{spawn}=require('child_process'),{once}=require('events');
(async()=>{
const b=await chromium.launch({args:process.platform==='darwin'?['--enable-gpu','--use-angle=metal']:['--enable-unsafe-swiftshader'],executablePath:process.env.CHROME_BIN||undefined});
try{
for(const [width,height,reducedMotion] of [[1440,900,'reduce'],[390,844,'no-preference'],[320,568,'reduce'],[1440,900,'no-preference']]){
const p=await b.newPage({viewport:{width,height},reducedMotion});
p.on('pageerror',e=>console.log('ERROR',e.message.slice(0,100)))
await p.goto('file://'+process.cwd()+'/'+(process.argv[2]||'SpanReady.html'));await p.evaluate(()=>document.fonts.ready);await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
const pages=await p.evaluate(()=>['',...paths,...Object.keys(titles)]);
for(const route of pages){
if(route){await p.evaluate(r=>visit(r),route);await p.waitForFunction(r=>route===r,route)}
await p.waitForTimeout(180);
const result=await p.evaluate(async()=>{
const options={runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']},resultTypes:['violations']};
let v=(await axe.run(document,options)).violations;
return v.map(t=>[t.id,t.nodes.length,t.nodes.slice(0,6).map(n=>[n.target.join(' '),n.failureSummary.slice(0,155)])])});
console.log(width,reducedMotion,route||'home',JSON.stringify(result))
}
await p.close()
}
}finally{await b.close()}})()
