const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{const b=await chromium.launch({args:process.platform==='darwin'?['--enable-gpu','--use-angle=metal']:['--enable-unsafe-swiftshader'],executablePath:process.env.CHROME_BIN||undefined});try{
console.log('Chromium '+b.version());
for(let [width,height,reducedMotion] of [[1440,900,'no-preference'],[390,844,'no-preference'],[390,844,'reduce'],[768,1024,'reduce'],[1024,768,'no-preference']]){
let p=await b.newPage({viewport:{width,height},reducedMotion}),err=[];
p.on('pageerror',e=>err.push(e.message));p.on('console',m=>{if(m.type()==='error')err.push(m.text().slice(0,120))});p.on('requestfailed',r=>err.push(r.url().slice(0,35)));p.setDefaultTimeout(8500)
const click=async selector=>p.locator(selector).first().click(),act=s=>click('[data-act="'+s+'"]'),jump=async k=>{await p.evaluate(k=>visit(k),k);await p.waitForFunction(k=>route===k,k)};
const download=async actn=>{let [d]=await Promise.all([p.waitForEvent('download'),act(actn)]);return fs.readFileSync(await d.path(),'utf8')};
const get=async s=>p.locator(s).first().innerText()
const home='file://'+process.cwd()+'/'+(process.argv[2]||'SpanReady.html')
await p.goto(home);await p.evaluate(()=>document.fonts.ready);
await p.keyboard.press('Tab');assert.equal(await p.evaluate(()=>document.activeElement.id),'skipMain');
await p.keyboard.press('Enter');assert.equal(await p.evaluate(()=>document.activeElement.tagName),'H1');
await p.keyboard.press('Tab');await p.keyboard.press('Enter');await p.waitForFunction(()=>route==='demo');
for(let j of [1,2,3,0])await act('source'+j);
await p.locator('.scrub').focus();await p.keyboard.press('ArrowRight');assert.match(await get('output'),/10:02:16/);await p.keyboard.press('ArrowLeft')
await act('expand');assert(await p.evaluate(()=>{let r=document.activeElement.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight}));assert.match(await get('.findingBox'),/S08/);await act('review');assert.match(await get('.actions'),/open/);
let result=JSON.parse(await download('export'));assert.equal(result.holdPoint,'Open');assert.equal(result.decision,'Reviewed');assert.match(result.label,/SIMULATED DATA/);
await act('case1');assert.equal(await p.locator('[data-act="review"]').count(),0);await act('unresolved');assert.equal(JSON.parse(await download('export')).decision,'Unresolved');
await act('restart');await act('clear');await act('case0');assert.match(await get('.actions'),/reviewed/);
await jump('pilot');
await p.fill('[name=organization]','Demo Works');await p.fill('[name=email]','test@example.org');await p.selectOption('select',{index:1});await click('form button');assert.match(await get('#invalid'),/Select/);await click('[name=record]');await click('form button');const draft=JSON.parse(await download('save'));assert.equal(draft.sent,false);assert.equal(draft.followUp,false);await act('edit');await p.locator('.matrix input').first().fill('3');assert.match(await download('score'),/Incorrect links,3,/);
await jump('contact');await p.fill('[name=organization]','Sample');await p.fill('[name=email]','demo@example.org');await p.selectOption('select',{index:2});await p.fill('textarea','Example');await click('form button');assert.equal(JSON.parse(await download('save')).type,'Local contact draft');
await jump('privacy');await act('events');assert.doesNotMatch(await get('#eventList'),/example|CH-04|IMG_004|HP-17/i);await jump('sign-in');await click('.login .btn');await p.waitForFunction(()=>route==='demo');await act('restart');await act('clear');await jump('');await p.keyboard.press('Home');await p.waitForFunction(()=>active===0);assert.deepEqual(err,[]);console.log(width,height,reducedMotion,'passed. No script, asset or console errors.');await p.close()
}
}finally{await b.close()}})()