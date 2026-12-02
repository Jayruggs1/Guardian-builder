// Official definitions remain distinct from instance rolls and researched mechanics.
const COMPONENTS=['DestinyInventoryItemDefinition','DestinyCollectibleDefinition','DestinyItemCategoryDefinition','DestinyPlugSetDefinition','DestinyStatDefinition','DestinyDamageTypeDefinition','DestinyEquipableItemSetDefinition','DestinySandboxPerkDefinition','DestinyActivityDefinition','DestinyDestinationDefinition','DestinyVendorDefinition','DestinyPresentationNodeDefinition','DestinySocketTypeDefinition'];
function normalize(items={},collectibles={},categories={},plugSets={},stats={},damageTypes={}){
 const plugCache=new Map();
 const plug=h=>{if(!plugCache.has(h)){const i=items[h];plugCache.set(h,{hash:Number(h),name:i.displayProperties.name,description:i.displayProperties.description||'',category:i.plug?.plugCategoryIdentifier||'',energyCost:i.plug?.energyCost?.energyCost||0});}return plugCache.get(h);};
 return Object.entries(items).filter(([,i])=>[2,3].includes(i.itemType)&&i.displayProperties?.name&&!i.redacted).map(([hash,i])=>{
 const sockets=(i.sockets?.socketEntries||[]).map((s,index)=>{
 const pool=s.randomizedPlugSetHash?plugSets[s.randomizedPlugSetHash]?.reusablePlugItems:s.reusablePlugSetHash?plugSets[s.reusablePlugSetHash]?.reusablePlugItems:s.reusablePlugItems;
 const hashes=[s.singleInitialItemHash,...(pool||[]).filter(p=>p.currentlyCanRoll!==false).map(p=>p.plugItemHash)];
 return {index,initial:s.singleInitialItemHash,socketTypeHash:s.socketTypeHash,randomized:!!s.randomizedPlugSetHash,plugSetHash:s.randomizedPlugSetHash||s.reusablePlugSetHash,options:[...new Set(hashes)].filter(h=>items[h]?.displayProperties?.name).map(plug)};
 });
 const c=collectibles[i.collectibleHash];
 return {hash:Number(i.hash??hash),name:i.displayProperties.name,description:i.displayProperties.description||'',icon:i.displayProperties.icon||'',screenshot:i.screenshot||'',kind:i.itemType===3?'Weapon':'Armor',type:i.itemTypeDisplayName||'',tier:i.inventory?.tierTypeName||'Unknown',classType:i.classType,bucketHash:i.inventory?.bucketTypeHash,slotHash:i.equippingBlock?.equipmentSlotTypeHash,uniqueLabel:i.equippingBlock?.uniqueLabel,setHash:i.equippingBlock?.equipableItemSetHash,source:c?.sourceString||'',collectibleHash:i.collectibleHash,damage:damageTypes[i.defaultDamageTypeHash]?.displayProperties?.name||'',ammo:i.equippingBlock?.ammoType,socketEntries:sockets,sockets:sockets.map(s=>s.options),crafting:i.inventory?.recipeItemHash||i.crafting?.outputItemHash||null,stats:Object.values(i.stats?.stats||{}).map(s=>({hash:s.statHash,name:stats[s.statHash]?.displayProperties?.name||String(s.statHash),value:s.value})),categories:(i.itemCategoryHashes||[]).map(h=>categories[h]?.displayProperties?.name).filter(Boolean),availability:'Unknown; a collection source is not proof of current farmability.'};
 });
}
// Bungie's Aspect Energy Capacity stat is also published on legacy Stasis totems.
function aspectCapacity(d){
 if(!(/aspect|\.totems$/i.test(d.plug?.plugCategoryIdentifier||'')||/\bAspect\b/i.test(d.itemTypeDisplayName||'')))return null;
 const capacity=d.plug?.energyCapacity?.energyType===5?d.plug.energyCapacity.capacityValue:(d.investmentStats||[]).find(s=>s.statTypeHash===2223994109&&!s.isConditionallyActive)?.value;
 return Number.isInteger(capacity)&&capacity>=0?capacity:null;
}
function compact(d,hash){return {hash:Number(d.hash??hash),name:d.displayProperties?.name||'',description:d.displayProperties?.description||'',icon:d.displayProperties?.icon||'',type:d.itemTypeDisplayName||'',itemType:d.itemType,classType:d.classType,category:d.plug?.plugCategoryIdentifier||'',energyCost:d.plug?.energyCost?.energyCost||0,perks:d.perks||[],socketCategories:d.sockets?.socketCategories||[],investmentStats:d.investmentStats||[],fragmentCapacity:aspectCapacity(d)};}
function compile(definitions,version){
 const get=n=>definitions['Destiny'+n+'Definition']||{};
 const items=normalize(get('InventoryItem'),get('Collectible'),get('ItemCategory'),get('PlugSet'),get('Stat'),get('DamageType'));
 const equipment=new Set(items.map(i=>i.hash));
 const references=Object.entries(get('InventoryItem')).filter(([,i])=>i.displayProperties?.name&&!i.redacted&&!equipment.has(i.hash)).map(([h,i])=>({...compact(i,h),description:i.displayProperties?.description||[...new Set((i.perks||[]).filter(p=>p.perkVisibility===0||p.perkVisibility===undefined).map(p=>get('SandboxPerk')[p.perkHash]?.displayProperties?.description).filter(Boolean))].join('\n\n'),sockets:(i.itemType===16?i.sockets?.socketEntries||[]:[]).map((s,index)=>({index,initial:s.singleInitialItemHash,options:[...new Set([s.singleInitialItemHash,...(s.reusablePlugItems||[]).map(p=>p.plugItemHash),...(get('PlugSet')[s.reusablePlugSetHash]?.reusablePlugItems||[]).map(p=>p.plugItemHash),...(get('PlugSet')[s.randomizedPlugSetHash]?.reusablePlugItems||[]).map(p=>p.plugItemHash)])].filter(h=>get('InventoryItem')[h]?.displayProperties?.name)}))}));
 const sets=Object.entries(get('EquipableItemSet')).map(([h,s])=>({...compact(s,h),items:s.setItems||[],bonuses:(s.setPerks||[]).map(p=>({...compact(get('SandboxPerk')[p.sandboxPerkHash]||{},p.sandboxPerkHash),required:p.requiredSetCount}))}));
 const activities=Object.entries(get('Activity')).filter(([,a])=>a.displayProperties?.name&&!a.redacted).map(([h,a])=>({...compact(a,h),destination:get('Destination')[a.destinationHash]?.displayProperties?.name||'',light:a.activityLightLevel,rewards:a.rewards||[]}));
 return {schema:7,artifacts:require('./artifact-catalog.cjs').compileArtifacts(definitions),version,updated:new Date().toISOString(),items,references,sets,activities,stats:Object.values(get('Stat')).map(i=>compact(i,i.hash)),counts:Object.fromEntries(Object.entries(definitions).map(([n,d])=>[n,Object.keys(d).length])),provenance:{source:'Bungie official manifest',url:'https://www.bungie.net/Platform/Destiny2/Manifest/',evidence:'Official definitions; descriptions are not measured performance.',verified:new Date().toISOString()}};
}
function pack(catalog){
 const plugs={},pools=[],poolIds=new Map();
 const items=catalog.items.map(item=>{
 const {sockets,socketEntries,...rest}=item;
 return {...rest,socketEntries:(socketEntries||sockets?.map((options,index)=>({index,options}))||[]).map(s=>{
 const hashes=s.options.map(p=>{plugs[p.hash]=p;return p.hash;}),key=hashes.join(',');
 if(!poolIds.has(key)){poolIds.set(key,pools.length);pools.push(hashes);}
 const {options,...metadata}=s;return {...metadata,poolId:poolIds.get(key)};
 })};
 });
 return {...catalog,items,plugs,pools,packed:true};
}
function unpack(catalog){
 if(!catalog.packed)return catalog;
 const pools=(catalog.pools||[]).map(hashes=>hashes.map(h=>catalog.plugs[h]).filter(Boolean));
 const items=catalog.items.map(item=>{const socketEntries=item.socketEntries.map(s=>({...s,options:pools[s.poolId]||(s.options||[]).map(h=>catalog.plugs[h]).filter(Boolean)}));return {...item,socketEntries,sockets:socketEntries.map(s=>s.options)};});
 const {plugs,packed,pools:ignored,...rest}=catalog;return {...rest,items};
}
module.exports={normalize,compile,COMPONENTS,pack,unpack};
