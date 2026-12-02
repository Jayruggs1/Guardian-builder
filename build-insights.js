(function(root){
'use strict';
const D=typeof module!=='undefined'?require('./directions.js'):root.Directions,I=typeof module!=='undefined'?require('./intelligence.js'):root.Intelligence,A=typeof module!=='undefined'?require('./armor-sets.js'):root.ArmorSets,G=typeof module!=='undefined'?require('./guardian.js'):root.Guardian;
const normalize=D.normalize;
function selectedEffects(item){return [...new Set(I.entries(item).flatMap(s=>s.options.filter(p=>p.hash===s.initial||s.options.length===1).map(p=>p.description)).filter(Boolean))].join('\n')||item.description||'';}
function checked(catalog,build){
 const original=D.recipes.find(r=>r.id===build.guide?.id&&r.classType===build.classType);if(!original)return null;
 const recipe=D.recipeForGoal(original,original.goals.includes(build.guide?.goal)?build.guide.goal:original.goals[0],build.guide?.secondary||''),direction=D.resolve(catalog,recipe);
 const selected=Object.values(build.abilities||{}).map(h=>(catalog.references||[]).find(i=>i.hash===h)).filter(Boolean);
 const matches=direction.available&&direction.subclass.hash===build.subclassHash&&(build.equipment||[]).some(e=>{const item=catalog.items.find(i=>i.hash===e.hash);return item?.kind==='Armor'&&item.classType===build.classType&&D.normalize(item.name)===D.normalize(recipe.exotic)&&new RegExp(recipe.guard,'i').test(D.intrinsic(item));})&&recipe.required.every(name=>selected.some(i=>normalize(i.name)===normalize(name)))&&D.checkRequirements(catalog,build,recipe).length===0;
 return {...direction,matches};
}
function pairingRules(recipe,context='solo'){
 return [
 {name:'Verglas Curve',guard:/stasis arrows.*create stasis crystals/is,fit:()=>recipe.goals.includes('shatter')&&recipe.element==='Stasis',why:'Creates an additional supply of Stasis crystals for the shatter and construct-detonation plan.',use:'Earn Stasis arrows with weapon final blows, then hip-fire them into the environment to create crystals.',caution:'The armor detonation still needs four Seventh Seraph pieces and active Warmind Charges. Weapon crystals do not bypass those conditions.'},
 {name:'Wicked Implement',guard:/precision hits.*slowed/is,fit:()=>recipe.element==='Stasis'&&recipe.goals.some(g=>['freeze','shatter','frost_armor'].includes(g)),why:'Adds weapon-based Slow and a conditional Stasis-shard route between ability uses.',use:'Land rapid precision hits for Creeping Attrition, then follow its crystal-destruction or precision-final-blow condition for a shard.',caution:'Shard production requires Creeping Attrition. A shard only grants Frost Armor when your selected Harvest or another explicit source supplies it.'},
 {name:'Bad Juju',guard:/grant super energy/is,fit:()=>recipe.goals.includes('super')&&!recipe.weaponDamage,why:'Adds a weapon-final-blow source of Super energy to your orb and ability plan.',use:'Secure weapon final blows to build String of Curses and receive its listed Super-energy benefit.',caution:'It requires final blows; sustained boss damage alone does not satisfy this weapon trigger. Keep a matching weapon available for Harmonic Siphon.'},
 {name:'Monte Carlo',guard:/damage.*reduces your melee cooldown/i,fit:()=>recipe.weapon==='Monte Carlo'||recipe.stats?.includes('Melee'),why:'Weapon damage helps rebuild your powered melee between ability uses.',use:'Deal weapon damage while waiting for your melee. Final blows can fully recharge it.',caution:'The full recharge is a chance on a final blow, not a guarantee.'},
 {name:"Traveler's Chosen",guard:/consume stacks.*melee, grenade, and class ability energy/is,fit:()=>!recipe.weaponTypes&&recipe.stats?.some(s=>['Melee','Grenade','Class'].includes(s)),why:'Bank ability energy while your weapons carry the fight.',use:'Earn Gathering Light stacks with final blows, then use its alternate action to spend them for ability energy.',caution:'You must build and consume stacks; this does not give an unconditional ability loop.'},
 {name:'Lumina',guard:/using a noble round on an ally heals them/i,fit:()=>context.startsWith('team')&&recipe.goals.includes('support'),why:'Adds weapon-based ally healing to your support role.',use:'Collect Remnants after final blows, then hipfire Noble Rounds at teammates.',caution:'The healing needs an ally. This pairing is for fireteam play.'},
 {name:'Red Death Reformed',guard:/final blows with this weapon cure you/i,fit:()=>recipe.goals.some(g=>['heal','survival'].includes(g)),why:'Adds a weapon-triggered heal when your ability sustain is unavailable.',use:'Secure a weapon final blow for Cure; reload afterward to cure nearby allies.',caution:'Cure needs the stated final-blow trigger and is different from Restoration.'},
 {name:'Tessellation',guard:/final blows grant grenade.*energy/i,fit:()=>recipe.goals.includes('grenade'),why:'Weapon final blows support grenade recovery.',use:'Use the weapon for final blows between grenade casts.',caution:'Its alternate action consumes your grenade. Keep that grenade available when the armor loop needs it.'}
 ];
}
function matchesWeapon(recipe,item,context='solo'){
 if(item?.kind!=='Weapon'||item.tier!=='Exotic')return false;
 if(recipe.weaponTypes&&!recipe.weaponTypes.some(t=>normalize(item.type).includes(normalize(t))))return false;
 if(recipe.weaponAmmo&&item.ammo!==recipe.weaponAmmo)return false;
 const rule=pairingRules(recipe,context).find(r=>normalize(r.name)===normalize(item.name));
 if(rule&&rule.fit()&&rule.guard.test(selectedEffects(item)))return true;
 if(!recipe.weaponTypes)return false;
 if(recipe.weaponDamage&&item.damage!==recipe.weaponDamage)return false;
 if(recipe.requiredWeaponPerksAny&&!I.entries(item).some(s=>s.options.some(p=>recipe.requiredWeaponPerksAny.some(n=>normalize(n)===normalize(p.name)))))return false;
 return true;
}
function pairings(catalog,direction,inventory=[],context='solo'){
 if(!direction?.available)return {exotics:[],legendaries:[]};
 const recipe=direction.recipe,owned=new Set(inventory.map(i=>i.hash)),rows=[];
 const rules=pairingRules(recipe,context);
 for(const rule of rules){
 if(!rule.fit())continue;
 const candidates=catalog.items.filter(i=>i.kind==='Weapon'&&i.tier==='Exotic'&&normalize(i.name)===normalize(rule.name)&&rule.guard.test(selectedEffects(i))&&(!recipe.weaponTypes||recipe.weaponTypes.some(t=>normalize(i.type).includes(normalize(t))))&&(!recipe.weaponAmmo||i.ammo===recipe.weaponAmmo)).sort((a,b)=>Number(owned.has(b.hash))-Number(owned.has(a.hash))||Number(!!b.source)-Number(!!a.source)||a.hash-b.hash);
 if(candidates[0])rows.push({item:candidates[0],why:rule.why,use:rule.use,caution:rule.caution,owned:owned.has(candidates[0].hash),evidence:selectedEffects(candidates[0])});
 }
 if(recipe.weaponTypes)for(const w of D.weaponSuggestions(catalog,direction,inventory,100).filter(w=>w.item.tier==='Exotic')){
 if(rows.some(r=>normalize(r.item.name)===normalize(w.item.name)))continue;
 rows.push({item:w.item,why:'Matches the weapon type required by '+recipe.exotic+'.',use:'Use it for the '+recipe.weaponTypes.join(' / ')+' part of the listed armor loop.',caution:'The weapon type fits; review its specific effect and ammo needs before choosing it.',owned:w.owned,evidence:selectedEffects(w.item)});
 }
 const target=D.weaponTarget(catalog,direction,inventory),legendaryRows=D.weaponSuggestions(catalog,direction,inventory,100).filter(w=>w.item.tier==='Legendary'&&w.item.hash!==target?.item.hash);if(target)legendaryRows.unshift(target);const legendaries=legendaryRows.slice(0,2).map(w=>({...w,why:w.matches.length?'Look for '+w.matches.join(', ')+' in its available perk columns.':'Matches the required '+w.item.type+' weapon type.',caution:'These are available perk options, not a guarantee that your copy has them.'}));
 return {exotics:rows.slice(0,3),legendaries};
}
function explain(catalog,build,inventory=[],mode='saved'){
 const direction=checked(catalog,build),recipe=direction?.recipe,items=(build.equipment||[]).map(e=>catalog.items.find(i=>i.hash===e.hash)).filter(Boolean),exotic=items.find(i=>i.kind==='Armor'&&i.tier==='Exotic');
 const abilities=Object.values(build.abilities||{}).map(h=>(catalog.references||[]).find(i=>i.hash===h)).filter(Boolean).map(item=>({item,essential:!!recipe?.required.some(n=>normalize(n)===normalize(item.name))}));
 const sets=A.active(catalog,build).map(entry=>({...entry,reason:A.profiles[entry.set.name]?.why||'Use the published set effects to decide whether this supports your loop.'})),context=build.activity==='Crucible'?'pvp':build.activity==='General PvE'?'team':'solo';
 return {build,mode,direction,recipe,checked:!!direction?.matches,summary:direction?.matches?recipe.summary:'A saved loadout you can review and customize.',why:direction?.matches?recipe.why:'Review each equipped effect and check that its activation conditions support the way you want to play.',exotic,abilities,sets,pairings:pairings(catalog,direction?.matches?direction:null,inventory,context),steps:direction?.matches?recipe.steps:[],cautions:direction?.matches?recipe.cautions:[],stats:build.priorities||[],modified:!!direction&&!direction.matches};
}
function preview(catalog,direction,options={},inventory=[]){
 const plan=D.armorPlan(catalog,direction,options,inventory),r=direction.recipe,build={name:r.title,classType:r.classType,subclassHash:direction.subclass.hash,abilities:direction.abilities,equipment:[{hash:direction.armor.hash},...(plan?.pieces||[]).map(i=>({hash:i.hash}))],priorities:r.stats,activity:options.context?.startsWith('team')?'General PvE':options.context==='pvp'?'Crucible':'Solo PvE',guide:{id:r.id,goal:options.goal,secondary:options.secondary,element:r.element}};
 return explain(catalog,build,inventory,'preview');
}
function targets(catalog,state,build,limit=3){
 if(!build)return [];
 const owned=new Set(state.inventory.map(i=>i.hash)),acquired=new Set(state.wishlist.filter(w=>w.acquired).map(w=>w.hash)),tracked=new Set(state.wishlist.map(w=>w.hash)),info=explain(catalog,build,state.inventory),entries=(build.equipment||[]).map(e=>({e,item:catalog.items.find(i=>i.hash===e.hash)})).filter(x=>x.item);
 const missing=entries.filter(({item})=>!owned.has(item.hash)&&!acquired.has(item.hash)).sort((a,b)=>Number(b.item.kind==='Armor'&&b.item.tier==='Exotic')-Number(a.item.kind==='Armor'&&a.item.tier==='Exotic')||Number(!!b.item.setHash)-Number(!!a.item.setHash));
 const choices=[];
 const add=(item,why,optional=false)=>{if(!item||owned.has(item.hash)||acquired.has(item.hash)||choices.some(t=>t.item.hash===item.hash))return;choices.push({item,why,optional,tracked:tracked.has(item.hash),farm:A.itemFarm(catalog,item),ownershipKnown:state.inventory.length>0});};
 add(missing.find(x=>x.item.kind==='Armor'&&x.item.tier==='Exotic')?.item,'Core armor effect: '+(info.checked?info.recipe.why:'the Exotic armor in your saved loadout.'));
 const armor=missing.find(x=>x.item.kind==='Armor'&&x.item.setHash);add(armor?.item,'Works toward the '+((catalog.sets||[]).find(s=>s.hash===armor?.item.setHash)?.name||'matching armor')+' set bonus.');
 const weapon=missing.find(x=>x.item.kind==='Weapon'),perks=(weapon?.e.perks||[]).map(p=>I.entries(weapon.item).find(s=>s.index===p.socket)?.options.find(o=>o.hash===p.hash)?.name).filter(Boolean);add(weapon?.item,perks.length?'Selected perks: '+perks.join(', '):'A supporting weapon from your saved loadout.');
 for(const x of missing)add(x.item,x.e.reason||'Part of your saved loadout.');
 return choices.slice(0,limit);
}
function dashboard(catalog,state){
 const profile=G.current(state),build=G.activeBuild(state),insight=build?explain(catalog,build,state.inventory):null;
 return {profile,build,insight,next:G.nextAction(state),targets:targets(catalog,state,build),saved:state.builds.filter(b=>b.classType===profile.classType).slice().sort((a,b)=>String(b.updated||b.created||'').localeCompare(String(a.updated||a.created||''))).slice(0,3),inventoryKnown:state.inventory.length>0};
}
const api={matchesWeapon,selectedEffects,checked,pairings,explain,preview,targets,dashboard};
if(typeof module!=='undefined')module.exports=api;else root.BuildInsights=api;
})(globalThis);
