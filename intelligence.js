(function(root){
'use strict';
const Mechanics=typeof module!=='undefined'?require('./mechanics.js'):root.Mechanics;
const isAspect=p=>/aspect|\.totems$/i.test(p?.category||'')||/\bAspect\b/i.test(p?.type||'');
const isFragment=p=>/fragment|\.trinkets$/i.test(p?.category||'')||/\bFragment\b/i.test(p?.type||'');
const referenceCache=new WeakMap();
function referencesFor(catalog){const definitions=catalog.references||[],cached=referenceCache.get(definitions);if(cached&&cached.length===definitions.length)return cached.map;const map=new Map(definitions.map(i=>[i.hash,i]));referenceCache.set(definitions,{length:definitions.length,map});return map;}
const slots=[1498876634,2465295065,953998645,3448274439,3551918588,14239492,20886954,1585787867];
const labels=['Kinetic / top weapon','Energy / middle weapon','Power weapon','Helmet','Gauntlets','Chest','Legs','Class item'];
const objectives={
'Balanced':['damage','clear','grenade','melee','survival','support'],
'Boss DPS':['damage','sustained','ammo'],
'Burst damage':['burst','damage'],
'Sustained damage':['sustained','ammo'],
'Ad clear':['clear'],
'Grenade regeneration':['grenade','survival'],
'Melee regeneration':['melee','survival'],
'Super generation':['super'],
'Survivability':['survival'],
'Solo endgame':['survival','clear','ammo'],
'Raid encounters':['damage','support','ammo'],
'Dungeon encounters':['survival','damage'],
'Champion coverage':['champion'],
'Team support':['support','survival'],
'PvP dueling':['dueling'],
'PvP aggression':['aggression','dueling'],
'Ammo efficiency':['ammo']
};
// Qualitative preference rules. Actual pools and descriptions always come from the manifest.
const perkRoles={
'Demolitionist':['grenade'],'Adrenaline Junkie':['grenade','damage'],'Pugilist':['melee'],'Swashbuckler':['melee','damage'],'One-Two Punch':['melee','burst'],'Grave Robber':['melee','ammo'],'Trench Barrel':['melee','burst'],
'Wellspring':['grenade','melee'],'Strategist':['class'],'Thresh':['super'],'Attrition Orbs':['super','support'],
'Incandescent':['clear'],'Voltshot':['clear'],'Destabilizing Rounds':['clear'],'Chain Reaction':['clear'],'Firefly':['clear'],'Dragonfly':['clear'],'Hatchling':['clear'],'Headstone':['clear'],'Kinetic Tremors':['clear','sustained'],'One for All':['clear','damage'],
'Heal Clip':['survival','support'],'Unrelenting':['survival'],'Repulsor Brace':['survival'],
'Bait and Switch':['damage'],'Envious Arsenal':['sustained'],'Envious Assassin':['sustained'],'Fourth Time\'s the Charm':['ammo','sustained'],'Triple Tap':['ammo','sustained'],'Auto-Loading Holster':['sustained'],'Reconstruction':['sustained'],'Vorpal Weapon':['damage'],'Firing Line':['damage','support'],'Rewind Rounds':['ammo','sustained'],'Clown Cartridge':['ammo','burst'],'Precision Instrument':['damage'],
'Opening Shot':['dueling'],'Eye of the Storm':['dueling'],'Moving Target':['dueling'],'Keep Away':['dueling'],'Zen Moment':['dueling'],'Headseeker':['dueling'],'Slideshot':['aggression'],'Snapshot Sights':['aggression'],'Quickdraw':['aggression'],'Dynamic Sway Reduction':['dueling']
};
const canon=s=>String(s||'').replace(/^Enhanced\s+/i,'').trim();
const entries=i=>i.socketEntries?.filter(s=>Array.isArray(s.options))||i.sockets?.filter(Array.isArray).map((options,index)=>({index,options}))||[];
const slot=i=>i.bucketHash||i.slotHash||i.type;
const roleTags=o=>objectives[o]||objectives.Balanced;
const choiceCache=new WeakMap();
function choices(item,objective){
 let cached=choiceCache.get(item);if(!cached){cached=new Map();choiceCache.set(item,cached);}if(cached.has(objective))return cached.get(objective);
 const wanted=roleTags(objective);
 const result=entries(item).map(s=>({...s,choices:s.options.filter(p=>(perkRoles[canon(p.name)]||[]).some(t=>wanted.includes(t))).map(p=>({...p,reason:p.description||'Manifest description unavailable; activation requirements need verification.',evidence:'Heuristic role match',matched:(perkRoles[canon(p.name)]||[]).filter(t=>wanted.includes(t))})).sort((a,b)=>b.matched.length-a.matched.length||a.hash-b.hash)})).filter(s=>s.choices.length);
 cached.set(objective,result);return result;
}
function roll(item,objective){
 // Exactly one plug per socket. Alternatives in one column never become simultaneous perks.
 return choices(item,objective).map(s=>({socket:s.index,hash:s.choices[0].hash,name:s.choices[0].name,description:s.choices[0].reason,alternatives:s.choices.slice(1),evidence:'Heuristic role match'}));
}
const meritCache=new WeakMap();
function merit(item,objective){let cache=meritCache.get(item);if(!cache){cache=new Map();meritCache.set(item,cache);}if(cache.has(objective))return cache.get(objective);const weaponFit=choices(item,objective).reduce((n,s)=>n+s.choices[0].matched.length,0);if(item.kind!=='Armor'){cache.set(objective,weaponFit);return weaponFit;}const intrinsic=entries(item).flatMap(s=>s.options.filter(p=>p.hash===s.initial||p.category==='intrinsics'));const value=weaponFit+descriptionFit(intrinsic.map(p=>p.description).join(' '),objective);cache.set(objective,value);return value;}
function newBuild(){return {id:globalThis.crypto?.randomUUID?.()||String(Date.now()),name:'Untitled build',classType:2,objective:'Melee regeneration',activity:'Solo PvE',difficulty:'Standard',subclassHash:null,abilities:{},equipment:[],mods:[],artifact:[],priorities:['Melee','Grenade','Health'],notes:'',updated:new Date().toISOString()};}
function fragmentCapacity(build,catalog){
 const refs=referencesFor(catalog),aspects=Object.values(build.abilities||{}).map(h=>refs.get(Number(h))).filter(i=>i&&isAspect(i));
 if(!aspects.length)return 0;
 if(aspects.every(a=>Number.isInteger(a.fragmentCapacity)&&a.fragmentCapacity>=0))return aspects.reduce((n,a)=>n+a.fragmentCapacity,0);
 const stat=(catalog.stats||[]).find(s=>/aspect.*(energy|capacity)|fragment.*(slot|capacity)|(slot|capacity).*fragment/i.test(s.name));
 if(!stat)return null;
 return aspects.reduce((n,a)=>n+(a.investmentStats||[]).filter(s=>s.statTypeHash===stat.hash).reduce((v,s)=>v+s.value,0),0);
}
function validate(build,catalog){
 const issues=[],map=new Map(catalog.items.map(i=>[i.hash,i])),selected=build.equipment||[],items=[];
 for(const e of selected){const i=map.get(e.hash);if(!i){issues.push('Missing definition '+e.hash+'; sync game data.');continue;}items.push(i);
 if(i.kind==='Armor'&&i.classType<3&&i.classType!==Number(build.classType))issues.push(i.name+' is for another Guardian class.');
 const seen=new Set();for(const p of e.perks||[]){const s=entries(i).find(s=>s.index===p.socket);if(seen.has(p.socket))issues.push('Two plugs selected in the same socket on '+i.name+'.');seen.add(p.socket);if(!s?.options.some(o=>o.hash===p.hash))issues.push('Invalid perk on '+i.name+' socket '+(p.socket+1)+'.');}
 }
 const occupied=new Set();for(const i of items){if(occupied.has(slot(i)))issues.push('Multiple items in '+(labels[slots.indexOf(slot(i))]||i.type)+'.');occupied.add(slot(i));}
 for(const kind of ['Weapon','Armor'])if(items.filter(i=>i.kind===kind&&i.tier==='Exotic').length>1)issues.push('Only one exotic '+kind.toLowerCase()+' may be equipped.');
 const sub=(catalog.references||[]).find(i=>i.hash===build.subclassHash);
 if(build.subclassHash&&!sub)issues.push('Selected subclass definition is missing.');
 if(sub?.classType<3&&sub.classType!==Number(build.classType))issues.push('Subclass belongs to another Guardian class.');
 for(const [index,hash]of Object.entries(build.abilities||{})){if(hash&&!sub?.sockets?.find(s=>s.index===Number(index))?.options.includes(Number(hash)))issues.push('Invalid subclass plug in socket '+(Number(index)+1)+'.');}
 const modsByItem=new Map();
 for(const m of build.mods||[]){const target=selected.find(e=>e.hash===m.itemHash),def=map.get(m.itemHash),socket=def&&entries(def).find(s=>s.index===m.socket),plug=socket?.options.find(p=>p.hash===m.hash);if(!target||!plug){issues.push('Armor mod is incompatible with the selected item socket.');continue;}const key=m.itemHash+':'+m.socket;if(modsByItem.has(key))issues.push('Two mods occupy one armor socket.');modsByItem.set(key,plug);}
 const energy={};for(const m of build.mods||[]){const p=modsByItem.get(m.itemHash+':'+m.socket);energy[m.itemHash]=(energy[m.itemHash]||0)+(p?.energyCost||0);}for(const [h,cost]of Object.entries(energy))if(cost>10)issues.push((map.get(Number(h))?.name||h)+' exceeds 10 armor energy.');
 const references=referencesFor(catalog);
 const abilityHashes=Object.values(build.abilities||{}).map(Number);if(new Set(abilityHashes).size!==abilityHashes.length)issues.push('A subclass plug is selected more than once.');
 const selectedAbilities=Object.values(build.abilities||{}).map(h=>references.get(Number(h))).filter(Boolean);
 const capacity=fragmentCapacity(build,catalog);
 if(capacity!==null&&selectedAbilities.filter(a=>isFragment(a)).length>capacity)issues.push('Fragments exceed the selected aspects\' fragment capacity.');
 return [...new Set(issues)];
}
function completeness(build,catalog){const map=new Map(catalog.items.map(i=>[i.hash,i]));return {missingSlots:slots.filter(s=>!build.equipment.some(e=>slot(map.get(e.hash)||{})===s)).map(s=>labels[slots.indexOf(s)]),hasSubclass:!!build.subclassHash};}
function setBonuses(build,catalog){const counts={};for(const e of build.equipment){const i=catalog.items.find(i=>i.hash===e.hash);if(i?.setHash)counts[i.setHash]=(counts[i.setHash]||0)+1;}return (catalog.sets||[]).filter(s=>counts[s.hash]).map(s=>({...s,count:counts[s.hash],active:s.bonuses.filter(b=>counts[s.hash]>=b.required)}));}
function analyze(build,catalog){
 const equipment=new Map(catalog.items.map(i=>[i.hash,i])),references=referencesFor(catalog),map={get:h=>equipment.get(h)||references.get(h)},sources=[];
 for(const e of build.equipment){const i=map.get(e.hash);if(!i)continue;sources.push({name:i.name,text:i.description||'',hash:i.hash});for(const socket of entries(i)){const p=socket.options.find(p=>p.hash===socket.initial&&p.category==='intrinsics');if(p&&!(e.perks||[]).some(x=>x.hash===p.hash))sources.push({name:p.name,text:p.description,hash:p.hash});}for(const p of e.perks||[]){const plug=entries(i).find(s=>s.index===p.socket)?.options.find(o=>o.hash===p.hash);if(plug)sources.push({name:plug.name,text:plug.description,hash:plug.hash});}}
 for(const h of Object.values(build.abilities||{})){const i=map.get(Number(h));if(i)sources.push({name:i.name,text:i.description,hash:i.hash});}
 for(const m of build.mods||[]){const i=map.get(m.itemHash),p=i&&entries(i).find(s=>s.index===m.socket)?.options.find(p=>p.hash===m.hash);if(p)sources.push({name:p.name,text:p.description,hash:p.hash});}
 for(const s of setBonuses(build,catalog))for(const p of s.active)sources.push({name:p.name,text:p.description,hash:p.hash});
 if(build.artifactPlan){const api=typeof module!=='undefined'?require('./artifacts.js'):root.Artifacts;if(api)sources.push(...api.sources(catalog,build));}
 const keywords=['Scorch','Ignition','Radiant','Restoration','Cure','Devour','Volatile','Overshield','Weaken','Suppression','Invisibility','Amplified','Jolt','Blind','Ionic Trace','Slow','Freeze','Shatter','Frost Armor','Stasis Shard','Suspend','Sever','Unravel','Woven Mail','Threadling','Tangle','Transcendence'];
 const interactions=keywords.map(k=>({keyword:k,sources:sources.filter(s=>new RegExp(k,'i').test(s.text))})).filter(i=>i.sources.length);
 const edges=[];
 for(const s of sources){
 const n=canon(s.name),t=String(s.text||'').toLowerCase();
 if(n==='Demolitionist'&&/grenade/.test(t)&&/energy/.test(t))edges.push({from:'Weapon defeat',to:'Grenade energy',condition:s.text,source:s.name});
 if(n==='Pugilist'&&/melee/.test(t)&&/energy/.test(t))edges.push({from:'Weapon defeat',to:'Melee energy',condition:s.text,source:s.name});
 if(n==='Grave Robber'&&/melee/.test(t)&&/reload/.test(t))edges.push({from:'Melee defeat',to:'Weapon reload',condition:s.text,source:s.name});
 if(n==='Heal Clip'&&/reload/.test(t)&&/cure/.test(t))edges.push({from:'Weapon defeat + reload',to:'Cure',condition:s.text,source:s.name});
 if(n==='Incandescent'&&/scorch/.test(t))edges.push({from:'Weapon defeat',to:'Scorch nearby targets',condition:s.text,source:s.name});
 }
 const records=Mechanics.derive(sources,{version:catalog.version,updated:catalog.updated});
 for(const record of records)if(!edges.some(e=>e.from===record.trigger&&e.to===record.effect&&e.source===record.source))edges.push({from:record.trigger,to:record.effect,condition:record.conditions.join(' · '),source:record.source});
 const loops=gameplayLoops(sources);
 return {sources,interactions,edges,loops,records,notice:'Listed interactions are description matches. A shared keyword does not establish a self-sustaining loop. No numeric uptime or damage is inferred.'};
}

function gameplayLoops(sources){
 const match=name=>sources.find(s=>canon(s.name)===name),loops=[];
 const melee=sources.find(s=>/scorch/i.test(s.text)&&/snap|knife|hammer|melee/i.test(s.name));
 const searing=match('Ember of Searing');
 if(melee&&searing&&/scorch/i.test(searing.text)&&/melee energy/i.test(searing.text))loops.push({name:'Scorch to melee-energy feedback',steps:[melee.name+' applies Scorch','Defeat a scorched target',searing.name+' grants melee energy','Accumulate enough energy for another powered melee'],sources:[melee.name,searing.name],conditions:'Requires a target to be scorched and defeated. Energy per defeat and required kills are not measured here; this is a conditional feedback path, not infinite uptime.',evidence:'Selected official descriptions'});
 const demolitionist=match('Demolitionist');
 if(demolitionist&&/grenade energy/i.test(demolitionist.text)&&/reload/i.test(demolitionist.text))loops.push({name:'Weapon-to-grenade reload cycle',steps:['Weapon defeats grant grenade energy','Accumulate enough energy and use the grenade','Demolitionist reloads the weapon','Continue scoring weapon defeats'],sources:[demolitionist.name],conditions:'Requires weapon defeats and grenade use. Perk cooldowns, energy amount, ammunition and hit conditions remain binding. This is not a guaranteed self-sustaining loop.',evidence:'Selected official description'});
 return loops;
}
const objectiveWords={grenade:['grenade'],melee:['melee'],survival:['heal','cure','restoration','devour','overshield','woven mail','frost armor'],support:['allies','teammates','cure','radiant'],super:['super energy','orb'],clear:['scorch','ignition','jolt','volatile','shatter','threadling','tremor'],damage:['weapon damage','damage bonus'],ammo:['ammo','reload'],dueling:['stability','accuracy','aim','handling'],aggression:['sprint','slide','handling']};
function descriptionFit(text,objective){text=String(text||'').toLowerCase();return roleTags(objective).reduce((n,t)=>n+(objectiveWords[t]||[]).filter(w=>text.includes(w)).length,0);}
function configuredAbilities(build,catalog){
 const refs=referencesFor(catalog),result=structuredClone(build),sub=refs.get(build.subclassHash);
 if(!sub)return result;
 result.abilities||={};
 const used=new Set(Object.values(result.abilities).map(Number));
 const pending=[];
 for(const socket of sub.sockets||[]){
 if(result.abilities[socket.index])continue;
 const options=socket.options.map(h=>refs.get(h)).filter(i=>i&&!/empty|unselected|default|not selected/i.test(i.name)&&!/empty/.test(i.category));
 if(options.some(i=>isFragment(i))){pending.push({socket,options});continue;}
 const ranked=options.sort((a,b)=>descriptionFit(b.description,result.objective)-descriptionFit(a.description,result.objective)||Number(b.hash===socket.initial)-Number(a.hash===socket.initial)||a.hash-b.hash);
 const choice=ranked.find(i=>!used.has(i.hash));if(choice){result.abilities[socket.index]=choice.hash;used.add(choice.hash);}
 }
 let capacity=fragmentCapacity(result,catalog);
 if(capacity!==null){
 capacity-=Object.values(result.abilities).map(h=>refs.get(Number(h))).filter(i=>i&&isFragment(i)).length;
 for(const {socket,options}of pending){if(capacity<=0)break;const choice=options.sort((a,b)=>descriptionFit(b.description,result.objective)-descriptionFit(a.description,result.objective)||a.hash-b.hash).find(i=>!used.has(i.hash));if(choice){result.abilities[socket.index]=choice.hash;used.add(choice.hash);capacity--;}}
 }
 return result;
}
function instancePriority(instance,catalog,priorities=[]){const names=new Map((catalog.stats||[]).map(s=>[s.hash,s.name]));return (instance.stats||[]).reduce((n,s)=>{const name=names.get(s.statHash)||s.name||'',rank=priorities.findIndex(p=>name.toLowerCase().includes(p.toLowerCase()));return n+s.value*(rank<0?1:4-rank*.5);},0);}
function fillMods(build,catalog){
 const result=structuredClone(build),map=new Map(catalog.items.map(i=>[i.hash,i]));result.mods||=[];
 for(const e of result.equipment){const item=map.get(e.hash);if(item?.kind!=='Armor')continue;const energy=()=>result.mods.filter(m=>m.itemHash===e.hash).reduce((n,m)=>n+(entries(item).find(s=>s.index===m.socket)?.options.find(p=>p.hash===m.hash)?.energyCost||0),0);
 for(const socket of entries(item)){if(result.mods.some(m=>m.itemHash===e.hash&&m.socket===socket.index))continue;
 const choices=socket.options.filter(p=>p.energyCost>0&&p.energyCost+energy()<=10&&descriptionFit(p.description,build.objective)>0&&!/raid|nightmare|artifact|deprecated/i.test(p.category+' '+p.description)).sort((a,b)=>descriptionFit(b.description,build.objective)-descriptionFit(a.description,build.objective)||a.energyCost-b.energyCost||a.hash-b.hash);
 if(choices.length)result.mods.push({itemHash:e.hash,socket:socket.index,hash:choices[0].hash,reason:'Official description matches objective; socket and energy checked.'});
 }
 }
 return result;
}
function generate(catalog,build,{ownedOnly=false,ownedPreferred=false,inventory=[],alternatives=3,fillAbilities=false,autoMods=false}={}){
 const map=new Map(catalog.items.map(i=>[i.hash,i])),owned=new Set(inventory.map(i=>i.hash));
 const locked=build.equipment.filter(e=>e.locked);
 if(validate({...build,equipment:locked},catalog).length)throw Error('Locked selections conflict. Resolve build validation first.');
 const results=[];
 for(let variant=0;variant<Math.max(1,Math.min(5,alternatives));variant++){
 const equipment=structuredClone(locked),used=new Set(locked.map(e=>slot(map.get(e.hash))));
 for(const s of slots){if(used.has(s))continue;
 const pool=catalog.items.filter(i=>slot(i)===s&&(i.kind!=='Armor'||i.classType===Number(build.classType)||i.classType===3)&&['Legendary','Exotic'].includes(i.tier)&&(!ownedOnly||owned.has(i.hash))&&!(i.tier==='Exotic'&&equipment.some(e=>map.get(e.hash)?.kind===i.kind&&map.get(e.hash)?.tier==='Exotic'))).sort((a,b)=>(ownedPreferred?(Number(owned.has(b.hash))-Number(owned.has(a.hash)))*100:0)||merit(b,build.objective)-merit(a,build.objective)||Number(b.tier==='Legendary')-Number(a.tier==='Legendary')||a.hash-b.hash);
 if(!pool.length)continue;
 const i=pool[Math.min(variant,pool.length-1)],instance=inventory.filter(x=>x.hash===i.hash).sort((a,b)=>instancePriority(b,catalog,build.priorities)-instancePriority(a,catalog,build.priorities))[0];
 equipment.push({hash:i.hash,instanceId:instance?.instanceId,perks:instance?.perks||roll(i,build.objective).map(p=>({socket:p.socket,hash:p.hash})),reason:merit(i,build.objective)?'Valid socket perks match '+build.objective+'.':'Legal slot fill; performance ranking unavailable.'});
 }
 let result={...structuredClone(build),id:globalThis.crypto?.randomUUID?.()||String(Date.now()+variant),name:build.name+' · option '+(variant+1),equipment,mods:(build.mods||[]).filter(m=>equipment.some(e=>e.hash===m.itemHash)),generated:true,updated:new Date().toISOString()};
 if(fillAbilities)result=configuredAbilities(result,catalog);if(autoMods)result=fillMods(result,catalog);
 if(!validate(result,catalog).length&&!results.some(r=>JSON.stringify(r.equipment.map(e=>e.hash))===JSON.stringify(equipment.map(e=>e.hash))))results.push(result);
 }
 return results;
}
function score(build,catalog){
 const analysis=analyze(build,catalog),wanted=roleTags(build.objective),items=build.equipment.map(e=>catalog.items.find(i=>i.hash===e.hash)).filter(Boolean),matches=items.flatMap(i=>choices(i,build.objective));
 return {evidence:'Heuristic, not a performance benchmark',objective:build.objective,fit:matches.length?'Role-related perks available':'Insufficient evidence',selectedMatches:analysis.sources.filter(s=>(perkRoles[canon(s.name)]||[]).some(t=>wanted.includes(t))),coverage:completeness(build,catalog),validation:validate(build,catalog)};
}
function vault(inventory,catalog,builds=[],protection=[]){
 const defs=new Map(catalog.items.map(i=>[i.hash,i])),saved=new Set(builds.flatMap(b=>b.equipment.map(e=>e.instanceId).filter(Boolean))),groups=new Map();
 for(const i of inventory){if(!groups.has(i.hash))groups.set(i.hash,[]);groups.get(i.hash).push(i);}
 return inventory.map(i=>{const d=defs.get(i.hash),reasons=[];if(i.locked||protection.includes(i.instanceId))reasons.push('User protected');if(saved.has(i.instanceId))reasons.push('Used by a saved build');if(!d?.source)reasons.push('Acquisition availability unknown');if(d?.tier==='Exotic')reasons.push('Exotic equipment');
 const duplicate=(groups.get(i.hash)||[]).filter(other=>other.instanceId!==i.instanceId&&JSON.stringify(other.perks||[])===JSON.stringify(i.perks||[])&&JSON.stringify(other.stats||[])===JSON.stringify(i.stats||[])).length;
 if(duplicate)reasons.push('Identical recorded sockets and stats on '+duplicate+' other instance(s).');
 return {...i,name:d?.name||'Unknown '+i.hash,decision:reasons.some(r=>!r.startsWith('Identical'))?'Keep / protected':duplicate?'Review duplicate':'Keep for review',reasons:reasons.length?reasons:['No verified reason to discard this roll.'],pve:instanceFit(i,d,'Balanced'),pvp:instanceFit(i,d,'PvP dueling')};
 });
}
function instanceFit(instance,definition,objective){if(!definition)return 'Unknown definition';const wanted=roleTags(objective),names=(instance.perks||[]).map(p=>entries(definition).find(s=>s.index===p.socket)?.options.find(o=>o.hash===p.hash)?.name).filter(Boolean);const matches=names.filter(n=>(perkRoles[canon(n)]||[]).some(t=>wanted.includes(t)));return matches.length?'Heuristic matches: '+matches.join(', '):'No curated role evidence';}
function simulate(input){
 const num=(v,n)=>{v=Number(v);if(!Number.isFinite(v)||v<0)throw Error(n+' must be a nonnegative number');return v;};
 const damage=num(input.damage,'Damage per shot'),rpm=num(input.rpm,'RPM'),mag=num(input.magazine,'Magazine'),reload=num(input.reload,'Reload time'),reserves=num(input.reserves,'Total rounds'),buff=num(input.buff??1,'Buff multiplier'),debuff=num(input.debuff??1,'Debuff multiplier'),hp=num(input.health,'Health'),dr=num(input.resistance,'Damage resistance')/100;
 if(!rpm||!Number.isInteger(mag)||mag<1||!Number.isInteger(reserves)||reserves<1||dr>=1)throw Error('Use positive RPM and whole ammunition counts; resistance must be below 100%.');
 const shot=damage*buff*debuff,burstTime=Math.max(0,(mag-1)*60/rpm),cycle=mag*60/rpm+reload;
 return {shot,burstDamage:shot*mag,burstTime,sustainedDPS:shot*mag/cycle,totalDamage:shot*reserves,effectiveHealth:hp/(1-dr),assumptions:'User-supplied values; one weapon, constant hit damage, uninterrupted firing, no misses, one independent buff and one debuff. Sustained DPS includes the shot interval at the reload boundary. No game benchmark or automated stacking rule is implied.'};
}
const api={referencesFor,isAspect,isFragment,fragmentCapacity,gameplayLoops,configuredAbilities,fillMods,descriptionFit,instancePriority,slots,labels,objectives,perkRoles,entries,slot,choices,roll,merit,newBuild,validate,completeness,setBonuses,analyze,generate,score,vault,simulate};
if(typeof module!=='undefined')module.exports=api;else root.Intelligence=api;
})(globalThis);
