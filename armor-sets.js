(function(root){
'use strict';
const I=typeof module!=='undefined'?require('./intelligence.js'):root.Intelligence;
const PATCH='https://www.bungie.net/7/en/News/Article/destiny_update_9_7_0';
const FOCUS='https://www.bungie.net/7/en/News/Article/dev_insights_weapons_artifacts_focusing_preview';
const DIRECTOR='https://www.bungie.net/7/en/News/Article/dev_insights_return_of_the_director';
const HELP='https://help.bungie.net/hc/en-us/articles/49848696022548-Destiny-2-Monument-of-Triumph-and-Update-9-7-0-Support-Guide';
const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const profiles={
 'Triumphal Anthem':{tags:['pvp','survival','ammo'],why:'Slide to collect nearby ammo; weapon damage enables the sliding defence bonus.'},
 'Seventh Seraph':{tags:['grenade','scorch','ignition','adclear','shatter','freeze'],why:'Qualifying area-of-effect, Solar ability, Seventh Seraph or IKELOS final blows build Warmind Charges. With four pieces, destroying a construct such as a Stasis crystal while charged releases a Solar detonation that damages enemies and heals allies.',condition:'Two pieces provide Warmind Charges; four provide the detonation. A Solar subclass is not required. Build charges before destroying a crystal.'},
 'Techsec':{tags:['weapon_damage','control'],types:['Auto Rifle','Hand Cannon','Scout Rifle','Pulse Rifle'],why:'Kinetic damage breaks shields and constructs more effectively; powerful defeats or shield breaks add crowd disorientation.',condition:'Use a Kinetic damage weapon. Stasis and Strand are not Kinetic.',damage:['Kinetic']},
 "Oryx's Memory":{tags:['ammo','invisibility','survival'],why:'Powerful-enemy defeats help ammo progress and prepare a defensive invisibility trigger.'},
 'Iron Panoply Set':{tags:['survival','heal','pvp'],why:'Low-health weapon defeats provide healing, with additional defensive benefits when your shields break.'},
 'Resonant Fury':{tags:['melee','heal','survival'],why:'The two-piece bonus supports recovery after powerful melee hits; four pieces let weapon hits build healing for a weapon swap.'},
 'Reverie Dawn':{tags:['survival','heal','balanced'],why:'A burst of incoming damage starts a protective effect; its expiry or your rapid defeats can trigger Cure.'},
 'Luminopotent':{tags:['jolt','bolt_charge','grenade'],elements:['Arc'],sources:['jolt'],fourNeedsSource:['jolt'],why:'Four pieces turn Jolt defeats into Ionic Traces. Two pieces improve Fusion and Heat weapon handling while amplified.',condition:'Keep a reliable Jolt source in your abilities or weapon perks.'},
 'Kentarch 3':{tags:['melee','support'],why:'Being near allies improves weapon handling; four pieces make weapon defeats return melee energy to you and nearby allies.'},
 'Great Hunt':{tags:['grenade','ammo','survival'],why:'Grenade final blows trigger defence with two pieces and extra Heavy ammo progress with four.'},
 "Atheon's Memory":{tags:['super','balanced','support'],why:'An active subclass buff and sustained damage can produce Orbs of Power with four pieces.'},
 'Cruel Electrum':{tags:['pvp','survival','weapon_damage'],why:'Primary weapons receive benefits when allies are defeated or you are solo; Primary final blows support radar concealment.'},
 "Legacy's Oath":{tags:['melee','adclear','super'],why:'Powered melee final blows add disorientation; broken shields or a Super cast can release micro-missiles.'},
 'AION Adapter':{tags:['boss','burst','survival'],types:['Rocket Launcher','Grenade Launcher'],why:'Launcher final blows activate area-damage protection, supporting a launcher-focused loadout.'},
 'Collective Psyche':{tags:['suspend','scorch','heal','transcendence'],elements:['Solar','Strand','Prismatic'],sources:['suspend','unravel','sever','radiant','restoration'],why:'Four pieces extend Suspend, Unravel and Sever on enemies, and Radiant and Restoration on you.'},
 'Bushido':{tags:['heal','survival','weapon_damage'],fourTypes:['Bow','Shotgun','Sword'],why:'Freshly drawn or reloaded weapon final blows heal you. The four-piece protection additionally needs Bow, Shotgun or Sword final blows.'},
 'AION Renewal':{tags:['balanced','survival'],types:['Rocket Launcher','Grenade Launcher'],why:'Launcher final blows followed by sprinting enable Speed Booster; the four-piece effect supports emergency movement.'},
 "Techeun's Regalia":{tags:['survival','grenade','melee','class_ability','balanced'],why:'Finishers add protection and Slow; damage and defeats build the four-piece defensive effect and eventually improve ability recharge.'},
 "Apostate's Blade":{tags:['melee','scorch','heal'],elements:['Solar','Prismatic'],sources:['radiant','restoration','cure'],fourNeedsSource:['radiant','restoration','cure'],why:'Finishers bank a healing trigger. Four pieces let melee hits Scorch while you have Radiant, Restoration or Cure.'},
 'CODA':{tags:['transcendence','grenade','melee'],pieces:2,why:'Light weapon final blows support Grenade stat; Darkness or Kinetic weapon final blows support Melee stat.',condition:'The four-piece loop needs both Light and Darkness weapon defeats. This recommendation starts at two pieces.'},
 'Yearning Echo':{tags:['super','grenade','melee','transcendence','balanced'],why:'Collecting ammo, orbs and elemental pickups builds defence; four pieces improve energy from orbs and elemental pickups.'},
 'TM Custom':{tags:['boss','burst','weapon_damage'],why:'Stowing after a powerful defeat supports healing. Four pieces reward precision damage with a freshly drawn weapon.'},
 'Deep Explorer':{tags:['heal','survival','sustained'],why:'Incoming damage builds reload benefits; four pieces turn stored benefits into healing when you stow the weapon.'},
 'Taken King':{tags:['super','support'],why:'Finishers or ally revives start a Super-stat benefit, with orbs extending it and ability defeats potentially producing allied moths.'},
 'First Ascent':{tags:['transcendence'],elements:['Prismatic'],why:'Use multiple damage elements to improve Transcendence gains; four pieces return grenade energy while Transcendence is active.'},
 'Dark Age':{tags:['melee','class_ability','heal'],why:'Melee and Sword hits build Initiative; four pieces turn a class ability into a healing zone while Initiative is active.'},
 'Iron Battalion Set':{tags:['super','weapon_damage','pvp'],why:'Primary weapons gain handling and reload benefits; Super final blows support a refund after the Super ends.'},
 'Cyberserpent Null':{tags:['ammo','sustained','balanced'],why:'Sprint to start the weapon-handling benefit; four pieces add Special ammo progress from qualifying final blows.'},
 'Circuit':{tags:['jolt','survival','balanced'],why:'Movement builds recovery and Speed Booster; four pieces add Jolt when you slide with Speed Booster active.'},
 'New Demotic':{tags:['pvp','support'],why:'Sliding supports Primary weapon flinch resistance; ally defeats or revives provide handling and aiming-speed benefits.'},
 'Thriving Survivor':{tags:['grenade','adclear','weapon_damage'],why:'Grenade defeats improve Primary and Heat weapon handling; multi-defeats support Weapons and Grenade stats and ammo generation.'},
 'Dreambane':{tags:['grenade','melee','survival'],why:'Powerful-target defeats grant Unstable Essence and ability-stat bonuses. Four pieces add healing through weapon damage or defeats while the effect is active.'},
 'Wild Anthem':{tags:['weapon_damage','sustained','pvp'],why:'The bottom of a magazine reloads faster; reloading then improves handling and reduces flinch.'},
 'Pantheos Resplendent':{tags:['survival','adclear'],why:'Ammo pickups grant Armor Charge and Health stat; damage to major targets prepares a damage bonus against lesser enemies.'},
 'Swordmaster':{tags:['melee','survival'],fourTypes:['Sword','Glaive'],why:'Melee, Sword and Glaive hits Exhaust targets so they deal less damage. The four-piece bonus additionally uses Sword or Glaive blocking.'},
 'Wayward Psyche Set':{tags:['super','heal','ammo'],why:'Ammo pickups reload stowed Special weapons; four pieces support health recovery while moving after dealing Super damage.'},
 'Eutechnology':{tags:['volatile','devour','adclear'],damage:['Void'],why:'Rapid Void defeats create a Void Breach. Four pieces turn a later Void weapon defeat into a detonation after collecting the Breach.'},
 'Veritas':{tags:['melee','heal','support'],why:'Finishers or successive powered melee defeats create Light elemental pickups; four pieces reward powerful-target finishers with healing and allied moths.'},
 'Wildwood':{tags:['weapon_damage','sustained'],why:'Precision final blows while aiming support defence. Four pieces reward continued precision defeats with weapon benefits.'},
 "Nezarec's Nightmare":{tags:['devour','survival','super'],why:'Debuffed-enemy defeats can create Orbs of Power. Four pieces give Devour from powerful-target finishers and add defence during Devour.'},
 'Per Audacia':{tags:['pvp','weapon_damage'],why:'Primary weapon defeats build movement, range and handling; four pieces improve sprinting and sliding.'},
 "Crota's Memory":{tags:['melee','adclear','survival'],why:'Melee final blows cause explosions. Four pieces gradually improve defence while you remain in combat.'},
 'Promised':{tags:['weapon_damage','survival'],why:'Powerful-enemy final blows grant a weapon-and-defence effect; four pieces add bursts through continued weapon damage during it.'},
 'Smoke Jumper Set':{tags:['heal','survival','ammo'],why:'Orb pickups give brief protection. Four pieces add health and Special ammo progress from powerful-target finishers.'},
 'Shrewd Survivor':{tags:['weapon_damage','sustained'],types:['Hand Cannon','Submachine Gun','Heat'],why:'Swap to the supported weapon types for handling and accuracy, then keep dealing damage and final blows for the weapon-stat loop.'},
 'Disaster Corps Set':{tags:['heal','support','survival'],types:['Auto Rifle','Scout Rifle','Sidearm'],why:'Reload a supported weapon after a final blow for recovery. Four pieces support those weapons after critical health or healing a critically injured ally.'},
 'Crystocrene':{tags:['frost_armor','freeze','shatter','survival','ammo','super'],why:'Time out of combat prepares ammo progress and an orb on your next defeat. Four pieces also build Frost Armor before you re-enter combat.'},
 'Exodus Down':{tags:['heal','survival'],pieces:2,why:'Broken shields pull nearby ammo and orbs toward you. Start at two pieces; the four-piece effect additionally requires an Armor Charge engine.'},
 'Last Discipline':{tags:['ammo','sustained'],why:'Primary weapon defeats improve reload speed. Four pieces make Orb of Power pickups add Special ammo progress.'},
 'Twofold Crown':{tags:['heal','pvp','survival'],why:'Ammo pickups heal you; four pieces add radar resolution after Primary weapon final blows.'},
 'Thunderhead':{tags:['grenade','threadlings','survival'],elements:['Strand','Prismatic'],sources:['unravel'],fourNeedsSource:['unravel'],why:'Grenade use gives close-range protection. Four pieces return grenade energy from defeats against Unraveled enemies.',condition:'Apply Unravel before expecting the four-piece grenade return.'},
 'Spacewalk':{tags:['grenade','control','adclear'],why:'Four pieces add a disorienting pulse to grenade detonations; two pieces boost Primary damage against disoriented combatants.'},
 'Flain':{tags:['threadlings','heal','survival'],why:'Taking combatant damage can spawn Threadlings. Four pieces let their hits heal you for a short period after your shields break.'},
 'Ferropotent':{tags:['ammo','survival'],why:'Shield regeneration briefly improves defence. Four pieces help build Special or Heavy ammo progress while reserves are low.'},
 'Lustrous':{tags:['heal','scorch','ignition','survival'],damage:['Solar'],why:'Healing improves Solar weapon handling; four pieces let rapid Solar final blows heal you.'},
 'Sage Protector':{tags:['grenade','class_ability','weapon_damage'],types:['Sword'],why:'Sword hits return grenade and class energy; four pieces reward guarding and following up with Sword hits.'}
};
const destinations={
 'Seventh Seraph':'Cosmodrome','Exodus Down':'Nessus','Wildwood':'EDZ','Reverie Dawn':'Dreaming City','Dreambane':'Moon','Crystocrene':'Europa','Veritas':"Savathun's Throne World",'Thunderhead':'Neptune','First Ascent':'The Pale Heart'
};
const vanguard=new Set(['Techsec','Smoke Jumper Set','Bushido','Ferropotent','Wild Anthem','Swordmaster','Eutechnology','Luminopotent']);
const crucible=new Set(['Triumphal Anthem','Last Discipline','Disaster Corps Set']);
const indexes=new WeakMap();
function index(catalog){
 if(indexes.has(catalog))return indexes.get(catalog);
 const byHash=new Map(catalog.items.map(i=>[i.hash,i])),pieces=new Map();
 for(const set of catalog.sets||[]){
 const hashes=new Set(set.items||[]);
 pieces.set(set.hash,catalog.items.filter(i=>i.kind==='Armor'&&i.tier==='Legendary'&&(i.setHash===set.hash||hashes.has(i.hash))));
 }
 const result={byHash,pieces,refs:new Map((catalog.references||[]).map(i=>[i.hash,i]))};indexes.set(catalog,result);return result;
}
function setPieces(catalog,set,classType,inventory=[]){
 const owned=new Set(inventory.map(i=>i.hash)),slots=new Map();
 for(const i of index(catalog).pieces.get(set.hash)||[]){if(i.classType!==Number(classType))continue;const slot=I.slot(i);if(!I.slots.slice(3).includes(slot))continue;if(!slots.has(slot))slots.set(slot,[]);slots.get(slot).push(i);}
 return [...slots.values()].map(pool=>pool.sort((a,b)=>Number(owned.has(b.hash))-Number(owned.has(a.hash))||a.hash-b.hash)[0]).sort((a,b)=>I.slots.indexOf(I.slot(a))-I.slots.indexOf(I.slot(b)));
}
function farm(catalog,set){
 const pieces=index(catalog).pieces.get(set.hash)||[],raw=[...new Set(pieces.map(i=>i.source).filter(s=>s&&!/random perks|reacquired|collections/i.test(s)))],source=raw.join(' / '),name=set.name;
 let type='Other',activity=source.replace(/^Source:\s*/,'')||'Acquisition not checked',route='',steps=[],note='',links=[PATCH],known=true,access='Check activity access in Destiny.';
 if(destinations[name]){
 type='Destination';activity=destinations[name];route='Destinations → '+activity;
 steps=name==='First Ascent'?['Unlock access to the Pale Heart and launch its exploration activities.','Check Overthrow and destination reward previews for the set before repeating.']:['Travel to '+activity+' and complete its Public Events.','Aim for Heroic events when comfortable; watch the destination map for a Distortion.'];
 note='Rewards are random. Use newly dropped pieces that actually show the set bonus; a matching old appearance is not enough.';links=[DIRECTOR,PATCH];
 }else if(/raid/i.test(source)){
 type='Raid';activity=source.replace(/^Source:\s*/,'').replace(/[".]/g,'').replace(/Epic Raid/i,'Epic raid');route='Destinations → Raids and Dungeons → '+activity;
 steps=['Bring a prepared fireteam and complete encounters in this raid.','For repeated high-tier farming, check whether it is one of the featured raids in the Director.'];note='The app does not know this week’s featured raids or exact encounter drops. Hidden chests have weekly reward limits.';access='Requires access to the listed raid. A six-player team is normally used.';links=[PATCH,HELP];
 }else if(/dungeon|Vesper|Sundered Doctrine|Equilibrium/i.test(source)){
 type='Dungeon';activity=source.replace(/^Source:\s*/,'').replace(/Complete the /,'').replace(/[".]/g,'').replace(/^Dungeon /,'');route='Destinations → Raids and Dungeons → '+activity;
 steps=['Enter this dungeon with a prepared fireteam and complete its encounters.','Check the featured dungeons in the Director before repeating for high-tier rewards.'];note='Exact encounter drops and this week’s rotation are not checked. Hidden chests have weekly reward limits.';access='Requires access to the listed dungeon; designed for up to three players.';links=[PATCH,HELP];
 }else if(vanguard.has(name)){
 type='Vanguard';activity='Zavala · Vanguard focusing';route='Tower → Commander Zavala → Gear focusing';
 steps=['Earn Vanguard Engrams through Vanguard activities.','Inspect Zavala’s focusing pages and select '+name+' for your class.'];
 note='Check the set and piece in the offer preview before spending. Some pools require Vanguard Ciphers; account Power and unlocks affect available tiers.';links=[FOCUS];
 }else if(crucible.has(name)||/Glory Matches/i.test(source)){
 type='Crucible';activity='Shaxx · Crucible focusing';route='Tower → Lord Shaxx → Gear focusing';
 steps=['Play Crucible Ops to earn Crucible Engrams.','Inspect Shaxx’s focusing pages for '+name+'; Competitive gear can require Crucible Ciphers.'];note='Confirm the set in the preview; available focusing tiers depend on account Power.';links=[FOCUS];
 }else if(/Trials/i.test(source)){
 type='Trials';activity='Trials of Osiris · Saint-14';route='Destinations → Crucible Ops → Trials / Tower → Saint-14';
 steps=['Check whether Trials is active, then earn its engrams through Trials play.','Inspect Saint-14’s focusing offers for this set.'];note='Trials is a weekend playlist and is replaced when Iron Banner is active. Confirm the current offer and costs.';access='Trials has account, SMS and expansion access requirements.';links=[FOCUS,HELP];
 }else if(/Iron Banner/i.test(source)){
 type='Iron Banner';activity='Iron Banner · Saladin';route='Destinations → Crucible Ops → Iron Banner / Tower → Saladin';
 steps=['Wait for Iron Banner to be active and earn Iron Banner Ciphers from matches.','Inspect Saladin’s focusing offers for this set.'];note='Iron Banner is periodic. The app does not claim it is active today.';links=[FOCUS,HELP];
 }else if(/Gambit/i.test(source)){
 type='Gambit';activity='Gambit · Drifter';route='Destinations → Gambit Ops / Tower → Drifter';
 steps=['Play Gambit to earn Gambit Engrams.','Inspect the Drifter’s tiered armor focusing for this set.'];note='Preview the set and piece before spending.';links=[FOCUS];
 }else if(/Sparrow Racing/i.test(source)){
 type='Racing';activity='Sparrow Racing League';route='Destinations → Sparrow Racing League';
 steps=['Select Sparrow Racing League and inspect its rewards.','Complete races for the racing reward pool.'];note='Reward drops are random.';links=[HELP];
 }else if(/Solstice/i.test(source)){
 type='Legacy reward';activity='Monument of Triumph · Solstice armor rewards';route='Tower → Monument of Guardian Tenets';
 steps=['Earn Legendary Marks from Monument of Triumph Triumphs.','Inspect the Tenet vendors for the Solstice armor reward that previews this set.'];note='Solstice is retired. Do not wait for a Solstice event; check the current Monument reward preview.';links=[HELP,'https://www.bungie.net/7/en/News/Article/monument_of_triumph_is_live'];
 }else if(/Kepler/i.test(source)){
 type='Destination';activity='Kepler';route='Destinations → Kepler';
 steps=['Explore Kepler and inspect its activity and destination rewards for this set.','Repeat the activity that previews the armor you want.'];note='Confirm the reward pool before spending time on a specific activity.';access='Kepler access may require The Edge of Fate.';
 }else if(/Renegades/i.test(source)){
 type='Destination';activity='Lawless Frontier';route='Destinations → Lawless Frontier';
 steps=['Inspect Lawless Frontier activity rewards for this set.','Repeat an activity only after confirming it is in the reward preview.'];note='The exact activity and piece drop table are not checked.';access='Requires the relevant Renegades content.';
 }else if(/Pantheon/i.test(source)){
 type='Raid';activity='Pantheon';route='Destinations → Raids and Dungeons → Pantheon';
 steps=['Build a prepared raid team and inspect the featured Pantheon activity rewards.','Complete the required encounters and challenges for this armor pool.'];note='Check the active Pantheon configuration; exact encounter drops are not checked.';links=[PATCH,HELP];
 }else {
 known=false;route=activity;steps=['Open Collections or the relevant vendor in Destiny and check the acquisition hint.'];note='No checked farming route is available. This is not advertised as currently farmable.';
 }
 return {type,activity,route,steps,note,access,known,links,checked:'2026-12-01',evidence:raw.length?'Manifest acquisition source + Bungie activity guidance':'Curated destination or focusing route; confirm the in-game reward preview'};
}
function itemFarm(catalog,item){
 const set=(catalog.sets||[]).find(s=>s.hash===item?.setHash);if(set)return farm(catalog,set);
 if(item?.kind!=='Armor'||item.tier!=='Exotic'||I.slot(item)===I.slots[7])return null;
 return {type:'Exotic focusing',activity:'Master Rahool · Exotic armor',route:'Tower → Master Rahool → Exotic armor focusing',steps:['Earn an Exotic Engram from an activity that lists Exotic rewards.','Inspect the focusing offer for '+item.name+'. For a first acquisition, check Novel Focusing and the offer’s unlock requirements.'],note:'Check the exact named armor, expansion requirements and currency costs before spending. Some pieces have separate acquisition prerequisites.',access:'Available offers depend on account ownership and unlocks.',known:true,links:['https://www.bungie.net/7/en/News/Article/destiny_update_9_0_0_1'],checked:'2026-12-01',evidence:'Bungie Exotic armor focusing guidance; confirm the named offer in game'};
}
function list(catalog,classType,inventory=[]){
 const owned=new Set(inventory.map(i=>i.hash));
 return (catalog.sets||[]).map(set=>({...set,pieces:setPieces(catalog,set,classType,inventory),farm:farm(catalog,set),profile:profiles[set.name]})).filter(s=>s.pieces.length).map(s=>({...s,owned:s.pieces.filter(p=>owned.has(p.hash)).length,inventoryKnown:inventory.length>0})).sort((a,b)=>a.name.localeCompare(b.name));
}
function buildSources(catalog,{recipe={},abilities,exotic,weapon,weaponPerks=[]}={}){
 const ix=index(catalog),selected=abilities?Object.values(abilities).map(h=>ix.refs.get(Number(h))).filter(Boolean):(recipe.required||[]).map(n=>(catalog.references||[]).find(p=>norm(p.name)===norm(n))).filter(Boolean),core=exotic||catalog.items.find(i=>i.kind==='Armor'&&norm(i.name)===norm(recipe.exotic));
 if(core)for(const s of I.entries(core))for(const p of s.options)if(p.category==='intrinsics'&&(p.hash===s.initial||s.options.length===1))selected.push({...p,name:core.name});
 if(weapon)for(const pick of weaponPerks){const p=I.entries(weapon).find(s=>s.index===pick.socket)?.options.find(p=>p.hash===pick.hash);if(p)selected.push(p);}
 const rules=[
 ['jolt',['Spark of Shock','Voltshot','Jolting Feedback'],'jolt'],
 ['restoration',['Karnstein Armlets'],'restoration'],['cure',['Karnstein Armlets','Wormhusk Crown'],'cure'],
 ['radiant',['Ember of Torches'],'radiant'],
 ['unravel',['Arcane Needle','Swarmers'],'unravel'],['sever',['Threaded Spike','Slice'],'sever'],
 ['suspend',['Shackle Grenade'],'suspend']
 ],result=[];
 for(const [tag,names,guard]of rules)for(const source of selected)if(names.some(n=>norm(n)===norm(source.name))&&new RegExp(guard,'i').test(source.description||'')&&!/deprecated|no longer functions/i.test(source.description||''))result.push({tag,name:source.name});
 return result;
}
function setSynergy(catalog,set,recipe={}){
 const descriptions=(set.bonuses||[]).map(b=>b.description).join(' ');
 if(!/warmind charges/i.test(descriptions)||!/stasis crystals/i.test(descriptions))return null;
 const abilityNames=[...(recipe.required||[]),...(recipe.optional||[])],hasGlacier=(recipe.required||[]).includes('Glacier Grenade'),core=catalog.items.find(i=>i.kind==='Armor'&&norm(i.name)===norm(recipe.exotic));
 const intrinsic=core&&I.entries(core).flatMap(s=>s.options.filter(p=>p.category==='intrinsics'&&(p.hash===s.initial||s.options.length===1)).map(p=>p.description)).join(' ');
 const crystalEngine=hasGlacier||/stasis crystal/i.test(intrinsic||'')&&abilityNames.some(n=>/Withering Blade|Barricade|Bleak Watcher/.test(n));
 if(!crystalEngine)return null;
 return {boost:45,reason:'Crystal synergy: create Stasis crystals with this loadout, earn Warmind Charges through qualifying area final blows or the listed weapon routes, then destroy a crystal for the four-piece Solar damage-and-healing detonation.',condition:'Four matching pieces and active Warmind Charges are required for the crystal-triggered detonation. Two pieces alone do not provide it.'};
}
function recommend(catalog,options={},inventory=[]){
 const recipe=options.recipe||{},classType=options.classType??recipe.classType??2,goal=options.goal||'balanced',secondary=options.secondary||'',element=recipe.element||options.element||'',weapon=options.weapon,types=[weapon?.type,...(recipe.weaponTypes||[])].filter(Boolean);
 const rows=[],sources=buildSources(catalog,options);
 for(const set of list(catalog,classType,inventory)){
 const p=set.profile;if(!p||set.bonuses?.length<2||!set.farm.known)continue;
 const mechanicSources=sources.filter(s=>(p.sources||[]).includes(s.tag)),crossElement=!!p.elements&&!p.elements.includes(element)&&mechanicSources.some(s=>(set.bonuses||[]).some(b=>norm(b.description).includes(norm(s.tag))));
 if(p.elements&&!p.elements.includes(element)&&!crossElement)continue;
 if(p.types&&!p.types.some(t=>types.some(k=>norm(k).includes(norm(t)))))continue;
 if(p.damage&&!p.damage.includes(weapon?.damage))continue;
 const synergy=setSynergy(catalog,set,recipe);
 const matches=p.tags.filter(t=>t===goal||t===secondary);if(recipe.preferredSet===set.name&&synergy)matches.push('featured-set');
 const isPvp=['Crucible','Trials','Iron Banner'].includes(set.farm.type);
 if(goal!=='pvp'&&isPvp)continue;
 if(options.farmAccess==='easy'&&['Raid','Dungeon'].includes(set.farm.type))continue;
 const missingFour=!!p.fourNeedsSource&&!sources.some(s=>p.fourNeedsSource.includes(s.tag));
 const count=missingFour?2:p.pieces||(p.fourTypes&&!p.fourTypes.some(t=>types.some(k=>norm(k).includes(norm(t))))?2:4);
 const rank=(p.tags.includes(goal)?50:0)+(secondary&&p.tags.includes(secondary)?18:0)+(['Destination','Vanguard'].includes(set.farm.type)?12:0)+set.owned*2+(goal==='pvp'&&isPvp?10:0);
 rows.push({...set,recommendedPieces:count,reason:(crossElement?'Cross-element fit through '+[...new Set(mechanicSources.map(s=>s.name))].join(' / ')+'. ':'')+(synergy?.reason||p.why),condition:(missingFour?'Start with two pieces: the selected effects do not confirm the required '+p.fourNeedsSource.join(' / ')+' source for the four-piece loop. ':'')+(synergy?.condition||p.condition||''),rank:rank+(synergy?.boost||0)+(crossElement?10:0),matches});
 }
 const matched=rows.filter(r=>r.matches.length||goal==='balanced'),pool=matched.length?matched:rows.filter(r=>r.profile.tags.some(t=>['survival','balanced'].includes(t))).map(r=>({...r,reason:'General-purpose support: '+r.reason}));
 return pool.sort((a,b)=>b.rank-a.rank||a.name.localeCompare(b.name)).slice(0,options.limit||3);
}
function plan(catalog,setHash,classType,count=4,exotic=null,inventory=[]){
 if(![2,4].includes(Number(count)))throw Error('Choose a two-piece or four-piece armor target');
 const set=(catalog.sets||[]).find(s=>s.hash===Number(setHash));if(!set)throw Error('Armor set is unavailable in these definitions');
 const pieces=setPieces(catalog,set,classType,inventory).filter(i=>!exotic||I.slot(i)!==I.slot(exotic));
 if(pieces.length<count)throw Error('Not enough compatible armor slots for this set and Exotic');
 const owned=new Set(inventory.map(i=>i.hash));
 const selected=pieces.sort((a,b)=>Number(owned.has(b.hash))-Number(owned.has(a.hash))||I.slots.indexOf(I.slot(a))-I.slots.indexOf(I.slot(b))).slice(0,Number(count));
 return {setHash:set.hash,name:set.name,count:Number(count),pieces:selected,bonuses:set.bonuses.filter(b=>b.required<=count),farm:farm(catalog,set),reason:profiles[set.name]?.why||'Use the published two- and four-piece set effects.'};
}
function entriesForPlan(catalog,p,inventory=[],priorities=[]){
 return p.pieces.map(i=>{
 const instance=inventory.filter(x=>x.hash===i.hash).sort((a,b)=>I.instancePriority(b,catalog,priorities)-I.instancePriority(a,catalog,priorities))[0];
 return {hash:i.hash,instanceId:instance?.instanceId,perks:instance?.perks||[],locked:true,reason:p.count+'-piece '+p.name+' set target'};
 });
}
function targets(catalog,p,inventory=[]){
 const owned=new Set(inventory.map(i=>i.hash));
 return p.pieces.filter(i=>!owned.has(i.hash)).map(i=>({hash:i.hash,name:i.name,priority:2,reason:p.count+'-piece '+p.name+' target · '+I.labels[I.slots.indexOf(I.slot(i))],roll:[],setHash:p.setHash,farm:p.farm}));
}
function apply(catalog,build,setHash,count=4,inventory=[]){
 const byHash=index(catalog).byHash,exotic=build.equipment.map(e=>byHash.get(e.hash)).find(i=>i?.kind==='Armor'&&i.tier==='Exotic');
 const p=plan(catalog,setHash,build.classType,count,exotic,inventory),slots=new Set(p.pieces.map(I.slot)),next=structuredClone(build);
 next.equipment=next.equipment.filter(e=>!slots.has(I.slot(byHash.get(e.hash)||{}))).concat(entriesForPlan(catalog,p,inventory,next.priorities));
 next.mods=(next.mods||[]).filter(m=>next.equipment.some(e=>e.hash===m.itemHash));next.armorPlan={setHash:p.setHash,name:p.name,count:p.count};next.updated=new Date().toISOString();
 const issues=I.validate(next,catalog);if(issues.length)throw Error(issues.join(' '));return next;
}
function active(catalog,build){
 const counts=new Map(),byHash=index(catalog).byHash;
 for(const e of build.equipment||[]){const i=byHash.get(e.hash);if(i?.setHash)counts.set(i.setHash,(counts.get(i.setHash)||0)+1);}
 return [...counts].map(([hash,count])=>({set:(catalog.sets||[]).find(s=>s.hash===hash),count})).filter(x=>x.set).map(x=>({...x,bonuses:x.set.bonuses.filter(b=>b.required<=x.count)}));
}
const api={buildSources,setSynergy,profiles,list,farm,itemFarm,setPieces,recommend,plan,targets,entriesForPlan,apply,active};
if(typeof module!=='undefined')module.exports=api;else root.ArmorSets=api;
})(globalThis);
