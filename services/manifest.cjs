const fs=require('node:fs/promises'),path=require('node:path');
const {request,bungieURL}=require('./http.cjs'),{compile,COMPONENTS,pack,unpack}=require('../catalog.cjs');
async function sync({directory,apiKey='',fetcher=fetch,progress=()=>{},force=false}){
 await fs.mkdir(directory,{recursive:true});const file=path.join(directory,'catalog.json');
 let old;try{old=JSON.parse(await fs.readFile(file,'utf8'));}catch{}
 progress('Checking official manifest version');
 const metadata=await request('/Platform/Destiny2/Manifest/',{apiKey,fetcher});
 const m=metadata.Response;if(!m?.version||!m.jsonWorldComponentContentPaths?.en)throw Error('Bungie manifest metadata is incomplete');
 if(!force&&old?.version===m.version&&old.schema===6&&old.items?.length)return {...unpack(old),unchanged:true};
 const paths=m.jsonWorldComponentContentPaths.en,definitions={},missing=[];
 for(const n of COMPONENTS){
 if(!paths[n]){missing.push(n);continue;}
 progress('Downloading '+n.replace('Destiny','').replace('Definition',''));
 const component=await request(bungieURL(paths[n]),{fetcher});
 if(!component||typeof component!=='object'||Array.isArray(component))throw Error('Invalid manifest component '+n);definitions[n]=component;
 }
 if(!Object.keys(definitions.DestinyInventoryItemDefinition||{}).length)throw Error('Manifest contained no inventory definitions');
 progress('Indexing equipment and official armor set bonuses');
 const result=compile(definitions,m.version);result.missingComponents=missing;
 if(!result.items.length)throw Error('Manifest contained no equipment; previous cache was preserved');
 await fs.writeFile(file+'.tmp',JSON.stringify(pack(result)));if(old)await fs.copyFile(file,file+'.bak');await fs.rename(file+'.tmp',file);return result;
}
async function read(directory){for(const suffix of ['','.bak']){try{const c=JSON.parse(await fs.readFile(path.join(directory,'catalog.json'+suffix),'utf8'));if(Array.isArray(c.items))return unpack(c);}catch{}}return null;}
function choose(cached,bundled){if(!cached)return bundled;if(bundled&&(bundled.schema||0)>(cached.schema||0))return bundled;return cached;}
module.exports={sync,read,choose};
