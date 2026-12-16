function drawHouseMark(g,x,y,h,ink){
 const k=h/6900;g.save();g.translate(x-2670*k,y+h/2);g.scale(k,-k);g.fillStyle=ink;
 g.fill(new Path2D($('brand').querySelector('path').getAttribute('d')));g.restore()
}
function drawHouseName(g,x,y,h,ink){
 g.save();g.translate(x,y-h/2);g.scale(h/100,h/100);g.fillStyle=g.strokeStyle=ink;g.lineWidth=2;
 for(const path of $('serifName').querySelectorAll('path')){
  const m=path.parentNode.transform.baseVal.getItem(0).matrix;
  g.save();g.translate(m.e,m.f);const glyph=new Path2D(path.getAttribute('d'));g.fill(glyph,'evenodd');g.stroke(glyph);g.restore()
 }
 g.restore()
}
const paths=['bearing-register','channel-reconciliation','hold-point-review','handover-pack'];
const mark='DEMO · SIMULATED DATA';
const icons={
 down:'M5 9l7 7 7-7', arrow:'M3 12h18m-7-7 7 7-7 7',back:'M21 12H3m7 7-7-7 7-7',
 photo:'M3 4h18v16H3zM3 17l6-6 4 4 3-3 5 5M16 8h.1',
 file:'M5 2h9l5 5v15H5zM14 2v6h5M8 12h8M8 16h6',
 trace:'M2 13h4l3-9 5 16 3-10 2 3h3',
 check:'M4 12l5 5L20 6',clock:'M12 2a10 10 0 1 0 .01 0M12 6v6l4 2',
 export:'M12 2v13m-5-5 5 5 5-5M3 15v6h18v-6',
 rotate:'M3 4v6h6M3 10a9 9 0 1 1 1 7',
 tag:'M3 3h9l10 10-9 9L3 12zM8 8h.1',
 alert:'M12 2 1 21h22zM12 9v5m0 3v.1',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 menu:'M2 8h20M2 16h20',
 expand:'M3 10V3h7M21 10V3h-7M3 14v7h7m11-7v7h-7'
};
function icon(k){return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'}
function link(path,title,cls=''){return '<a class="'+cls+'" href="#/'+path+'">'+title+'</a>'}
function button(act,label,cls='',attrs=''){return '<button type="button" data-act="'+act+'" class="'+cls+'" '+attrs+'>'+label+'</button>'}
function houseSignature(){return '<svg class="portrait" aria-hidden="true"><use href="#brand"/></svg><svg class="inscription" aria-hidden="true"><use href="#serifName"/></svg>'}
function houseStamp(text){
 return '<div class="houseStamp">'+label(text)+'<svg aria-hidden="true"><use href="#brand"/></svg></div>'
}
function logo(){return '<a href="#/" class="logo" aria-label="SpanReady home">'+houseSignature()+'</a>'}
const studio=$('studio'),titles={team:'Team',pricing:'Pricing',demo:'Channel Reconciliation',about:'About',contact:'Contact',pilot:'Paid pilot',privacy:'Privacy','use-cases':'Use cases','sign-in':'Sign in'};
let route='',resume=0,caseID=0,source=0,point=7,photoOpen=false,station=4,folderTab=0;
const events={};
function count(name){events[name]=(events[name]||0)+1}
const cases=[
 {id:'HP-17',job:'North Reach',span:'07',bearing:'B04',channel:'CH-04',file:'IMG_004',photo:'S08–J04',station:'J04',time:'10:02',date:'14 Oct 2026',title:'Span mismatch',sheet:'BR-17',rev:'C',owner:'Maya Rao',status:'Pending',history:[],exported:false},
 {id:'HP-22',job:'North Reach',span:'09',bearing:'B02',channel:'CH-02',file:'IMG_027',photo:'?–J02',station:'J02',time:'11:16',date:'16 Oct 2026',title:'Incomplete label',sheet:'BR-22',rev:'B',owner:'Ari Cole',status:'Pending',history:[],exported:false}
];
function stamp(i,status){const c=cases[i];if(c.status===status)return;c.status=status;c.exported=false;c.history.push({time:new Date().toISOString(),action:status,by:c.owner});count('finding_decided')}
function resetCase(i){Object.assign(cases[i],{status:'Pending',exported:false,history:[]})}
function syncStory(){if(review===2)stamp(0,'Reviewed')}
function resetStory(){resetCase(0);photoOpen=false}
function siteMenu(id){
 if(id!=='restart')return;
 $('modalBody').innerHTML='<h2 id="modalTitle">Reset review?</h2><p>Clear this case’s local decision and export history? Your downloaded files stay on your device.</p>'+button('clear','Reset this case','cta ink');
 if(!modal.open)modal.showModal();modal.querySelector('.close').focus()
}
function marquee(home,demo=false){
 const brand=home?'<button class="logo" data-go="0" aria-label="SpanReady home">'+houseSignature()+'</button>':logo();
 const entry=(text,props,el='button')=>'<'+el+' class="velvetLink" '+props+'><span>'+text+'</span></'+el+'>';
 const control='aria-expanded="false" aria-controls="playbill"';
 const menu='<nav class="menuLinks" aria-label="Main">'+entry('Products '+icon('down'),'data-bill="products" '+control)+entry('Use cases','href="#/use-cases"','a')+entry('Pricing','href="#/pricing"','a')+entry('Demo','data-route="demo"')+entry('About','href="#/about"','a')+'</nav>';
 const action='<div class="boxOffice">'+(demo?link('',icon('back')+' Back to story','subtle'):entry('Sign in','href="#/sign-in"','a'))+link('pilot','<span>Request a paid pilot '+icon('arrow')+'</span>','admit')+'</div>';
 const trigger='<button class="'+(home?'menuBtn':'mobilemenu')+' houseMenu" data-bill="menu" '+control+'><span>Menu</span><i aria-hidden="true"></i></button>';
 return brand+(demo?'<div class="smallFlag">'+mark+'</div>':menu)+action+trigger
}
topNav.innerHTML=marquee(true);
function topbar(demo=false){return '<div role="banner" class="mast marquee"><div class="bound row">'+marquee(false,demo)+'</div></div>'}
function foot(){
 const end=credits.cloneNode(true);
 end.id='siteCredits';end.removeAttribute('style');end.removeAttribute('class');end.removeAttribute('data-on');end.inert=false;
 end.querySelectorAll('[style]').forEach(el=>el.removeAttribute('style'));
 end.querySelector('#gleam').id='siteGleam';
 end.querySelectorAll('use[href="#gleam"]').forEach(el=>el.setAttribute('href','#siteGleam'));
 end.querySelectorAll('[data-go]').forEach(el=>{el.dataset.returnScene=el.dataset.go;delete el.dataset.go});
 return end.outerHTML
}
document.addEventListener('click',e=>{
 const target=e.target.closest('[data-return-scene]');
 if(!target)return;
 resume=0;pendingJump=Number(target.dataset.returnScene)||'';visit('')
});
function field(key,value){return '<div class="pair"><span>'+key+'</span><strong>'+value+'</strong></div>'}
function label(t){return '<div class="lbl">'+t+'</div>'}
function flag(t){return '<span class="flag '+(t==='Reviewed'?'ok':'')+'">'+t+'</span>'}
function viewTag(c,wide,missing=false){
 return '<div role="img" aria-label="'+(missing?'Station '+c.station+' with an obscured span':wide?c.photo:'Station '+c.station+' cropped span')+'" class="photoArt '+(wide?'show':'')+'"><div class="plate"><b class="tagged">'+(missing?'<span class="scratched">???</span>–J02':c.photo)+'</b></div><span class="photoStamp">'+c.file+' &nbsp; / &nbsp; '+c.time+':14</span></div>'
}
const values=[[.1,.14,.12,.25,.31,.34,.49,.62,.65,.68,.73],[.05,.09,.14,.18,.26,.32,.35,.39,.47,.5,.56]];
function stampAt(c,i){return c.time+':'+String(i*2).padStart(2,'0')}
function trace(i,control=true){
 let c=cases[i],v=values[i],x=n=>38+n*41,y=n=>137-120*n;
 let pts=v.map((t,n)=>x(n)+','+y(t)).join(' '),cx=x(point),cy=y(v[point]);
 return '<div class="trace"><div class="row">'+label(c.channel+' · Displacement')+'<output>'+stampAt(c,point)+' · '+v[point].toFixed(2)+' mm</output></div><svg viewBox="0 0 468 165" role="img" aria-label="Sample displacement in millimetres. Select a time using the slider.">'+[0,.25,.5,.75,1].map(n=>'<path d="M38 '+y(n)+'h410" stroke="#d4c9b5" stroke-dasharray="4 3"/><text x="1" y="'+(y(n)+5)+'">'+n+'</text>').join('')+'<polygon points="38,137 '+pts+' 448,137" fill="#bf512715"/><polyline points="'+pts+'" fill="none" stroke="#a5371d" stroke-width="3"/><path d="M'+cx+' 12V137" stroke="#9f321c" stroke-dasharray="3 3"/><circle cx="'+cx+'" cy="'+cy+'" r="6" stroke="#fff8e8" stroke-width="2" fill="#a5371d"/><text x="38" y="161">'+c.time+':00</text><text x="448" text-anchor="end" y="161">'+c.time+':20</text></svg></div>'+(control?'<input type="range" aria-label="Inspect a sample time" aria-valuetext="'+stampAt(c,point)+' at '+v[point]+' millimetres" min="0" max="10" value="'+point+'" class="scrub">':'')
}
function drawing(c){return '<div class="plan"><div class="row">'+label(c.sheet+' · REV '+c.rev)+label('SPAN '+c.span)+'</div><svg viewBox="0 0 480 180" role="img" aria-label="Four bearing locations in plan. '+c.bearing+' is marked."><rect x="9" y="37" width="462" height="105" fill="none" stroke="currentColor"/>'+[1,2,3,4].map(n=>'<g transform="translate('+(n*113-42)+' 89)" '+(c.bearing==='B0'+n?'class="hot"':'')+'><rect x="-39" y="-34" width="78" height="68" fill="none" stroke="currentColor"/><circle r="23" fill="none" stroke="currentColor" stroke-width="2"/><path d="M-54 0h108M0-56V56" stroke="currentColor" stroke-dasharray="5 3"/><text text-anchor="middle" y="-63">B0'+n+'</text><text y="79" text-anchor="middle">J0'+n+'</text></g>').join('')+'</svg><div class="row">'+label('Bearing register')+label(c.bearing+' → '+c.station)+'</div></div>'}
function sourceContent(){
 const c=cases[caseID],full=caseID===1||photoOpen||review>0;
 if(source===0)return viewTag(c,full,caseID===1)+'<div class="row srcCap"><span>'+c.file+' · '+c.date+'</span>'+(caseID===0&&!full?button('expand',icon('expand')+' Full frame','textBtn'):flag(caseID?'Obscured':c.photo))+'</div>';
 if(source===1)return '<div class="sheetArt">'+label('SIGNED FIELD RECORD • '+c.date)+'<h3>'+c.id+' / Span '+c.span+'</h3>'+[1,2,3,4].map(n=>'<div class="row '+(c.bearing==='B0'+n?'highlight':'')+'"><span>B0'+n+'</span><span>J0'+n+'</span><span>CH-0'+n+'</span>'+icon('check')+'</div>').join('')+'</div><p class="fine">Signed sheet '+c.id+' · Four bearings listed</p>';
 if(source===2)return drawing(c)+'<p class="fine">'+c.sheet+' · Rev '+c.rev+' · Approved drawing · '+c.date+'</p>';
 return '<div class="logArt">'+label('Sensor export · '+c.date)+'<h3>'+c.channel+' / '+c.station+'</h3>'+field('File',c.id+'-test.csv')+field('Photo time',c.time+':14')+field('Recorded value',values[caseID][7]+' mm')+field('Span identifier','Absent')+'</div><p class="fine">Match the station label against the photo and drawing.</p>'
}
function timeline(c){return '<div class="history">'+label('Activity')+'<ol>'+c.history.slice().reverse().map(e=>'<li>'+icon('check')+'<div>'+e.action+'<small>'+e.by+' · '+new Date(e.time).toLocaleTimeString()+'</small></div></li>').join('')+'<li>'+icon('clock')+'<div>Evidence assembled<small>'+c.date+' · '+c.time+':14</small></div></li></ol></div>'}
function bench(){
 const c=cases[caseID],done=c.status!=='Pending',full=photoOpen||review>0;
 const detail=caseID?'The station number is legible, but the span is obscured. Request an uncropped photo or an independent station record.':full?'The photo reads S08–J04. The signed sheet lists J04 on Span 07. Ask the instrumentation engineer to confirm the channel mapping.':'The sheet places J04 on Span 07. Open the full frame to check the photographed span before recording a decision.';
 return '<main class="bound bench"><div class="row headrow"><div>'+label('North Reach  /  Evidence review')+'<h1>Channel Reconciliation</h1></div>'+button('restart',icon('rotate')+' Reset case','btn pale')+'</div><div class="desk"><aside class="queue" aria-label="Review queue">'+
 '<div class="row queueTitle"><h2 class="subheading">Review queue</h2><small>02</small></div><div class="qlist">'+cases.map((q,i)=>button('case'+i,'<span class="row"><b>'+q.id+'</b>'+icon('arrow')+'</span><span>'+q.title+'</span><small>'+q.channel+' · '+q.status+'</small>','q','aria-pressed="'+(i===caseID)+'"')).join('')+'</div><div class="metadata">'+label('Assignment')+field('Reviewer',c.owner)+field('Hold point',flag('Open'))+field('Bearing',c.bearing)+field('Export',c.exported?'Downloaded':done?'Ready':'Awaiting review')+'</div></aside>'+
 '<article class="evidence"><div class="row panelHeading"><h2 class="subheading">Source evidence</h2>'+label(c.id+' / '+c.channel)+'</div><div class="sourceTabs">'+['Photo','Sheet','Drawing','Log'].map((s,i)=>button('source'+i,icon(['photo','file','grid','trace'][i])+s,'','aria-pressed="'+(source===i)+'"')).join('')+'</div><div class="sourceBody" aria-live="polite">'+sourceContent()+'</div><div class="traceBox">'+trace(caseID)+'</div></article>'+
 '<aside class="decision" aria-label="Finding and decision"><div class="row panelHeading"><h2 class="subheading">Finding</h2>'+flag(c.status)+'</div><div class="findingBox">'+label('Simulated AI suggestion')+'<h3>'+c.title+'</h3><p>'+detail+'</p></div><div class="pairs">'+field('Signed sheet','Span '+c.span)+field('Station photo',caseID?'Unreadable':full?'Span 08':'Cropped')+field('Hold point','Open')+'</div>'+
 '<div class="actions">'+(!done?(!caseID?(full?button('review',icon('check')+' Mark finding reviewed','btn primary'):button('expand',icon('photo')+' Inspect full photo','btn primary')):'')+button('unresolved','Keep unresolved','btn '+(caseID?'primary':'pale')):'<p role="status">'+(c.status==='Reviewed'?'Finding reviewed.':'Evidence unresolved.')+' '+c.id+' stays open.</p>'+button('export',icon('export')+(c.exported?' Download again':' Export record'),'btn primary')+button('change','Revisit decision','textBtn'))+'</div>'+timeline(c)+'</aside></div>'+
 '<div class="row below"><p>Local demo. Only a qualified engineer can release a hold point.</p>'+link('pilot','Plan a paid pilot '+icon('arrow'),'textBtn')+'</div></main>'
}
function capture(name,text,type='text/plain'){
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:type+';charset=utf-8'}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function exportRecord(){
 const c=cases[caseID];if(c.status==='Pending')return;
 c.exported=true;c.history.push({time:new Date().toISOString(),action:'Record exported',by:c.owner});
 const data={label:mark,project:c.job,caseId:c.id,holdPoint:'Open',reviewer:c.owner,decision:c.status,issue:c.title,sourceDate:c.date,sourceRecords:{drawing:c.sheet+' Rev '+c.rev,bearing:c.bearing,signedSheet:'Span '+c.span,photo:c.file,tag:caseID?'Span illegible / J02':review||photoOpen?c.photo:'Full frame unexamined',channel:c.channel,log:c.id+'-test.csv',station:c.station,photoTime:c.time+':14',displacementAtPhoto_mm:values[caseID][7]},history:c.history,notice:'Simulation only. No authorization to proceed.'};
 capture('SpanReady-DEMO-'+c.id+'.json',JSON.stringify(data,null,2),'application/json');count('demo_export')
}
const offers=[
 ['Put every bearing on the map.','Connect the bearing IDs on an approved drawing to the station names used in the field.','Temporary works engineers','Find the drawing behind a station','A subcontractor’s J04 is a station label. B04 is a bearing on the drawing. Keep both names and the drawing revision together so the next reviewer can follow the match.','Approved drawing • Work stage • Station list','A register with one entry per bearing'],
 ['Same time. Different span.','Compare time-stamped traces with field photos and signed records. See where a sensor label needs a second look.','Instrumentation engineers','Catch an adjacent span in the photo','The signed sheet lists four channels on Span 07. One station photo shows Span 08. Review the discrepancy before attributing the trace to a bearing.','Sensor CSV • Tagged photos • Signed sheet','A suggested match with source links'],
 ['Know what’s still open.','Bring the evidence for each hold point into one review. Separate a reviewed finding from the engineer’s release decision.','Project assurance leads','Spot the missing evidence','Three labels agree. One span number is obscured. Keep that item open, identify the reviewer and request a clearer record.','Hold-point list • Source links • Reviewer','A decision history and list of open items'],
 ['Keep the record together.','Give the asset owner a readable record of the source files, reviewer decisions and outstanding questions.','Asset engineering directors','Hand over the reasoning','A reviewer has seen the conflicting label. That finding belongs in the history, and the hold point belongs on the open list. Both travel with the record.','Source references • Decisions • Exceptions','A review record with explicit exclusions']
];
function heroObject(i){
 const c=cases[0];
 if(i===0)return '<div class="drawingStack">'+drawing({...c,bearing:'B0'+station,station:'J0'+station})+'<div class="selectors">'+[1,2,3,4].map(n=>button('station'+n,'B0'+n,'','aria-pressed="'+(station===n)+'"')).join('')+'</div></div>';
 if(i===1)return '<div class="comparison"><div class="strip">'+viewTag(c,true)+'</div><div class="traceBox">'+trace(0)+'</div></div>';
 if(i===2)return '<div class="dialSheet"><div class="ring"><svg viewBox="0 0 120 120" role="img" aria-label="Three of four station labels match"><circle cx="60" cy="60" r="51" fill="none" stroke="#ffffff33" stroke-width="12"/><circle class="arc" cx="60" cy="60" r="51" fill="none" stroke="#ffcf7b" stroke-width="12" stroke-dasharray="240.33 321" transform="rotate(-90 60 60)"/></svg><div>3/4'+label('Labels matched')+'</div></div><div class="checkSheet">'+label('HP-22 / Label review')+[1,2,3,4].map(n=>field('J0'+n,n===2?'Unresolved':icon('check')+' Match')).join('')+'</div></div>';
 return '<div class="packet"><div class="slip">'+label('HP-17  /  Draft record')+'<h2 class="subheading">'+['Source index','Review history','Exceptions'][folderTab]+'</h2>'+([field('Drawing','BR-17 · Rev C')+field('Photo','IMG_004')+field('Sensor log','CH-04'),field('Reviewer',c.owner)+field('Finding',c.status)+field('Sheet','Span 07'),field('Hold point',flag('Open'))+field('Issue','Span mismatch')+field('Next','Confirm mapping')][folderTab])+'</div><div class="sleeve">'+label('North Reach • Handover')+'<div class="selectors">'+['Sources','History','Open items'].map((t,n)=>button('folder'+n,t,'','aria-pressed="'+(n===folderTab)+'"')).join('')+'</div></div></div>'
}
const stills=['@@PIC0@@','@@PIC1@@','@@PIC2@@','@@PIC3@@'];
const stillDesc=['Drawing BR-17 with the fourth bearing selected','CH-04 trace at the photo timestamp','HP-22 with the missing span label and unresolved action','A reviewed HP-17 record ready to export'];
function productPage(i){
 const a=offers[i],next=(i+1)%4;
 return '<main class="product prod'+i+'"><div class="railSpace"><div class="featureStage"><div class="scenery"><div class="bound hero"><div class="heroCopy">'+label('Product 0'+(i+1)+' / 04  &nbsp; · &nbsp; '+products[i][0])+'<h1>'+a[0]+'</h1><p>'+a[1]+'</p><div class="cluster">'+link('demo','Open the demo '+icon('arrow'),'btn gold')+link('pilot','Request a paid pilot','textBtn')+'</div></div><div class="object">'+heroObject(i)+'</div></div><div class="bound chapterbar">'+paths.map((k,j)=>link(k,'<small>0'+(j+1)+'</small>'+products[j][0],i===j?'on':'')).join('')+'</div></div>'+
 '<div class="midCopy">'+featureText(i)+'</div><div class="bound useBlock"><div>'+label(a[2])+'<h2>'+a[3]+'</h2><p>'+a[4]+'</p>'+'<div class="facts">'+field('Inputs',a[5])+field('Output',a[6])+'</div>'+link('demo','Inspect the sample case '+icon('arrow'),'textBtn')+'</div><figure class="shot">'+label(mark)+'<a href="#/demo" aria-label="Open demo from product preview"><img src="'+stills[i]+'" alt="'+stillDesc[i]+'"></a><figcaption>'+stillDesc[i]+'</figcaption></figure></div>'+
 '<nav class="reelNav" aria-label="Product scenes"><button class="walkOn">Follow the evidence</button><div>'+['Overview','Detail','Workbench'].map((v,n)=>'<button data-shot="'+n+'" aria-label="'+v+'" title="'+v+'"><span></span></button>').join('')+'<button class="pauseFilm" title="Reduce motion" aria-label="Reduce motion"><svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M3 2h3v12H3zM10 2h3v12h-3z"/></svg></button></div></nav></div></div>'+
 '<div class="nextOffer">'+link(paths[next],'<div>'+label('Next product')+'<h2>'+products[next][0]+'</h2></div>'+icon('arrow'),'bound row')+'</div></main>'
}
const roles=['Asset engineering director','Specialist contractor','Temporary works engineer','Instrumentation engineer','Project assurance lead','Other'];
function intake(pilot){
 return '<form class="intake" id="request">'+houseStamp('Local preview · No submission')+'<h2 class="subheading">'+(pilot?'Request a paid pilot':'Contact SpanReady')+'</h2><label>Organization<input required maxlength="100" name="organization" placeholder="Company name" pattern=".*\\S.*"></label><label>Work email<input type="email" required name="email" placeholder="you@company.com"></label><label>Your role<select required name="role"><option value="">Choose a role</option>'+roles.map(t=>'<option>'+t+'</option>').join('')+'</select></label>'+
 (pilot?'<fieldset><legend>Available records</legend><div class="options">'+['Approved drawings','Test exports','Site photos','Signed sheets'].map(t=>'<label><input type="checkbox" name="record" value="'+t+'">'+t+'</label>').join('')+'</div><p class="notice" id="invalid" role="alert"></p></fieldset>':'<label>Message<textarea required maxlength="600" name="message" placeholder="Leave out project or case details."></textarea></label>')+
 '<label class="consent"><input type="checkbox" name="permission">I agree to follow-up about this request.</label><button class="btn primary">Prepare '+(pilot?'pilot request':'message')+' '+icon('arrow')+'</button><p class="fine">Use sample details. This preview only creates a draft on your device. '+link('privacy','Privacy','under')+'</p></form>'
}
function scorecard(){
 return '<div class="score">'+houseStamp('Evaluation scorecard')+'<h2>Compare the same cases.</h2><p>Use the same 20 hold points for both reviews. Agree on scoring and acceptable errors before starting.</p><div class="matrix"><b>Measure</b><b>Current process</b><b>SpanReady</b>'+['Incorrect links','Missed mismatches','False flags','Prep time (min)'].map((t,i)=>'<span>'+t+'</span>'+[0,1].map(j=>'<input type="number" min="0" step="'+(i===3?'0.1':'1')+'" placeholder="—" aria-label="'+t+' '+(j?'SpanReady':'current process')+'">').join('')).join('')+'</div>'+button('score',icon('export')+' Download scorecard','btn pale')+'<p class="fine" role="status" id="scored">Blank values stay unmeasured.</p></div>'
}
function info(p){
 if(p==='team')return '<main>'+spanTeam(true)+'</main>';
 if(p==='use-cases')return useCasesPage();
 if(p==='pricing')return pricingPage();
 if(p==='sign-in')return '<main class="login"><div class="moonStage"><img alt="Lunar projection" src="@@MOON@@"><div class="observatory" aria-hidden="true"><svg><use href="#brand"/></svg></div></div><div>'+label(mark)+'<h1>Review workspace</h1><p>Try the workbench as an assigned reviewer. No password or account is needed for this local preview.</p>'+link('demo','Continue as demo reviewer '+icon('arrow'),'btn primary')+'</div></main>';
 let pilot=p==='pilot',privacy=p==='privacy',contact=p==='contact';
 let title=pilot?'Bring two projects.':contact?'Start a conversation.':privacy?'Your data in this preview.':'A second look at the record.';
 let copy=pilot?'Compare 20 completed hold points across two projects against signed field records. We’ll quote the pilot separately from the proposed US$60,000 annual price.':contact?'What last delayed a review? Describe the problem without sharing project files or personal details.':privacy?'The demo runs locally using invented records. Nothing you type is submitted to SpanReady.':'SpanReady is a research-stage concept for people who review bridge bearing work. A timestamp alone cannot tell a reviewer where a reading came from.';
 return '<main class="bound info"><div class="introText">'+label(pilot?'Channel Reconciliation / Paid pilot':titles[p])+'<h1>'+title+'</h1><p>'+copy+'</p>'+(pilot?'<ol class="numbered"><li>Identify the budget owner and scope.</li><li>Confirm authorization for the records.</li><li>Name a reviewer and agree on the baseline.</li></ol>'+link('demo','Try the simulated case '+icon('arrow'),'textBtn'):link(p==='contact'?'pilot':'demo',p==='contact'?'Explore the paid pilot':'Open the workbench','btn primary'))+'</div><div class="infoSide">'+(pilot||contact?intake(pilot):privacy?'<h2 class="subheading">Session only</h2><p>Review actions and form drafts live in this tab’s memory. Reload to clear them. Any files you download remain on your device.</p><h2 class="subheading">Event counts</h2><p>This page counts demo actions and draft requests locally. These counters exclude form answers, project files and case notes. No analytics service is connected.</p>'+button('events','View local counters','textBtn')+'<div id="eventList"></div>':'<h2 class="subheading">What the product would do</h2><p>AI would read drawing IDs, field tags and test labels, then suggest how timestamped records correspond to a defined hold point. The demo uses predefined examples.</p><h2 class="subheading">Who makes the decision</h2><p>Qualified engineers decide what the evidence supports. SpanReady cannot control a lift or release a hold point.</p>'+link('contact','Contact the team '+icon('arrow'),'textBtn'))+'</div>'+(pilot?scorecard():'')+'</main>'
}
let draft=null;
$('skipMain').onclick=()=>{
 const block=route?studio.querySelector('main'):credits.contains(document.activeElement)||chapter===12?credits:chapter>=6&&chapter<=10?$(anchors[chapter][2]):beats[Math.max(0,active)];
 const dest=block.querySelector('h1:not([inert] *),h2:not([inert] *),button:not([inert] *)')||block;
 if(!dest.matches('button'))dest.tabIndex=-1;
 dest.focus({preventScroll:true});
 if(!motion||route&&!featurePlayer)block.scrollIntoView({block:'start'})
};
function render(){
 const i=paths.indexOf(route),demo=route==='demo';
 studio.innerHTML=topbar(demo)+(demo?bench():i>=0?productPage(i):info(route))+foot();
 studio.querySelector('.mast a[href="#/'+route+'"]')?.setAttribute('aria-current','page');
 if(i>=0)studio.querySelector('[data-bill=products]').setAttribute('aria-current','true');
 if(i>=0&&!motion){const play=document.createElement('button');play.className='playFilm under';play.textContent='Enable 3D motion';play.onclick=()=>switchFeature(true);studio.querySelector('.heroCopy').append(play)}
 document.title=(i>=0?products[i][0]:titles[route])+' · SpanReady';
 document.querySelector('meta[property="og:title"]').content=document.title
}
function visit(name){if(modal.open)modal.close();if(location.hash==='#/'+name)display();else location.hash='/'+name}
function display(){
 stopFeature();
 const name=location.hash.replace(/^#\//,''),before=route;route=paths.includes(name)||Object.hasOwn(titles,name)?name:'';
 if(modal.open)modal.close();
 if(route==='demo'&&paths.includes(before)){
  caseID=before===paths[2]?1:0;point=7;source=before===paths[0]?2:0;
 }
 if(!route){
  studio.hidden=true;studio.innerHTML='';$('theatre').hidden=false;document.body.classList.remove('inside');document.title='SpanReady — The Missing Frame';
  document.querySelector('meta[property="og:title"]').content=document.title;
  resize();if(pendingJump){const key=pendingJump;pendingJump='';window.scrollTo({top:anchors.find(v=>v[2]===key)[1],behavior:'instant'})}else window.scrollTo({top:resume*H,behavior:'instant'});paint();
  if(before&&scrollY<1)topNav.querySelector('.logo').focus({preventScroll:true});
  return
 }
 if(!before)resume=scrollY/H;
 $('theatre').hidden=true;document.body.classList.add('inside');studio.hidden=false;render();window.refreshGlobe?.();window.scrollTo(0,0);
 const title=studio.querySelector('h1');title.tabIndex=-1;title.focus({preventScroll:true});if(route==='demo')count('workbench_opened');if(paths.includes(route))startFeature(paths.indexOf(route),history.state?.product===route?history.state.progress:0)
}
function updateBench(focus){
 const y=scrollY;studio.querySelector('.bench').outerHTML=bench();window.scrollTo(0,y);
 const el=studio.querySelector('[data-act="'+focus+'"]');if(el){
  el.focus({preventScroll:true});
  const rect=el.getBoundingClientRect();
  if(rect.top<0||rect.bottom>innerHeight)el.scrollIntoView({block:'center'})
 }
}
document.addEventListener('click',e=>{
 const nav=e.target.closest('[data-route]');if(nav){if(nav.dataset.route==='demo'){caseID=0;source=0;point=7}visit(nav.dataset.route);return}
 const anchor=e.target.closest('a[href^="#/"]');if(anchor){if(route&&anchor.hash==='#/'&&anchor.matches('.logo,.billDestinations a')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){resume=0;pendingJump=''}
 if(modal.open)modal.close();if(anchor.hash===location.hash){e.preventDefault();display()}return}
 const control=e.target.closest('[data-act]');if(!control)return;
 const act=control.dataset.act,n=Number(act.slice(-1));
 if(act.startsWith('case')){caseID=n;source=0;point=7;updateBench(act)}
 else if(act.startsWith('source')){source=n;updateBench(act)}
 else if(act.startsWith('station')||act.startsWith('folder')||act.startsWith('lamp')){
  if(act.startsWith('station'))station=n;else if(act.startsWith('lamp'))featureLamp=n;else folderTab=n;
  if(featurePlayer){featurePlayer.feedback(false);return}
  studio.querySelector('.object').innerHTML=heroObject(paths.indexOf(route));studio.querySelector('[data-act="'+act+'"]').focus({preventScroll:true})
 }
 else if(act==='expand'){source=0;photoOpen=true;decide(1);count('photo_revealed');updateBench(innerWidth<980?'source0':'review');
 if(innerWidth<980)studio.querySelector('.evidence').scrollIntoView({block:'start'});if(motion)studio.querySelector('.tagged').animate([{transform:'rotate(-6deg) translate(-57%,5%) scale(1.67)'},{transform:'rotate(-5deg) scale(.92)'}],{duration:510,easing:'cubic-bezier(.2,.75,.25,1)'})}
 else if(act==='review'||act==='unresolved'){stamp(caseID,act==='review'?'Reviewed':'Unresolved');if(!caseID&&act==='review')decide(2);updateBench('export')}
 else if(act==='export'){exportRecord();updateBench('export')}
 else if(act==='change'){stamp(caseID,'Pending');if(!caseID&&review===2)decide(1);updateBench(caseID?'unresolved':review?'review':'expand')}
 else if(act==='restart')siteMenu('restart');
 else if(act==='clear'){modal.close();resetCase(caseID);if(!caseID){decide(0);photoOpen=false}source=0;point=7;updateBench('restart')}
 else if(act==='save')capture('SpanReady-'+route+'-draft.json',JSON.stringify(draft,null,2),'application/json');
 else if(act==='edit'){const form=$('request');form.hidden=false;$('draftReady').remove();form.querySelector('input').focus()}
 else if(act==='score'){
  const inputs=all('.matrix input');if(inputs.some(el=>!el.reportValidity()))return;
  const lines=['Proposed pilot scope,20 hold points,2 projects','Measure,Current process,SpanReady',...all('.matrix span').map((el,i)=>el.textContent+','+inputs[i*2].value+','+inputs[i*2+1].value)];
  capture('SpanReady-scorecard.csv',lines.join('\r\n'),'text/csv');$('scored').textContent='Scorecard prepared. Empty cells represent unmeasured values.';count('scorecard_prepared')
 }
 else if(act==='events')$('eventList').innerHTML=Object.entries(events).map(([k,v])=>field(k.replaceAll('_',' '),v)).join('')||'<p>No events yet.</p>'
});
document.addEventListener('input',e=>{
 if(e.target.matches('.scrub')){
 point=+e.target.value;if(featurePlayer){featurePlayer.feedback(false);return}let i=route==='demo'?caseID:0;e.target.previousElementSibling.outerHTML=trace(i,false);e.target.setAttribute('aria-valuetext',stampAt(cases[i],point)+' at '+values[i][point]+' millimetres')
 }
});
document.addEventListener('submit',e=>{
 if(e.target.id!=='request')return;e.preventDefault();const f=e.target,d=new FormData(f),records=d.getAll('record');
 if(route==='pilot'&&!records.length){$('invalid').textContent='Select at least one record type.';f.querySelector('[name=record]').focus();return}
 draft={type:'Local '+route+' draft',sent:false,organization:d.get('organization'),email:d.get('email'),role:d.get('role'),message:d.get('message')||undefined,availableRecords:records,followUp:d.has('permission')};
 f.hidden=true;f.insertAdjacentHTML('afterend','<div id="draftReady" class="intake" tabindex="-1" role="status">'+houseStamp('Saved in this tab')+'<h2 class="subheading">Draft ready</h2><p>No message has been sent. Download your draft or edit the details.</p>'+button('save',icon('export')+' Download draft','btn primary')+button('edit','Edit details','textBtn')+'</div>');$('draftReady').focus();count(route+'_draft_prepared')
});
history.scrollRestoration='manual';addEventListener('hashchange',display);if(location.hash)display()
