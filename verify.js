const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});try{
console.log('Chromium '+b.version());
for(let [width,height,reducedMotion] of [[1440,900,'no-preference'],[390,844,'no-preference'],[390,844,'reduce'],[768,1024,'reduce'],[1024,768,'no-preference']]){
let p=await b.newPage({viewport:{width,height},reducedMotion}),err=[];
p.on('pageerror',e=>err.push(e.message));p.on('console',m=>{if(m.type()==='error')err.push(m.text())});p.on('requestfailed',r=>err.push(r.url().slice(0,35)));p.setDefaultTimeout(2800)
const click=async selector=>p.locator(selector).first().click(),act=s=>click('[data-act="'+s+'"]'),jump=async k=>{await p.evaluate(k=>visit(k),k);await p.waitForFunction(k=>route===k,k)};
const download=async actn=>{let [d]=await Promise.all([p.waitForEvent('download'),act(actn)]);return fs.readFileSync(await d.path(),'utf8')};
const get=async s=>p.locator(s).first().innerText()
const home='file://'+process.cwd().split('/work/')[0]+'/outputs/SpanReady.html'
await p.goto(home);await p.evaluate(()=>document.fonts.ready);
await click('#intro .cta');await p.waitForFunction(()=>route==='demo');
if(width===1440)await p.screenshot({path:'cropped.jpg',quality:90});
for(let j of [1,2,3,0])await act('source'+j);
await p.locator('.scrub').focus();await p.keyboard.press('ArrowRight');assert.match(await get('output'),/10:02:16/);await p.keyboard.press('ArrowLeft')
await act('expand');assert.match(await get('.findingBox'),/S08/);await act('review');assert.match(await get('.actions'),/open/);
let result=JSON.parse(await download('export'));assert.equal(result.holdPoint,'Open');assert.equal(result.decision,'Reviewed');assert.match(result.label,/SIMULATED DATA/);
if(reducedMotion!=='reduce'&&[1440,390].includes(width)){await p.screenshot({path:'../../outputs/SpanReady-Review-'+width+'.jpg',fullPage:true,quality:94});if(width===1440)fs.writeFileSync('record.json',JSON.stringify(result,null,2))}
await act('case1');assert.equal(await p.locator('[data-act="review"]').count(),0);await act('unresolved');assert.equal(JSON.parse(await download('export')).decision,'Unresolved');
await act('restart');await act('clear');await act('case0');assert.match(await get('.actions'),/reviewed/);
await click('.mast .logo');await p.waitForFunction(()=>!route);await p.keyboard.press('End');await p.waitForFunction(()=>active===6);await p.waitForTimeout(300);
if(await p.locator('#theatre .menuBtn').isVisible()){await click('#theatre .menuBtn');await click('#modalBody a[href="#/bearing-register"]')}else{await click('.menuLinks [data-modal=products]');await click('#modalBody a[href="#/bearing-register"]')}
await act('station1');assert.match(await get('.object'),/B01 → J01/);
await click('.chapterbar a:nth-child(2)');await p.locator('.scrub').focus();await p.keyboard.press('Home');assert.match(await get('output'),/10:02:00/);
await click('.chapterbar a:nth-child(3)');await p.locator('.ring').waitFor();await click('.chapterbar a:nth-child(4)');await act('folder2');assert.match(await get('.object'),/Exceptions/i)
await click('.hero a[href="#/pilot"]');
await p.fill('[name=organization]','Demo Works');await p.fill('[name=email]','test@example.org');await p.selectOption('select',{index:1});await click('form button');assert.match(await get('#invalid'),/Select/);await click('[name=record]');await click('form button');const draft=JSON.parse(await download('save'));assert.equal(draft.sent,false);assert.equal(draft.followUp,false);await act('edit');await p.locator('.matrix input').first().fill('3');assert.match(await download('score'),/Incorrect links,3,/);
await jump('contact');await p.fill('[name=organization]','Sample');await p.fill('[name=email]','demo@example.org');await p.selectOption('select',{index:2});await p.fill('textarea','Example');await click('form button');assert.equal(JSON.parse(await download('save')).type,'Local contact draft');
await jump('privacy');await act('events');assert.doesNotMatch(await get('#eventList'),/example|CH-04|IMG_004|HP-17/i);await jump('sign-in');await click('.login .btn');await p.waitForFunction(()=>route==='demo');await act('restart');await act('clear');await jump('');await p.waitForFunction(()=>active===6);await p.keyboard.press('Home');await p.waitForFunction(()=>active===0);assert.deepEqual(err,[]);console.log(width,height,reducedMotion,'passed. No script, asset or console errors.');await p.close()
}
}finally{await b.close()}})()
