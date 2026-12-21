/* Fictional input to the demonstration. Never load other identities' records into a live client. */
(function(root){
'use strict';
const names={
 nadia:['Nadia','Site supervisor','N'],luc:['Luc','Site inspector','L'],
 joelle:['Joëlle','City coordinator','J'],mireille:['Mireille','Shopkeeper','M'],
 admin:['Full Control Panel','Design reference','A']
};
const stages=[
 ['luc','Orgo','D11','Clear the inspection','15:20'],
 ['joelle','Konnaxion','D12','Relay city authorization','15:30'],
 ['nadia','Orgo','D13','Confirm street access','15:42'],
 ['joelle','Konnaxion','D13 → D14','Update the public notice','15:45'],
 ['mireille','Konnaxion','D14','Check delivery access','15:45'],
 ['mireille','Konnaxion','D14','Notice verified','15:45']
];
const products=['Orgo','Konnaxion','Kristal','Kor','EkoH'];
const access={
 nadia:['Orgo','Konnaxion','Kristal','Kor'],luc:['Orgo','Konnaxion','Kristal'],
 joelle:['Orgo','Konnaxion','Kor'],mireille:['Konnaxion','Kor'],admin:products
};
const sections={
 nadia:['today','my-work','workrooms','team','situation','people','processes','reports'],
 luc:['today','my-work','workrooms','situation','notifications'],
 joelle:['today','workrooms','team','situation','communications','reports','notifications'],mireille:[]
};
const tabs=['Overview','Actions','Plan','Decisions','Evidence','People','Timeline','Review'];
const panels=['map','public','inspection','authorization','observation','assignment','revision','team','coordination','history','delivery'];
const sectionFocus={nadia:['today','workrooms','team'],luc:['my-work','workrooms'],joelle:['workrooms','situation'],mireille:[]};
const tabSet={
 nadia:['Overview','Actions','Plan','Evidence','People','Timeline'],
 luc:['Overview','Actions','Plan','Evidence','Timeline','Review'],
 joelle:['Overview','Actions','Decisions','People','Timeline','Review'],mireille:[],admin:tabs
};
const admitted={
 nadia:['map','public','inspection','authorization','observation','assignment','revision','team','history'],
 luc:['map','public','inspection','authorization','observation','assignment','revision','history'],
 joelle:['map','public','inspection','authorization','observation','assignment','team','coordination','history'],
 mireille:['map','public','assignment','delivery'],admin:panels
};
const civic=['My street','Notices','Decisions','Feedback','Activity'];
const civicAccess={nadia:civic.slice(0,3),luc:civic.slice(0,3),joelle:civic,mireille:['My street','Notices','Feedback'],admin:civic};
function project(all,granted,focus,expand){
 const ids=all.map(id=>({id}));
 return (typeof module==='object'?require('./visibility.js'):root.KoaVisibility).project(ids,granted,focus,{expand});
}
function resolve(person,n,product,expand,orgoIds){
 if(typeof person!=='string'||!Object.hasOwn(names,person)||!Number.isInteger(n)||!stages[n])throw Error('Unknown context');
 const [actor,destination]=stages[n],owner=actor===person&&n<5,ref=person==='admin';
 const focus=person==='mireille'?['Konnaxion']:person==='joelle'&&n>=3?['Konnaxion','Orgo']:['Orgo','Konnaxion'];
 if(person==='luc'&&n===0)focus.push('Kristal');
 const apps=project(products,access[person],ref?products:focus,expand);
 const home=ref?'Orgo':owner?destination:person==='mireille'?'Konnaxion':person==='joelle'?'Konnaxion':'Orgo';
 if(!apps.visible.includes(product))product=home;
 const orgo=product==='Orgo',city=product==='Konnaxion';
 const productSections=orgo?orgoIds:city?civic:['Reference'];
 const allowed=ref?productSections:orgo?sections[person]:city?civicAccess[person]:productSections;
 let primary=orgo?sectionFocus[person]:city?(person==='joelle'?(n===1?['Decisions','Notices']:['My street','Notices']):['My street']):productSections;
 const nav=project(productSections,allowed,ref?productSections:primary,expand);
 const tabFocus=person==='nadia'?(owner?['Overview','Actions','Evidence']:['Overview','Timeline']):person==='luc'?['Overview','Evidence','Review']:['Overview','Decisions','Timeline'];
 const lenses=project(tabs,orgo?tabSet[person]:[],ref?tabs:tabFocus,expand);
 const stageParts=[['inspection','revision'],['inspection','authorization'],['authorization','observation'],['observation','coordination'],['delivery'],['delivery']];
 const needed=['map','public','assignment',...(owner?stageParts[n]:person==='mireille'?['delivery']:['history'])];
 const slots=project(panels,orgo||city?admitted[person].filter(p=>orgo?p!=='delivery':p!=='team'&&p!=='revision'):[],ref?panels:needed,expand);
 const canAct=owner&&destination===product;
 const inventory=['First check','Second check','Private working note','Case reference','Confirm step','Clear my checks'];
 const fields=project(inventory,canAct?inventory.filter(k=>k!=='Private working note'||orgo).filter(k=>k!=='Case reference'||person!=='mireille'):[],['First check','Second check','Private working note','Confirm step'],expand);
 return {product,apps,nav,lenses,slots,fields,home,owner,canAct,actor,destination,ref};
}
function advance(state,checks){
 const {person,n,product}=state;
 if(!Array.isArray(checks)||checks.length!==2||!Number.isInteger(n)||n<0||n>4||person!==stages[n][0]||product!==stages[n][1]||checks?.[0]!==true||checks?.[1]!==true)throw Error('Waiting for the assigned person and both confirmations');
 return n+1;
}
const api={resolve,advance,names,stages,products,panels,tabs};
if(typeof module==='object'&&module.exports)module.exports=api;
else root.KoaRoad=api;
})(globalThis);

