/* Destination candidates. This inventory is an offline design sample, never an entitlement service. */
(function(root){
'use strict';
const norm=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 .replace(/\bucc[ -]?kk\b/g,'uckk').replace(/\becole(s?)\b/g,'ekole$1').replace(/\bconnaxion\b/g,'konnaxion')
 .replace(/\buc\s*chretien(ne)?\b/g,'ucc').replace(/\buc math(s)?\b/g,'ucmath').replace(/\bmaths\b/g,'math').replace(/\buniversites\b/g,'universite')
 .replace(/[^a-z0-9]+/g,' ').trim().replace(/^w\s+(\d{3})/,'w$1');
const suites=[
 ['ethikos','ethiKos','/ethikos/insights','overview apercu synthese'],
 ['keenkonnect','keenKonnect','/keenkonnect/dashboard','collaboration'],
 ['konnected','KonnectED','/konnected/dashboard','apprentissage learning'],
 ['kreative','Kreative','/kreative/dashboard','creation'],
 ['ekoh','EkoH','/ekoh/dashboard','competences'],
 ['teambuilder','Team Builder','/teambuilder','equipe'],
 ['reports','Insights','/reports','rapports reports'],
 ['kontrol','KonTrol','/kontrol/dashboard','administration'],
 ['decision','Décisions','/ethikos/decide/results','decision resultats decisions results'],
 ['impact','Suivi des impacts','/ethikos/impact/tracker','impact impacts suivi'],
 ['deliberate','Délibérations','/ethikos/deliberate/elite','deliberation debats discussions'],
 ['learning','Parcours KonnectED','/konnected/learning-paths/my-learning-path','parcours konnected'],
 ['library','Bibliothèque KonnectED','/konnected/learning-library/browse-resources','bibliotheque konnected']
];
const sites=[
 ['uckk','Univers-Cité King Klown','uckk ucckk king klown',[['courses','Cours'],['programs','Programmes'],['faculty','Le grand jeu social','faculty.php?slug=grand-jeu-social']]],
 ['ucc','Univers-Cité chrétienne','ucc uc chretien chretienne christian',[['courses','Cours'],['programs','Voies'],['ucc_study','Plans et lectures'],['thinkers','Penseurs'],['glossary','Glossaire'],['christian','Corpus chrétien'],['mediatheque','Médiathèque']]],
 ['math','Univers-Cité des mathématiques','ucmath mathematiques math',[['courses','Cours'],['programs','Parcours'],['mediatheque','Bibliothèque']]]
];
const groups={school:['Ékole','Ékole'],campus:['Univers-Cités','University sites'],civic:['Konnaxion','Konnaxion'],lab:['Parcours de travail','Workflows'],map:['Cartes et liens','Maps and links']};
const codes={'primaire-qc':'Ékole Québec','ecole-pastorale':'Ékole Pastorale'};
function make(data){
 const all=[], by=new Map();
 function add(r){
   if(by.has(r.id))throw Error('duplicate '+r.id);
   r.titleEn??=r.title;r.pathEn??=r.path;r.lex=norm([r.title,r.titleEn,r.path,r.pathEn,r.alias,r.id].join(' '));
   r.tokens=r.lex.split(' ');r.label=norm(r.title);r.code=norm(r.id);by.set(r.id,r);all.push(r);return r
 }
 data.packs.forEach(({id:pack,courses,status},n)=>{
  const id='pack/'+pack,title=codes[pack],alias=n?'pastorale catholique religion':'quebec qc primaire';
  add({id,group:'school',type:'school',title,pack,alias:alias+' cours courses école',path:'Catalogue de cours',pathEn:'Course catalogue',status});
  for(const [ref,name,disc] of courses){
   const extra=ref==='qc-pri-ma-009'?' invitations mila partage groupes division sharing':ref==='qc-pri-ma-008'?' boulangerie bakery mission':'';
   add({id:id+'/'+ref,group:'school',type:'lesson',parent:id,pack,ref,disc,status,title:name,path:title+'  ›  '+disc,alias:alias+' '+ref+extra});
  }
 });
 for(const [site,name,keywords,views] of sites){
  const id='uc/'+site,alias='universite university campus moodle '+keywords;
  add({id,group:'campus',type:'campus',site,alias,title:name,path:'Site universitaire',pathEn:'University site',route:'/local/uckk/index.php'});
  for(const [key,label,custom] of views)add({id:id+'/'+key,group:'campus',type:'page',site,parent:id,title:label,path:name,alias:alias+' '+key+' '+(key==='courses'?'cours courses':''),route:'/local/uckk/'+(custom||key+'.php')})
 }
 const graph=Object.fromEntries(data.graph.worlds.map(g=>[g.id,g]));
 for(const u of data.universes){
  const parent='kx/'+u.id,area=u.title.split(' — ')[0];
  add({id:parent,group:'civic',type:'universe',title:area,alias:'univers universe '+u.title,path:'Konnaxion  ›  Univers',pathEn:'Konnaxion  ›  Universe',universe:u.id});
  for(const [world,name] of u.worlds){
   const title=name.startsWith(area+' — ')?name.slice(area.length+3):name;
   const id=parent+'/'+world,link=u.id==='koali-scenario-mosaic'?graph[world]:null;
   add({id,parent,group:'civic',type:'world',title,titleEn:link?.en||title,path:'Konnaxion  ›  '+area,world,universe:u.id,version:u.version,link,alias:['monde world simulation',area,world,link?.keywords.join(' '),world==='uckk'?'uckk civic':'',world==='levis-mobilite'?'transport mobilité durable route routier voirie chaussée':''].join(' ')});
  }
 }
 for(const c of data.work){
  const link=graph[c.id],role=c.roleFr||link?.fr||c.title;
  const record=add({id:'run/'+c.id,group:'lab',type:'studio',title:role,titleEn:c.role||link?.en||c.title,
   path:'Studio  ›  '+c.id+'  ·  '+(c.missionFr||'Atelier'),pathEn:'Studio  ›  '+c.id+'  ·  '+c.title,codeRef:c.id,
   alias:[c.title,c.id,c.group,c.groupFr,'travail workflow atelier',link?.keywords?.join(' ')].join(' '),link});
  for(const [step,actor,place] of c.steps){
   add({id:record.id+'/'+step,group:'lab',type:'step',parent:record.id,title:place,path:'Studio  ›  '+c.id+'  ›  '+step+'  ·  '+actor,
     alias:[role,c.role,c.id+' '+step,actor,place].join(' '),codeRef:c.id,step,actor})
  }
 }
 add({id:'pilot',type:'pilot',group:'lab',title:'Réouverture de la rue Maple',titleEn:'Reopen Maple Street',path:'Orgo  ›  Konnaxion  ·  Simulation',alias:'chantier routier nadia mireille joelle orgo confirmation masque CH17 street'});
 for(const [id,title] of [['ekole','Ékole'],['koali','Koali et UCKK'],['decision','Décision et exécution'],['knowledge','Connaissances'],['publication','Publication']]){
  add({id:'map/'+id,group:'map',type:'map',title:'Carte · '+title,path:'kOA Graph  ›  GitHub Audit',alias:'carte liens relations cartographie graph audit map '+id})
 }
 return {all,by,data}
}
const START='pack/primaire-qc/qc-pri-ma-009';
function admitted(p,r){
 if(!r)return false;
 if(p==='lab')return true;
 if(p==='school')return r.pack==='primaire-qc'||r.group==='campus'||r.world==='ksm-ekole'||r.world==='ksm-university';
 if(p==='child')return [START,'pack/primaire-qc/qc-pri-ma-008','pack/primaire-qc/qc-pri-ma-010'].includes(r.id);
 return false;
}
function authorizedView(profile,key){return suites.some(s=>s[0]===key)&&(profile==='lab'||profile==='school'&&['konnected','learning','ethikos','library'].includes(key))}
function resolve(reg,p,addr){
 const [id,view,...tail]=String(addr).split('@'),base=reg.by.get(id);
 if(!admitted(p,base)||tail.length||view===''||view&&base.type!=='world')return null;
 if(base.type!=='world')return base;
 const key=view||'ethikos';
 if(!authorizedView(p,key))return null;
 const suite=suites.find(t=>t[0]===key);
 return {...base,addr:key==='ethikos'?id:id+'@'+key,view:key,viewName:suite[1],route:'/u/'+base.universe+'/w/'+base.world+suite[2]}
}
function search(reg,p,raw,origin,pins=[],recent=[],scope=null){
 const query=norm(raw).slice(0,160),words=query.split(' ').filter(w=>w&&!['de','des','une','un','le','du','la','les','a','dans','je','au','en','ouvrir','vers','the','in','open'].includes(w));
 if(query&&!words.length)words.push(query);
 const context=resolve(reg,p,origin),hasStep=words.some(t=>/^d[0-9]{1,2}$/.test(t)),scopeOk=!scope||groups[scope]||admitted(p,reg.by.get(scope));
 if(!scopeOk)return [];
 const rows=[];
 for(const r of reg.all){
  if(!admitted(p,r))continue;
  if(!scope&&p==='lab'&&['konnaxion','univers','universe'].includes(query)&&r.type!=='universe')continue;
  if(!scope&&p!=='child'&&query==='ekole'&&r.type!=='school')continue;
  if(!scope&&['universite','university','campus'].includes(query)&&r.type!=='campus')continue;
  if(scope&&(groups[scope]?r.group!==scope:r.parent!==scope))continue;
  if(!query){
   if(!scope||groups[scope]&&r.parent&&admitted(p,reg.by.get(r.parent)))continue;
   if(scope==='lab'&&r.codeRef?.startsWith('ksm-')===false&&r.type==='step')continue;
  }
  if(r.type==='step'&&!hasStep&&scope!==r.parent)continue;
  let score=0,view='',rest=words.filter(w=>!r.tokens.some(x=>x.startsWith(w)));
  if(r.type==='world'){
    const match=rest.length&&suites.find(s=>authorizedView(p,s[0])&&rest.every(t=>norm(s[0]+' '+s[1]+' '+s[3]).split(' ').some(x=>x.startsWith(t))));
    if(rest.length&&!match)continue;
    if(match){view=match[0];score+=8}
    else if(context?.type==='world'&&context.view!=='ethikos'&&!words.includes('apercu'))view=context.view;
  }else if(rest.length)continue;
  const addr=r.id+(view&&view!=='ethikos'?'@'+view:'');
  if(query){
   score+=r.label===query?150:r.label.startsWith(query)?95:r.label.includes(query)?62:0;
   score+=words.filter(w=>r.label.split(' ').includes(w)).length*15;
   if(r.type==='studio'&&norm(r.codeRef)===query||r.type==='lesson'&&norm(r.ref)===query)score+=200;
   if(r.type==='step'&&query===norm(r.codeRef+' '+r.step))score+=300;
   if(r.type==='step'&&words.includes(norm(r.codeRef))&&words.includes(norm(r.step)))score+=210;
   if(!r.parent)score+=23;
   if(r.type==='campus'&&['uckk','ucc','ucmath','math'].includes(query))score+=350;
   if(r.type==='page'&&r.title==='Cours'&&words.includes('cours'))score+=66;
   if(r.type==='world'&&r.world==='uckk'&&query==='uckk')score+=75;
   if(r.type==='world'&&norm(r.world)===query)score+=92;
   if(r.type==='world'&&r.world==='kristal-farms'&&query==='kristal farms')score+=90;
   if(r.type==='map'&&/carte|graph|audit/.test(query))score+=125;
   if(r.type==='page'&&r.title==='Plans et lectures'&&words.includes('lecture'))score+=25;
   if(r.type==='universe'&&query===r.label)score+=170;
   if(context?.parent&&context.parent===r.parent)score+=6;
   if(pins.includes(addr))score+=5;
   if(recent.includes(addr))score+=3;
  }
  rows.push({addr,score});
 }
 return rows.sort((a,b)=>b.score-a.score).map(x=>x.addr)
}
const api={make,admitted,authorizedView,resolve,search,norm,groups,suites,START};
if(typeof module==='object'&&module.exports)module.exports=api;else root.Wayfinder=api;
})(globalThis);

