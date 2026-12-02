(function(root){
'use strict';
const SOURCE='https://www.bungie.net/7/en/News/Article/destiny_update_9_7_0';
function create(goals,presets){
 const rows=[],classes=['Titan','Hunter','Warlock'],elements=['Solar','Arc','Void','Stasis','Strand','Prismatic'];
 const armor={
  balanced:[['Heart of Inmost Light','empower'],['The Sixth Coyote','dodge'],['Eye of Another World','regeneration']],
  heal:[['Precious Scars','matching'],['Wormhusk Crown','cure'],['Karnstein Armlets','finisher']],
  survival:[['Precious Scars','matching'],['Wormhusk Crown','cure'],['Karnstein Armlets','finisher']],
  support:[['Crest of Alpha Lupi','barricade'],['The Sixth Coyote','orb of power'],["Verity's Brow",'death throes']],
  grenade:[['Armamentarium','grenade'],['Fr0st-EE5','grenade'],['Eye of Another World','regeneration']],
  melee:[['Synthoceps','melee'],["Assassin's Cowl",'powered melee'],['Karnstein Armlets','melee']],
  super:[['Armamentarium','orb of power'],['Star-Eater Scales','super energy'],['Mantle of Battle Harmony','super energy']],
  class_ability:[['Heart of Inmost Light','empower'],['The Sixth Coyote','dodge'],['Eye of Another World','rift']],
  adclear:[['Armamentarium','grenade'],['The Sixth Coyote','orb of power'],['Eye of Another World','regeneration']],
  boss:[['Actium War Rig','auto rifle|machine gun'],['Foetracer','weapon damage'],['Mantle of Battle Harmony','weapon damage']],
  burst:[['Armamentarium','grenade'],['Star-Eater Scales','super energy'],['Mantle of Battle Harmony','super energy']],
  sustained:[['Actium War Rig','auto rifle|machine gun'],['Foetracer','weapon damage'],['Mantle of Battle Harmony','weapon damage']],
  weapon_damage:[['Actium War Rig','auto rifle|machine gun'],['Foetracer','weapon damage'],['Mantle of Battle Harmony','weapon damage']],
  ammo:[['Actium War Rig','reserves'],['The Sixth Coyote','dodge'],['Transversive Steps','reload']],
  control:[['Armamentarium','grenade'],['The Sixth Coyote','dodge'],['Eye of Another World','regeneration']],
  pvp:[['One-Eyed Mask','overshield'],['Knucklehead Radar','radar'],['Eye of Another World','regeneration']]
 };
 const flexible=[['Heart of Inmost Light','empower'],['The Sixth Coyote','dodge'],['Eye of Another World','regeneration']];
 const native={overshield:'Void',woven_mail:'Strand',frost_armor:'Stasis',invisibility:'Void',scorch:'Solar',ignition:'Solar',jolt:'Arc',bolt_charge:'Arc',volatile:'Void',devour:'Void',freeze:'Stasis',suspend:'Strand',threadlings:'Strand'};
 for(const goal of Object.keys(native))armor[goal]=flexible;
 armor.invisibility=[flexible[0],["Assassin's Cowl",'powered melee'],flexible[2]];
 const kit={
  balanced:['Rotate your equipped abilities while using weapons between cooldowns.','Use your selected weapon perks and orb pickups to support the next ability.','Keep cover and a safe route to the next pickup; practice the rotation before raising difficulty.'],
  grenade:['Use your equipped grenade against a group it can actually affect.','Use Demolitionist weapon final blows and the listed recharge effects between throws.','Collect qualifying orbs for equipped pickup mods, then repeat when the grenade is available.'],
  melee:['Weaken a safe target, then land the required powered melee final blow.','Use Pugilist weapon final blows and melee-energy pickups between charges.','Use your class ability and cover to reset; do not chase unsafe melee kills.'],
  super:['Generate Orbs of Power with the equipped Siphon or Reaper trigger and collect them safely.','Use the listed Super-energy effect; prioritize Super stat when comparing armor rolls.','Spend the Super in a useful window, then rebuild through qualifying damage, defeats and orb pickups.'],
  class_ability:['Use your class ability where its effect helps the fight.','Use Strategist weapon final blows and the selected recharge effects during downtime.','Meet the conditions of your Exotic and class mods before starting the next rotation.'],
  adclear:['Group enemies with positioning and use your grenade on a suitable pack.','Use an area-damage weapon perk for follow-up defeats.','Collect generated orbs and rebuild abilities between groups.'],
  boss:['Prepare ammunition and the selected weapon damage-perk condition before the damage window.','Use the required matching weapon and your Super when the encounter allows it.','Reload or swap safely between windows; compare your actual rolls and encounter restrictions.'],
  burst:['Prepare your Super and grenade before a short damage opportunity.','Meet the Exotic and weapon activation conditions, then spend damage during the opening.','Rebuild with the listed orb and energy sources; this is not an infinite Super loop.'],
  sustained:['Use the required weapon and activate the selected damage or magazine perk.','Continue damage while respecting its duration, reload and ammunition conditions.','Use abilities between reloads and save ammunition for the next window.'],
  weapon_damage:['Meet the listed armor trigger and the selected weapon perk condition.','Use the required weapon type or matching damage element during the benefit.','Refresh the effect through its actual trigger rather than assuming it is permanent.'],
  ammo:['Use a Primary weapon between damage windows to preserve Special and Heavy ammunition.','Use the selected ammunition, magazine or reload perk when its trigger is met.','Pick up the correct ammo bricks and reposition safely. Reloading does not create reserve ammunition.'],
  control:['Fire the selected Disorienting Grenades launcher near eligible combatants to disorient them.','Use your subclass abilities and Primary weapon while those targets are controlled.','Save another launcher shot for the next dangerous group. Bosses and Champions can resist disorientation.'],
  pvp:['Use cover and your class tool to enter a controlled engagement.','Follow the selected Exotic trigger instead of chasing its benefit through unsafe positions.','Reset between fights; PvE final-blow and orb loops do not imply the same Crucible uptime.']
 };
 for(const classType of [0,1,2])for(const element of elements)for(const [goal,choices]of Object.entries(armor)){
 if(native[goal]&&element!==native[goal]&&!(goal==='invisibility'&&classType===1))continue;
 const preset=presets[classType+':'+element],spec=goals.find(g=>g.id===goal),[exotic,guard]=choices[classType],required=[...preset.required],optional=[...preset.optional],steps=[...(kit[goal]||kit.balanced)];
 const superName=optional.find(n=>/Well of Radiance|Daybreak|Chaos Reach|Nova Bomb|Winter's Wrath|Needlestorm|Song of Flame|Hammer of Sol|Thundercrash|Ward of Dawn|Glacial Quake|Bladefury|Blade Barrage|Gathering Storm|Shadowshot|Silence and Squall|Silkstrike/.test(n));
 const grenade=required.concat(optional).find(n=>/Grenade$/.test(n));
 const damage=element==='Prismatic'?(classType===0?'Arc':classType===1?'Stasis':'Solar'):element;
 const row={id:'foundation-'+classType+'-'+element.toLowerCase()+'-'+goal,classType,element,exotic,guard,goals:[goal],title:element+' '+classes[classType]+' · '+spec.label,summary:'A '+element+' '+classes[classType]+' starting build for '+spec.label.toLowerCase()+'.',why:'Use the selected '+exotic+' effect with this subclass and the listed weapon, orb and ability conditions.',required,optional,stats:[...spec.stats],perks:[...spec.perks],mods:['Recuperation','Reaper','Harmonic Siphon','Bomber','Impact Induction','Outreach'],steps,cautions:['A foundational loadout, not a measured best-in-slot ranking. Check your unlocks, weapon roll and encounter conditions.'],priority:{solo:40,team:40,endgame:35},foundation:true,sources:[SOURCE]};
 if(['heal','survival'].includes(goal)){
 if(classType===0){required.push(superName);row.weaponDamage=damage;steps.splice(0,steps.length,'Use a weapon matching your '+damage+' Super for qualifying final blows to trigger Precious Scars healing.','Keep fighting from cover; the healing requires a final blow, not weapon damage alone.','Use the listed subclass tools and orb pickups while preparing the next safe defeat.');}
 if(classType===1)steps.splice(0,steps.length,'Activate your dodge to receive Wormhusk Crown Cure.','Use Strategist weapon final blows to help rebuild dodge while fighting from cover.','Solar final-blow bonuses are optional here; the basic class-ability Cure works with this selected subclass.');
 if(classType===2)steps.splice(0,steps.length,'Use a safe finisher or melee final blow to trigger Karnstein Cure and Restoration.','Use your subclass tools to weaken targets and approach only when it is safe.','Refresh the effect through qualifying final blows; it does not trigger from melee damage alone.');
 }
 if(goal==='support'){
 if(classType===0){required.push('Towering Barricade');steps.splice(0,steps.length,'Place Towering Barricade for the healing pulse and fight from behind it.','Follow the Exotic sustained-damage and final-blow conditions to create further healing pulses.','Healing allies supports Barricade energy. Super casts create the additional allied Orb of Power.');}
 if(classType===1)steps.splice(0,steps.length,'Dodge, then secure a weapon final blow shortly afterward to create an Orb of Power with The Sixth Coyote.','Leave orbs for allies and use the selected subclass tools to control space.','Use Strategist and class-energy sources to rebuild dodge. An extra charge is not an automatic energy refund.');
 if(classType===2){const grenadeDamage=element==='Prismatic'?'Arc':element;row.weaponDamage=grenadeDamage;steps.splice(0,steps.length,'Use '+grenadeDamage+' weapon final blows to build Death Throes, matching your selected grenade.','Throw the grenade while Death Throes is active and allies are nearby to share grenade regeneration.','Use weapon defeats to rebuild your grenade. The shared benefit requires allies in range.');}
 }
 if(goal==='super'||goal==='burst'){
 required.push(superName);row.mods=['Harmonic Siphon','Reaper','Dynamo','Ashes to Assets','Hands-On','Recuperation'];
 if(classType===0){row.requiredModsAny=['Dynamo','Ashes to Assets','Hands-On'];steps[1]='Use the equipped Super-energy mod trigger: Dynamo needs class-ability use near enemies, Ashes to Assets needs grenade kills, and Hands-On needs melee kills. Armamentarium also creates orbs from qualifying grenade final blows.';}
 if(classType===1){steps[1]='Collect orbs for the additional Super energy from Star-Eater Scales. Once full, additional orbs build Feast of Light for your next cast.';if(element==='Stasis'){required.push('Whisper of Bonds');optional.unshift('Whisper of Refraction','Whisper of Durance');steps[0]='Freeze eligible targets, defeat them for Whisper of Bonds orbs, then collect the orbs. Add the selected Siphon and Reaper triggers between freezes.';row.title='Silence and Squall · orb-driven Super cycle';row.summary='Build Stasis Hunter Super energy with Whisper of Bonds orbs and Star-Eater Scales, then cast Silence and Squall.';}}
 if(classType===2){row.weaponDamage=damage;steps[1]='Use '+damage+' weapon final blows or sustained damage to gain Super energy through Mantle of Battle Harmony, matching your selected Super.';}
 row.cautions.push('Cast availability depends on qualifying targets and orb pickups. No fixed cooldown or infinite refund is promised.');
 }
 if(['boss','sustained','weapon_damage'].includes(goal)){
 if(classType===0)row.weaponTypes=['Auto Rifle','Machine Gun'];else row.weaponDamage=damage;
 if(classType===1){required.push(superName);steps[0]='Damage a powerful target with a '+damage+' ability to activate Foetracer, then use the matching '+damage+' weapon.';}
 if(classType===2){required.push(superName);steps[0]='Use '+damage+' weapon damage and final blows to charge the matching Super, then use the full-Super weapon bonus or cast and follow the post-Super effect.';}
 }
 if(goal==='ammo'){if(classType===0)row.weaponTypes=['Auto Rifle','Machine Gun'];if(classType===1)required.push("Marksman's Dodge");row.cautions.push('Magazine and reload benefits do not generate reserve ammunition. Ammo Finder progress and drops remain conditional.');}
 if(goal==='control'){row.weaponTypes=['Grenade Launcher'];row.weaponAmmo=2;row.requiredWeaponPerksAny=['Disorienting Grenades'];row.perks=['Disorienting Grenades','Auto-Loading Holster','Demolitionist'];}
 if(native[goal]){
 if(goal==='overshield'){required.push('Echo of Vigilance');steps.splice(0,steps.length,'Use the selected Void tools to weaken a target from cover.','If your shields are depleted, a qualifying final blow activates Echo of Vigilance for a temporary Void overshield.','Recover behind cover; do not deliberately remain exposed to force the low-shield trigger.');}
 if(goal==='woven_mail'){required.push('Thread of Warding');steps.splice(0,steps.length,'Create or find an Orb of Power with the selected Siphon / Reaper trigger.','Pick up the orb to activate Thread of Warding Woven Mail.','Use your Strand abilities and cover while preparing the next pickup; Woven Mail is conditional protection.');}
 if(goal==='frost_armor'){const harvest=['Tectonic Harvest','Grim Harvest','Glacial Harvest'][classType],second=['Diamond Lance','Touch of Winter','Bleak Watcher'][classType];required.splice(0,required.length,harvest,second,'Whisper of Rime');steps.splice(0,steps.length,'Shatter a crystal or frozen target, or defeat a slowed or frozen enemy, to create a Shatter Shard.','Collect a shard with '+harvest+' equipped to gain Frost Armor.','Use a Stasis or Kinetic weapon while protected and continue the qualifying shard and Frost Armor triggers.');}
 if(goal==='invisibility'){if(classType===1)steps.splice(0,steps.length,'Use a safe finisher or powered melee final blow to activate Assassin’s Cowl invisibility and healing.','Reposition during the invisibility rather than attacking immediately to break it.','Prepare another weakened target; this is a qualifying-defeat loop, not unconditional invisibility.');else{required.push('Echo of Obscurity');steps.splice(0,steps.length,'Weaken a combatant using your Void kit and approach only when a finisher is safe.','Use the finisher to activate the equipped Echo of Obscurity invisibility.','Reposition and recover before taking the next fight.');}}
 if(goal==='scorch'||goal==='ignition'){const grenade=classType===2?'Solar Grenade':'Incendiary Grenade';required.push(grenade,'Ember of Ashes');if(goal==='ignition')required.push('Ember of Char');steps.splice(0,steps.length,'Use '+grenade+' and your selected damaging Solar melee to apply Scorch.','For Ignitions, stack Scorch on a surviving target or meet an ability’s explicit Ignition condition.','Use weapon and ability recharge sources between applications. Solar weapon damage without a listed Scorch perk does not automatically Scorch.');}
 if(goal==='jolt'||goal==='bolt_charge'){required.push('Spark of Shock','Spark of Ions');row.weaponDamage='Arc';if(goal==='bolt_charge')required.push('Spark of Discharge');steps.splice(0,steps.length,'Hit a suitable target with your Spark of Shock grenade to apply Jolt.','Defeat affected targets to create Ionic Traces. Collect traces for energy'+(goal==='bolt_charge'?' and use Spark of Discharge’s trace pickup for Bolt Charge.':'.'),'Use the required Arc weapon for its qualifying perk or trace trigger; Jolt and Bolt Charge are different effects.');}
 if(goal==='volatile'){required.push('Vortex Grenade','Echo of Instability');row.weaponDamage='Void';steps.splice(0,steps.length,'Secure a grenade final blow to trigger Echo of Instability.','Use the required Void weapon while Volatile Rounds is active.','Recharge the grenade between triggers; Void damage alone does not automatically grant Volatile Rounds.');}
 if(goal==='devour'){required.push('Echo of Starvation');steps.splice(0,steps.length,'Generate an Orb of Power using the selected orb mod trigger.','Collect an orb or Void Breach to activate Echo of Starvation Devour.','Secure qualifying final blows to use and refresh the effect; first activate it through its listed source.');}
 if(goal==='freeze'){required.push('Coldsnap Grenade');steps.splice(0,steps.length,'Use Coldsnap Grenade so the impact and seekers can freeze eligible targets.','Shatter a frozen target and use your selected subclass effects to extend control or create pickups.','Use grenade-energy weapons and cover between throws. Bosses and other resistant targets may not freeze.');}
 if(goal==='suspend'){required.push('Shackle Grenade','Thread of Continuity');steps.splice(0,steps.length,'Throw Shackle Grenade at eligible combatants to Suspend them.','Use the selected weapons and Strand abilities while the targets are controlled.','Use grenade-energy sources between throws; Suspend does not fully disable every boss or Champion.');}
 if(goal==='threadlings'){required.push('Threadling Grenade','Thread of Evolution');steps.splice(0,steps.length,'Throw Threadling Grenade toward a useful group of enemies.','Use the selected Strand Aspects and look for a Hatchling weapon roll to support the next swarm.','Use grenade-energy sources between casts. Threadlings need valid targets and do not imply an infinite loop.');}
 }
 if(goal==='pvp')row.mode='pvp';
 if(element==='Stasis'&&goal==='grenade')optional.unshift('Whisper of Shards');
 row.required=[...new Set(required.filter(Boolean))];row.optional=[...new Set(optional.filter(n=>!row.required.includes(n)))];
 rows.push(row);
 }
 return rows;
}
const api={create};if(typeof module!=='undefined')module.exports=api;else root.CoverageProfiles=api;
})(globalThis);
