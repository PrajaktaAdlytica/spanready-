// Natural-height programme between the pilot scene and the iris shot.
const programme=$('programme'),credits=$('credits');
$('spanPeople').innerHTML=spanTeam();
const extraNames={roles:'Use cases',spanPeople:'Team',partners:'Pilot teams',reviews:'Customer reviews',pricing:'Pricing',credits:'Footer'};
let inserted=0,finalY=0,pilotY=0,anchors=[],chapter=-1,pendingJump='';
const sceneY=i=>(motion?story[i][1]:i)*H+(i===6?inserted:0);
// The screen is exchanged behind the closed drape. Extra height is native scroll.
let endTrack=0,curtainCue=0,reverseCue=-1;
const houseFrame=$('theatre'),topNav=houseFrame.querySelector('header'),footNav=houseFrame.querySelector('.controls');
const billing=[credits.querySelector('.billing p'),...credits.querySelectorAll('nav'),credits.querySelector('.creditLine')];
function endMeasure(){
 endTrack=motion?H*2.86:H;
 const stop=finalY+endTrack;
 credits.style.top=px(stop);
 document.body.style.height=px(stop+Math.max(innerHeight,credits.offsetHeight));
 anchors.push([story[6][0],finalY,6],['Footer',stop,'credits']);
}
function endFrame(y){
 const p=curtainCue=motion?(reverseCue>=0?reverseCue:clamp((y-finalY)/endTrack)):0;
 const show=motion&&p>=.527,nav=1-smooth(clamp((p-.05)/.205));
 const live=motion&&window.houseReady?.();
 houseFrame.classList.toggle('ending',p>0);
 document.body.classList.toggle('curtainCall',show);
 credits.classList.toggle('flatCall',!live);
 const locked=motion&&p<.876;
 if(credits.inert!==locked)credits.inert=locked;
 if(topNav.inert!==(nav<.03))topNav.inert=footNav.inert=nav<.03;
 houseFrame.style.setProperty('--houseNav',nav);
 if(p===0&&!credits.dataset.on)return;
 credits.dataset.on='1';
 if(p===0)delete credits.dataset.on;
 const lift=show&&(y<finalY+endTrack-1||reverseCue>=0);
 credits.style.position=lift?'fixed':'';
 credits.style.top=lift?'0':px(finalY+endTrack);
 const v=smooth(clamp((p-.55)/.45));
 credits.style.opacity=motion&&!live?smooth(clamp((p-.527)/.32)):1;
 credits.style.setProperty('--pull',motion?.83+.17*v:1);
 credits.style.setProperty('--shine',motion?116-138*v+'%':'100%');
 billing.forEach((el,i)=>{
  const offset=[.63,.714,.686,.742,.787][i];
  el.style.setProperty('--enter',motion?smooth(clamp((p-offset)/.195)):1)
 });
}
function replayFilm(){
 cancelTrip();
 const start=performance.now(),from=curtainCue;
 let swapped=false;
 function rewind(now){
  const f=clamp((now-start)/2130);
  if(!motion||route||modal.open){cancelTrip();paint();return}
  if(!swapped&&f>=.478){
   swapped=true;
   window.scrollTo({top:0,behavior:'instant'})
  }
  reverseCue=from*(1-f);
  paint();
  if(f<1)trip=requestAnimationFrame(rewind);
  else{
   trip=0;reverseCue=-1;paint();
   topNav.querySelector('.logo').focus({preventScroll:true})
  }
 }
 trip=requestAnimationFrame(rewind)
}
@@GALLERY@@
function measurePages(){
 if($('theatre').hidden||!H)return;
 pilotY=sceneY(5);
 if(galleryOn()!==programme.classList.contains('arcade')){
  stages.forEach(s=>{
   if(!s.dataset.original)s.dataset.original=s.getAttribute('aria-label');
   s.setAttribute('aria-label',galleryOn()?'Close the film viewer curtains':s.dataset.original);
   s.setAttribute('aria-pressed','false')
  });
  galleryClosed=false;window.tableHover=null
 }
 programme.classList.toggle('arcade',galleryOn());
 if(galleryOn()){galleryMeasure();return}
 galleryWalk=-1;programme.inert=false;
 for(const p of panes){p.inert=false;p.removeAttribute('style')}
 programme.style.top=px(pilotY+H);
 // While the programme covers the frame, advance the camera to the iris.
 inserted=programme.offsetHeight+(motion?.26*H:0);
 finalY=sceneY(6);
 anchors=story.slice(0,6).map((s,i)=>[s[0],sceneY(i),i]);
 for(const key of Object.keys(extraNames)){
  if(key==='credits')continue;
  const el=$(key);
  anchors.push([extraNames[key],el.offsetTop+programme.offsetTop-(key==='partners'?.15*H:0),key]);
 }
 endMeasure();
}
function storyClock(y){
 if(galleryOn())return galleryClock(y);
 if(y<=pilotY)return y/H;
 if(!motion)return (y-Math.min(y-pilotY,inserted))/H;
 const origin=pilotY+H,exit=origin+programme.offsetHeight-H;
 if(y<origin)return pilotY/H;
 if(y<=exit)return pilotY/H+.7*clamp((y-origin)/(exit-origin));
 if(y<exit+H)return pilotY/H+.7+.04*(y-exit)/H;
 return Math.min(story[6][1],(y-inserted)/H);
}
function updatePager(a){
 const y=scrollY;endFrame(y);
 let c=a===6?11:a;
 if(galleryOn()){
  showGallery();
  if(y>pilotY)c=(motion?curtainCue>.5:y>finalY+.46*H)?12:5+Math.round(galleryPosition);
  document.body.classList.toggle('readingBill',false);
 }else{
 if(y>pilotY+H*.56&&y<(motion?finalY-1.3*H:finalY-.5*H)){
  c=6;while(c<10&&y+.22*H>=anchors[c+1][1])c++;
 }else if((motion?curtainCue>.5:y>finalY+.46*H))c=12;
 document.body.classList.toggle('readingBill',y>pilotY+H*.06&&y<programme.offsetTop+programme.offsetHeight-H*.03||(!motion&&y>finalY+.08*H));
 if(motion&&a===5)beats[5].inert=y>pilotY+H*.6;
 if(motion&&a===6)beats[6].inert=y>finalY+H*.3;
 if(motion&&a===5){
  const progress=(i)=>smooth(clamp((y-anchors[i][1]+.68*H)/(.73*H)));
  programme.style.setProperty('--enter',1-progress(6));
  programme.style.setProperty('--note',1-progress(9));
  programme.style.setProperty('--price',1-progress(10));
 }
 }
 if(motion&&a===6)beats[6].inert=curtainCue>.14;
 if(chapter===c)return;
 chapter=c;
 steps.forEach((b,j)=>b.setAttribute('aria-current',String(j===c)));
 $('index').textContent=String(c+1).padStart(2,'0')+' / '+steps.length;
 $('next').querySelector('span').textContent=c===12?'Back to start':c===0?'Scroll to explore':c>=5?anchors[c+1][0]:'Next scene';
 $('next').querySelector('svg').style.transform=c===12?'rotate(-90deg)':'rotate(90deg)';
}
function jumpTo(key){
 if(modal.open)modal.close();
 if($('theatre').hidden){pendingJump=key;visit('');return}
 cancelTrip();
 const entry=anchors.find(entry=>entry[2]===key);
 if(!entry)return;
 const node=$(key);
 node.tabIndex=-1;node.focus({preventScroll:true});
 fly(entry[1],galleryOn()&&Math.abs(entry[1]-scrollY)<4.12*H);
}
document.addEventListener('click',e=>{
 const jump=e.target.closest('[data-jump]');
 if(jump){e.preventDefault();jumpTo(jump.dataset.jump)}
});
const stages=all('.stage');
const showDefault=()=>{stages[1].classList.toggle('curiosity',matchMedia('(hover:hover)').matches&&!stages.some(stage=>stage.classList.contains('preview')||stage.getAttribute('aria-pressed')==='true'||stage.parentElement.matches(':focus-within')))};
showDefault();
document.querySelector('.screens').addEventListener('focusin',showDefault);
document.querySelector('.screens').addEventListener('focusout',()=>queueMicrotask(showDefault));
stages.forEach(stage=>{
 const art=stage.parentElement;
 art.onpointerenter=e=>{if(e.pointerType==='mouse'){stage.classList.add('preview');showDefault()}};
 art.onpointerleave=()=>{stage.classList.remove('preview');showDefault()};
 stage.onclick=()=>{
  const show=stage.getAttribute('aria-pressed')!=='true';
  stages.forEach(btn=>btn.setAttribute('aria-pressed',String(show&&stage===btn)));
  if(!show)stage.classList.remove('preview');
  stages.forEach(btn=>btn.classList.remove('curiosity'));
 };
});
const notes=[
 ['“I could see the full station tag next to the trace. I still needed the field crew to confirm which cable fed CH-04.”','Instrumentation engineer'],
 ['“The photo said Span 08. The sheet said Span 07. I left the hold point open and asked for the original log.”','Temporary works engineer'],
 ['“I could follow the finding back to the signed sheet. For handover, I’d also want the reviewer’s reason for leaving it open.”','Project assurance lead']
];
let note=0;
function flipNote(delta){
 note=(note+notes.length+delta)%notes.length;
 $('noteIndex').textContent='0'+(note+1)+' / 03';
 $('noteNumber').textContent='No. 0'+(note+1);
 $('noteBody').textContent=notes[note][0];$('noteRole').textContent=notes[note][1];
 if(delta&&galleryOn()){
  galleryPrevious=(note+notes.length-delta)%notes.length;galleryFlip=performance.now();window.galleryRequest?.()
 }else if(delta&&motion)document.querySelector('.reviewLeaf').animate([{opacity:.1,transform:'rotateY(-24deg) translateY(10px)'},{opacity:1,transform:'none'}],{duration:490,easing:'cubic-bezier(.2,.7,.2,1)'});
}
galleryInit();flipNote(0);all('[data-note]').forEach(btn=>btn.onclick=()=>flipNote(+btn.dataset.note));
const paperSize=new ResizeObserver(()=>{if(!$('theatre').hidden){measurePages();paint()}});
paperSize.observe(programme);paperSize.observe(credits);
