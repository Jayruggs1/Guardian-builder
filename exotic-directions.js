(function(root){
'use strict';
const key=(hash,options={})=>[Number(hash),Number(options.classType??2),options.context||'solo'].join(':');
function createCache({load,onChange=()=>{}}){
 const entries=new Map();let generation=0;
 function ensure(hash,options={},retry=false){
  const id=key(hash,options),old=entries.get(id);if(old&&(!retry||old.status==='loading'))return old;
  const request={hash:Number(hash),options:{classType:Number(options.classType??2),context:options.context||'solo'}},epoch=generation,entry={key:id,status:'loading',rows:[],error:null,promise:null};entries.set(id,entry);
  entry.promise=Promise.resolve().then(()=>load(request)).then(rows=>{if(!Array.isArray(rows))throw Error('Build directions could not be read.');entry.rows=rows;entry.status='ready';},error=>{entry.error=error?.message||String(error);entry.status='error';}).catch(error=>{entry.error=error?.message||String(error);entry.status='error';}).then(()=>{if(epoch===generation&&entries.get(id)===entry)onChange(entry);return entry;});
  return entry;
 }
 return {ensure,clear:()=>{generation++;entries.clear();}};
}
const api={key,createCache};if(typeof module!=='undefined')module.exports=api;else root.ExoticDirections=api;
})(globalThis);
