(function(root){
'use strict';
const I=typeof module!=='undefined'?require('./intelligence.js'):root.Intelligence;
const text=s=>String(s||'').replace(/\[([^\]]+)\]/g,(_,label)=>/^(?:Solar|Arc|Void|Stasis|Strand|Kinetic|Sword|Sniper Rifle|Machine Gun|Bow|Auto Rifle|Pulse Rifle|Scout Rifle|Hand Cannon|Fusion Rifle|Linear Fusion Rifle|Rocket Launcher|Grenade Launcher|Special Grenade Launcher|Shotgun|Glaive|Sidearm|Submachine Gun|Trace Rifle)$/i.test(label)?label:'').replace(/[\uE000-\uF8FF]/g,'').replace(/['’]/g,'').replace(/\s+/g,' ').trim();
const norm=s=>text(s).toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const has=(s,n)=>(' '+norm(s)+' ').includes(' '+norm(n)+' ')||(' '+norm(s)+' ').includes(' '+norm(n)+'s ');
const elements=['Solar','Arc','Void','Stasis','Strand','Kinetic'],aliases={Solar:/solar|dawnblade|sunbreaker|gunslinger/i,Arc:/arc|striker|stormcaller/i,Void:/void|sentinel|nightstalker/i,Stasis:/stasis|behemoth|revenant|shadebinder/i,Strand:/strand|berserker|broodweaver|threadrunner/i};
const verbs=['Scorch','Ignition','Radiant','Restoration','Cure','Jolt','Bolt Charge','Amplified','Blind','Devour','Volatile','Weaken','Void Overshield','Freeze','Slow','Shatter','Frost Armor','Threadling','Tangle','Sever','Suspend','Unravel','Woven Mail','Armor Charge','Ionic Trace','Void Breach','Firesprite','Stasis Shard','Micro-missiles'];
function competitive(build){return /crucible|trials|glory/i.test(build.activity||'')&&(!!build.artifactPlan?.competitive||/trials|glory/i.test(build.activity||''));}
function features(catalog,build){
 const equipment=new Map(catalog.items.map(i=>[i.hash,i])),references=I.referencesFor(catalog),map={get:h=>equipment.get(h)||references.get(h)},items=(build.equipment||[]).map(e=>map.get(e.hash)).filter(Boolean),abilities=Object.values(build.abilities||{}).map(h=>map.get(Number(h))).filter(Boolean),sub=map.get(build.subclassHash),subElement=Object.keys(aliases).find(e=>aliases[e].test(sub?.name||''))||'Prismatic';
 const analysis=I.analyze({...build,artifactPlan:null,equipment:(build.equipment||[]).filter(e=>{const i=map.get(e.hash);return !(i?.kind==='Armor'&&i.tier==='Exotic'&&I.slot(i)===I.slots[7]);})},catalog),body=analysis.sources.map(s=>s.text).join(' ');
 return {items,abilities,subElement,body,verbs:verbs.filter(v=>has(body,v)||norm(body).includes(norm(v))),weapons:items.filter(i=>i.kind==='Weapon'),objective:build.objective||'Balanced',team:build.activity==='General PvE'||build.workshop?.context?.startsWith('team')};
}
function fit(perk,feature){
 const body=text(perk.description),before=body.split(/\b(?:grant|grants|create|creates|spawn|spawns|increase|increases|produce|produces|cause|causes|provide|provides)\b/i)[0],reasons=[],gaps=[];
 const types=[['Bow','Combat Bow'],['Sniper Rifle','Sniper Rifle'],['Machine Gun','Machine Gun'],['Sword','Sword'],['Auto Rifle','Auto Rifle'],['Pulse Rifle','Pulse Rifle'],['Scout Rifle','Scout Rifle'],['Hand Cannon','Hand Cannon'],['Fusion Rifle','Fusion Rifle'],['Linear Fusion Rifle','Linear Fusion Rifle'],['Rocket Launcher','Rocket Launcher'],['Grenade Launcher','Grenade Launcher'],['Shotgun','Shotgun'],['Glaive','Glaive'],['Sidearm','Sidearm'],['Submachine Gun','Submachine Gun'],['Trace Rifle','Trace Rifle']];
 const mentioned=types.filter(([name])=>has(body,name)),weaponMatch=mentioned.filter(([,type])=>feature.weapons.some(w=>norm(w.type).includes(norm(type))));
 if(mentioned.length&&!weaponMatch.length)gaps.push('Requires a listed weapon type: '+mentioned.map(([n])=>n).join(' / ')+'.');else if(weaponMatch.length)reasons.push('Uses your '+weaponMatch.map(([n])=>n).join(' / ')+'.');
 const weaponElements=elements.filter(e=>new RegExp('\\b'+e+' (?:damage )?weapons?\\b','i').test(body)),matchingElements=weaponElements.filter(e=>feature.weapons.some(w=>w.damage===e));
 if(weaponElements.length&&!matchingElements.length)gaps.push('Requires '+weaponElements.join(' / ')+' weapon damage.');else if(matchingElements.length)reasons.push('Supports '+matchingElements.join(' / ')+' weapons in this loadout.');
 const named=feature.abilities.filter(p=>has(body,p.name)||p.name.includes(':')&&has(body,p.name.split(':')[0]));if(named.length)reasons.push('Names your '+[...new Set(named.map(p=>p.name))].join(' / ')+'.');
 const required=verbs.filter(v=>has(before,v)||norm(before).includes(norm(v))),missing=required.filter(v=>!feature.verbs.includes(v));
 if(missing.length)gaps.push('Needs a source for '+missing.join(', ')+'; confirm the trigger in game.');
 const shared=verbs.filter(v=>(has(body,v)||norm(body).includes(norm(v)))&&feature.verbs.includes(v));if(shared.length)reasons.push('Connects with '+shared.slice(0,3).join(', ')+' mentioned by your selected effects.');
 if(/allies|fireteam|teammates/i.test(before)&&!feature.team)gaps.push('The trigger needs allies; this build is set to solo play.');
 const role=I.descriptionFit(body,feature.objective);if(role>0)reasons.push('Its effect supports '+feature.objective.toLowerCase()+'.');
 const score=gaps.length?0:(named.length*25+weaponMatch.length*8+matchingElements.length*7+shared.length*3+role*3+1);
 return {score,reasons:reasons.length?reasons:['General option: follow the published trigger condition.'],gaps,description:body};
}
function basic(catalog,build){
 const p=build.artifactPlan;if(!p)return {artifact:null,errors:[]};
 const artifact=(catalog.artifacts||[]).find(a=>a.hash===Number(p.artifactHash));if(!artifact)return {artifact:null,errors:['The selected artifact is missing from these definitions. Choose an available artifact.']};
 const errors=[],used=new Set(),slots=new Set(),selections=p.selections||[];
 if(selections.length>artifact.maxPerks)errors.push('Choose at most '+artifact.maxPerks+' artifact perks.');
 for(const pick of selections){const slot=artifact.slots.find(s=>s.index===Number(pick.socket));if(!slot?.options.includes(Number(pick.hash)))errors.push('Artifact perk does not fit slot '+(Number(pick.socket)+1)+'.');if(slots.has(Number(pick.socket)))errors.push('Two perks occupy one artifact slot.');if(used.has(Number(pick.hash)))errors.push('The same artifact perk is selected more than once.');slots.add(Number(pick.socket));used.add(Number(pick.hash));}
 return {artifact,errors:[...new Set(errors)]};
}
function suggest(catalog,build,artifact,feature=features(catalog,build)){
 const used=new Set(),selections=[],ranked=artifact.perks.map(perk=>({perk,...fit(perk,feature)})),slots=artifact.slots.slice().sort((a,b)=>a.options.length-b.options.length||a.index-b.index);
 for(const slot of slots){const pick=ranked.filter(p=>slot.options.includes(p.perk.hash)&&!used.has(p.perk.hash)&&p.score>0).sort((a,b)=>b.score-a.score||a.perk.hash-b.perk.hash)[0];if(pick){used.add(pick.perk.hash);selections.push({socket:slot.index,hash:pick.perk.hash,reason:pick.reasons.join(' ')});}}
 const selected=selections.map(s=>ranked.find(p=>p.perk.hash===s.hash)),score=selected.reduce((n,p)=>n+p.score,0),reasons=[...new Set(selected.flatMap(p=>p.reasons))].slice(0,3);
 return {artifact,selections:selections.sort((a,b)=>a.socket-b.socket),score,reasons,disabled:competitive(build)};
}
function recommend(catalog,build,limit=3){const f=features(catalog,build);return (catalog.artifacts||[]).map(a=>suggest(catalog,build,a,f)).sort((a,b)=>b.score-a.score||a.artifact.name.localeCompare(b.artifact.name)).slice(0,limit);}
function assign(catalog,build,{artifactHash,competitive:comp}={}){
 const b=structuredClone(build);if(!(catalog.artifacts||[]).length)return b;
 if(comp!==undefined)b.artifactPlan={...(b.artifactPlan||{}),competitive:!!comp};
 const desired=(catalog.artifacts||[]).find(a=>a.hash===Number(artifactHash));if(artifactHash&&!desired)throw Error('The chosen artifact is not available in these definitions.');const suggestion=desired?suggest(catalog,b,desired):recommend(catalog,b,1)[0];
 if(suggestion)b.artifactPlan={artifactHash:suggestion.artifact.hash,selections:suggestion.selections,competitive:comp??b.artifactPlan?.competitive??false,source:'suggested',manifest:catalog.version};
 return b;
}
function validate(catalog,build){
 const r=basic(catalog,build),warnings=[];
 if(!build.artifactPlan){if(build.artifact?.length)warnings.push('An older artifact selection is recorded. Choose and review it with the current artifact slots.');return {...r,warnings,disabled:false};}
 const disabled=competitive(build);if(disabled)warnings.push('Artifact perks are disabled in competitive Crucible modes, including Glory and Trials.');
 else if(build.activity==='Crucible')warnings.push('Artifact recommendations apply only where artifact perks are active. They are disabled in Glory and Trials.');
 if(r.artifact&&!r.errors.length&&!disabled){const f=features(catalog,build);for(const pick of build.artifactPlan.selections||[]){const perk=r.artifact.perks.find(p=>p.hash===Number(pick.hash)),check=perk&&fit(perk,f);if(check?.gaps.length)warnings.push(perk.name+': '+check.gaps.join(' '));}}
 return {...r,warnings:[...new Set(warnings)],disabled};
}
function sources(catalog,build){if(!build.artifactPlan||competitive(build))return [];const r=basic(catalog,build);if(r.errors.length||!r.artifact)return [];return (build.artifactPlan.selections||[]).map(s=>r.artifact.perks.find(p=>p.hash===Number(s.hash))).filter(Boolean).map(p=>({name:p.name,text:text(p.description),hash:p.hash,artifact:true}));}
const api={text,features,fit,recommend,suggest,assign,validate,sources,competitive};
if(typeof module!=='undefined')module.exports=api;else root.Artifacts=api;
})(globalThis);
