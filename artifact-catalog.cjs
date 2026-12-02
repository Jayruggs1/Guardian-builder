function compileArtifacts(definitions){
 const items=definitions.DestinyInventoryItemDefinition||{},sets=definitions.DestinyPlugSetDefinition||{},sandbox=definitions.DestinySandboxPerkDefinition||{};
 const effect=d=>d.displayProperties?.description||[...new Set((d.perks||[]).filter(p=>p.perkVisibility===0||p.perkVisibility===undefined).map(p=>sandbox[p.perkHash]?.displayProperties?.description).filter(Boolean))].join('\n\n');
 return Object.values(items).filter(i=>!i.redacted&&i.inventory?.stackUniqueLabel?.startsWith('core.gear_systems.artifacts.reprise')&&i.sockets?.socketEntries?.length).map(i=>{
 const perks=new Map(),slots=[];
 for(const [index,s]of i.sockets.socketEntries.entries()){
 const pool=sets[s.reusablePlugSetHash]?.reusablePlugItems||sets[s.randomizedPlugSetHash]?.reusablePlugItems||s.reusablePlugItems||[],hashes=[s.singleInitialItemHash,...pool.filter(p=>p.currentlyCanRoll!==false).map(p=>p.plugItemHash)],options=[];
 for(const h of [...new Set(hashes)]){const p=items[h];if(!p||p.redacted||p.plug?.plugCategoryIdentifier!=='artifact_perks'||/empty|unselected/i.test(p.displayProperties?.name||''))continue;
 perks.set(h,{hash:h,name:p.displayProperties.name,description:effect(p),icon:p.displayProperties.icon||'',insertionRules:(p.plug?.insertionRules||[]).map(r=>r.failureMessage).filter(Boolean)});options.push(h);}
 if(options.length)slots.push({index,options,socketTypeHash:s.socketTypeHash});}
 const groups=[...new Set(slots.map(s=>s.options.length))].sort((a,b)=>a-b);for(const slot of slots)slot.bucket=groups.indexOf(slot.options.length)+1;
 for(const perk of perks.values())perk.tier=Math.min(...slots.filter(s=>s.options.includes(perk.hash)).map(s=>s.bucket));
 return {hash:i.hash,name:i.displayProperties.name,description:i.displayProperties.description||'',icon:i.displayProperties.icon||'',slots,perks:[...perks.values()],maxPerks:slots.length,source:'Bungie official reprise artifact slot and plug definitions',rulesURL:'https://www.bungie.net/7/en/News/Article/destiny_update_9_7_0',guideURL:'https://help.bungie.net/hc/en-us/articles/47117806971796--12-Creating-a-Good-Build'};
 }).filter(a=>a.slots.length&&a.perks.length).sort((a,b)=>a.name.localeCompare(b.name));
}
module.exports={compileArtifacts};
