// Product page story controls, independent of the long home timeline.
let featurePlayer=null,featureBench=null,featureLamp=1;
function featureText(i){
 const story=[
  ['Drawing BR-17 · Rev C','Two IDs. One location.','Select a bearing to see its station label. The drawing revision stays attached to the pair.'],
  ['Photo IMG_004 · 10:02:14','Read the full tag.','The log says J04. The photo says S08–J04. The signed sheet lists Span 07. Check the span before accepting the match.'],
  ['HP-22 · Station evidence','One label needs a second look.','The J02 station number is legible, but its span is obscured. Leave HP-22 open until the reviewer has a clearer source.'],
  ['HP-17 · Draft handover','Keep the exception visible.','Switch between the sources, history and open items. Reviewing a finding doesn’t release the hold point.']
 ][i];
 return '<div class="macro">'+label(story[0])+'<h2>'+story[1]+'</h2><p>'+story[2]+'</p>'+link('demo','Check the evidence '+icon('arrow'),'textBtn')+'</div>'
}
function featureControls(i){
 const options=[['B01','B02','B03','B04'],[],['J01','J02','J03','J04'],['Sources','History','Open items']][i];
 const selection=[station-1,point,featureLamp,folderTab][i];
 let content=i===1?'<div class="trace"></div><input type="range" class="scrub" min="0" max="10" value="'+point+'" aria-label="Inspect a sample time">':options.map((v,n)=>button((i===0?'station':i===2?'lamp':'folder')+(i===0?n+1:n),v,'','aria-pressed="'+(n===selection)+'"')).join('');
 return '<div class="propControls">'+'<div class="readout" aria-live="polite"><output></output></div><div class="keys">'+content+'</div></div>'
}
function stopFeature(){
 featurePlayer?.stop();featurePlayer=null;
 studio.classList.remove('hasFilm','filmLoading')
}
async function startFeature(i,at=0){
 const page=studio.querySelector('.product');if(!page)return;
 const prop=page.querySelector('.object'),scene=page.querySelector('.railSpace'),stage=page.querySelector('.featureStage');
 page.querySelectorAll('.chapterbar a').forEach((a,n)=>{
  a.setAttribute('aria-label',products[n][0]);
  if(n===i)a.setAttribute('aria-current','page')
 });
 if(!motion||!window.WebGL2RenderingContext)return;
 try{
  const bench=featureBench||(featureBench=createFeatureBench());
  if(!bench)return;
  studio.classList.add('filmLoading');
  if(!await bench.load(i)||!page.isConnected||!motion)return;
  studio.classList.remove('filmLoading');
  stage.prepend(bench.canvas);prop.innerHTML=featureControls(i);
  studio.classList.add('hasFilm');
  const camera=[page.querySelector('.heroCopy'),page.querySelector('.macro'),page.querySelector('.useBlock')];
  const rail=page.querySelector('.reelNav');
  const read=prop.querySelector('output');
  let goal=0,val=0,frameId=0,started=performance.now()-(at>0?1600:0),nowLast=0,was=-1,p=0,height=0,width=0,staticPage=false;
  const actions=all('#studio .propControls .keys button');
  function feedback(first){
   goal=[station-1,point,featureLamp,folderTab][i];
   if(first)val=goal;
   actions.forEach((b,j)=>b.setAttribute('aria-pressed',j===goal));
   const text=['B0'+station+' → J0'+station+'   ·   Span 07',stampAt(cases[0],point)+'   ·   '+values[0][point].toFixed(2)+' mm','J0'+(featureLamp+1)+'   ·   '+(featureLamp===1?'Unresolved':'Match')+'   /   3 of 4 matched',['Source index   ·   BR-17','Review history   ·   '+cases[0].status,'Exceptions   ·   HP-17 open'][folderTab]][i];
   read.textContent=text;
   if(i===1)prop.querySelector('input').setAttribute('aria-valuetext',text);
   schedule()
  }
  function size(){
   width=stage.clientWidth;height=stage.clientHeight;
   if(!height||!width)return;
   const compact=width/height<1.04;
   page.classList.toggle('upright',compact);
   page.classList.toggle('tight',height<710);
   page.classList.toggle('low',height<535);
   bench.resize(width,height);schedule()
  }
  function renderFrame(now){
   frameId=0;
   if(!stage.isConnected||document.hidden||staticPage)return;
   const dt=Math.min(.1,Math.max(.001,(now-nowLast)*.001));nowLast=now;
   if(Math.abs(val-goal)<.001)val=goal;else val=mix(val,goal,1-Math.exp(-10*dt));
   const top=scene.getBoundingClientRect().top;
   p=clamp(-top/Math.max(1,scene.offsetHeight-height))*2;
   const first=1-smooth(clamp((p-.11)/.42)),middle=smooth(clamp((p-.59)/.29))*(1-smooth(clamp((p-1.11)/.31))),last=smooth(clamp((p-1.68)/.254));
   const ctrls=1-smooth(clamp((p-1.085)/.29));
   const list=[first,middle,last,ctrls];
   const next=Math.max(0,Math.min(2,Math.round(p)));
   if(next!==was){
    rail.querySelectorAll('[data-shot]').forEach((b,n)=>b.setAttribute('aria-current',String(n===next)));
    rail.querySelector('.walkOn').innerHTML=(next===0?'Follow the evidence':next===1?'See the workbench':'Next product')+' '+icon('down');
    was=next
   }
   for(let n=0;n<4;n++){
    const el=n===3?prop:camera[n],v=list[n];
    el.style.opacity=v;el.style.visibility=v<.001?'hidden':'visible';el.inert=v<.5;
    el.style.translate='0 '+px((1-v)*(p>n?-1:1)*29)
   }
   stage.style.setProperty('--cross',smooth(clamp((p-1.205)/.66)));
   stage.style.setProperty('--macro',middle);
   stage.style.setProperty('--lift',String(last));
   const time=Math.max(0,now-started);
   if(top>-scene.offsetHeight&&top<height){
    bench.draw(time,p,val);
    if(val!==goal||time<1460)schedule()
   }
  }
  function schedule(){if(!frameId&&!staticPage)frameId=requestAnimationFrame(renderFrame)}
  let run=0;
  function pauseRun(){if(run)cancelAnimationFrame(run);run=0}
  const interrupts=['wheel','pointerdown','touchstart','keydown','resize'];
  for(const name of interrupts)window.addEventListener(name,pauseRun,{capture:true,passive:true});
  function seek(n){
   pauseRun();
   const max=scene.offsetHeight-height;
   const top=n>2?Math.min(document.documentElement.scrollHeight-innerHeight,scene.offsetHeight):n*max/2;
   const start=performance.now(),from=scrollY;
   const duration=Math.min(2640,Math.max(470,Math.abs(from-top)/height*680));
   function advance(now){
    const f=clamp((now-start)/duration);
    if(staticPage||modal.open||!stage.isConnected){pauseRun();return}
    window.scrollTo({top:mix(from,top,f-.28*Math.sin(f*2*Math.PI)/(2*Math.PI)),behavior:'instant'});
    run=f<1?requestAnimationFrame(advance):0
   }
   run=requestAnimationFrame(advance)
  }
  function key(e){
   if(modal.open||e.altKey||e.metaKey||e.ctrlKey)return;
   if(e.key==='PageDown'||e.key==='PageUp'){
    const over=scrollY>scene.offsetHeight-height+10;
    if(e.key==='PageDown'&&over)return;
    e.preventDefault();seek(over?2:Math.max(0,Math.round(p)+(e.key==='PageDown'?1:-1)))
   }
  }
  function cleanup(){
   staticPage=true;cancelAnimationFrame(frameId);pauseRun();
   for(const name of interrupts)window.removeEventListener(name,pauseRun,true);
   stage.removeEventListener('click',remember,true);
   removeEventListener('scroll',schedule);removeEventListener('resize',size);removeEventListener('keydown',key);
   document.removeEventListener('visibilitychange',schedule);bench.canvas.removeEventListener('webglcontextlost',loss)
  }
  function loss(e){e.preventDefault();featureBench=null;switchFeature(false)}
  rail.onclick=e=>{
   if(e.target.closest('[data-shot]'))seek(+e.target.closest('[data-shot]').dataset.shot);
   if(e.target.closest('.walkOn'))seek(Math.round(p)+1);
   if(e.target.closest('.pauseFilm'))switchFeature(false)
  };
  addEventListener('scroll',schedule,{passive:true});addEventListener('resize',size);addEventListener('keydown',key);
  document.addEventListener('visibilitychange',schedule);bench.canvas.addEventListener('webglcontextlost',loss);
  function remember(e){
   if(e.target.closest('a[href^="#/"]'))history.replaceState({product:route,progress:p},'')
  }
  stage.addEventListener('click',remember,true);
  featurePlayer={stop:cleanup,feedback,seek,progress:()=>p,paint:renderFrame};
  size();
  const tabs=page.querySelector('.chapterbar'),tab=tabs.querySelector('.on');
  tabs.scrollLeft=Math.max(0,tab.offsetLeft-tabs.offsetLeft-tabs.clientWidth*.5+tab.clientWidth*.5);
  feedback(true);if(at>0)scrollTo(0,(scene.offsetHeight-height)*at/2);
  renderFrame(performance.now())
 }catch(e){
  console.warn('Using the illustrated product page',e);featureBench=null;stopFeature();
  if(page.isConnected){prop.innerHTML=heroObject(i);page.querySelector('canvas')?.remove()}
 }
}
function switchFeature(on){
 const i=paths.indexOf(route);if(i<0)return;
 const at=featurePlayer?.progress()??(scrollY>innerHeight*.63?2:0);
 stopFeature();setMotion(on);render();
 if(on)startFeature(i,at);
 else{scrollTo(0,at>1.38?studio.querySelector('.useBlock').offsetTop:0);studio.querySelector('.playFilm')?.focus({preventScroll:true})}
}
pref.addEventListener('change',e=>{if(paths.includes(route))switchFeature(!e.matches)});
