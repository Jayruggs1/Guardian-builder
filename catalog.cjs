function normalize(items,collectibles,categories){
 return Object.values(items).filter(i=>[2,3].includes(i.itemType)&&i.displayProperties?.name&&i.inventory?.tierType>=2).map(i=>{
 const d=i.displayProperties,c=collectibles[i.collectibleHash];
 const sockets=(i.sockets?.socketEntries||[]).map(s=>({initial:s.singleInitialItemHash,pool:(s.reusablePlugItems||[]).map(p=>p.plugItemHash)})).map(s=>[...new Set([s.initial,...s.pool])].filter(h=>items[h]?.displayProperties?.name).map(h=>({hash:h,name:items[h].displayProperties.name,description:items[h].displayProperties.description||''}))).filter(s=>s.length);
 return {hash:i.hash,name:d.name,description:d.description||'',icon:d.icon||'',kind:i.itemType===3?'Weapon':'Armor',type:i.itemTypeDisplayName||'',tier:i.inventory.tierTypeName||'',classType:i.classType,source:c?.sourceString||'',sockets,stats:Object.values(i.stats?.stats||{}).map(s=>({hash:s.statHash,value:s.value})),categories:(i.itemCategoryHashes||[]).map(h=>categories[h]?.displayProperties?.name).filter(Boolean)};
 });
}
module.exports={normalize};