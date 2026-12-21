'use strict';
let pilotLinks=null;
const W=Wayfinder,REG=W.make(DATA),$=id=>document.getElementById(id);
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let language='fr', profile='lab',here=W.START, trail=[], recent=[], pins=[], scope=null,limit=10,point=-1,toastTimer,opening,notes={},scratch={},query='',room='',lastLaunch='',frameHome='',held=true;
const profiles={lab:['Exploration','Explorer'],school:['Enseignant QC','QC teacher'],child:['Élève de 8 ans','Pupil, age 8']};
const t=(a,b)=>language==='fr'?a:b;
const S={
 school:'M2 9l10-5 10 5-10 5L2 9Zm4 3v5q6 5 12 0v-5M22 10v7', campus:'M3 9l9-6 9 6H3Zm-1 12h20M4 18h16M6 9v9m6-9v9m6-9v9',
 lesson:'M12 6C9 4 6 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1v14',
 civic:'M21 12a9 9 0 11-18 0 9 9 0 0118 0M3 12h18M12 3q-9 9 0 18 9-9 0-18',
 world:'M12 22C11 20 5 14 5 9a7 7 0 1114 0c0 5-6 11-7 13ZM9.5 9a2.5 2.5 0 105 0 2.5 2.5 0 10-5 0Z',
 lab:'M3 4h5v5H3zm13 11h5v5h-5zM8 6.5h5a4 4 0 010 8H9a1.5 1.5 0 100 3h7',
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2Zm6-2v16m6 2V5',
 search:'M16.5 10a6.8 6.8 0 11-13.6 0 6.8 6.8 0 1113.6 0M15 15l6 6',
 go:'M4 12h16m-6-6 6 6-6 6',right:'M9 6l6 6-6 6',down:'M6 9l6 6 6-6',
 back:'M20 12H4m6-6-6 6 6 6',x:'M6 6l12 12M6 18 18 6',
 star:'M12 2l3 6.4 7 .9-5 4.9 1.3 7L12 18l-6.3 3.2L7 14.2 2 9.3l7-.9Z',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 list:'M3 5h18M3 12h18M3 19h18',time:'M21 12a9 9 0 11-18 0 9 9 0 1118 0M12 6v6l4 2'};
