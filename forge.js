(function(root){
'use strict';
const I=typeof module!=='undefined'?require('./intelligence.js'):root.Intelligence,D=typeof module!=='undefined'?require('./directions.js'):root.Directions,A=typeof module!=='undefined'?require('./armor-sets.js'):root.ArmorSets,B=typeof module!=='undefined'?require('./build-insights.js'):root.BuildInsights;
const Art=typeof module!=='undefined'?require('./artifacts.js'):root.Artifacts;
const elements=['Solar','Arc','Void','Stasis','Strand','Prismatic'],aliases={Solar:/solar|dawnblade|sunbreaker|gunslinger/i,Arc:/arc|stormcaller|striker/i,Void:/void|sentinel|nightstalker|voidwalker/i,Stasis:/stasis|behemoth|revenant|shadebinder/i,Strand:/strand|berserker|broodweaver|threadrunner/i,Prismatic:/prismatic/i},cache=new WeakMap();
const uuid=()=>globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2);
const clean=s=>String(s||'').toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
function element(sub){return elements.find(e=>aliases[e].test(sub?.name||''))||'';}
function category(p){if(I.isAspect(p))return 'Aspect';if(I.isFragment(p))return 'Fragment';const t=p.category||p.type||'';if(/super/i.test(t))return 'Super';if(/prism_grenade/i.test(t))return 'Transcendence grenade';if(/grenade/i.test(t))return 'Grenade';if(/melee/i.test(t))return 'Melee';if(/jump|movement/i.test(t)||p.name==='Blink')return 'Movement';if(/class|rift|barricade|dodge|thruster/i.test(t+' '+p.name))return 'Class ability';return 'Ability';}
function index(catalog){
 if(cache.has(catalog))return cache.get(catalog);
 const items=new Map(catalog.items.map(i=>[i.hash,i])),refs=new Map((catalog.references||[]).map(i=>[i.hash,i])),subs=(catalog.references||[]).filter(i=>i.itemType===16&&[0,1,2].includes(i.classType)&&i.sockets?.length),plugs=new Map();
 for(const sub of subs)for(const s of sub.sockets)for(const h of s.options){const p=refs.get(h);if(p&&!/empty|unselected|default|not selected/i.test(p.name))plugs.set(h,p);}
 const plugElements=new Map();for(const sub of subs){if(element(sub)==='Prismatic')continue;for(const s of sub.sockets)for(const h of s.options){if(!plugElements.has(h))plugElements.set(h,new Set());plugElements.get(h).add(element(sub));}}
 const byName=new Map();for(const [h,es]of plugElements){const name=clean(refs.get(h)?.name);if(!byName.has(name))byName.set(name,new Set());for(const e of es)byName.get(name).add(e);}for(const p of plugs.values())if(!plugElements.has(p.hash)&&byName.has(clean(p.name)))plugElements.set(p.hash,new Set(byName.get(clean(p.name))));
 const value={items,refs,subs,plugElements,plugs:[...plugs.values()],requirements:new Map(),recommendations:new Map(),profileCache:new Map()};cache.set(catalog,value);return value;
}
function functional(item){return item&&item.tier==='Exotic'&&['Weapon','Armor'].includes(item.kind)&&I.slots.includes(I.slot(item));}
function effectSources(item,entry){
 const chosen=new Map((entry?.perks||[]).map(p=>[p.socket,p.hash])),sources=[];
 for(const s of I.entries(item)){
 const p=s.options.find(p=>p.hash===(chosen.get(s.index)??s.initial))||(s.options.length===1?s.options[0]:null);
 if(!p||!p.description||/deprecated|no longer functions/i.test(p.description)||/empty|skins|ornament|shader|masterwork|artifice|tracker|tuning/i.test(p.category||''))continue;
 if(p.category==='intrinsics'||chosen.has(s.index)||item.kind==='Weapon'&&/damage|energy|heal|reload|final blows|precision|stacks|shield|charge|rev|catalyst/i.test(p.description))sources.push({name:p.name,text:p.description,hash:p.hash,category:p.category});
 }return sources;
}
function effect(item,entry){return effectSources(item,entry).map(p=>p.text).join('\n');}
function families(catalog,inventory=[]){
 const owned=new Set(inventory.map(i=>i.hash)),groups=new Map();
 for(const item of catalog.items.filter(functional)){const key=[item.kind,item.classType,clean(item.name)].join(':');const old=groups.get(key),rank=i=>Number(owned.has(i.hash))*10000+Number(!!i.source)*100+effectSources(i).filter(p=>p.category==='intrinsics').length*20+I.entries(i).filter(s=>s.options.some(p=>p.energyCost>0)).length;
 if(!old||rank(item)>rank(old)||rank(item)===rank(old)&&item.hash<old.hash)groups.set(key,item);}
 return [...groups.values()].sort((a,b)=>a.name.localeCompare(b.name)||a.hash-b.hash);
}
function matchesText(text,name){const a=' '+clean(text)+' ',names=[name,String(name||'').split(':')[0]].map(clean);return names.some(b=>b.length>=4&&(a.includes(' '+b+' ')||a.includes(' '+b+'s ')));}
function inputMention(text,names,kind){
 const normalized=clean(text);
 for(const raw of names){const name=clean(raw.split(':')[0]),at=normalized.indexOf(name);if(at<0)continue;const before=normalized.slice(Math.max(0,at-75),at);
 if(kind==='Super'){if(/(?:modifies |casting (?:a |your )?|cast (?:a |your )?|using (?:a |your )?|standing in (?:your )?|inside (?:your )?|within (?:your )?|increases? (?:your )?)$/.test(before))return true;}
 else if(!/(?:creates?|spawns?|produces?|releases?) (?:an? |additional )?$/.test(before))return true;
 }return false;
}
function requirements(catalog,item,classType,entry){
 const ix=index(catalog),text=effect(item,entry),key=[item.hash,classType,text].join(':');if(ix.requirements.has(key))return ix.requirements.get(key);
 const available=new Set(ix.subs.filter(s=>s.classType===classType).flatMap(s=>s.sockets.flatMap(s=>s.options))),mentions=ix.plugs.filter(p=>available.has(p.hash)&&matchesText(text,p.name)),groups=[];
 for(const kind of ['Super','Grenade','Melee','Class ability','Movement','Aspect','Fragment']){const names=[...new Set(mentions.filter(p=>category(p)===kind).map(p=>p.name))];if(names.length)groups.push({kind,names,hard:!['Aspect','Fragment'].includes(kind)&&inputMention(text,names,kind)});}
 const classItem=item.kind==='Armor'&&I.slot(item)===I.slots[7],clauses=text.match(/(?:while|with|when)[^.]{0,130}?\bsupers?(?: equipped)?/ig)||[],superElements=elements.filter(e=>clauses.some(c=>new RegExp('\\b'+e+'\\b','i').test(c))||new RegExp('\\b'+e+'\\s+supers?\\b','i').test(text));
 const types=[...new Set(catalog.items.filter(i=>i.kind==='Weapon').map(i=>i.type))].filter(t=>matchesText(text,t)).sort((a,b)=>b.length-a.length).filter((t,n,all)=>!all.slice(0,n).some(k=>clean(k).includes(clean(t))));
 const weaponElements=elements.filter(e=>new RegExp('\\b'+e+'(?: damage)? weapons?\\b','i').test(text));
 const grenadeElements=elements.filter(e=>new RegExp('\\b'+e+' grenades?\\b','i').test(text));
 const r={text,sources:effectSources(item,entry),groups:classItem?[]:groups,grenadeElements:classItem?[]:grenadeElements,superElements:classItem?['Prismatic']:superElements,weaponTypes:!classItem&&item.kind==='Armor'?types:[],weaponElements:!classItem&&item.kind==='Armor'?weaponElements:[],matchingGrenade:!classItem&&item.kind==='Armor'&&/matching (?:your )?grenade/i.test(text),matchingSuper:!classItem&&item.kind==='Armor'&&/weapons? matching (?:your )?(?:equipped )?super|weapons?[^.]{0,80}damage type[^.]{0,30}matches?[^.]{0,30}super/i.test(text),classItem,conditions:(text.match(/[^.!?\n]+[.!?]?/g)||[]).map(s=>s.trim()).filter(s=>/when|while|after|if |defeat|final blow|requires|matching|nearby|consume|hold|reload/i.test(s)).slice(0,6)};
 ix.requirements.set(key,r);return r;
}
function inferredGoal(text){if(/grenade.*energy|grenade.*charge|grenade.*recharg/i.test(text))return 'grenade';if(/melee.*energy|melee.*damage|melee.*charge/i.test(text))return 'melee';if(/heal|restoration|cure|health regeneration/i.test(text))return 'heal';if(/super.*energy|super.*damage|super.*charge/i.test(text))return 'super';if(/class ability|barricade|rift|dodge/i.test(text))return 'class_ability';return 'balanced';}
function recommendations(catalog,item,{classType=2,context='solo'}={}){
 if(!functional(item))return [];
 classType=item.kind==='Armor'?item.classType:Number(classType);const ix=index(catalog),key=[item.hash,classType,context].join(':');if(ix.recommendations.has(key))return ix.recommendations.get(key);
 const candidates=[],profileKey=classType+':'+context;
 if(!ix.profileCache.has(profileKey))ix.profileCache.set(profileKey,D.recipes.filter(r=>r.classType===classType&&(context==='pvp'?r.mode==='pvp':r.mode!=='pvp')).map(recipe=>{const d=D.resolve(catalog,recipe);return d.available?{recipe,weapons:B.pairings(catalog,d,[],context).exotics.map(w=>D.normalize(w.item.name))}:null;}).filter(Boolean));
 for(const {recipe,weapons}of ix.profileCache.get(profileKey)){
 const armorMatch=item.kind==='Armor'&&D.normalize(recipe.exotic)===D.normalize(item.name),weaponMatch=item.kind==='Weapon'&&weapons.includes(D.normalize(item.name));
 if(armorMatch||weaponMatch)candidates.push({id:'profile:'+recipe.id,title:recipe.title,element:recipe.element,goal:recipe.goals[0],kind:armorMatch?'curated':'pairing',rank:(recipe.priority?.[context.startsWith('team')?'team':'solo']||80)+(recipe.goals.includes(inferredGoal(effect(item)))?25:0)+(D.normalize(recipe.weapon||'')===D.normalize(item.name)?35:0),why:armorMatch?recipe.why:'Uses '+item.name+' as a supporting weapon for '+recipe.exotic+'. Review the conditions of both effects.',recipeId:recipe.id});
 }
 candidates.sort((a,b)=>b.rank-a.rank||a.id.localeCompare(b.id));
 const r=requirements(catalog,item,classType),goal=inferredGoal(r.text);candidates.push({id:'starter',title:item.name+' · '+(D.goals.find(g=>g.id===goal)?.label||'balanced')+' starter',goal,kind:'starter',why:'A proposed loadout anchored to '+item.name+'. Its published effect guides the class, abilities and supporting gear. Check the viability review before using it.'});
 const result=candidates.slice(0,3);if(!result.some(r=>r.id==='starter'))result.push(candidates.at(-1));ix.recommendations.set(key,result);return result;
}
function chooseSubclass(catalog,classType,reqs,preferred){
 const ix=index(catalog);let pool=ix.subs.filter(s=>s.classType===classType);if(preferred)pool=pool.filter(s=>s.hash===Number(preferred)||element(s)===preferred);
 return pool.map(sub=>{const names=new Set(sub.sockets.flatMap(s=>s.options).map(h=>ix.refs.get(h)?.name)),e=element(sub);let score=Number(e==='Solar');
 for(const r of reqs){score+=r.groups.reduce((n,g)=>n+(g.names.some(name=>names.has(name))?20:-40),0);if(r.superElements.length)score+=r.superElements.includes(e)?60:-150;else if(new RegExp('\\b'+e+'\\b','i').test(r.text))score+=4;}
 return {sub,score};}).sort((a,b)=>b.score-a.score||a.sub.hash-b.sub.hash)[0]?.sub||null;
}
function bind(catalog,sub,reqs){
 const ix=index(catalog),abilities={},used=new Set();
 for(const r of reqs)for(const g of r.groups){if(Object.values(abilities).some(h=>g.names.includes(ix.refs.get(h)?.name)))continue;
 const choices=sub.sockets.flatMap(s=>s.options.map(h=>({socket:s.index,p:ix.refs.get(h)}))).filter(x=>x.p&&g.names.includes(x.p.name)&&abilities[x.socket]===undefined&&!used.has(x.p.hash)).sort((a,b)=>g.names.indexOf(a.p.name)-g.names.indexOf(b.p.name)||a.p.hash-b.p.hash);
 const v=choices[0];if(v){abilities[v.socket]=v.p.hash;used.add(v.p.hash);}}
 for(const r of reqs)if(!r.classItem&&r.superElements.length&&!Object.values(abilities).some(h=>category(ix.refs.get(h)||{})==='Super')){const option=sub.sockets.flatMap(s=>s.options.map(h=>({socket:s.index,p:ix.refs.get(h)}))).find(x=>x.p&&category(x.p)==='Super'&&r.superElements.some(e=>ix.plugElements.get(x.p.hash)?.has(e)));if(option)abilities[option.socket]=option.p.hash;}
 for(const r of reqs)if(r.grenadeElements.length){const options=sub.sockets.flatMap(s=>s.options.map(h=>({socket:s.index,p:ix.refs.get(h)}))).filter(x=>x.p&&category(x.p)==='Grenade'&&r.grenadeElements.some(e=>ix.plugElements.get(x.p.hash)?.has(e)));if(!Object.values(abilities).some(h=>options.some(x=>x.p.hash===h))){const v=options.find(x=>abilities[x.socket]===undefined);if(v)abilities[v.socket]=v.p.hash;}}
 return abilities;
}
function compatibleArmor(catalog,weapon,classType,goal){
 const candidates=families(catalog).filter(i=>i.kind==='Armor'&&i.classType===classType&&I.slot(i)!==I.slots[7]).map(item=>{const req=requirements(catalog,item,classType);return {item,req,score:I.descriptionFit(req.text,D.goals.find(g=>g.id===goal)?.objective||'Balanced')-req.groups.length};}).sort((a,b)=>b.score-a.score||a.item.hash-b.item.hash),wr=requirements(catalog,weapon,classType);
 return candidates.find(c=>{if(c.req.weaponTypes.length&&!c.req.weaponTypes.some(t=>D.normalize(weapon.type).includes(D.normalize(t))))return false;if(c.req.weaponElements.length&&!c.req.weaponElements.includes(weapon.damage))return false;if(c.req.matchingGrenade||c.req.matchingSuper)return false;
 const sub=chooseSubclass(catalog,classType,[c.req,wr]);if(!sub)return false;const names=new Set(sub.sockets.flatMap(s=>s.options).map(h=>index(catalog).refs.get(h)?.name));
 return [c.req,wr].every(r=>(!r.superElements.length||r.superElements.includes(element(sub)))&&r.groups.every(g=>g.names.some(n=>names.has(n))));})?.item||null;
}
function propose(catalog,options={},inventory=[]){
 const ix=index(catalog),anchors=[...new Set((options.anchorHashes||[]).map(Number))].map(h=>ix.items.get(h));if(anchors.some(i=>!functional(i)))throw Error('Choose an Exotic armor piece or weapon from this catalog.');
 if(anchors.filter(i=>i.kind==='Armor').length>1||anchors.filter(i=>i.kind==='Weapon').length>1)throw Error('Choose one Exotic armor piece and one Exotic weapon.');
 const armor=anchors.find(i=>i.kind==='Armor'),weapon=anchors.find(i=>i.kind==='Weapon'),classType=armor?.classType??Number(options.classType??2),context=options.context||'solo';
 if(![0,1,2].includes(classType))throw Error('Choose Titan, Hunter or Warlock.');
 if(armor&&Number(options.classType??classType)!==classType)throw Error(armor.name+' belongs to another class.');
 const anchor=anchors[0],recommended=anchor?recommendations(catalog,anchor,{classType,context}):[],choice=recommended.find(r=>r.id===(options.recommendationId||recommended[0]?.id)),goal=options.goal||choice?.goal||'balanced',goalSpec=D.goals.find(g=>g.id===goal);
 if(!goalSpec)throw Error('Choose a supported playstyle.');
 let seed=null,kind='starter',rationale=choice?.why||'Start with a legal subclass and gear that supports your chosen playstyle.';
 if(choice?.recipeId&&D.recipes.find(r=>r.id===choice.recipeId)?.goals.includes(goal)&&!options.subclassHash&&!options.element){const recipe=D.recipes.find(r=>r.id===choice.recipeId),g=recipe.goals.includes(goal)?goal:recipe.goals[0];seed=D.makeBuild(catalog,recipe.id,{classType,goal:g,context,ownership:'all',farmAccess:options.farmAccess||'easy'},inventory);kind=choice.kind;}
 if(!seed){
 if(choice?.recipeId)rationale='A starter proposal anchored to '+anchor.name+' for '+goalSpec.label+'. Review the published conditions and selected abilities below.';
 if(weapon&&!armor&&options.autoArmor!==false){const paired=compatibleArmor(catalog,weapon,classType,goal);if(paired)anchors.push(paired);}
 const reqs=anchors.map(i=>requirements(catalog,i,classType)),sub=chooseSubclass(catalog,classType,reqs,options.subclassHash||options.element);if(!sub)throw Error('No playable subclass is available for this class and preference.');
 seed=I.newBuild();Object.assign(seed,{classType,objective:goalSpec.objective,subclassHash:sub.hash,abilities:bind(catalog,sub,reqs),priorities:goalSpec.stats,activity:context==='pvp'?'Crucible':context.startsWith('team')?'General PvE':'Solo PvE',difficulty:context.endsWith('endgame')?'Master':'Standard',equipment:[]});const baseline=D.recommend(catalog,{classType,goal:D.supportedGoals(classType).some(g=>g.id===goal)?goal:'balanced',context,element:element(sub)}).directions[0]||D.recommend(catalog,{classType,goal:'balanced',context:context==='pvp'?'pvp':'solo',element:element(sub)}).directions[0];
 if(baseline){const used=new Set(Object.values(seed.abilities)),rows=Object.entries(baseline.abilities).map(([slot,h])=>({slot:Number(slot),h,p:ix.refs.get(h)})).filter(x=>x.p).sort((a,b)=>Number(I.isFragment(a.p))-Number(I.isFragment(b.p)));for(const row of rows){if(seed.abilities[row.slot]!==undefined||used.has(row.h)||!sub.sockets.find(s=>s.index===row.slot)?.options.includes(row.h))continue;const cap=I.fragmentCapacity(seed,catalog);if(I.isFragment(row.p)&&(cap===null||Object.values(seed.abilities).filter(h=>I.isFragment(ix.refs.get(h))).length>=cap))continue;seed.abilities[row.slot]=row.h;used.add(row.h);}}
 seed=I.configuredAbilities(seed,catalog);
 }else for(const item of anchors){const removed=seed.equipment.filter(e=>I.slot(ix.items.get(e.hash)||{})===I.slot(item)||ix.items.get(e.hash)?.kind===item.kind&&ix.items.get(e.hash)?.tier==='Exotic').map(e=>e.hash);seed.equipment=seed.equipment.filter(e=>!removed.includes(e.hash));seed.mods=seed.mods.filter(m=>!removed.includes(m.itemHash));}
 const chosenArmor=anchors.find(i=>i.kind==='Armor');
 for(const item of anchors){const instance=inventory.find(i=>i.hash===item.hash);seed.equipment=seed.equipment.filter(e=>I.slot(ix.items.get(e.hash)||{})!==I.slot(item));seed.equipment.push({hash:item.hash,instanceId:instance?.instanceId,perks:instance?.perks||I.roll(item,seed.objective).map(p=>({socket:p.socket,hash:p.hash})),locked:true,reason:'Build anchor: '+item.name});}
 if(!choice?.recipeId||kind==='starter'){
 const reqs=anchors.map(i=>requirements(catalog,i,classType));
 for(const r of reqs)if(r.weaponTypes.length||r.weaponElements.length){const c=catalog.items.filter(i=>i.kind==='Weapon'&&i.tier==='Legendary'&&(!r.weaponTypes.length||r.weaponTypes.some(t=>D.normalize(i.type).includes(D.normalize(t))))&&(!r.weaponElements.length||r.weaponElements.includes(i.damage))&&!seed.equipment.some(e=>I.slot(ix.items.get(e.hash)||{})===I.slot(i))).sort((a,b)=>I.merit(b,seed.objective)-I.merit(a,seed.objective)||a.hash-b.hash)[0];if(c)seed.equipment.push({hash:c.hash,perks:I.roll(c,seed.objective).map(p=>({socket:p.socket,hash:p.hash})),locked:true,reason:'Supports a weapon condition in the selected Exotic effect.'});}
 const e=element(ix.refs.get(seed.subclassHash)),support=seed.equipment.map(e=>ix.items.get(e.hash)).find(i=>i?.kind==='Weapon'),set=A.recommend(catalog,{classType,goal,recipe:{element:e},abilities:seed.abilities,exotic:chosenArmor,weapon:support,weaponPerks:seed.equipment.find(k=>k.hash===support?.hash)?.perks||[],farmAccess:options.farmAccess||'easy'},inventory)[0];
 if(set&&options.armorSetHash!=='none'){const p=A.plan(catalog,set.hash,classType,Number(options.armorPieces)||set.recommendedPieces||4,chosenArmor,inventory);for(const e of A.entriesForPlan(catalog,p,inventory,seed.priorities))if(!seed.equipment.some(k=>I.slot(ix.items.get(k.hash)||{})===I.slot(ix.items.get(e.hash))))seed.equipment.push(e);seed.armorPlan={setHash:p.setHash,name:p.name,count:p.count};}
 }
 seed.mods=(seed.mods||[]).filter(m=>seed.equipment.some(e=>e.hash===m.itemHash&&e.locked));
 const dynamic=seed.equipment.map(e=>ix.items.get(e.hash)).filter(functional).map(i=>requirements(catalog,i,classType));for(const r of dynamic)if(r.matchingGrenade||r.matchingSuper){const wantedKind=r.matchingGrenade?'Grenade':'Super',ability=Object.values(seed.abilities).map(h=>ix.refs.get(h)).find(p=>p&&category(p)===wantedKind),wanted=[...(ix.plugElements.get(ability?.hash)||[])];if(wanted.length&&!seed.equipment.some(e=>{const i=ix.items.get(e.hash);return i?.kind==='Weapon'&&wanted.includes(i.damage);})){const core=new Set(anchors.map(i=>i.hash)),candidate=catalog.items.filter(i=>i.kind==='Weapon'&&i.tier==='Legendary'&&wanted.includes(i.damage)&&!seed.equipment.some(e=>core.has(e.hash)&&I.slot(ix.items.get(e.hash))===I.slot(i))).sort((a,b)=>I.merit(b,seed.objective)-I.merit(a,seed.objective)||a.hash-b.hash)[0];if(candidate){seed.equipment=seed.equipment.filter(e=>I.slot(ix.items.get(e.hash)||{})!==I.slot(candidate));seed.equipment.push({hash:candidate.hash,perks:I.roll(candidate,seed.objective).map(p=>({socket:p.socket,hash:p.hash})),locked:true,reason:'Matches the selected '+wantedKind.toLowerCase()+' element.'});}}}
 if(!seed.equipment.some(e=>ix.items.get(e.hash)?.kind==='Weapon'&&ix.items.get(e.hash)?.ammo===1)){const primary=catalog.items.filter(i=>i.kind==='Weapon'&&i.tier==='Legendary'&&i.ammo===1&&!seed.equipment.some(e=>e.locked&&I.slot(ix.items.get(e.hash)||{})===I.slot(i))).sort((a,b)=>I.merit(b,seed.objective)-I.merit(a,seed.objective)||a.hash-b.hash)[0];if(primary){seed.equipment=seed.equipment.filter(e=>I.slot(ix.items.get(e.hash)||{})!==I.slot(primary));seed.equipment.push({hash:primary.hash,perks:I.roll(primary,seed.objective).map(p=>({socket:p.socket,hash:p.hash})),locked:true,reason:'Primary-ammo option for sustained play between abilities.'});}}
 const allow=new Set(seed.equipment.map(e=>e.hash)),filtered={...catalog,items:catalog.items.filter(i=>i.tier!=='Exotic'||allow.has(i.hash))},b=I.generate(filtered,seed,{inventory,ownedPreferred:options.ownership==='prefer',alternatives:1,fillAbilities:true,autoMods:true})[0];
 if(!b)throw Error('No legal proposal could be completed. Open a blank build to choose the missing slots.');
 b.id=uuid();b.name=String(options.name||((anchor?.name||'Custom')+' build')).slice(0,120);b.workshop={version:1,anchorHashes:anchors.map(i=>i.hash),source:kind,goal,context,rationale,proposal:true,createdWith:catalog.version};
 if(kind==='starter')b.guide=null;if(kind==='starter'){const sub=ix.refs.get(b.subclassHash),reqs=anchors.map(i=>requirements(catalog,i,classType)),selected=Object.values(b.abilities).map(h=>ix.refs.get(h)).filter(Boolean),named=[...new Set(reqs.flatMap(r=>r.groups.filter(g=>g.hard).flatMap(g=>g.names.filter(name=>selected.some(p=>p.name===name)))))];b.workshop.rationale='Use '+(named.length?named.join(', '):sub.name+' abilities')+' with '+anchors.map(i=>i.name).join(' and ')+' for '+goalSpec.label.toLowerCase()+'. Supporting gear is chosen for legal slots, matching weapon conditions and relevant perk options. Review the activation conditions below.';}
 b.notes=kind==='starter'?b.workshop.rationale:b.notes;b.updated=new Date().toISOString();return Art.assign(catalog,b,{artifactHash:options.artifactHash});
}
function fill(catalog,build,inventory=[]){
 const chosen=new Set(build.equipment.map(e=>e.hash)),filtered={...catalog,items:catalog.items.filter(i=>i.tier!=='Exotic'||chosen.has(i.hash))},base=structuredClone(build);base.equipment=base.equipment.map(e=>({...e,locked:true}));
 if(!base.subclassHash){const s=chooseSubclass(catalog,base.classType,base.equipment.map(e=>index(catalog).items.get(e.hash)).filter(functional).map(i=>requirements(catalog,i,base.classType)));if(s)base.subclassHash=s.hash;}
 const result=I.generate(filtered,base,{inventory,alternatives:1,fillAbilities:true,autoMods:true})[0];if(!result)throw Error('Resolve the listed conflicts before filling slots.');result.id=build.id;result.name=build.name;return result.artifactPlan?result:Art.assign(catalog,result);
}
function review(catalog,build,{context}={}){
 const ix=index(catalog),errors=I.validate(build,catalog).map(text=>({text,kind:'legality'})),warnings=[],supported=[],checks=[],coverage=I.completeness(build,catalog),sub=ix.refs.get(build.subclassHash),e=element(sub),selected=Object.values(build.abilities||{}).map(h=>ix.refs.get(Number(h))).filter(Boolean),items=(build.equipment||[]).map(k=>({entry:k,item:ix.items.get(k.hash)})).filter(x=>x.item),exotics=items.filter(x=>functional(x.item));
 context=context||build.workshop?.context||(build.activity==='Crucible'?'pvp':build.activity==='General PvE'?'team':'solo');
 if(!coverage.hasSubclass)errors.push({text:'Choose a subclass to check its ability pool.',kind:'subclass'});
 if(coverage.missingSlots.length)errors.push({text:'Missing equipment: '+coverage.missingSlots.join(', ')+'.',kind:'equipment'});
 for(const x of exotics){const r=requirements(catalog,x.item,build.classType,x.entry);
 if(!r.text)warnings.push({text:x.item.name+': the functional effect is unavailable. Review it in game.',kind:'effect'});
 if(r.classItem)warnings.push({text:x.item.name+': verify your actual two Spirit perks. Manifest defaults do not prove your roll; the full random-roll interaction is not checked.',kind:'roll'});
 const superAbility=selected.find(p=>category(p)==='Super'),superElements=r.classItem?[e]:[...(ix.plugElements.get(superAbility?.hash)||(e!=='Prismatic'?new Set([e]):[]))];
 if(r.superElements.length&&!superElements.length)warnings.push({text:x.item.name+': the selected Super element could not be resolved. Confirm its requirement in game.',kind:'element'});
 else if(r.superElements.length&&!r.superElements.some(e=>superElements.includes(e)))errors.push({text:x.item.name+' names '+r.superElements.join(' or ')+' for its '+(r.classItem?'subclass':'Super')+' condition; selected '+(superElements.join(' / ')||'none')+'.',kind:'element'});
 else if(r.superElements.length)supported.push(x.item.name+': '+superElements.join(' / ')+' matches the published '+(r.classItem?'subclass':'Super')+' condition.');
 for(const g of r.groups){const matches=selected.filter(p=>g.names.includes(p.name));if(!matches.length)(g.hard?errors:warnings).push({text:x.item.name+' mentions '+g.names.join(' / ')+'. Review this part of the effect against your selected '+g.kind.toLowerCase()+'.',kind:'ability'});else supported.push(x.item.name+': '+matches.map(p=>p.name).join(', ')+' appears in its '+g.kind.toLowerCase()+' effect.');}
 if(r.grenadeElements.length){const matches=selected.some(p=>category(p)==='Grenade'&&r.grenadeElements.some(e=>ix.plugElements.get(p.hash)?.has(e)));if(!matches)errors.push({text:x.item.name+' names a '+r.grenadeElements.join(' / ')+' grenade; select a matching grenade.',kind:'ability'});else supported.push(x.item.name+': the selected grenade matches the listed element.');}
 if(r.weaponTypes.length){const match=items.some(x=>x.item.kind==='Weapon'&&r.weaponTypes.some(t=>D.normalize(x.item.type).includes(D.normalize(t))));if(match)supported.push(x.item.name+': a listed weapon type is equipped.');else errors.push({text:x.item.name+' names a weapon type: '+r.weaponTypes.join(' / ')+'.',kind:'weapon'});}
 if(r.weaponElements.length){const match=items.some(x=>x.item.kind==='Weapon'&&r.weaponElements.includes(x.item.damage));if(match)supported.push(x.item.name+': a matching weapon element is equipped.');else errors.push({text:x.item.name+' names '+r.weaponElements.join(' / ')+' weapons; none is equipped.',kind:'weapon'});}
 for(const [flag,kind]of [[r.matchingGrenade,'Grenade'],[r.matchingSuper,'Super']])if(flag){const ability=selected.find(p=>category(p)===kind),wanted=[...(ix.plugElements.get(ability?.hash)||[])];if(!wanted.length)warnings.push({text:x.item.name+': the selected '+kind.toLowerCase()+' element could not be resolved.',kind:'element'});else if(!items.some(x=>x.item.kind==='Weapon'&&wanted.includes(x.item.damage)))errors.push({text:x.item.name+' needs weapon final blows/damage matching the selected '+kind.toLowerCase()+' element ('+wanted.join(' / ')+').',kind:'weapon'});else supported.push(x.item.name+': a weapon matches the selected '+kind.toLowerCase()+' element.');}
 if(context.startsWith('solo')&&/allies|teammates|fireteam members/i.test(r.text))warnings.push({text:x.item.name+': some benefits mention allies and are limited in solo play.',kind:'context'});
 if(!r.groups.length&&!r.superElements.length&&!r.weaponTypes.length&&!r.weaponElements.length)warnings.push({text:x.item.name+': read its trigger conditions below. No complete mechanical rule is available for this effect.',kind:'coverage'});
 checks.push({name:x.item.name,effect:r.text,conditions:r.conditions,classItem:r.classItem});
 }
 const cap=I.fragmentCapacity(build,catalog);if(cap===null)warnings.push({text:'Fragment capacity is not published. Check it in game.',kind:'capacity'});
 for(const kind of ['Aspect','Grenade','Melee','Super','Class ability']){const pool=sub?.sockets.some(s=>s.options.some(h=>category(ix.refs.get(h)||{})===kind));if(pool&&!selected.some(p=>category(p)===kind))errors.push({text:'Choose at least one '+kind.toLowerCase()+'.',kind:'ability'});}
 if(context==='pvp'&&exotics.some(x=>/combatants/i.test(effect(x.item,x.entry))))warnings.push({text:'Some effects explicitly mention combatants. Verify which portions apply against Guardians in Crucible.',kind:'context'});
 if(items.some(x=>x.item.kind==='Weapon')&&!items.some(x=>x.item.kind==='Weapon'&&x.item.ammo===1))warnings.push({text:'No Primary-ammo weapon is selected. Plan how you will sustain ammunition.',kind:'ammo'});
 const original=B.checked(catalog,build);if(original)for(const text of D.checkRequirements(catalog,build,original.recipe))errors.push({text,kind:'guide-requirement'});if(original&&!original.matches)warnings.push({text:'This saved loadout differs from its original curated direction. Its original walkthrough may no longer describe the proposed loop.',kind:'guide'});
 const artifact=Art.validate(catalog,build);for(const text of artifact.errors)errors.push({text,kind:'artifact'});for(const text of artifact.warnings)warnings.push({text,kind:'artifact'});
 const analysis=I.analyze({...build,equipment:build.equipment.filter(e=>{const item=ix.items.get(e.hash);return !item||!(item.kind==='Armor'&&item.tier==='Exotic'&&I.slot(item)===I.slots[7]);})},catalog);if(!analysis.sources.some(s=>I.descriptionFit(s.text,build.objective)>0||(I.perkRoles[s.name]||[]).some(t=>(I.objectives[build.objective]||[]).includes(t))))warnings.push({text:'No selected effect could be matched to '+build.objective+'. Review whether this proposal serves your chosen focus.',kind:'objective'});
 const status=errors.length?'Needs changes':warnings.length?'Needs review':'Compatible to try';
 return {status,errors,warnings,supported:[...new Set(supported)],checks,analysis,coverage,sets:A.active(catalog,build),legal:!I.validate(build,catalog).length,complete:coverage.hasSubclass&&!coverage.missingSlots.length,notice:'Checks equipment legality and published effect conditions. Damage, uptime, activity performance, account unlocks and hidden interactions still need testing. Shared keywords alone do not prove a working loop.',version:catalog.version,updated:catalog.updated,context,artifact};
}
const api={families,functional,effectSources,effect,requirements,recommendations,propose,fill,review,element,category};
if(typeof module!=='undefined')module.exports=api;else root.Forge=api;
})(globalThis);
