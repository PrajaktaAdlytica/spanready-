// Routed editorial pages share product names and the workbench's fictional cases.
function useCasesPage(){
 const roles=['Temporary works','Instrumentation','Project assurance','Asset ownership'];
 const titles=['Which bearing does J04 refer to?', 'Does this reading belong to Span 07?', 'Can the reviewer close the gap?', 'What should travel with the record?'];
 const copy=[
  'The field team calls the station J04. Drawing BR-17, revision C, calls the bearing B04. Record the pairing against the approved revision so both teams can find it.',
  'The signed sheet names Span 07. The station photo taken at 10:02:14 reads S08–J04. Flag CH-04 for an engineer to check before linking the trace to B04.',
  'In a second case, the photo shows J02 but the span is unreadable. Keep HP-22 open and ask the assigned reviewer for an uncropped photo or a separate station record.',
  'For HP-17, the engineer has reviewed the discrepancy. The hold point remains open. Include the source references, reviewer history and outstanding question in the owner’s pack.'
 ];
 return `<main class="edition useEdition">
 <section class="opening"><div class="bound spread">
 <div class="openingCopy"><div class="kicker">Use cases</div><h1>One reading.<br>Four roles.</h1>
 <p>Follow a bridge lift reading from the bearing drawing to the owner’s handover pack. See who checks the evidence at each step.</p>
 <div class="cluster"><button class="btn gold" data-find="rolesView">Explore by role ${icon('down')}</button>${link('demo','Try the demo '+icon('arrow'),'textBtn')}</div></div>
 <figure class="dossier" aria-label="Simulated case HP-17. The drawing names Span 07, but the station tag reads S08–J04.">
 <div class="blueLeaf" aria-hidden="true">${drawing(cases[0])}<span>HP-17 &nbsp; / &nbsp; BEARING REGISTER</span></div>
 <div class="proofPhoto"><img alt="Station tag S08–J04" src="@@FRAME3@@"><svg viewBox="0 0 500 300" aria-hidden="true"><path d="M151 94C38 80 15 170 76 207S223 209 224 148C223 92 146 66 81 95S27 204 109 221" fill="none" stroke="#bc391c" stroke-width="5" stroke-linecap="round"/></svg><div><span>IMG_004</span><span>10:02:14</span></div><i></i></div>
 <figcaption>HP-17 &nbsp; / &nbsp; Simulated data</figcaption></figure></div></section>
 <section class="bound casesView" id="rolesView" tabindex="-1" aria-label="Use cases by role">
 <div class="roleSwitch" role="tablist" aria-label="Choose your role">${roles.map((r,i)=>`<button id="role${i}" role="tab" aria-selected="${i===0}" aria-controls="file${i}" tabindex="${i===0?0:-1}"><span>0${i+1}</span>${r}</button>`).join('')}</div>
 ${offers.map((a,i)=>`<div role="tabpanel" class="fileView" id="file${i}" aria-labelledby="role${i}" ${i?'hidden':''}>
 <div><div class="kicker">${a[2]}</div><h2>${titles[i]}</h2><p>${copy[i]}</p><div class="outcome"><b>Review output</b> ${a[6]}</div>
 ${link(paths[i],'Explore '+products[i][0]+' '+icon('arrow'),'btn primary')}</div>
 <figure><figcaption><span>${products[i][0]}</span> ${i===2?'HP-22':'HP-17'}</figcaption><img src="${stills[i]}" alt="${stillDesc[i]}"><small>${mark}</small></figure>
 </div>`).join('')}</section>
 <aside class="bound marginNote"><p>Qualified engineers decide whether to release a hold point. SpanReady only helps review the evidence.</p>${link('pricing','See pricing '+icon('arrow'),'textBtn')}</aside>
 </main>`
}
function pricingPage(){
 const questions=[
 ['How is the pilot fee determined?', 'We agree on record formats, access permissions, the work needed to match labels and the reviewer’s availability. The fee is quoted for that scope before the evaluation starts.'],
 ['Which records do we need?', 'Choose 20 completed hold points across two projects. Gather approved drawings, tagged station photos, instrument exports and signed field records. Confirm who can share, review and export the sample.'],
 ['How do we measure the result?', 'Run the same cases through your current process and SpanReady. Compare incorrect links, missed mismatches, false flags and preparation time against the signed records. Set acceptable error levels with your reviewer first.'],
 ['What does the annual figure cover?', 'US$60,000 is a proposed yearly software price. The billing unit, modules, implementation work and renewal terms still need agreement. The pilot has its own quote.'],
 ['Can SpanReady release a hold point?', 'No. A qualified engineer decides what the records support. SpanReady does not direct a lift or authorize work.']
 ];
 return `<main class="edition priceEdition">
 <section class="opening"><div class="bound spread">
 <div class="openingCopy"><div class="kicker">Pricing</div><h1>Start with a<br>paid pilot.</h1>
 <p>Test Channel Reconciliation against signed records from two projects. We’ll quote the pilot once we agree on the scope.</p>
 <div class="cluster">${link('pilot','Request a paid pilot '+icon('arrow'),'btn gold')}<button class="textBtn" data-find="termsView">Compare costs ${icon('down')}</button></div></div>
 <div class="tickets" aria-label="Proposed annual software price"><div class="spareSlip" aria-hidden="true"></div>
 <div class="ticketFace"><div class="ticketPrint">
 <div class="ticketBrand" role="img" aria-label="SpanReady">${houseSignature()}</div>
 <div class="ticketType">Annual software</div>
 <div class="ticketPrice"><span>US$</span>60,000</div>
 <div class="ticketBasis">Proposed price per year</div>
 <div class="ticketTerms">Paid pilot quoted separately</div></div>
 <div class="ticketStub" aria-hidden="true"><span>SR &nbsp;•&nbsp; 0017</span><i></i><span>ANNUAL</span></div></div></div></div></section>
 <section class="bound priceTable" id="termsView" tabindex="-1"><div class="kicker">Evaluation and rollout</div><h2>Two separate decisions.</h2>
 <div class="termsGrid">
 <article><span>01 &nbsp; / &nbsp; Paid pilot</span><h3>Quoted by scope</h3><p>Review 20 completed hold points with a named engineer. Compare channel matches and preparation time against your current process.</p>${link('pilot','View the pilot scorecard '+icon('arrow'),'textBtn scoreLink')}</article>
 <article><span>02 &nbsp; / &nbsp; Annual software</span><h3>US$60,000 <em>/ year</em></h3><p>This is a proposed price. After the pilot, use the results to decide which teams and products to include. Billing, setup and renewal terms are still open.</p>${link('contact','Discuss your requirements '+icon('arrow'),'textBtn')}</article></div></section>
 <section class="bound queries"><h2>Pilot questions</h2><div>${questions.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section></main>`
}
function switchRole(tab){
 const group=tab.parentElement;
 for(const el of group.children){
  const current=el===tab;
  el.setAttribute('aria-selected',String(current));el.tabIndex=current?0:-1;
  document.getElementById(el.getAttribute('aria-controls')).hidden=!current
 }
 tab.focus({preventScroll:true})
}
document.addEventListener('keydown',e=>{
 const tab=e.target.closest('.roleSwitch [role=tab]');if(!tab)return;
 const tabs=[...tab.parentElement.children],i=tabs.indexOf(tab);
 const n={ArrowLeft:i+3,ArrowRight:i+1,Home:0,End:3}[e.key];
 if(n!==undefined){e.preventDefault();switchRole(tabs[n%4])}
});
document.addEventListener('click',e=>{
 const tab=e.target.closest('.roleSwitch [role=tab]');
 if(tab)switchRole(tab);
 const target=e.target.closest('[data-find]');
 if(target){
  const part=document.getElementById(target.dataset.find);
  part.focus({preventScroll:true});part.scrollIntoView({behavior:motion?'smooth':'instant'})
 }
 if(e.target.closest('.scoreLink')&&!e.ctrlKey&&!e.metaKey){
  e.preventDefault();
  window.addEventListener('hashchange',()=>{
   const score=studio.querySelector('.score');if(score){score.tabIndex=-1;score.focus({preventScroll:true});score.scrollIntoView()}
  },{once:true});
  visit('pilot');
 }
});
