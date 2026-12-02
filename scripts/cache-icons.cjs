const fs=require('node:fs/promises'),path=require('node:path'),D=require('../directions.js'),B=require('../build-insights.js'),{unpack}=require('../catalog.cjs');
(async()=>{
 const c=unpack(JSON.parse(await fs.readFile(path.join(__dirname,'../data/catalog.json'),'utf8'))),icons=new Set(),add=i=>{if(/^\/common\/destiny2_content\/icons\/[a-z0-9/_-]+\.(jpg|png)$/i.test(i?.icon||''))icons.add(i.icon);};
 for(const i of c.items)if(i.tier==='Exotic'||i.setHash||(i.kind==='Armor'&&i.tier==='Exotic'&&D.recipes.some(r=>D.normalize(r.exotic)===D.normalize(i.name))))add(i);
 for(const r of D.recipes){const d=D.resolve(c,r);if(!d.available)continue;add(d.subclass);for(const h of Object.values(d.abilities))add(c.references.find(i=>i.hash===h));for(const w of D.weaponSuggestions(c,d,[],2))add(w.item);for(const context of ['solo','team'])for(const w of B.pairings(c,d,[],context).exotics)add(w.item);}
 try{const audit=JSON.parse(await fs.readFile(path.join(__dirname,'../exotic-audit.json'),'utf8'));const byHash=new Map([...c.items,...c.references].map(i=>[i.hash,i]));for(const row of audit.rows||[])for(const h of [...(row.equipment||[]),...(row.abilities||[])])add(byHash.get(h));}catch{}
 for(const artifact of c.artifacts||[]){add(artifact);for(const perk of artifact.perks)add(perk);}
 try{const audit=JSON.parse(await fs.readFile(path.join(__dirname,'../coverage-audit.json'),'utf8'));for(const row of audit.rows||[]){const r=D.recipes.find(r=>r.id===row.recipe);if(r){const d=D.resolve(c,r);for(const h of Object.values(d.abilities))add(c.references.find(i=>i.hash===h));}}}catch{}
 const folder=path.join(__dirname,'../assets/icons');await fs.mkdir(folder,{recursive:true});
 const pending=[...icons].slice(0,process.argv.includes('--sample')?3:Infinity);let ok=0,failed=0;
 async function worker(){
 while(pending.length){
 const icon=pending.shift(),file=path.join(folder,path.basename(icon));try{if((await fs.stat(file)).size){ok++;continue;}}catch{}
 for(let attempt=0;attempt<2;attempt++){
 try{const r=await fetch('https://www.bungie.net'+icon,{signal:AbortSignal.timeout(15000)});if(!r.ok||!r.headers.get('content-type')?.startsWith('image/'))throw Error('Image unavailable');const bytes=Buffer.from(await r.arrayBuffer());if(bytes.length>1e6||bytes.length<100)throw Error('Invalid image size');await fs.writeFile(file,bytes);ok++;break;}
 catch{if(attempt===1)failed++;}
 }
 }
 }
 await Promise.all(Array.from({length:8},worker));
 console.log('ICON_CACHE '+JSON.stringify({cached:ok,failed,total:icons.size}));
 if(!process.argv.includes('--sample')&&ok===0)throw Error('No key gear icons could be cached');
})().catch(e=>{console.error(e);process.exitCode=1;});
