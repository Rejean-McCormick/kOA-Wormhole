/* Review aids, never capability checks. Always resolve final control IDs at the product. */
(function(root){
 'use strict';
 function suggest(index,raw){
  return index.map(c=>{
    const original=raw[c.id];
    if(!original)throw Error('Missing source '+c.id);
    const valid=new Set(c.steps.map(s=>s.id));
    return {...c,steps:c.steps.map(s=>{
      const def=original[s.id];
      if(!def)throw Error('Unknown decision '+s.id);
      const guard=s.id==='R1'?true:typeof def.guard==='boolean'?def.guard:null;
      const after=Array.isArray(def.needs)&&def.needs.every(a=>valid.has(a)&&a!==s.id)?[...def.needs]:null;
      const controls=['Work item','Evidence'];
      if(after?.length)controls.push('Prerequisite status');
      if(guard===true)controls.push('Explicit sign-off');
      if(s.id==='R1')controls.push('Recovery');
      else controls.push('Hold or return');
      return {...s,proposal:{after,guard,controls,ownerReviewRequired:true}}
    })}
  })
 }
 function imported(index,recs){
  const raw=Object.fromEntries(recs.map(r=>{
    const data=Object.fromEntries(r.steps.map(s=>[s.id,{guard:s.guard,needs:s.needs}]));
    const target=data[r.exception.before];
    data.R1={guard:true,needs:target.needs};target.needs=['R1'];
    return [r.id,data]
  }));
  return suggest(index,raw)
 }
 const api={suggest,imported};
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.KoaSuggestions=api
})(globalThis);

