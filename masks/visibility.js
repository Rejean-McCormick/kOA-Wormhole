/* Pure subtraction from a fixed inventory. The owner supplies already-admitted IDs.
   Never use this function to authorize an operation or a data fetch. */
(function(root) {
  'use strict';
  function project(inventory,admitted,relevant,{expand=false,essential=[]}={}){
    const allowed=new Set(admitted), active=new Set(relevant), keep=new Set(essential), by=new Map();
    for(const item of inventory){
      if(!item.id || by.has(item.id))throw Error('Missing or duplicate item');
      if(item.parent&&!by.has(item.parent))throw Error('Declare parents before children');
      by.set(item.id,item);
    }
    for(const id of [...active,...keep]){
      let item=by.get(id);
      while(item?.parent){active.add(item.parent);item=by.get(item.parent)}
    }
    const visible=[],hidden=[],excluded=[],shown=new Set(),blocked=new Set();
    for(const {id,parent} of inventory){
      if(!allowed.has(id)||blocked.has(parent)){excluded.push(id);blocked.add(id);continue}
      if((!parent||shown.has(parent))&&(expand||active.has(id)||keep.has(id))){
        visible.push(id);shown.add(id);
      }else hidden.push(id);
    }
    return {visible,hidden,excluded}
  }
  const api={project};
  if(typeof module==='object'&&module.exports) module.exports=api;
  else root.KoaVisibility=api;
})(globalThis);

