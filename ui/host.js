/* Two separate trusted, pinned, local simulators. Keep each mounted for the current profile. */
const pilotTargets={Orgo:'Maple Street · CH17',Konnaxion:'Maple Street · S17',Kristal:'Maple Street · P2',Kor:'Maple Street · Reminders',EkoH:'Maple Street · Credentials'};
function embed(r){
 let host=$('embedded'),isPilot=r.type==='pilot',key=isPilot?'street':'studio';
 let f=document.getElementById(key);
 if(!$('embedbar'))host.innerHTML='<div id="embedbar" class="bar"></div>';
 $('embedbar').innerHTML=bar().replace('gutter','line wide').replace('class="line wide"','class="line" style="width:100%"');
 host.querySelectorAll('iframe').forEach(el=>el.hidden=el.id!==key);
 if(!f){
   f=document.createElement('iframe');f.id=key;f.title=isPilot?'Maple Street':'Workflow Studio';
   f.setAttribute('sandbox','allow-scripts allow-modals allow-downloads');
   let doc=new TextDecoder().decode(Uint8Array.from(atob(isPilot?PILOT:STUDIO),c=>c.charCodeAt(0)));
   const bridge=`<style>.brand,.sidebar .jump{display:none!important}.sidebar .group{margin-top:16px}</style><script>
     window.addEventListener('keydown',evt=>{if((evt.ctrlKey||evt.metaKey)&&evt.key.toLowerCase()==='k'){evt.preventDefault();evt.stopImmediatePropagation();parent.postMessage({kind:'openSelector'},'*')}},true);
     ${isPilot?`
     function announcePilot(){
       const a=R.resolve(state.person,state.n,state.product,true,ORGO.map(s=>s[0]));
       parent.postMessage({kind:'pilotLinks',now:state.product,allowed:a.apps.visible,focus:g.apps.visible},'*')
     }
     const originRender=render;render=function(){originRender();announcePilot()};announcePilot();
     worm=()=>{close();parent.postMessage({kind:'openSelector'},'*')};
     window.addEventListener('message',ev=>{
       if(ev.source===parent&&ev.data?.kind==='visit'&&!modal.open)travel(ev.data.key);
     });
     `:`
     function reportSelection(){
       if(mode!=='Studio'||!Object.hasOwn(F.cases,id))return;
       const step=F.cases[id].steps.some(s=>s.id===sel)?sel:null;
       parent.postMessage({kind:'studioPosition',caseId:id,step},'*')
     }
     document.addEventListener('click',()=>setTimeout(reportSelection,0));
     document.addEventListener('submit',()=>setTimeout(reportSelection,0));
     window.addEventListener('message',evt=>{
       if(evt.source!==parent||evt.data?.kind!=='goToCase')return;
       const {key,step}=evt.data;
       if(!Object.hasOwn(F.cases,key))return;
       const c=F.cases[key];if(step&&!c.steps.some(x=>x.id===step))return;
       if(modal.open){parent.postMessage({kind:'busy'},'*');reportSelection();return}
       mode='Studio';role='';use(get(key)||F.fresh(key),step||c.steps[0].id);
     });`}
   <\/script>`;
   f.srcdoc=doc.replace('</body>',()=>bridge+'</body>');
   f.addEventListener('load',()=>{f.dataset.ready='true';if(key==='studio'&&cur()?.codeRef)sendStep(cur())});
   host.appendChild(f);
 }
 f.hidden=false;
 if(!isPilot&&f.dataset.ready)sendStep(r)
}
function sendStep(r){
 if(lastLaunch===r.id)return;
 lastLaunch=r.id;
 $('studio')?.contentWindow.postMessage({kind:'goToCase',key:r.codeRef,step:r.step||null},'*')
}
window.addEventListener('message',ev=>{
 const f=[...$('embedded').querySelectorAll('iframe')].find(x=>x.contentWindow===ev.source);
 if(!f||f.hidden||$('embedded').hidden)return;
 if(ev.data?.kind==='openSelector')modal();
 if(f.id==='street'&&ev.data?.kind==='pilotLinks'){
   const ok=k=>Object.hasOwn(pilotTargets,k);
   pilotLinks={now:ev.data.now,allowed:ev.data.allowed.filter(ok),focus:ev.data.focus.filter(ok)};
   if(here==='pilot')$('logoText').textContent=pilotLinks.now;
 }
 if(f.id==='studio'&&ev.data?.kind==='studioPosition'&&cur().codeRef){
   const {caseId,step}=ev.data;
   const to='run/'+caseId+(step?'/'+step:'');
   if(read(to)?.codeRef===caseId&&here!==to){
    lastLaunch=to;here=to;
    document.querySelector('header .crumb .ell').textContent=caseId+(step?' · '+step:'');
    document.title='Wormhole · '+locLabel(cur());
   }
 }
 if(ev.data?.kind==='busy'){lastLaunch='';msg(t('Fermez le dialogue Studio puis réessayez.','Close the Studio dialog and retry.'))}
});
function local(r){
 let left='',right='',intro='',title=name(r),desc=pathOf(r);
 if(r.type==='lesson'){
   left=course(r);
   if(r.id===W.START)title=t('Sens et stratégies de la division','Understanding division');
   intro=profile==='child'?'':t(r.pack==='primaire-qc'?'Cours candidat · Aperçu':'Contenu non publié · Aperçu','Draft course · Preview');
 }else if(r.type==='world'){left=world(r);intro=t('Monde de simulation','Simulation world')}
 else if(r.type==='map'){left=mapView(r)}
 else if(r.type==='page'){
   left=`<div class="paper stack"><div class="eyebrow">${e(r.path)}</div><h2>${e(r.title)}</h2>
   <p>${t('Aperçu de la destination. Les cours et les inscriptions restent dans le site universitaire choisi.','Destination preview. Courses and enrolments remain on the selected university site.')}</p>${jumpList(find('',r.parent))}</div>`;
 }else{
   const ids=find('',r.id);left=`<div class="paper stack"><h2>${r.type==='school'?t('Cours','Courses'):r.type==='universe'?t('Mondes','Worlds'):t('Sur ce site','On this site')}</h2>
   ${r.type==='school'?'<p>'+t('Titres de travail provenant du programme. Publication non confirmée.','Draft titles from the course pack. Publication unconfirmed.')+'</p>':''}
   ${jumpList(ids.slice(0,6))}
   ${ids.length>6?B('browse',I('search')+t('Voir les '+ids.length+' destinations','Browse '+ids.length+' destinations'),r.id,'light'):''}</div>`;
 }
 right=adjacent(r)+details(r);
 return `${bar()}<div class="eyebrow">${e(desc)}</div><h1>${e(title)}</h1><div class="lead">${e(intro)}</div><div class="cols"><div class="stack">${left}</div><div class="stack">${right}</div></div>`;
}
function render(){
 const r=cur();if(!r)throw Error('Inactive destination');
 document.documentElement.lang=t('fr-CA','en-CA');
 const key=r.type==='pilot'?(pilotLinks?.now||'Orgo'):r.group==='school'?'Ékole':r.group==='campus'?({math:'UC Math',uckk:'UCKK',ucc:'UCC'})[r.site]:r.group==='map'?'kOA Graph':r.group==='lab'?'Studio':'Konnaxion';
 const label=r.type==='step'?r.codeRef+' · '+r.step:r.type==='studio'?r.codeRef+' · '+name(r):pathOf(r);
 $('header').innerHTML=`<div class="tools">${B('open','<img src="'+LOGO+'" alt=""><span id="logoText">'+e(key)+'</span>'+I('down'),'','','id="logo" aria-haspopup="dialog" aria-label="Wormhole" title="Wormhole · Ctrl K"')}<div class="crumb"><span class="ell">${e(label)}</span></div></div><div class="tools"><span class="small big">${t('Profil simulé','Demo profile')}</span><select id="profile" aria-label="${t('Profil simulé','Demo profile')}">${Object.entries(profiles).map(([k,v])=>'<option value="'+k+'" '+(k===profile?'selected':'')+'>'+t(...v)+'</option>').join('')}</select>${B('lang',t('EN','FR'),'','lang')}</div>`;
 const app=['studio','step','pilot'].includes(r.type);
 $('main').hidden=app;$('embedded').hidden=!app;
 $('main').innerHTML=app?'':local(r);if(app)embed(r);
 document.title='Wormhole · '+locLabel(r);
}
function promptReset(p){
 $('profile').value=profile;
 $('reset').innerHTML=`<div class="stack"><h2 id="restart">${t('Changer de profil simulé ?','Change the demo profile?')}</h2>
 <p>${t('Le changement efface les notes locales, la visite et les simulations en cours. Les épingles de chaque profil restent séparées.','This clears local notes, visit history and active simulations. Pins stay separate for each profile.')}</p>
 <div class="row">${B('apply',t('Changer de profil','Change profile'),p,'mainbtn')+B('cancel',t('Annuler','Cancel'),'','light')}</div></div>`;
 $('reset').showModal()
}
function up(){
 const r=read(scope);
 if(!scope)return close();
 if(scope==='*')return modal();
 if(r)return modal('',r.parent&&read(r.parent)?r.parent:r.group);
 modal('','*')
}
document.addEventListener('click',ev=>{
 const button=ev.target.closest('button[data-a]');if(!button)return;
 const {a,k}=button.dataset;
 switch(a){
  case 'open':return modal();
  case 'within':if(here==='pilot'&&pilotLinks?.allowed.includes(k)){close();$('street')?.contentWindow.postMessage({kind:'visit',key:k},'*')}return;
  case 'close':return close();
  case 'browse':return modal('',k);
  case 'root':return modal();
  case 'global':return modal(query);
  case 'up':return up();
  case 'clear':return modal('',scope);
  case 'more':{const y=$('items').scrollTop;limit+=35;results();$('items').scrollTop=y;return}
  case 'jump':if(k===trail.at(-1)?.id)return goBack();return go(k);
  case 'back':return goBack();
  case 'star':return savepin(k);
  case 'pins':return modal('','pinned');
  case 'divide':scratch[here]=scratch[here]===4?3:4;render();return;
  case 'lang':language=language==='fr'?'en':'fr';return render();
  case 'apply':$('reset').close();resetProfile(k);render();return modal();
  case 'cancel':return $('reset').close()
 }
});
document.addEventListener('change',ev=>{
 const z=ev.target;
 if(z.id==='view')go(cur().id+(z.value==='ethikos'?'':'@'+z.value));
 if(z.id==='profile')promptReset(z.value)
});
document.addEventListener('input',ev=>{
 const z=ev.target;
 if(z.id==='q'){query=z.value;limit=10;results()}
 if(z.id==='draft')notes[here]=z.value;
});
document.addEventListener('keydown',ev=>{
 if(ev.isComposing||$('reset').open)return;
 if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='k'){ev.preventDefault();if($('holes').open)close();else modal();return}
 if(!$('holes').open)return;
 if(['ArrowDown','ArrowUp'].includes(ev.key)){ev.preventDefault();move(point===-1?(ev.key==='ArrowDown'?0:-1):point+(ev.key==='ArrowDown'?1:-1));$('q').focus({preventScroll:true});return}
 if(ev.key==='Enter'&&ev.target.id==='q'){ev.preventDefault();($('items').querySelector('.pointer .jump')||$('items').querySelector('.jump'))?.click()}
 if(ev.key==='Backspace'&&scope&&!query&&ev.target.id==='q'){ev.preventDefault();up()}
});
$('holes').addEventListener('cancel',ev=>{ev.preventDefault();close()});
$('holes').addEventListener('click',ev=>{if(ev.target===$('holes')){const box=$('holes').getBoundingClientRect();if(ev.clientX<box.left||ev.clientX>box.right||ev.clientY<box.top||ev.clientY>box.bottom)close()}});
resetProfile('lab');render();modal();

