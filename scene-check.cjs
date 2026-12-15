const {chromium}=require('playwright'),{spawn}=require('child_process'),{once}=require('events');
(async()=>{
const b=await chromium.launch({args:process.platform==='darwin'?['--enable-gpu','--use-angle=metal']:['--enable-unsafe-swiftshader'],executablePath:process.env.CHROME_BIN||undefined});
try{
for(const [width,height,reducedMotion] of [[1440,900,'no-preference'],[390,844,'no-preference']]){const p=await b.newPage({viewport:{width,height},reducedMotion});
p.on('pageerror',e=>console.log('ERROR',e.message.slice(0,100)))
await p.goto('file://'+process.cwd()+'/'+(process.argv[2]||'SpanReady.html'));await p.evaluate(()=>document.fonts.ready);await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
await p.waitForFunction(()=>galleryOn()&&window.houseReady?.(),null,{timeout:7000});
for(let i=0;i<14;i++){
const route='scene'+i;
if(i<12)await p.evaluate(i=>{scrollTo(0,anchors[i][1]);paint()},i);
if(i===12)await p.click('#credits [data-modal="credits"]');
if(i===13){await p.keyboard.press('Escape');await p.evaluate(()=>{scrollTo(0,0);paint()});await p.waitForTimeout(350);await p.click(width>980?'#theatre [data-bill=products]':'#theatre .menuBtn')}
await p.waitForTimeout(250);
const result=await p.evaluate(async()=>{
const options={runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']},resultTypes:['violations']};
let v=(await axe.run(document,options)).violations;
return v.map(t=>[t.id,t.nodes.length,t.nodes.slice(0,6).map(n=>[n.target.join(' '),n.failureSummary.slice(0,155)])])});
console.log(width,reducedMotion,route||'home',JSON.stringify(result))
}
await p.close()
}
}finally{await b.close()}})()
