'use strict';
const $=id=>document.getElementById(id), modal=$('portal'), R=KoaRoad, esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const B=(a,s,k='',cl='',attr='')=>`<button type="button" data-a="${a}" data-k="${esc(k)}" class="${cl}" ${attr}>${s}</button>`;
const label=id=>ORGO.find(x=>x[0]===id)?.[1]||id;
const iconName=k=>({today:'calendar',workrooms:'grid',team:'team',situation:'layer','my-work':'work',people:'team',notifications:'flag',settings:'mask',audit:'file','My street':'pin',Decisions:'check',Notices:'file',Feedback:'flag'})[k]||'folder';
const measure=(n,p)=>R.resolve(p,n,state.product,state.expand,ORGO.map(t=>t[0]));
const chooser=(on,a,c,d)=>`<div class="segment">${B(a,c,'0',!on?'on':'','aria-pressed="'+!on+'"')}${B(a,d,'1',on?'on':'','aria-pressed="'+on+'"')}</div>`;
const brand=()=>B('worm',`<img src="${LOGO}" alt="">${state.product}${icon('down')}`,'','brand','aria-label="Wormhole · '+state.product+' · Open application navigation" aria-haspopup="dialog"');
let state={n:2,person:'nadia',product:'Orgo',expand:false,tab:'Overview'},g,trail=[],answer=[false,false],draft='',tipTimer,returnTo,allSearch=false,selectedCase=0,selectedActor='',cases=[...WORKSHOPS];
const checks=[
 ['The inspection refers to revision P2.','The corrected record resolves issue R4.','Send findings to Joëlle','The city must decide whether to authorize reopening.'],
 ['The city decision covers Sector A.','The crew will confirm access on site.','Forward to Nadia','Approval alone does not establish when traffic resumed.'],
 ['Vehicles can pass through Sector A.','The pedestrian route remains accessible.','Send to Joëlle','Record the crew’s observation at 15:42. The city will update the public notice.'],
 ['The observation covers Sector A only.','The notice distinguishes 15:42 from 15:45.','Publish notice S17','Check the public wording against the observation. Staff notes stay in Orgo.'],
 ['The notice covers my block.','The access on site matches the notice.','Confirm delivery access','Check the notice before arranging the return of the delivery truck.']
];
const publicLine=()=>state.n>=4?'Sector A reopened to vehicles at 15:42. Pedestrian access was maintained.':'Sector A remains closed to vehicles. Pedestrian access is maintained. Next update by 16:00.';
function message(s){clearTimeout(tipTimer);$('toast').textContent=s;tipTimer=setTimeout(()=>$('toast').textContent='',3300)}
function close(){if(modal.open)modal.close();modal.replaceChildren();if(returnTo?.isConnected)returnTo.focus();returnTo=null}
function dialog(title,body,type='',focus=''){
 if(!modal.open)returnTo=document.activeElement;
 modal.className=type;
 const rings=type==='worm'?`<svg class="rings" width="305" height="260" viewBox="0 0 305 260" aria-hidden="true">${Array.from({length:18},(_,i)=>`<ellipse cx="${112+i*2}" cy="130" rx="${10+8*i}" ry="${5+5*i}" fill="none" stroke="#b0ddbc" stroke-width="1"/>`).join('')}</svg>`:'';
 modal.innerHTML=`<div class="line ${type==='worm'?'banner':'dialoghead'}">${rings}<div>${rings?'<div class="eyebrow">kOA · '+state.product+'</div>':''}<h2 id="heading">${title}</h2></div>${B('close',icon('x'),'','','aria-label="Close dialog"')}</div><div class="dialogbody">${body}</div>`;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;if(focus)$(focus).focus()
}
function homeNav(){return state.product==='Orgo'?'Workrooms':state.product==='Konnaxion'?'My street':'Reference'}
function navigation(){
 return g.nav.visible.map(k=>B('section',icon(iconName(k))+label(k),k,homeNav()===label(k)?'menuitem selected':'menuitem')).join('')
}
function stepCard(){
 const {n,person,product}=state,stage=R.stages[n];
 if(g.ref)return `<div class="card work"><div class="eyebrow">Design reference</div><h2>Full Control Panel</h2><p>Compare the complete navigation and tab order with a working role. This design view cannot act on the case.</p>${B('profiles','Choose a working role '+icon('arrow'),'','secondary wide')}</div>`;
 const head=`<div class="line"><span class="eyebrow">${person==='mireille'?'My delivery':'My next action'}</span><span class="tag">${person==='mireille'?'S17':stage[2]}</span></div>`;
 if(n===5)return `<div class="card work">${head}<h2>Access verified</h2><p>The shopkeeper checked both the public notice and the street. The delivery can be arranged.</p>${B('reset','Run the full workshop again','','secondary')}</div>`;
 if(!g.owner){
   let m=person==='mireille'?'Check this notice again after the city posts an update.':R.names[g.actor][0]+' · '+stage[3]+'. Your current work is up to date.';
   return `<div class="card work">${head}<h2>${person==='mireille'?'Wait for the update':'Handoff pending'}</h2><p>${m}</p>${person==='mireille'?B('report','Report a discrepancy','','secondary'):B('profiles','View the next role '+icon('arrow'),'','secondary')}</div>`;
 }
 if(!g.canAct)return `<div class="card work">${head}<h2>${stage[3]}</h2><p>Continue in ${g.destination}. Your draft will be waiting there.</p>${B('travel','Return to '+g.destination+icon('arrow'),g.destination,'primary wide')}</div>`;
 const c=checks[n];
 return `<div class="card work">${head}<h2>${stage[3]}</h2><p>${c[3]}</p>
 ${n===3?'<div class="info">Proposed notice S17 · 15:45<br>Sector A reopened to vehicles at 15:42. Pedestrian access was maintained.</div>':''}
 ${c.slice(0,2).map((s,i)=>`<label class="check"><input type="checkbox" data-proof="${i}" ${answer[i]?'checked':''}>${s}</label>`).join('')}
 ${g.fields.visible.includes('Private working note')?`<label class="note">Private working note · stays in Orgo<textarea id="draft" rows="2" maxlength="220" placeholder="Add a note for yourself…">${esc(draft)}</textarea></label>`:''}
 ${g.fields.visible.includes('Case reference')?'<label class="note">Case reference<input class="wide" readonly value="'+(product==='Orgo'?'CH17 · Sector A · P2':'D17 · Sector A · S17')+'"></label>':''}
 ${B('finish',c[2]+icon('arrow'),'','primary wide','id="finish"'+(answer.every(Boolean)?'':' disabled'))}
 <div id="whatsleft" class="clue" aria-live="polite">${readiness()}</div>${g.fields.visible.includes('Clear my checks')?B('clearChecks',icon('reset')+'Clear my checks','','wide split'):''}${n===4?B('report','Report a discrepancy','','wide split'):''}</div>`
}
function readiness(){const m=answer.filter(x=>!x).length;return m?(m===2?'Confirm both items to continue.':'One confirmation remaining.'):'Ready to record in this simulation.'}
function records(){
 const {n}=state, info={
 public:['Public notice S17',publicLine(),n>=4?'15:45':'15:00','flag'],
 inspection:['Inspection · R4',n===0?'P2 evidence ready for review':'Cleared against P2',n===0?'Pending':'15:20','file'],
 authorization:['City authorization',n>=2?'Issued for Sector A only.':'Waiting for the city decision.',n>=2?'15:30':'Pending','check'],
 observation:['Site observation',n>=3?'Vehicle and pedestrian access confirmed.':'Confirmation from the crew is due.',n>=3?'15:42':'Pending','pin'],
 revision:['Road plan','P2 replaces P1 for Sector A.','P2','layer'],
 team:['Site team','Site supervisor and field crew.','Sector A','team'],
 coordination:['Notice review',n>=4?'Public wording checked.':'Check the time and the limits of the observation.',n>=4?'Sent':'Draft','file'],
 history:['Case history','The last accepted event remains available for review.',n===0?'Start':R.stages[n-1][4],'clock'],
 delivery:['Delivery window',n>=4?'Compare the notice with the access outside the shop.':'The truck must wait for confirmed vehicle access.','S17','work']
 };
 const keys=g.slots.visible.filter(k=>info[k]);
 return `<div class="card">${keys.map(k=>{const [a,b,c,i]=info[k];return `<div class="record" data-slot="${k}"><span class="stamp">${icon(i)}</span><div><b>${a}</b><small>${b}</small></div><span class="time">${c}</span></div>`}).join('')}</div>`
}
function mapCard(){return `<div class="card"><div class="line cardtop"><h3>Access map</h3><div class="row small">${icon('pin')} Sector A</div></div><div class="map">${drawing(state.n>=4)}</div><div class="row mapfoot"><span class="row"><i class="stroke"></i> Road segment</span><span class="row"><i class="stroke walk"></i> Pedestrian route</span></div></div>`}
function reference(){
 const names={Kristal:['Road plan P2','Sector A is the only section covered by this revision. Compare the plan with the version cited in the field record.'],Kor:['Personal reminders','Check the next public update for Maple Street. This reminder contains no internal notes.'],EkoH:['Credential reference','This preview contains no records of individual qualifications.']};
 const v=names[state.product];
 return `<div class="card pad stack"><div class="eyebrow">Reference view · ${state.product}</div><h2>${v[0]}</h2><p>${v[1]}</p><div>${B('travel','Return to '+g.home+icon('arrow'),g.home,'secondary')}</div></div>`;
}
function lens(){
 let k=state.tab;
 if(k==='Actions')return `<div style="max-width:550px">${stepCard()}</div>`;
 if(k==='Plan')return `<div style="max-width:760px">${mapCard()}<div class="card pad"><h3>Revision P2</h3><p>The revision applies to Sector A. Use the current plan when checking work on site.</p></div></div>`;
 if(k==='People')return '<div class="card pad stack"><h3>Participants</h3><p>Nadia · Site supervisor</p><p>Luc · Site inspector</p><p>Joëlle · City coordinator</p></div>';
 if(k==='Timeline')return `<div class="card">${R.stages.slice(0,state.n+1).map(([p,a,s,t,d],i)=>`<div class="record"><span class="stamp">${icon(i===state.n?'clock':'check')}</span><div><b>${t}</b><small>${R.names[p][0]} · ${a} · ${s}</small></div>${d}</div>`).join('')}</div>`;
 const messages={Evidence:'Check the accepted records before handing off the work.',Decisions:'The city authorizes reopening. A separate observation confirms when access resumes.',Review:'Resolve the inspection against the applicable revision before asking the city to decide.'};
 return `<div class="card pad stack"><h3>${k}</h3><p>${messages[k]}</p></div>${records()}`
}
function render(){
 g=measure(state.n,state.person);state.product=g.product;
 if(!g.lenses.visible.includes(state.tab))state.tab='Overview';
 const {person,product,n,expand}=state,me=R.names[person],citizen=person==='mireille',civic=product==='Konnaxion',map=g.slots.visible.includes('map');
 const tabs=g.lenses.visible,heading=citizen?'My street · S17':civic?'Civic update · S17':'Workroom · CH17';
 const open=n>=4, status=open?'Public notice updated':n===3&&!citizen?'Notice pending':'Notice · Closed to vehicles';
 const bar=`<aside class="sidebar">${brand()}${B('worm','Open Wormhole <kbd>Ctrl K</kbd>','','jump')}<div class="group">${product}</div>${navigation()}<div class="push"></div><div class="sidefoot"><div style="padding:10px"><div class="eyebrow">${expand?'All allowed':'Workflow view'}</div><small>${g.nav.visible.length} of ${g.nav.visible.length+g.nav.hidden.length} sections in view</small></div>${B('why',icon('mask')+'Inspect visibility')}</div></aside>`;
 const crumb=`<div class="crumb row">${product}${icon('right')}<b>${homeNav()}</b></div>`;
 const control=chooser(expand,'mode',icon('focus')+'Workflow','All allowed');
 const top=`<div class="top"><div class="mobile row">${brand()}${B('nav',icon('menu'),'','','aria-label="Sections"')}</div>${crumb}<div class="row">${control}${B('why',icon('mask'),'','hide-phone','title="Inspect visibility" aria-label="Inspect visibility"')}</div></div>`;
 const tabbar=tabs.length?`<nav class="tabs">${tabs.map(t=>B('tab',t,t,t===state.tab?'active':'',t===state.tab?'aria-current="page"':'')).join('')}</nav>`:'<div class="split"></div>';
 const panel=state.tab==='Overview'?`<section class="cols"><div>${mapCard()}${records()}</div>${stepCard()}</section>`:lens();
 const content=map?`<div class="eyebrow">${heading}</div><div class="title main-title"><h1>Maple Street</h1><span class="status ${open?'':'amber'}">${status}</span></div>
 <p class="subline">${citizen?'Sector A · Delivery access and public updates':civic?'Sector A · Public information and city decisions':'Sector A · Street resurfacing and reopening'}</p>${tabbar}${panel}`:reference();
 const strip=`<div class="strip"><span class="eyebrow">Local simulation</span>${B('profiles',`<span class="avatar">${me[2]}</span> ${me[0]} <span class="hide-sm">· ${me[1]}</span>${icon('down')}`,'','person','aria-label="Preview as '+me[0]+'"')}<span class="sep"></span><small class="hide-sm">Step ${Math.min(5,n+1)} of 5</small><div class="push"></div>${B('why',icon('mask')+'<span class="hide-phone">Masks</span>','','','aria-label="See masks"')+B('catalog',icon('layer')+'<span class="hide-phone">Workflow library</span><span class="mini">Library</span>')+B('reset',icon('reset')+'<span class="hide-phone">Restart</span>','','','aria-label="Restart rehearsal"')}</div>`;
 $('shell').innerHTML=`<div class="grid">${bar}<div style="min-width:0">${top}<main class="wrap">${trail.length?B('back',icon('back')+'Back to '+trail.at(-1).product,'','back')+'<div style="height:13px"></div>':''}${content}</main></div></div>${strip}`
}

