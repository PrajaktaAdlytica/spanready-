let galleryWalk=-1,galleryRole=1,galleryFlip=-10000,galleryPrevious=0;
const arcadeStops=[0,2.84,4.92,7.00,9.16,11.34,15.32];
const galleryOn=()=>!!(motion&&window.arcadeReady?.());
const narrowGallery=()=>W/H<1.1;
function galleryMeasure(){
 const scaled=(arcadeStops[6]+story[5][1])*H;
 inserted=scaled-story[6][1]*H;
 finalY=scaled;
 anchors=story.slice(0,6).map((s,i)=>[s[0],sceneY(i),i]);
 Object.keys(extraNames).slice(0,5).forEach((id,i)=>anchors.push([extraNames[id],pilotY+arcadeStops[i+1]*H,id]));
 endMeasure();
 const narrow=narrowGallery();
 programme.classList.toggle('narrow',narrow);
}
function galleryClock(y){
 const delta=(y-pilotY)/H;
 let index=0;while(index<5&&delta>arcadeStops[index+1])index++;
 const position=index+clamp((delta-arcadeStops[index])/(arcadeStops[index+1]-arcadeStops[index]));
 // Hold the camera between the role viewer and the pilot scene for the portraits.
 galleryWalk=position-Math.min(1,Math.max(0,position-1.5));
 galleryPosition=position;
 if(delta<0){galleryWalk=-1;return y/H}
 // Map the existing dial and auditorium to the two ends of the cutting table.
 if(galleryWalk<.83)return story[5][1]+1.878*galleryWalk/.83;
 if(galleryWalk<=4.533)return story[5][1]+1.878;
 return story[5][1]+mix(1.878,story[6][1]-story[5][1],clamp((galleryWalk-4.533)/.467))
}
let galleryClosed=false;
let galleryPosition=-1;
const panes=['roles','spanPeople','partners','reviews','pricing'].map($);
function showGallery(){
 const u=galleryPosition;
 programme.toggleAttribute('inert',u<.73||u>5.25);
 for(let i=0;i<panes.length;i++){
  const d=u-i-1;
  const v=smooth(clamp((d+(i===0?.146:.205))/(i===0?.099:.117)))*(1-smooth(clamp((d-.11)/(i===4?.095:.11))));
  const el=panes[i];
  el.inert=v<.52;
  const apron=smooth(clamp((d+.315)/.12))*(1-smooth(clamp((d-.213)/.112)));
  el.style.setProperty('--apron',apron);
  el.style.setProperty('--type',v);
  el.style.visibility=apron<.001?'hidden':'visible';
  el.style.opacity=narrowGallery()?1:v;
  el.style.transform='translate3d(0,'+px((1-v)*Math.sign(-d)*Math.min(47,H*.07))+',0)';
 }
}
function gallerySelect(i){
 window.tableHover=null;galleryRole=(i+3)%3;
 galleryClosed=false;
 stages.forEach((s,n)=>{
  if(galleryOn())s.setAttribute('aria-pressed','false');
  s.parentElement.classList.toggle('chosen',galleryRole===n);
  const b=s.parentElement.querySelector('.selectRole');
  b.setAttribute('aria-pressed',String(n===galleryRole))
 });
 $('roleCounter').textContent='0'+(galleryRole+1)+' / 03';
 window.galleryRequest?.()
}
function galleryInit(){
 stages.forEach((s,n)=>{
  const article=s.parentElement,b=document.createElement('button');
  b.className='selectRole';
  b.innerHTML='<small>0'+(n+1)+'</small>'+article.querySelector('h3').textContent;
  b.onclick=()=>gallerySelect(n);
  b.onpointerenter=e=>{if(e.pointerType==='mouse'){window.tableHover=n;window.galleryRequest?.()}};
  b.onpointerleave=()=>{window.tableHover=null;window.galleryRequest?.()};
  article.insertBefore(b,s)
 });
 const nav=document.createElement('div');nav.className='roleSwitch noteNav';
 nav.innerHTML='<button aria-label="Previous use case"><svg><use href="#arrow"/></svg></button><span id="roleCounter"></span><button aria-label="Next use case"><svg><use href="#arrow"/></svg></button>';
 $('roles').append(nav);
 const copy=document.createElement('div');copy.className='roleText';
 const about=$('roles').querySelector('.playhead');
 $('roles').prepend(copy);copy.append(about,$('roles').querySelector('.screens'));
 $('partners').querySelectorAll('br').forEach(b=>b.after(' '));
 nav.firstChild.onclick=()=>gallerySelect(galleryRole-1);nav.lastChild.onclick=()=>gallerySelect(galleryRole+1);
 gallerySelect(1);
 for(const s of stages)s.addEventListener('click',()=>{
  if(!galleryOn())return;
  galleryClosed=!galleryClosed;
  s.setAttribute('aria-pressed',String(galleryClosed));window.galleryRequest?.()
 });
 const faq=document.createElement('button');faq.className='askPilot under';faq.textContent='Pilot FAQ';
 faq.onclick=()=>{
  $('modalBody').innerHTML='<h2 id="modalTitle">Pilot questions</h2><div class="questions">'+$('pricing').querySelector('.questions').innerHTML+'</div>';
  $('modalBody').querySelector('.questions').insertAdjacentHTML('afterbegin','<details><summary>What does the proposed price cover?</summary><p>US$60,000 per year is an estimate for the software. The billing unit, implementation costs and renewal terms are open for discussion. We quote the pilot separately.</p></details>');
  modal.showModal();modal.querySelector('.close').focus()
 };
 $('pricing').firstElementChild.append(faq);
}
