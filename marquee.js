// A navigation disclosure, shared by the theatre and the product pages.
(()=>{
 const bill=document.createElement('div'),shade=document.createElement('div');
 bill.id='playbill';bill.setAttribute('role','region');bill.setAttribute('aria-label','Products');
 shade.id='houseScrim';shade.setAttribute('aria-hidden','true');
 bill.hidden=true;bill.inert=true;
 const synopsis=['Locate bearings on approved drawings.','Match sensor logs to station photos.','Check gaps in the evidence.','Collect decisions and open items.'];
 const arrow=icon('arrow');
 const productLinks=paths.map((slug,i)=>'<a class="billItem" href="#/'+slug+'" data-offer="'+i+'"><small>0'+(i+1)+'</small><span><strong>'+products[i][0]+'</strong><span>'+synopsis[i]+'</span></span>'+arrow+'</a>').join('');
 bill.innerHTML='<div class="programmeBody"><div class="billingList"><div class="billCap">Products</div>'+productLinks+'</div>'+
  '<div class="billDestinations"><a href="#/">Home</a><a href="#/use-cases">Use cases</a><a href="#/pricing">Pricing</a><a href="#/demo">Demo</a><a href="#/about">About</a><a href="#/contact">Contact</a><button data-jump="reviews">Reviews</button><a href="#/privacy">Privacy</a><a href="#/sign-in">Sign in</a><a class="admit" href="#/pilot"><span>Request a paid pilot '+arrow+'</span></a></div></div>';
 document.body.append(shade,bill);
 const links=[...bill.querySelectorAll('.billItem')];
 let owner=null,pin=false,compact=false,enterTimer,leaveTimer;
 function cancelTimers(){clearTimeout(enterTimer);clearTimeout(leaveTimer)}
 function hide(restore=false){
  cancelTimers();if(!owner)return;
  const back=owner;
  owner=null;pin=false;
  if(compact)back.querySelector('span').textContent='Menu';
  back.setAttribute('aria-expanded','false');back.closest('.marquee')?.classList.remove('showing');
  document.body.classList.remove('showList','billMobile');
  bill.inert=true;bill.classList.remove('litUp');
  if(restore&&back.isConnected)back.focus({preventScroll:true});
  bill.hidden=true
 }
 function show(b,lock=false){
  cancelTimers();
  if(owner===b){pin=lock||pin;return}
  if(owner)hide();
  if(!b.isConnected||b.closest('[inert]')||!b.clientWidth||modal.open)return;
  cancelTrip();
  owner=b;pin=lock;compact=b.dataset.bill==='menu';
  const nav=b.closest('.marquee');
  if(compact)b.querySelector('span').textContent='Close';
  b.setAttribute('aria-expanded','true');
  nav.classList.add('showing');
  document.body.classList.add('showList');
  document.body.classList.toggle('billMobile',compact);
  bill.setAttribute('aria-label',compact?'Website navigation':'Products');
  bill.classList.toggle('compact',compact);
  bill.hidden=false;bill.inert=false;bill.scrollTop=0;
  const base=nav.getBoundingClientRect().bottom,trigger=b.getBoundingClientRect();
  bill.style.setProperty('--ledge',Math.round(base)+'px');

  const start=compact?0:Math.round(Math.min(trigger.left-14,document.documentElement.clientWidth-bill.offsetWidth-18));
  bill.style.left=start+'px';
  links.forEach((a,i)=>{if(paths[i]===route)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  bill.classList.add('litUp');

 }
 function exitLater(){
  clearTimeout(leaveTimer);
  if(owner&&!compact&&!pin)leaveTimer=setTimeout(()=>{if(!bill.contains(document.activeElement))hide()},220)
 }
 function controls(){
  return [...bill.querySelectorAll('a:not([tabindex="-1"]),button')].filter(e=>e.getClientRects().length)
 }
 function focusAt(i){const list=controls();list[(i+list.length)%list.length]?.focus()}
 function focusNext(b){
  const list=[...b.closest('.marquee').querySelectorAll('button,a')].filter(e=>e.getClientRects().length);
  (list[list.indexOf(b)+1]||b).focus({preventScroll:true})
 }
 bill.addEventListener('pointerenter',cancelTimers);
 bill.addEventListener('pointerleave',exitLater);
 document.addEventListener('pointerover',e=>{
  const b=e.target.closest('[data-bill="products"]');
  if(!b||e.pointerType!=='mouse'||b.contains(e.relatedTarget))return;
  cancelTimers();if(!owner)enterTimer=setTimeout(()=>show(b),125)
 });
 document.addEventListener('pointerout',e=>{
  const b=e.target.closest('[data-bill="products"]');
  if(!b||b.contains(e.relatedTarget))return;
  clearTimeout(enterTimer);exitLater()
 });
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-bill]');
  if(b){
   if(owner===b&&pin)hide(true);
   else {show(b,true);if(e.detail===0&&owner)focusAt(0)}
   return
  }
  if(!owner){cancelTimers();return}
  if(bill.contains(e.target)){
   if(!route&&e.target.closest('a[href="#/"]')){
    e.preventDefault();e.stopPropagation();hide();go(0);return
   }
   if(e.target.closest('a,[data-jump]'))hide()
  }else hide(e.target===shade)
 },true);
 document.addEventListener('focusin',e=>{
  if(owner&&!bill.contains(e.target)&&!owner.contains(e.target))hide()
 });
 document.addEventListener('keydown',e=>{
  const t=e.target.closest('[data-bill]'),k=e.key;
  if(t&&(k==='ArrowDown'||k==='ArrowUp')){
   e.preventDefault();e.stopImmediatePropagation();show(t,true);focusAt(k==='ArrowDown'?0:-1);return
  }
  if(!owner)return;
  const inBill=bill.contains(e.target),onSwitch=owner.contains(e.target);
  let used=true;
  if(k==='Escape')hide(true);
  else if(k==='Tab'){
   const list=controls(),b=owner;
   if(onSwitch&&!e.shiftKey)focusAt(0);
   else if(inBill&&e.shiftKey&&list[0]===e.target)b.focus({preventScroll:true});
   else if(inBill&&!e.shiftKey&&e.target===list.at(-1)){
    if(compact)b.focus({preventScroll:true});else{hide();focusNext(b)}
   }else if(onSwitch&&e.shiftKey&&compact)focusAt(-1);
   else{if(!inBill)hide();used=false}
  }else if(inBill&&['ArrowDown','ArrowUp','Home','End'].includes(k)){
   const list=controls(),n=list.indexOf(e.target);
   focusAt(k==='Home'?0:k==='End'?-1:n+(k==='ArrowDown'?1:-1))
  }else if(inBill&&(k==='ArrowLeft'||k==='ArrowRight')){
   links[(Math.max(0,links.indexOf(e.target))+(k==='ArrowRight'?1:3))%4].focus()
  }else if(k==='PageUp'||k==='PageDown'){
   if(compact)bill.scrollBy({top:(k==='PageDown'?1:-1)*bill.clientHeight*.72});else{hide();used=false}
  }else used=false;
  if(used){e.preventDefault();e.stopImmediatePropagation()}
 },true);
 document.addEventListener('pointerdown',e=>{
  if(owner&&!bill.contains(e.target)&&!owner.contains(e.target)&&e.target!==shade)hide()
 },true);
 window.addEventListener('scroll',()=>{if(owner)hide()},{passive:true});
 for(const event of ['hashchange','resize','blur'])window.addEventListener(event,()=>hide());
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hide()});
 pref.addEventListener('change',()=>hide())
})();