const I=k=>`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true"><path d="${S[k]||S.grid}"/></svg>`;
const B=(a,s,k='',c='',attrs='')=>`<button type="button" class="${c}" data-a="${a}" data-k="${e(k)}" ${attrs}>${s}</button>`;
const read=k=>W.resolve(REG,profile,k), cur=()=>read(here);
const find=(q,s=null)=>W.search(REG,profile,q,here,pins,recent,s);
const name=r=>t(r.title,r.titleEn);
const pathOf=r=>t(r.path,r.pathEn)+(r.viewName?'  ›  '+r.viewName:'');
const codeOf=r=>r.addr||r.id;
const pod=g=>t(...W.groups[g]);
const stamp=(k,p)=>`<span class="avatar ${p}">${I(k)}</span>`;
const locLabel=r=>r.type==='world'?name(r)+' · '+r.viewName:r.type==='step'?r.codeRef+' · '+r.step:r.type==='lesson'?name(r):name(r);
const msg=s=>{clearTimeout(toastTimer);$('toast').textContent=s;toastTimer=setTimeout(()=>$('toast').textContent='',2400)};
function resetProfile(p){
 if(!Object.hasOwn(profiles,p))return;
 pilotLinks=null;profile=p;here=W.START;trail=[];recent=[];scope=null;query='';notes={};scratch={};room='';lastLaunch='';frameHome='';$('embedded').replaceChildren();
 const defaults={lab:['uc/math/courses','pack/ecole-pastorale','kx/levis/levis-mobilite@decision'],school:['uc/math/courses','kx/koali-scenario-mosaic/ksm-ekole'],child:[]};
 pins=defaults[p].filter(read);
 try{const a=JSON.parse(localStorage.getItem('koa.wormhole.v2.'+profile));if(a&&Array.isArray(a.pins))pins=a.pins.filter(k=>typeof k==='string'&&read(k)).slice(0,100)}catch{}
}
function nextAddress(r){
 if(profile==='child')return r.id===W.START?'pack/primaire-qc/qc-pri-ma-008':W.START;
 if(r.id===W.START)return profile==='lab'?'run/W015/D01':'uc/math/courses';
 if(r.id==='uc/math/courses')return W.START;
 if(r.id==='pack/ecole-pastorale'||r.pack==='ecole-pastorale'&&r.ref!=='EPC-FOI-003')return 'pack/ecole-pastorale/EPC-FOI-003';
 if(r.id==='pack/primaire-qc')return W.START;
 if(r.type==='campus')return r.id+'/courses';
 if(r.type==='world'&&r.link&&profile==='lab')return 'run/'+r.world;
 if((r.type==='step'||r.type==='studio')&&r.link)return 'kx/koali-scenario-mosaic/'+r.codeRef;
 if(r.codeRef){const w=DATA.work.find(v=>v.id===r.codeRef);if(w?.worlds?.[0]?.startsWith('ksm-'))return 'kx/koali-scenario-mosaic/'+w.worlds[0]}
 if(r.type==='world'&&r.world==='uckk')return 'uc/uckk';
 if(r.type==='page'&&r.site==='ucc')return 'pack/ecole-pastorale';
 return null;
}
function row(k,star=false,short=false){
 const r=read(k);if(!r)return '';
 let label=name(r),path=pathOf(r),sub='';
 if(r.type==='world')sub=t('Monde','World');
 if(r.type==='campus')sub=t('Université','University');
 if(r.type==='universe')sub=t('Univers','Universe');
 if(r.type==='page'){label=r.path+' · '+label;path=t('Site universitaire','University site')+'  ›  '+r.title}
 if(k==='run/W015/D01'&&here===W.START&&!query){label=t('Évaluer le partage de douze petits pains','Assess how twelve rolls were shared');path=t('Studio  ›  W015  ›  Définir les critères','Studio  ›  W015  ›  Set the criteria')}
 if(r.type==='lesson'&&r.ref==='qc-pri-ma-009')label=t('Les invitations de Mila · Division','Mila’s invitations · Division');
 const active=here===k;
 const jump=B('jump',stamp(['lesson','world'].includes(r.type)?r.type:r.group,r.group)+`<span class="text"><b>${e(label)}</b><small>${e(path)}</small></span>`+(active||sub?`<span class="suffix">${active?t('Ici','Here'):sub}</span>`:'')+I(r.type==='universe'?'right':'go'),k,'jump');
 if(short)return jump;
 const pinned=pins.includes(k);
 const save=star&&profile!=='child'?B('star',I('star'),k,'star'+(pinned?' on':''),'aria-pressed="'+pinned+'" title="'+(pinned?t('Désépingler','Unpin'):t('Épingler','Pin'))+'" aria-label="'+(pinned?t('Désépingler','Unpin'):t('Épingler','Pin'))+' '+e(label)+'"'):'';
 return '<div class="result">'+jump+save+'</div>'
}
function jumpList(keys){return '<div class="list">'+keys.filter(k=>read(k)&&k!==here).map(k=>row(k,false,true)).join('')+'</div>'}
function group(label){return '<div class="group">'+e(label)+'</div>'}
function modal(q='',s=null){
 scope=s;limit=10;query=q;point=-1;
 const w=$('holes');if(!w.open)opening=document.activeElement;
 const r=cur();
 const rings=`<svg class="aurora" width="332" height="244" viewBox="0 0 332 244" aria-hidden="true">${Array.from({length:21},(_,i)=>`<ellipse cx="${127+i*2.1}" cy="114" rx="${15+7.5*i}" ry="${5+4.5*i}" fill="none" stroke="#acf2c0" stroke-width=".95"/>`).join('')}</svg>`;
 w.innerHTML=`<div class="hood">${rings}<div class="line"><div class="row"><img class="miniLogo" src="${LOGO}" alt=""><h2 id="wtitle">Wormhole</h2><span class="sep"></span><span class="where">${e(r.type==='lesson'?r.path.split('  ›')[0]:locLabel(r))}</span></div>${B('close',I('x'),'','','aria-label="'+t('Fermer','Close')+'"')}</div>
 <div class="search">${I('search')}<input id="q" type="text" value="${e(query)}" maxlength="160" autocomplete="off" spellcheck="false" aria-controls="items" placeholder="${profile==='child'?t('Quelle activité cherches-tu ?','Find an activity'):t('Chercher un lieu, un cours, une tâche…','Find a place, course or task…')}" aria-label="${t('Chercher une destination','Find a destination')}">${B('clear',I('x'),'','','id="clear" aria-label="'+t('Effacer','Clear')+'"')}</div></div>
 <div id="where"></div><div id="items"></div><div class="ribbon"><span id="foot"></span><span class="hint"><kbd>↑</kbd><kbd>↓</kbd> ${t('Parcourir','Browse')}　<kbd>↵</kbd> ${t('Ouvrir','Open')}　<kbd>Esc</kbd> ${t('Fermer','Close')}</span><span id="total" aria-live="polite"></span></div>`;
 if(!w.open)w.showModal();results();$('q').focus({preventScroll:true});
}
function close(){
 if($('holes').open)$('holes').close();
 if(opening?.isConnected&&opening!==document.body)opening.focus({preventScroll:true});else $('logo')?.focus({preventScroll:true})
}
function results(){
 const has=query.trim().length>0;
 $('clear').hidden=!has;
 $('where').hidden=!scope;
 const all='*',info=scope==='pinned'?t('Épinglés','Pinned'):scope===all?t('Explorer les lieux','Browse places'):Object.hasOwn(W.groups,scope)?pod(scope):read(scope)?name(read(scope)):'';
 if(scope)$('where').innerHTML=B('up',I('back')+info);
 $('foot').innerHTML=scope?B('root',I('search')+t('Recherche globale','Search everywhere')):B('browse',I('grid')+t('Explorer les lieux','Browse places'),'*');
 $('total').textContent='';
 let content='';
 const already=new Set([here]),list=(name,ids,cap=Infinity)=>{
  const keys=ids.filter(k=>k&&read(k)&&!already.has(k)).slice(0,cap);
  keys.forEach(k=>already.add(k));return keys.length?group(name)+keys.map(k=>row(k,true)).join(''):''
 };
 if(!has&&scope===all){
  for(const [id] of Object.entries(W.groups)){
   const a=find('',id);if(!a.length)continue;
   const labels={civic:profile==='lab'?t('7 univers · 68 mondes','7 universes · 68 worlds'):t('Mondes associés','Related worlds'),school:profile==='lab'?t('Québec et Pastorale','Québec and Pastorale'):t('Québec · Activités','Québec · Activities'),lab:t('100 rôles · 14 ateliers · rue Maple','100 roles · 14 workshops · Maple Street'),campus:'UCKK · UCC · UC Math',map:'kOA Graph · GitHub Audit'};
   content+='<div class="result">'+B('browse',stamp(id,id)+'<span class="text"><b>'+pod(id)+'</b><small>'+labels[id]+'</small></span>'+I('right'),id,'jump')+'</div>'
  }
 }else if(has||scope){
  const matches=scope==='pinned'?pins.filter(k=>read(k)&&(!query||find(query).includes(k))):find(query,scope===all?null:scope);
  content=matches.slice(0,limit).map(k=>row(k,true)).join('')||`<div class="paper stack"><b>${t('Aucun lieu trouvé dans cet espace.','No matches in this space.')}</b><p>${t('Essayez un nom plus court ou vérifiez le lieu choisi.','Try a shorter name or check the selected place.')}</p>${scope?B('global',t('Rechercher partout','Search everywhere'),'','light'):B('clear',t('Effacer la recherche','Clear search'),'','light')}</div>`;
  if(matches.length>limit)content+=B('more',t('Voir la suite','Show more')+' · '+(matches.length-limit),'','light');
  $('total').textContent=matches.length+' '+t(matches.length===1?'résultat':'résultats',matches.length===1?'match':'matches');
 }else{
  const next=nextAddress(cur()),prior=trail.at(-1)?.id;
  content+=list(t('Revenir à','Return to'),[prior]);
  content+=list(profile==='child'?t('À essayer','Try this'):t('Dans ce parcours','In this workflow'),[next]);
  content+=list(t('Épinglés','Pinned'),pins,4);
  content+=list(t('Récents','Recent'),recent,3);
  if(profile==='child')content+=list(t('Mes activités','My activities'),find('','school'),3);
  if(!content)content+=list(t('Mon espace','My space'),[W.START,'uc/uckk','uc/math']);
  if(profile!=='child'&&pins.filter(read).length>4)content+=B('pins',t('Tous les favoris','All pins'),'','light');
 }
 if(here==='pilot'&&pilotLinks&&!scope){
   const extra=pilotLinks.allowed.filter(k=>k!==pilotLinks.now&&(has?W.norm(k+' '+pilotTargets[k]).includes(W.norm(query)):pilotLinks.focus.includes(k)));
   if(extra.length)content=group(t('Dans le chantier','On this site'))+extra.map(k=>'<div class="result">'+B('within',stamp('lab','lab')+'<span class="text"><b>'+e(k)+'</b><small>'+e(pilotTargets[k])+'</small></span>'+I('go'),k,'jump')+'</div>').join('')+(!has||find(query).length?content:'');
  }
 $('items').innerHTML=content;$('items').scrollTop=0;point=-1;
 if(has)move(0)
}
function move(n){
 const nodes=[...$('items').querySelectorAll('.result')];if(!nodes.length)return;
 point=(n+nodes.length)%nodes.length;
 nodes.forEach((node,i)=>node.classList.toggle('pointer',i===point));
 const item=nodes[point];item.scrollIntoView({block:'nearest'});$('q').setAttribute('aria-description',item.textContent.trim())
}
function savepin(k){
 if(!read(k)||profile==='child')return;
 pins=pins.includes(k)?pins.filter(s=>s!==k):[k,...pins].slice(0,100);
 try{localStorage.setItem('koa.wormhole.v2.'+profile,JSON.stringify(pins))}catch{}
 const n=$('items').scrollTop;results();$('items').scrollTop=n;$('q').focus({preventScroll:true})
}
function go(key,back=false){
 const target=read(key);if(!target){close();msg(t('Destination indisponible.','Destination unavailable.'));return}
 if(target.type==='universe'&&$('holes').open){modal('',target.id);return}
 if(key===here){close();if(target.codeRef){lastLaunch='';sendStep(target)}return}
 const old=here;
 if(!back){trail.push({id:old,y:window.scrollY});if(trail.length>32)trail.shift()}
 recent=[old,...recent.filter(i=>i!==old&&i!==key&&read(i))].slice(0,16);
 close();here=key;render();window.scrollTo(0,back?back.y:0)
}
function goBack(){let v;while(trail.length){v=trail.pop();if(read(v.id)&&v.id!==here)return go(v.id,v)}}
function bar(){
 const last=trail.at(-1);
 return `<div class="gutter">${last&&read(last.id)?B('back',I('back')+'<span class="ell">'+e(locLabel(read(last.id)))+'</span>','','back'):B('open',I('search')+t('Changer de lieu','Go somewhere')+' <kbd>Ctrl K</kbd>','','back')}<span class="pill">${t('Simulation locale','Local simulation')}</span></div>`
}
function course(r){
 const div=r.id===W.START,child=profile==='child';
 const num=scratch[here]||3;
 const graphic=`<div class="boxes" aria-label="12">${Array.from({length:num},()=>'<div class="box">'+'<i></i>'.repeat(12/num)+'</div>').join('')}</div>`;
 const work=div?`<h2>${t('Les invitations de Mila','Mila’s invitations')}</h2>
 <p>${t('Répartis douze invitations en groupes égaux. Combien y en a-t-il dans chaque groupe ?','Share twelve invitations equally. How many are in each group?')}</p>
 ${graphic}<div class="line"><span>${num} × ${12/num} = 12</span>${B('divide',t('Essayer ','Try ')+(num===3?4:3)+t(' groupes',' groups'),'','light')}</div>`:
 `<h2>${e(r.disc)}</h2><p>${t('Cette fiche localise le cours dans son programme. Le contenu pédagogique reste dans Ékole.','This preview locates the course in its programme. Lesson material remains in Ékole.')}</p>`;
 return `<section class="paper stack">${work}${child?'':'<label>'+t('Ma note de préparation','My preparation note')+'<textarea id="draft" maxlength="1500" placeholder="'+t('À reprendre après mon retour…','Continue after I return…')+'">'+e(notes[here]||'')+'</textarea></label><small>'+t('Brouillon local conservé dans ce cours pendant la visite.','Local draft retained for this course during the visit.')+'</small>'}</section>`
}
function adjacent(r){
 const candidates=[nextAddress(r)];
 if(r.type==='lesson'&&r.pack==='primaire-qc')candidates.push('run/ksm-ekole','uc/math/courses');
 if(r.type==='page'&&r.route==='/local/uckk/courses.php')candidates.unshift(...['uc/uckk/courses','uc/ucc/courses','uc/math/courses'].filter(k=>k!==r.id));
 if(r.group==='campus')candidates.push('kx/konvergence-koali/uckk','run/ksm-university');
 if(r.group==='school'&&r.pack==='ecole-pastorale')candidates.push('uc/ucc/ucc_study','uc/ucc/glossary');
 if(r.link&&r.world){candidates.push(...DATA.work.filter(x=>x.worlds.includes(r.world)).slice(0,3).map(x=>'run/'+x.id))}
 if(r.world==='uckk')candidates.push('uc/uckk/courses');
 if(r.type==='world'&&!r.link)candidates.push(...find('',r.parent).filter(k=>read(k)?.id!==r.id).slice(0,2));
 const ids=[...new Set(candidates)].filter(k=>k&&read(k)&&k!==here);
 return ids.length?`<div class="paper stack"><h2>${t('Lieux associés','Related places')}</h2>${jumpList(ids)}</div>`:''
}
const BASEGRAPH='https://rejean-mccormick.github.io/kOA-Digital-Ecosystem-GitHub-Audit/';
function sourceLink(r){
 const start=BASEGRAPH+'?lang='+language+'&parcours=';
 const q=r.type==='map'?r.id.split('/')[1]:r.group==='school'?'ekole':r.group==='campus'?'koali':r.link?.path;
 if(!q)return '';
 const args=r.group==='school'?'&ksm-kind=branch&ksm-ref='+(r.pack==='primaire-qc'?'ek-quebec':'ek-pastorale'):r.group==='campus'?'&ksm-kind=node&ksm-ref=koali-uckk':'';
 return '<a target="_blank" rel="noopener noreferrer" href="'+e(start+q+args+'#cartographie')+'">'+t('Voir la carte en ligne','Open online map')+' ↗</a>'
}
function details(r){
 if(profile==='child')return '';
 let address=r.route||r.id;
 const owner=r.group==='civic'?'Konnaxion':r.group==='campus'?'Moodle · '+r.site:r.group==='school'?'Ékole · '+r.pack:r.group==='map'?'GitHub Audit':'kOA-Workflow';
 return `<div class="paper stack"><details><summary>${t('Repères et provenance','Address and sources')}</summary><div class="stack">
 <b>${e(owner)}</b><div class="code">${e(address)}</div><small>${e(r.status||r.version||'')} ${t('Extrait du dépôt. Accès réel à vérifier dans le produit.','Repository snapshot. Live access requires owner verification.')}</small>
 ${r.link?'<p>kOA Graph · '+e(r.link.chains.join(' / '))+'</p>':''}${sourceLink(r)}</div></details></div>`
}
function world(r){
 const o=W.suites.filter(s=>W.authorizedView(profile,s[0])).map(s=>`<option value="${s[0]}" ${r.view===s[0]?'selected':''}>${s[1]}</option>`).join('');
 return `<div class="paper stack"><div class="eyebrow">Konnaxion · ${e(r.viewName)}</div><h2>${e(name(r))}</h2>
 <p>${r.link?e(r.link.intent[language]):t('La destination est simulée à partir du catalogue. Aucun dossier réel n’est ouvert.','Catalogue preview. No live case is opened.')}</p>
 <div class="inputline"><select id="view" aria-label="${t('Vue du monde','World view')}">${o}</select>${B('browse',I('civic')+t('Changer de monde','Switch world'),read(r.parent)?r.parent:'civic','light')}</div>
 <div class="notice">${t('La vue « '+r.viewName+' » suit le changement de monde. Les dossiers et les notes restent dans leur monde d’origine.','The '+r.viewName+' view follows you. Records and notes stay in the original world.')}</div>
 <label>${t('Ma note dans cette vue','My note for this view')}<textarea id="draft" maxlength="1500">${e(notes[here])}</textarea></label></div>`
}
function mapView(r){
 const key=r.id.split('/')[1];
 const links=DATA.graph.worlds.filter(w=>key==='ekole'?w.apps.includes('Ekole'):key==='koali'||w.path===key);
 const seeds=key==='ekole'?['pack/primaire-qc','pack/ecole-pastorale']:key==='koali'?['uc/uckk','uc/ucc','uc/math']:[];
 const out=seeds.concat(links.map(w=>'kx/koali-scenario-mosaic/'+w.id));
 return `<div class="paper stack"><h2>${t('Lieux reliés','Connected places')}</h2><p>${t('Les liens de kOA Graph expliquent les parcours. Le produit d’arrivée vérifie les accès.','kOA Graph describes connections. The destination checks access.')}</p>${jumpList(out)}${sourceLink(r)}</div>`;
}

