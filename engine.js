(function(root){
const roles={
'Add clear':['Incandescent','Voltshot','Destabilizing Rounds','Chain Reaction','Firefly','Dragonfly','Hatchling','Headstone','Explosive Payload','One for All','Kinetic Tremors'],
'Boss DPS':['Bait and Switch','Envious Arsenal','Envious Assassin','Fourth Time\'s the Charm','Triple Tap','Auto-Loading Holster','Reconstruction','Precision Instrument','Focused Fury','Vorpal Weapon','Surrounded','Firing Line','Clown Cartridge','Rewind Rounds'],
'Grenade loop':['Demolitionist','Adrenaline Junkie','Wellspring','Strategist'],
'Melee loop':['Pugilist','Swashbuckler','One-Two Punch','Wellspring','Grave Robber','Trench Barrel'],
'Survival':['Heal Clip','Unrelenting','Repulsor Brace','Attrition Orbs'],
'PvP':['Opening Shot','Eye of the Storm','Moving Target','Keep Away','Zen Moment','Headseeker','Slideshot','Snapshot Sights','Quickdraw','Dynamic Sway Reduction'],
'Super loop':['Thresh','Attrition Orbs']};
const canon=s=>String(s||'').toLowerCase().trim().replace(/^enhanced\s+/,'');
function recommend(item,role){const wanted=roles[role]||[];const rank=new Map(wanted.map((p,i)=>[canon(p),wanted.length-i]));return (item.sockets||[]).map((s,index)=>({index,choices:s.filter(p=>rank.has(canon(p.name))).sort((a,b)=>rank.get(canon(b.name))-rank.get(canon(a.name)))})).filter(s=>s.choices.length)}
function score(item,role){return recommend(item,role).reduce((n,s)=>n+Math.min(s.choices.length,2),0)}
function slot(i){return i.bucketHash||i.type}
function validate(items){const issues=[];for(const k of ['Weapon','Armor'])if(items.filter(i=>i.kind===k&&i.tier==='Exotic').length>1)issues.push('Only one exotic '+k.toLowerCase()+' may be equipped.');const seen=new Set();for(const i of items){const key=i.kind+':'+slot(i);if(seen.has(key))issues.push('Multiple items in '+i.type+' slot.');seen.add(key)}const classes=new Set(items.filter(i=>i.kind==='Armor'&&i.classType<3).map(i=>i.classType));if(classes.size>1)issues.push('Armor mixes Guardian classes.');return [...new Set(issues)]}
function suggest(items,role,cls){const pool=items.filter(i=>i.kind==='Weapon'&&i.tier==='Legendary'&&score(i,role)>0).sort((a,b)=>score(b,role)-score(a,role)||a.name.localeCompare(b.name));const seen=new Set(),result=[];for(const i of pool){const s=slot(i);if(!seen.has(s)&&result.length<3){seen.add(s);result.push(i)}}return result}
const api={roles,recommend,score,validate,suggest};if(typeof module!=='undefined')module.exports=api;else root.Engine=api;
})(typeof globalThis!=='undefined'?globalThis:this);