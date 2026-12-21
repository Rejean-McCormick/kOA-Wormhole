function item(a,k,mark,t,s,tip='',selected=false){
 return B(a,mark+'<span><b>'+esc(t)+'</b><small>'+esc(s)+'</small></span>'+(tip?'<span class="tip tag">'+esc(tip)+'</span>':'')+icon('right'),k,'menuitem'+(selected?' selected':''))
}
function appTile(product){
 const help={Orgo:'Workrooms · Maple Street',Konnaxion:state.person==='joelle'&&state.n===1?'Decisions · D17':'My street · Notice S17',Kristal:'Plans · Revision P2',Kor:'Personal reminders',EkoH:'Credential reference'};
 const hint=product===state.product?'Here':g.owner&&product===g.destination?'Next':g.apps.hidden.includes(product)?'Extra':'';
 return item('travel',product,'<span class="appmark '+product+'">'+product[0]+'</span>',product,help[product],hint,product===state.product)
}
function worm(){
 allSearch=state.expand;
 dialog('Wormhole',`<label class="field">${icon('search')}<input id="search" autocomplete="off" aria-label="Find an allowed destination" placeholder="Find an app or work area…"></label>
 <div class="line split">${chooser(allSearch,'scope','For this step','All allowed')}<small class="hide-phone">Maple Street · A</small></div><div id="results"></div>`,'worm','search');results()
}
function results(){
 const q=$('search').value.trim().toLowerCase();
 const full=R.resolve(state.person,state.n,state.product,true,ORGO.map(s=>s[0]));
 const focus=R.resolve(state.person,state.n,g.home,false,ORGO.map(s=>s[0]));
 const items=(q||allSearch?full:focus).apps.visible;
 const terms={Orgo:'workrooms maple street',Konnaxion:'street notice s17 decision',Kor:'reminder',Kristal:'plan p2',EkoH:'credential'};
 const list=items.filter(k=>(k+' '+terms[k]).toLowerCase().includes(q));
 const sections=q?full.nav.visible.filter(k=>label(k).toLowerCase().includes(q)):[];
 $('results').innerHTML=`<div class="group">Applications</div>${list.map(appTile).join('')}
 ${sections.length?'<div class="group">In '+state.product+'</div>'+sections.map(k=>B('section',icon(iconName(k))+label(k),k,'menuitem')).join(''):''}
 ${list.length||sections.length?'':'<p class="info">No matching destination in this view.</p>'}
 ${!q?'<div class="group">Shortcuts</div>'+B('home',icon('home')+state.product+' home','','menuitem')+(trail.length?B('back',icon('back')+'Back to '+trail.at(-1).product,'','menuitem'):''):''}
 <div class="info split">Your work stays in its original application. Search includes permitted destinations outside the current step.</div>`
}
function travel(product){
 const full=R.resolve(state.person,state.n,state.product,true,ORGO.map(s=>s[0]));
 if(!full.apps.visible.includes(product))return;
 if(product!==state.product){trail.push({...state,scroll:window.scrollY});if(trail.length>18)trail.shift()}
 const next=R.resolve(state.person,state.n,product,false,ORGO.map(s=>s[0]));
 state.product=product;state.tab='Overview';state.expand=!next.apps.visible.includes(product);
 close();render();window.scrollTo(0,0)
}
function people(){
 dialog('Preview a role',`<div class="info">Simulation controls only. Switch perspectives on the same case. No action is recorded until both checks are confirmed.</div><div class="group">Maple Street</div>`+Object.entries(R.names).map(([p,[name,desc,i]])=>item('person',p,'<span class="avatar">'+i+'</span>',name,desc,p===g.actor&&state.n!==5?'Next turn':'',p===state.person)).join(''))
}
function who(p){
 if(!Object.hasOwn(R.names,p))return;
 state={person:p,n:state.n,product:R.resolve(p,state.n,'',false,ORGO.map(s=>s[0])).home,tab:'Overview',expand:false};trail=[];close();render();window.scrollTo(0,0)
}
function why(){
 const focused=R.resolve(state.person,state.n,state.product,false,ORGO.map(s=>s[0]));
 const labels={apps:'Applications',nav:'Sections',lenses:'Workroom tabs',slots:'Panels',fields:'Fields and actions'};
 const grid=Object.keys(labels).map(k=>{
   const v=focused[k];if(!v.visible.length&&!v.hidden.length)return '';
   return `<div class="tile"><div class="line"><h3>${labels[k]}</h3><b>${v.visible.length} / ${v.hidden.length+v.visible.length}</b></div>
   <small>For this step</small><p>${v.visible.map(label).join(' · ')}</p>${v.hidden.length?'<small class="split">Other permitted items</small><p>'+v.hidden.map(label).join(' · ')+'</p>':''}</div>`
 }).join('');
 dialog('Visibility for '+esc(R.names[state.person][0]),`<div class="stack"><p>${focused.product} · ${esc(R.names[state.person][1])}. Counts compare the current task with everything this profile may use.</p>${grid}
 <div class="info">The same controls stay in the same order. Expanding a view gives no extra authority. Only the assigned person in the destination application can complete the next step.</div>
 <div class="actions">${B('mode',state.expand?'Apply workflow mask':'Show all allowed',state.expand?'0':'1','primary')+B('profiles','Preview another role','','secondary')}</div></div>`)
}
function section(k){
 const full=R.resolve(state.person,state.n,state.product,true,ORGO.map(s=>s[0]));
 if(!full.nav.visible.includes(k))return;
 if(!g.nav.visible.includes(k)){state.expand=true;render()}
 if(label(k)===homeNav()){close();state.tab='Overview';render();return}
 const extra=ORGO.find(t=>t[0]===k)?.[3]||{Notices:publicLine(),Feedback:'Send a private report about the conditions outside your shop.',Decisions:'D17 covers Sector A. The current public status is shown separately.',Activity:'Public changes for this street are grouped by date.'}[k]||'Open the current work area.';
 dialog(esc(label(k)),`<div class="stack"><div class="eyebrow">${state.product} · Section preview</div><p>${esc(extra)}</p><div class="info">${state.person==='mireille'?publicLine():'Maple Street · '+(g.owner?R.stages[state.n][3]:'No pending action assigned in this section.')}</div><div class="actions">${k==='Feedback'?B('report','Private feedback','','secondary'):''}${B('travel','Open '+homeNav(),state.product,'primary')}</div></div>`)
}
function finish(){
 let next;
 try{next=R.advance(state,answer)}catch{message('The assigned role must confirm both items.');return}
 const last=state.n;state.n=next;draft='';answer=[false,false];trail=[];state.tab='Overview';state.expand=false;render();
 if(next===5){message('Rehearsal complete. No live record was changed.');return}
 const [p,app,,title]=R.stages[next];
 const copy=['The inspection was cleared. The city decision is now available for the coordinator to relay.','Nadia needs to check physical access. The public notice still says closed.','The crew confirmed access at 15:42. Joëlle can now publish the notice. The private note stayed in Orgo.','Notice S17 was published at 15:45. The shopkeeper can check the street.'][last];
 dialog('Handoff recorded',`<div class="stack"><p>${copy}</p><div class="info"><b>${R.names[p][0]} · ${app}</b><br>${title}</div><div class="actions">${B('person','Continue as '+R.names[p][0]+icon('arrow'),p,'primary')+B('close','Stay here','','secondary')}</div></div>`)
}
function library(){
 const current=cases[selectedCase], actors=KoaCatalog.summary([current]);
 const options=(a,id,v)=>a.map((t,i)=>`<option value="${i}" ${i===v?'selected':''}>${esc(t[id])}</option>`).join('');
 dialog('Workflow library',`<div class="stack">
 <p>Explore proposed destinations for 170 decisions across 14 workshops. Open Controls for suggested fields and actions. The interactive pilot follows the last handoffs on Maple Street.</p>
 <div class="actions"><select id="case" aria-label="Workshop" style="flex:2 1 300px">${options(cases,'title',selectedCase)}</select><select style="flex:1 1 200px" id="actor" aria-label="Actor"><option value="">All participants</option>${actors.map(a=>`<option value="${esc(a.actor)}" ${a.actor===selectedActor?'selected':''}>${esc(a.actor)} · ${esc(a.role)}</option>`).join('')}</select></div>
 <div class="line"><div class="eyebrow">${esc(current.id)}</div><span class="tag">${actors.length} participants</span></div>
 <div>${current.steps.filter(s=>!selectedActor||s.actor===selectedActor).map(s=>`<div class="resultrow"><b class="badge">${s.id}</b><div><b>${esc(s.actor)}</b><small>${esc(s.role)}</small></div><div><b>${esc(s.app)}</b><small>${esc(s.area)}${s.before?' · before '+s.before:''}</small></div><div><small>${s.support.length?'Also '+esc(s.support.join(', ')):s.unmapped?'Check source':'One app'}</small><details><summary>Controls</summary><small>${s.proposal.controls.join(' · ')}<br>${s.proposal.after===null?'Review prerequisites':s.proposal.after.length?'After '+s.proposal.after.join(', '):'Entry step'}</small></details></div></div>`).join('')}</div>
 <div class="info">Design references only. A proposed application never grants access. Import up to 100 original W001–W100 JSON files from data/roles. They stay in this browser tab. Importing again replaces only the imported set.</div>
 <div class="actions">${B('import','Import role files','','secondary')+B('export',icon('save')+'Export all mappings','','secondary')+B('reset','Try Maple Street','','primary')}</div>
 <div id="feedback" role="status" class="small">${cases.length-14} role files loaded</div></div>`,'large')
}
function download(){
 const blob=new Blob([JSON.stringify({type:'Workflow destination proposals',cases,people:KoaCatalog.summary(cases)},null,2)],{type:'application/json'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='kOA-destination-proposals.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
$('files').onchange=async e=>{
 const fs=[...e.target.files];e.target.value='';
 if(!fs.length)return;
 try{
  if(fs.length>100||fs.some(f=>f.size>65536||!f.name.toLowerCase().endsWith('.json')))throw Error('Choose up to 100 JSON files of 64 KB or less.');
  const raw=await Promise.all(fs.map(async f=>JSON.parse(await f.text())));
  const imported=KoaSuggestions.imported(KoaCatalog.fromRoleFiles(raw),raw);
  cases=WORKSHOPS.concat(imported);selectedCase=WORKSHOPS.length;selectedActor='';library()
 }catch(err){if($('feedback'))$('feedback').textContent='Import cancelled. Check the role files. '+err.message.slice(0,140)}
};
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-a]');if(!b)return;const {a,k}=b.dataset;
 switch(a){
 case 'worm':return worm();
 case 'scope':allSearch=k==='1';b.parentNode.querySelectorAll('button').forEach(t=>{t.classList.toggle('on',t===b);t.setAttribute('aria-pressed',String(b===t))});return results();
 case 'nav':return dialog('Sections',navigation()+B('worm','Open Wormhole','','secondary wide'));
 case 'section':return section(k);
 case 'home':return dialog(esc(state.product)+' home','<p>Choose an area to visit in this simulation.</p>'+navigation()+B('close',icon('back')+'Return to Maple Street','','secondary split'));
 case 'travel':return travel(k);
 case 'back':if(trail.length){const t=trail.pop();close();state=t;render();window.scrollTo(0,t.scroll||0)}return;
 case 'close':return close();
 case 'profiles':return people();
 case 'person':return who(k);
 case 'mode':close();state.expand=k==='1';render();return;
 case 'tab':if(g.lenses.visible.includes(k)){state.tab=k;render();document.querySelector('.tabs .active')?.focus({preventScroll:true})}return;
 case 'why':return why();
 case 'clearChecks':answer=[false,false];render();return;
 case 'finish':return finish();
 case 'catalog':return library();
 case 'import':return $('files').click();
 case 'export':return download();
 case 'report':return dialog('Private feedback',`<div class="stack"><p>This local rehearsal sends nothing outside the browser.</p><textarea aria-label="Observed discrepancy" maxlength="220" placeholder="Describe the access issue without naming anyone."></textarea>${B('feedback','Record a sample receipt','','primary')}</div>`);
 case 'feedback':close();return message('Sample receipt S17-R · No information sent.');
 case 'reset':return dialog('Restart Maple Street?',`<div class="stack"><p>Clear the current checks and private draft. Imported role files remain available in this tab.</p><div class="actions">${B('start','From inspection · Luc','0','primary')+B('start','From site check · Nadia','2','secondary')+B('close','Cancel')}</div></div>`);
 case 'start':state.n=k==='0'?0:2;draft='';answer=[false,false];return who(R.stages[state.n][0]);
 }
});
document.addEventListener('change',e=>{
 const t=e.target;
 if(t.dataset.proof!==undefined){answer[Number(t.dataset.proof)]=t.checked;$('finish').disabled=!answer.every(Boolean);$('whatsleft').textContent=readiness()}
 if(t.id==='case'){selectedCase=Number(t.value);selectedActor='';library();$('case').focus()}
 if(t.id==='actor'){selectedActor=t.value;library();$('actor').focus()}
});
document.addEventListener('input',e=>{if(e.target.id==='draft')draft=e.target.value;if(e.target.id==='search')results()});
document.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!modal.open)worm();else if(modal.classList.contains('worm'))close()}
 if(e.key==='Enter'&&e.target.id==='search'){e.preventDefault();$('results').querySelector('button')?.click()}
});
modal.addEventListener('cancel',e=>{e.preventDefault();close()});
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}});
render();

