(function(root){
'use strict';
const goal=(id,label,group,objective,stats,perks)=>({id,label,short:label,group,objective,stats,perks});
const goals=[
 goal('balanced','Balanced all-rounder','General','Balanced',['Health','Grenade','Weapons'],['Demolitionist','Heal Clip','One for All']),
 goal('heal','Healing & sustain','Defence and support','Survivability',['Health','Grenade','Class'],['Heal Clip','Physic','Unrelenting']),
 goal('survival','Solo survivability','Defence and support','Solo endgame',['Health','Class','Grenade'],['Heal Clip','Repulsor Brace','Unrelenting']),
 goal('support','Team support','Defence and support','Team support',['Class','Grenade','Health'],['Physic','Heal Clip','Attrition Orbs']),
 goal('overshield','Overshields','Defence and support','Survivability',['Health','Class','Grenade'],['Repulsor Brace','Destabilizing Rounds','Attrition Orbs']),
 goal('woven_mail','Woven Mail','Defence and support','Survivability',['Health','Grenade','Class'],['Hatchling','Slice','Demolitionist']),
 goal('frost_armor','Frost Armor','Defence and support','Survivability',['Health','Class','Grenade'],['Headstone','Rimestealer','Demolitionist']),
 goal('invisibility','Invisibility','Defence and support','Survivability',['Class','Melee','Health'],['Repulsor Brace','Destabilizing Rounds','Heal Clip']),
 goal('grenade','Grenade spam','Ability engines','Grenade regeneration',['Grenade','Health','Class'],['Demolitionist','Wellspring','Adrenaline Junkie']),
 goal('melee','Melee spam','Ability engines','Melee regeneration',['Melee','Health','Class'],['Pugilist','One-Two Punch','Swashbuckler']),
 goal('super','Super generation','Ability engines','Super generation',['Super','Weapons','Health'],['Thresh','Attrition Orbs','Demolitionist']),
 goal('class_ability','Class ability uptime','Ability engines','Balanced',['Class','Health','Grenade'],['Strategist','Wellspring','Demolitionist']),
 goal('transcendence','Prismatic / Transcendence','Ability engines','Balanced',['Grenade','Melee','Health'],['Demolitionist','Pugilist','Attrition Orbs']),
 goal('adclear','Ad clear','Damage and weapons','Ad clear',['Grenade','Weapons','Health'],['Incandescent','Voltshot','Chain Reaction','Kinetic Tremors']),
 goal('boss','Boss damage','Damage and weapons','Boss DPS',['Weapons','Super','Health'],['Bait and Switch','Envious Arsenal','Vorpal Weapon']),
 goal('burst','Burst damage','Damage and weapons','Burst damage',['Super','Weapons','Health'],['Bait and Switch','Cascade Point','Envious Arsenal']),
 goal('sustained','Sustained damage','Damage and weapons','Sustained damage',['Weapons','Health','Super'],['Rewind Rounds',"Fourth Time's the Charm",'Triple Tap']),
 goal('weapon_damage','Weapon damage engine','Damage and weapons','Boss DPS',['Weapons','Health','Class'],['One for All','Bait and Switch','Frenzy']),
 goal('ammo','Ammo economy / supply','Damage and weapons','Ammo efficiency',['Weapons','Class','Health'],['Triple Tap',"Fourth Time's the Charm",'Rewind Rounds']),
 goal('control','Crowd control','Elemental playstyles','Ad clear',['Grenade','Class','Health'],['Chill Clip','Headstone','Slice']),
 goal('scorch','Scorch spreading','Elemental playstyles','Ad clear',['Melee','Grenade','Health'],['Incandescent','Heal Clip','Pugilist']),
 goal('ignition','Ignition chains','Elemental playstyles','Ad clear',['Grenade','Melee','Health'],['Incandescent','Demolitionist','Heal Clip']),
 goal('jolt','Jolt chains','Elemental playstyles','Ad clear',['Grenade','Class','Health'],['Voltshot','Eddy Current','Demolitionist']),
 goal('bolt_charge','Bolt Charge','Elemental playstyles','Ad clear',['Grenade','Class','Health'],['Voltshot','Eddy Current','Demolitionist']),
 goal('volatile','Volatile rounds / explosions','Elemental playstyles','Ad clear',['Grenade','Class','Health'],['Destabilizing Rounds','Repulsor Brace','Demolitionist']),
 goal('devour','Devour engine','Elemental playstyles','Survivability',['Grenade','Health','Weapons'],['Demolitionist','Repulsor Brace','Attrition Orbs']),
 goal('freeze','Freeze / Stasis control','Elemental playstyles','Ad clear',['Grenade','Class','Health'],['Chill Clip','Headstone','Demolitionist']),
 goal('shatter','Shatter / crystal engine','Elemental playstyles','Ad clear',['Grenade','Weapons','Health'],['Headstone','Rimestealer','Demolitionist']),
 goal('suspend','Suspend control','Elemental playstyles','Ad clear',['Class','Melee','Health'],['Slice','Demolitionist','Hatchling']),
 goal('threadlings','Threadling swarm','Elemental playstyles','Ad clear',['Grenade','Weapons','Health'],['Hatchling','Demolitionist','Wellspring']),
 goal('pvp','PvP dueling','Crucible','PvP dueling',['Weapons','Health','Class'],['Keep Away','Eye of the Storm','Opening Shot','Zen Moment'])
];
const presets={
 '2:Solar':{required:['Heat Rises','Touch of Flame'],optional:['Incinerator Snap','Solar Grenade','Phoenix Dive','Daybreak','Ember of Searing','Ember of Ashes','Ember of Torches','Ember of Solace']},
 '2:Arc':{required:['Electrostatic Mind','Arc Soul'],optional:['Storm Grenade','Chain Lightning','Healing Rift','Chaos Reach','Spark of Shock','Spark of Ions','Spark of Resistance','Spark of Amplitude']},
 '2:Void':{required:['Feed the Void','Child of the Old Gods'],optional:['Vortex Grenade','Pocket Singularity','Healing Rift','Nova Bomb: Cataclysm','Echo of Persistence','Echo of Starvation','Echo of Instability','Echo of Undermining']},
 '2:Stasis':{required:['Bleak Watcher','Iceflare Bolts'],optional:['Coldsnap Grenade','Penumbral Blast','Healing Rift',"Winter's Wrath",'Whisper of Durance','Whisper of Torment','Whisper of Rime','Whisper of Chains']},
 '2:Strand':{required:["Weaver's Call",'Mindspun Invocation'],optional:['Threadling Grenade','Arcane Needle','Healing Rift','Needlestorm','Thread of Evolution','Thread of Generation','Thread of Warding','Thread of Continuity']},
 '2:Prismatic':{required:['Feed the Void','Bleak Watcher','Storm Grenade','Arcane Needle'],optional:['Phoenix Dive','Song of Flame','Facet of Protection','Facet of Balance','Facet of Purpose','Facet of Dawn']},
 '0:Solar':{required:['Sol Invictus','Roaring Flames'],optional:['Throwing Hammer','Healing Grenade','Rally Barricade','Hammer of Sol','Ember of Solace','Ember of Empyrean','Ember of Torches','Ember of Searing']},
 '0:Arc':{required:['Touch of Thunder','Knockout'],optional:['Pulse Grenade','Thunderclap','Thruster','Thundercrash','Spark of Shock','Spark of Ions','Spark of Magnitude','Spark of Resistance']},
 '0:Void':{required:['Bastion','Offensive Bulwark'],optional:['Shield Throw','Vortex Grenade','Rally Barricade','Ward of Dawn','Echo of Persistence','Echo of Starvation','Echo of Undermining','Echo of Vigilance']},
 '0:Stasis':{required:['Tectonic Harvest','Diamond Lance'],optional:['Glacier Grenade','Shiver Strike','Rally Barricade','Glacial Quake','Whisper of Shards','Whisper of Fissures','Whisper of Rime','Whisper of Chains']},
 '0:Strand':{required:['Into the Fray','Banner of War'],optional:['Shackle Grenade','Frenzied Blade','Rally Barricade','Bladefury','Thread of Warding','Thread of Continuity','Thread of Generation','Thread of Transmutation']},
 '0:Prismatic':{required:['Consecration','Knockout','Frenzied Blade','Pulse Grenade'],optional:['Thruster','Thundercrash','Facet of Protection','Facet of Balance','Facet of Purpose','Facet of Dawn']},
 '1:Solar':{required:["Knock 'Em Down",'On Your Mark'],optional:['Healing Grenade','Knife Trick',"Gambler's Dodge",'Blade Barrage','Ember of Torches','Ember of Singeing','Ember of Searing','Ember of Solace']},
 '1:Arc':{required:['Lethal Current','Flow State'],optional:['Pulse Grenade','Combination Blow',"Gambler's Dodge",'Gathering Storm','Spark of Resistance','Spark of Feedback','Spark of Recharge','Spark of Ions']},
 '1:Void':{required:['Vanishing Step','Stylish Executioner'],optional:['Vortex Grenade','Snare Bomb',"Gambler's Dodge",'Shadowshot: Deadfall','Echo of Persistence','Echo of Obscurity','Echo of Starvation','Echo of Undermining']},
 '1:Stasis':{required:['Touch of Winter','Grim Harvest'],optional:['Duskfield Grenade','Withering Blade',"Gambler's Dodge",'Silence and Squall','Whisper of Durance','Whisper of Rime','Whisper of Chains','Whisper of Torment']},
 '1:Strand':{required:['Whirling Maelstrom','Threaded Specter'],optional:['Threadling Grenade','Threaded Spike',"Gambler's Dodge",'Silkstrike','Thread of Evolution','Thread of Generation','Thread of Warding','Thread of Rebirth']},
 '1:Prismatic':{required:['Stylish Executioner',"Winter's Shroud",'Duskfield Grenade','Combination Blow'],optional:["Gambler's Dodge",'Silence and Squall','Facet of Protection','Facet of Balance','Facet of Purpose','Facet of Courage']}
};
function profile(id,classType,element,exotic,focus,title,why,steps,extra={}){
 const preset=presets[classType+':'+element],first=goals.find(g=>g.id===focus[0]);
 return {id,classType,element,exotic,goals:focus,title,summary:why,why,guard:extra.guard||'.+',priority:{solo:88,team:88,endgame:88,...extra.priority},required:extra.required||preset.required,optional:extra.optional||preset.optional,stats:extra.stats||first.stats,perks:extra.perks||first.perks,mods:['Recuperation','Bomber','Firepower','Heavy Handed','Ashes to Assets','Hands-On','Outreach'],steps,cautions:extra.cautions||['Follow the current exotic activation conditions. Ability unlocks and encounter restrictions still apply.'],sources:[],...extra};
}
const extraRecipes=[
 profile('titan-pyrogale',0,'Solar','Pyrogale Gauntlets',['ignition','scorch','burst','boss','melee'],'Consecration and Burning Maul','Build around Consecration Ignitions and the modified Burning Maul slam.',[
 'Slide into Consecration and finish its second slam against scorched targets to cause Ignitions.','Use Sol Invictus and safe weapon damage between melee opportunities.','Use the modified Burning Maul during a suitable damage window.'
 ],{guard:'burning maul',required:['Burning Maul','Consecration','Sol Invictus'],weaponElements:['Solar']}),
 profile('hunter-fealty',1,'Stasis','Mask of Fealty',['shatter','freeze','melee'],'Withering Blade crystal chain','Use Withering Blade hits to make crystals and shatter them for spreading blades.',[
 'Land Withering Blade hits and bounces to create crystals and recover melee energy.','Use Withering Blade to shatter crystals or frozen enemies and release additional blades.','Use Stasis weapons and recharge sources while rebuilding the next charge.'
 ],{guard:'withering blade',required:['Withering Blade','Touch of Winter','Grim Harvest'],weaponElements:['Stasis'],perks:['Headstone','Rimestealer','Pugilist']}),

 profile('warlock-rimecoat',2,'Stasis','Rime-coat Raiment',['freeze','control','shatter','grenade','frost_armor'],'Stasis turret control','Use enhanced Bleak Watchers to establish a freezing zone and weapon-fired icicles.',[
 'Deploy a Bleak Watcher where its slowing storm can cover useful targets.','Stand in the storm when safe and fire weapons to launch the granted icicles.','Use the selected Stasis abilities and weapons to keep targets controlled and rebuild the next turret.'
 ],{guard:'bleak watcher',goalOverrides:{frost_armor:{required:['Bleak Watcher','Iceflare Bolts','Penumbral Blast'],summary:'Freeze an eligible target with Penumbral Blast for Frost Armor, with enhanced turrets controlling the area.',steps:['Freeze an eligible target with Penumbral Blast to gain Frost Armor.','Deploy the enhanced Bleak Watcher to control nearby targets and create its storm.','Use melee and grenade recharge sources between freezes and turret deployments.']}},weaponElements:['Stasis'],priority:{endgame:100},perks:['Headstone','Chill Clip','Demolitionist'],cautions:['Enemies that resist Freeze or cannot be reliably controlled reduce this build’s value.','Frost Armor support comes from selected subclass effects, not from assuming the turret itself grants it.']}),
 profile('warlock-osmiomancy',2,'Stasis','Osmiomancy Gloves',['freeze','control','grenade'],'Coldsnap recharge engine','Use the extra Coldsnap charge and its hit-driven recharge to repeatedly freeze targets.',[
 'Throw Coldsnap Grenade so the grenade and seekers can connect.','Use the exotic recharge from hits to rebuild charges; Iceflare Bolts extends the control plan.','Use Demolitionist weapons during downtime rather than throwing into empty space.'
 ],{guard:'coldsnap',required:['Coldsnap Grenade','Bleak Watcher','Iceflare Bolts'],weaponElements:['Stasis']}),
 profile('warlock-swarmers',2,'Strand','Swarmers',['threadlings','adclear','balanced'],'Threadling and Tangle swarm','Use Tangles to produce Threadlings, then let the exotic give those Threadlings Unravel.',[
 'Use Threadling Grenade and Weaver’s Call to produce Threadlings.','Destroy available Tangles to trigger the exotic’s additional Threadling.','Use a Hatchling weapon and Strand final blows to support the next wave.'
 ],{guard:'threadling',weaponElements:['Strand'],priority:{solo:100,team:95},required:["Weaver's Call",'Mindspun Invocation','Threadling Grenade']}),
 profile('warlock-mataiodoxia',2,'Strand','Mataiodoxia',['suspend','control','melee'],'Arcane Needle suspension','Use Arcane Needle detonation conditions to suspend groups and recover melee energy.',[
 'Damage a suitable enemy with Arcane Needle, then defeat it to trigger the suspending detonation.','Use multiple Arcane Needles on the same target when you need the larger detonation.','Defeat suspended targets for the exotic melee-energy return and keep a safe control distance.'
 ],{guard:'arcane needle',required:['Arcane Needle',"Weaver's Call",'The Wanderer'],weaponElements:['Strand'],priority:{endgame:100}}),
 profile('warlock-getaway-prismatic',2,'Prismatic','Getaway Artist',['transcendence','adclear','control','balanced','grenade'],'Prismatic turret engine','Combine an Arc Soul with Bleak Watcher to contribute Light and Darkness damage.',[
 'Convert the Arc grenade into the exotic Arc Soul while using Bleak Watcher.','Use the Arc Soul and Stasis turret against valid targets to support both halves of the Transcendence meter.','Keep scoring qualifying defeats for Feed the Void, then use Transcendence when its meter is ready.'
 ],{guard:'arc soul',weaponElements:['Strand','Stasis'],priority:{solo:100,endgame:98},cautions:['Transcendence requires both Light and Darkness energy. One damage type alone is not a complete meter plan.','The Arc grenade is required for Getaway Artist; a different grenade cannot substitute.']}),
 profile('warlock-phoenix',2,'Solar','Phoenix Protocol',['super','support'],'Well of Radiance refund','Use kills and assists from inside Well of Radiance to work toward the next Well.',[
 'Place Well of Radiance where the team can fight from it.','Score qualifying kills and assists while standing in the Well for the exotic refund.','Generate and collect orbs between Wells; boss damage without qualifying defeats does not create the same refund.'
 ],{guard:'well of radiance',required:['Well of Radiance','Touch of Flame','Hellion','Healing Grenade'],priority:{team:100,solo:65},perks:['Thresh','Attrition Orbs','Heal Clip']}),
 profile('warlock-skull',2,'Void','Skull of Dire Ahamkara',['burst','boss','super'],'Nova Bomb burst cycle','Build toward Nova Bomb, then use the current exotic follow-up and refund conditions.',[
 'Activate Devour with the selected Void tools and use weapon final blows to support Super recovery.','Cast Nova Bomb: Cataclysm into a valid damage window.','Use the exotic’s follow-up Nova Lance opportunity according to the current intrinsic.'
 ],{guard:'nova bomb',required:['Nova Bomb: Cataclysm','Feed the Void','Child of the Old Gods'],priority:{solo:95,team:95},cautions:['Follow-up timing and defeat-dependent energy returns matter. This is not a measured boss-DPS ranking.']}),
 profile('warlock-sanguine',2,'Solar','Sanguine Alchemy',['weapon_damage','sustained','boss','class_ability'],'Rift weapon damage','Use a rift to mark targets and support weapons matching your Solar Super.',[
 'Equip a Solar Super and a Solar weapon, then stand in the rift.','Damage the target to mark it and use the matching-element weapon for the exotic benefits.','Use weapon final blows from the rift to extend it where the encounter provides valid targets.'
 ],{guard:'rift',required:['Healing Rift','Well of Radiance','Touch of Flame','Hellion'],weaponElements:['Solar'],priority:{team:96},perks:['Bait and Switch','Rewind Rounds','Frenzy']}),
 profile('warlock-mantle',2,'Arc','Mantle of Battle Harmony',['super','weapon_damage','sustained','balanced'],'Matching-element Super and weapon engine','Use weapons matching your Super to move between Super-energy gain and weapon-damage benefits.',[
 'Equip an Arc Super and use an Arc weapon.','Use matching weapon final blows or sustained damage to build Super energy.','Use the full-Super weapon benefit or spend the Super and use the post-Super matching-weapon effect.'
 ],{guard:'matching',required:['Chaos Reach','Electrostatic Mind','Arc Soul'],weaponElements:['Arc'],perks:['Voltshot','Rewind Rounds','Frenzy']}),
 profile('warlock-nezarec',2,'Void',"Nezarec's Sin",['devour','grenade','class_ability','balanced','volatile'],'Void ability recharge','Use Void final blows to fuel ability recharge and keep a Devour-oriented Void kit moving.',[
 'Use Void weapons and abilities to score final blows for Abyssal Extractors.','Activate Feed the Void through its qualifying ability defeat.','Use the selected grenade and Echo of Instability to support Volatile Rounds, then repeat the Void final-blow engine.'
 ],{guard:'void final blows',required:['Feed the Void','Child of the Old Gods','Echo of Instability'],weaponElements:['Void'],perks:['Demolitionist','Repulsor Brace','Destabilizing Rounds']}),
 profile('warlock-sunstar',2,'Arc','Fallen Sunstar',['jolt','grenade','support','class_ability'],'Ionic Trace team recharge','Create and collect Ionic Traces for stronger personal energy returns and nearby ally support.',[
 'Use the selected Arc effects, including Spark of Shock, to Jolt targets.','Defeat qualifying affected enemies to produce Ionic Traces.','Collect the traces to activate Fallen Sunstar and continue rotating abilities.'
 ],{guard:'ionic trace',required:['Electrostatic Mind','Arc Soul','Spark of Shock','Spark of Ions'],weaponElements:['Arc'],priority:{team:100},perks:['Voltshot','Demolitionist','Eddy Current']}),
 profile('warlock-vesper',2,'Arc','Vesper of Radius',['class_ability','control','support'],'Blinding rift pulses','Use rifts and an Arc Super to turn class-ability uptime into nearby control.',[
 'Equip an Arc Super and place a rift where its shockwaves can reach targets.','Use the pulse and explosion blind effects to control the immediate area.','Use the surrounded recharge condition only when that positioning is safe.'
 ],{guard:'shockwaves',required:['Healing Rift','Chaos Reach','Arc Soul','Electrostatic Mind'],weaponElements:['Arc'],priority:{endgame:90}}),
 profile('warlock-crown',2,'Arc','Crown of Tempests',['jolt','bolt_charge','adclear','super'],'Arc final-blow engine','Use Arc ability and Jolt final blows to maintain Conduction Tines and support ability recharge.',[
 'Use Spark of Shock and Arc abilities to apply the required Arc effects.','Score qualifying Arc ability or Jolt final blows to start and refresh Conduction Tines.','Deploy Ionic Sentry while the buff is active for its current exotic interaction.'
 ],{guard:'conduction tines',required:['Ionic Sentry','Electrostatic Mind','Spark of Shock'],weaponElements:['Arc'],cautions:['Bolt Charge comes from selected Arc effects; Jolt and Bolt Charge are distinct mechanics.','The current exotic needs qualifying final blows to keep its recharge benefit running.']}),
 profile('warlock-cenotaph',2,'Arc','Cenotaph Mask',['ammo','support'],'Trace Rifle ammo support','Mark eligible targets with a Trace Rifle so allied kills supply the exotic ammo rewards.',[
 'Use a Trace Rifle to damage and mark a vehicle, boss, or Champion.','Let an ally defeat the marked target to trigger the listed ammo rewards.','Use the automatic reserve-to-magazine reload support while marking the next eligible target.'
 ],{guard:'trace rifle',weaponTypes:['Trace Rifle'],priority:{team:100,solo:35},cautions:['The ammo reward requires an ally to defeat the marked eligible target. It is not a solo ammo generator.']}),
 profile('warlock-ophidian',2,'Void','Ophidian Aspect',['pvp'],'Weapon handling duelist','Use the exotic’s weapon handling and reload benefits with a Crucible-focused weapon roll.',[
 'Choose weapons that suit your engagement range and use the selected PvP perk targets.','Use the handling and reload improvements to keep transitions consistent.','Use cover, your rift and the chosen Void abilities to reset engagements.'
 ],{guard:'reload|ready',priority:{solo:95,team:95},mode:'pvp',perks:['Keep Away','Eye of the Storm','Opening Shot','Zen Moment']}),
 profile('titan-abeyant',0,'Strand','Abeyant Leap',['suspend','woven_mail','control','survival','class_ability'],'Suspending barricade control','Use the enhanced Drengr’s Lash and its suspend-to-Woven-Mail interaction.',[
 'Use your barricade to send Drengr’s Lash projectiles toward eligible targets.','Suspend a target to gain the exotic Woven Mail benefit.','Use safe follow-up damage and selected recharge effects to rebuild the next barricade.'
 ],{guard:'drengr',required:["Drengr's Lash",'Into the Fray','Rally Barricade'],weaponElements:['Strand'],priority:{endgame:100}}),
 profile('titan-hoarfrost',0,'Stasis','Hoarfrost-Z',['shatter','freeze','class_ability'],'Crystal barricade engine','Use a Stasis Super and a barricade that becomes a wall of crystals.',[
 'Equip Glacial Quake and use the barricade to create the crystal wall.','Use the wall for cover or shatter crystals when damage and positioning make that useful.','Use selected Stasis effects to support shards, lances and another barricade.'
 ],{guard:'stasis crystals',required:['Glacial Quake','Rally Barricade','Tectonic Harvest','Diamond Lance'],weaponElements:['Stasis'],perks:['Headstone','Rimestealer','Demolitionist']}),
 profile('titan-icefall',0,'Stasis','Icefall Mantle',['frost_armor','survival','heal','freeze'],'Frost Armor sustain','Use a Stasis Super to tie Stasis final blows, Frost Armor and healing together.',[
 'Equip Glacial Quake and use Stasis weapons or abilities for qualifying final blows.','Gain Frost Armor and its exotic healing benefit.','Use the replacement class ability for the listed Stasis burst and extra armor when you need a reset.'
 ],{guard:'frost armor',required:['Glacial Quake','Tectonic Harvest','Diamond Lance'],weaponElements:['Stasis'],priority:{solo:100,endgame:100}}),
 profile('titan-lancecap',0,'Stasis','Cadmus Ridge Lancecap',['freeze','shatter','frost_armor'],'Diamond Lance and crystal pressure','Use a Stasis Super and weapon damage to create the exotic’s Diamond Lances.',[
 'Equip Glacial Quake and use Stasis weapon damage or damage from behind Rally Barricade.','Pick up and throw the created Diamond Lances to build the crystal-control plan.','Use selected Stasis effects to support Frost Armor, which affects the listed lance benefit.'
 ],{guard:'diamond lance',required:['Glacial Quake','Rally Barricade','Diamond Lance','Tectonic Harvest'],weaponElements:['Stasis']}),
 profile('titan-stronghold',0,'Solar','Stronghold',['survival','heal','sustained'],'Heavy Sword guard and recovery','Use a Heavy ammo Sword to block, then rapidly damage targets to activate Restoration.',[
 'Block incoming shots with a Heavy ammo Sword.','Rapidly damage targets after blocking to activate the exotic Restoration.','Use Solar sustain tools and return to cover when guarding or ammunition cannot support the next exchange.'
 ],{guard:'heavy ammo swords',weaponTypes:['Sword'],weaponAmmo:3,priority:{endgame:97},cautions:['A Heavy ammo Sword is required. Special-ammo swords are not a substitute for the listed guard benefit.']}),
 profile('titan-actium',0,'Solar','Actium War Rig',['sustained','weapon_damage','ammo'],'Auto Rifle and Machine Gun pressure','Use the exotic’s reserve reload and qualifying weapon final blows for sustained weapon pressure.',[
 'Use an Auto Rifle or Machine Gun so the exotic can steadily reload from reserves.','Score the required weapon final blows for the current damage and ammo-generation benefits.','Use your Solar sustain tools while repositioning or rebuilding reserves.'
 ],{guard:'auto rifle|machine gun',weaponTypes:['Auto Rifle','Machine Gun'],perks:['Rewind Rounds','One for All','Target Lock'],priority:{solo:95,team:95}}),
 profile('titan-hazardous',0,'Arc','Hazardous Propulsion',['boss','burst','weapon_damage','class_ability'],'Exodus missile and rocket rotation','Use precision hits or final blows to load Exodus missiles, then fire them through your class ability.',[
 'Build Exodus missile charges with qualifying weapon precision hits or final blows.','Use the class ability and hit the target with the loaded missiles.','Use a Rocket Launcher during the listed rocket-damage benefit window, then rebuild charges.'
 ],{guard:'exodus',weaponTypes:['Rocket Launcher'],weaponAmmo:3,perks:['Bait and Switch','Envious Arsenal','Reconstruction'],priority:{team:100}}),
 profile('titan-cuirass',0,'Arc','Cuirass of the Falling Star',['burst','boss','super'],'Thundercrash burst','Use Cuirass to specialize in Thundercrash, then rebuild through the current amplified melee condition.',[
 'Build your Super and become amplified through the selected Arc effects.','Use Thundercrash in a valid damage window and account for the travel path.','Use melee final blows while amplified for the listed Super-energy return when it is safe.'
 ],{guard:'thundercrash',required:['Thundercrash','Knockout','Touch of Thunder'],priority:{solo:95,team:98}}),
 profile('titan-doomfang',0,'Void','Doom Fang Pauldron',['super','volatile','balanced','devour'],'Void melee into Sentinel Shield','Use Void melee final blows for Super energy, then follow the shield-throw extension loop.',[
 'Use Void melee final blows for Super energy and pick up orbs with Echo of Starvation to activate Devour.','Use Sentinel Shield when the encounter supports a roaming Super.','Follow its melee-to-Shield-Throw recharge and shield-hit extension conditions during the Super.'
 ],{guard:'sentinel shield',required:['Sentinel Shield','Controlled Demolition','Offensive Bulwark','Shield Throw','Echo of Starvation'],weaponElements:['Void']}),
 profile('titan-bastion',0,'Void','Helm of Saint-14',['overshield','support','control'],'Ward of Dawn support','Combine Ward of Dawn, Bastion and the current Helm of Saint-14 weapon-support interaction.',[
 'Use Bastion and Ward of Dawn to support your team’s defensive position.','Leave the Ward with the exotic Weapons of Light benefit and deal qualifying damage.','Follow the current The Saint and Ward pickup conditions to support the next defensive window.'
 ],{guard:'ward of dawn',required:['Ward of Dawn','Bastion','Offensive Bulwark'],weaponElements:['Void','Kinetic'],priority:{team:100}}),
 profile('titan-cradle',0,'Solar','Phoenix Cradle',['support','heal','scorch'],'Shared Sunspot support','Use Sol Invictus Sunspots to share the exotic’s restoration and buff benefits with allies.',[
 'Create Sunspots through the selected Solar ability effects.','Let allies pass through Sunspots to receive the listed support effects.','Use sustained Solar damage from a Sunspot and qualifying ally buffs to support its current interactions.'
 ],{guard:'sunspot',required:['Sol Invictus','Roaring Flames'],weaponElements:['Solar'],priority:{team:100,solo:70}}),
 profile('titan-prismatic',0,'Prismatic','Heart of Inmost Light',['transcendence','balanced','melee'],'Prismatic ability rotation','Rotate abilities around Consecration and use both Light and Darkness damage to build Transcendence.',[
 'Rotate class, melee and grenade abilities to maintain the exotic empowerment conditions.','Use Consecration when its Solar effect fits the encounter, preserving safety between charges.','Use the selected Light abilities and a Darkness weapon or unmodified Darkness melee to fill both Transcendence bars.'
 ],{guard:'empower',weaponElements:['Strand','Stasis'],priority:{solo:98,team:98}}),
 profile('titan-threadlings',0,'Strand','Armamentarium',['threadlings','grenade'],'Double Threadling Grenade reserve','Use the additional grenade charge for a Threadling-oriented Strand direction.',[
 'Use Threadling Grenade and a Hatchling weapon to produce Threadlings.','Use Banner of War and Into the Fray for the surrounding close-range sustain plan.','Use grenade-energy sources to replenish charges; an extra charge does not create energy by itself.'
 ],{guard:'grenade',required:['Threadling Grenade','Into the Fray','Banner of War'],weaponElements:['Strand'],perks:['Hatchling','Demolitionist','Wellspring']}),
 profile('titan-jolt',0,'Arc','Point-Contact Cannon Brace',['jolt','bolt_charge','melee','adclear'],'Thunderclap lightning pressure','Use Thunderclap and the exotic’s lightning interaction to pressure nearby groups.',[
 'Charge and land Thunderclap where its damage and the exotic lightning can connect.','Use the current exotic final-blow and amplified conditions to support the melee engine.','Use the selected Arc effects and weapon perks to maintain pressure while the melee rebuilds.'
 ],{guard:'thunderclap',goalOverrides:{bolt_charge:{summary:'Use Touch of Thunder Lightning Grenade hits to build Bolt Charge alongside the Thunderclap engine.',steps:['Hit targets with the enhanced Lightning Grenade to gain Bolt Charge stacks.','Continue weapon damage to build stacks, then deal ability damage at full charge to discharge.','Use Thunderclap and the exotic lightning while rebuilding the next grenade.']}},required:['Thunderclap','Knockout','Touch of Thunder','Lightning Grenade','Spark of Shock'],weaponElements:['Arc']}),
 profile('titan-pvp',0,'Void','One-Eyed Mask',['pvp'],'Marked-target duelist','Use the marked-opponent defeat condition to gain an overshield during Crucible engagements.',[
 'Use cover and track the opponent highlighted by the exotic.','Defeat that marked opponent to trigger the overshield.','Reset the engagement with your defensive Void kit rather than chasing every mark.'
 ],{guard:'overshield',mode:'pvp',priority:{solo:95,team:95},perks:['Keep Away','Eye of the Storm','Opening Shot']}),
 profile('hunter-renewal',1,'Stasis','Renewal Grasps',['frost_armor','control','survival','freeze','support'],'Defensive Duskfield zone','Use larger Duskfields to give allies Frost Armor and reduce damage from enemies inside.',[
 'Place Duskfield where allies can benefit and enemies are caught in its area.','Use the selected Stasis effects to keep the zone useful and control targets.','Use grenade-energy sources between throws; do not assume the defensive field makes you invulnerable.'
 ],{guard:'duskfield',required:['Duskfield Grenade','Touch of Winter','Grim Harvest'],weaponElements:['Stasis'],priority:{endgame:100,team:98}}),
 profile('hunter-cyrtarachne',1,'Strand',"Cyrtarachne's Facade",['woven_mail','survival','melee'],'Grapple Woven Mail','Use Grapple to gain Woven Mail and follow the exotic’s defensive and healing conditions.',[
 'Activate Grapple to gain the exotic Woven Mail effect.','Use safe follow-up damage or grapple melee while your defensive effect is active.','Use the selected Strand recharge tools and respect the next grapple charge.'
 ],{guard:'grapple',required:['Grapple',"Widow's Silk",'Whirling Maelstrom'],weaponElements:['Strand']}),
 profile('hunter-coyote',1,'Strand','The Sixth Coyote',['class_ability','threadlings','suspend'],'Dodge decoy and Strand control','Use an extra dodge charge with Threaded Specter and a Threadling-oriented Strand kit.',[
 'Use dodge to create a Threaded Specter when the selected aspect conditions apply.','Use Threadling Grenade and the decoy’s Threadlings to support your swarm.','Use Shackle Grenade when selecting the Suspend variant; recharge sources still matter between charges.'
 ],{guard:'dodge',required:['Threaded Specter','Whirling Maelstrom','Threadling Grenade'],goalOverrides:{suspend:{required:['Threaded Specter','Whirling Maelstrom','Shackle Grenade'],summary:'Use two dodge charges for decoys and Shackle Grenade to suspend targets.',steps:['Use Shackle Grenade to suspend eligible targets.','Use dodge to leave a Threaded Specter and draw pressure away.','Use grenade and class-energy sources to replenish both tools.']}},weaponElements:['Strand'],perks:['Hatchling','Strategist','Demolitionist']}),
 profile('hunter-gyrfalcon',1,'Void',"Gyrfalcon's Hauberk",['volatile','invisibility','weapon_damage','devour'],'Invisibility to Volatile Rounds','Use invisibility exits to activate Volatile Rounds on Void weapons.',[
 'Become invisible with the selected Void abilities or Stylish Executioner trigger.','Emerge and use a Void weapon for the exotic Volatile Rounds benefit.','Use qualifying debuffed-target defeats to support Stylish Executioner and use orb pickups for the required Devour fragment.'
 ],{guard:'volatile rounds',required:['Vanishing Step','Stylish Executioner','Echo of Starvation'],weaponElements:['Void'],perks:['Repulsor Brace','Destabilizing Rounds','Attrition Orbs'],priority:{solo:100,team:95}}),
 profile('hunter-omni',1,'Void','Omnioculus',['invisibility','support','survival'],'Team invisibility support','Use the extra Smoke Bomb charge to make allies invisible and recover melee energy.',[
 'Use the selected Smoke Bomb or Trapper’s Ambush interaction to make allies invisible.','Use the exotic allied invisibility condition to recover melee energy.','Time the next invisibility for a revive, reposition or dangerous crossing.'
 ],{guard:'smoke bomb',required:["Trapper's Ambush",'Vanishing Step','Snare Bomb'],weaponElements:['Void'],priority:{team:100,solo:70}}),
 profile('hunter-graviton',1,'Void','Graviton Forfeit',['invisibility','overshield','class_ability'],'Invisibility recharge and overshield','Use repeated invisibility to build the current exotic recharge benefit and its maximum-stack overshield.',[
 'Use Vanishing Step and qualifying Stylish Executioner triggers to become invisible.','Use the exotic invisibility recharge benefit to rebuild grenade, melee and class abilities.','Build the listed effect to maximum stacks for its overshield, then reposition for another safe cycle.'
 ],{guard:'invisibility',weaponElements:['Void'],priority:{solo:98,endgame:95}}),
 profile('hunter-orpheus',1,'Void','Orpheus Rig',['super','control','support'],'Deadfall tether control','Use the exotic’s energy-per-tethered-target interaction with Deadfall.',[
 'Use Shadowshot: Deadfall where it can tether useful groups of enemies.','Receive the listed energy for the targets tethered by Deadfall anchors.','Use weapon damage, orbs and the rest of your Void kit to rebuild the next tether.'
 ],{guard:'deadfall',required:['Shadowshot: Deadfall','Vanishing Step','Stylish Executioner'],weaponElements:['Void'],priority:{team:100}}),
 profile('hunter-celestial',1,'Solar','Celestial Nighthawk',['burst','boss','super'],'Precision Golden Gun burst','Use the single-shot Golden Gun modifier and precision final blows to build the next Super.',[
 'Equip Golden Gun: Marksman and build Super energy with precision final blows.','Use the modified single Golden Gun shot during a valid damage window.','Follow the current exotic final-blow refunds and generate orbs between Supers.'
 ],{guard:'golden gun',required:['Golden Gun: Marksman',"Knock 'Em Down",'On Your Mark'],priority:{solo:95,team:98}}),
 profile('hunter-stareater',1,'Arc','Star-Eater Scales',['super','burst','boss'],'Orb-fed Super burst','Use Orbs of Power to charge and overcharge your Super before a damage window.',[
 'Generate and collect Orbs of Power to build Super energy.','Continue collecting the qualifying orbs at full energy to gain the exotic overcharge.','Cast Gathering Storm during a valid damage window and rebuild the orb engine afterward.'
 ],{guard:'orbs of power',required:['Gathering Storm','Lethal Current','Flow State'],perks:['Attrition Orbs','Thresh','Voltshot']}),
 profile('hunter-lucky',1,'Solar','Lucky Pants',['burst','weapon_damage','sustained'],'Hand Cannon damage rotation','Use a Hand Cannon and the exotic’s draw-then-hit damage window.',[
 'Equip a Hand Cannon and draw it when you can use the full damage opportunity.','Land repeated hits on a combatant during the listed exotic window.','Rotate to other weapons while the effect is unavailable; account for current boss-specific tuning.'
 ],{guard:'hand cannon',weaponTypes:['Hand Cannon'],perks:['Vorpal Weapon','Fourth Time\'s the Charm','Frenzy'],priority:{solo:95,team:95}}),
 profile('hunter-gifted',1,'Arc','Gifted Conviction',['jolt','bolt_charge','control','survival'],'Jolting movement control','Use Ascension or Tempest Strike to produce jolting explosives and gain the current nearby-Jolt resistance.',[
 'Use Tempest Strike where its attack and the bouncing explosives can connect.','Jolt nearby targets to activate the listed exotic damage resistance.','Defeat jolted targets with Tempest Strike equipped to gain Bolt Charge, then use sustained weapon damage to build stacks.'
 ],{guard:'jolt',required:['Tempest Strike','Flow State','Spark of Shock'],weaponElements:['Arc'],perks:['Voltshot','Strategist','Demolitionist']}),
 profile('hunter-prismatic',1,'Prismatic','Renewal Grasps',['transcendence','balanced','survival'],'Prismatic control and melee','Combine a Darkness Duskfield with Light melee damage to support both Transcendence bars.',[
 'Place Duskfield for its Stasis control and the exotic defensive zone.','Use Combination Blow when a safe qualifying melee defeat is available.','Use both the Darkness grenade and Light melee or matching weapon damage to fill Transcendence.'
 ],{guard:'duskfield',weaponElements:['Arc','Solar'],priority:{solo:98,team:95}}),
 profile('hunter-pvp',1,'Void','Knucklehead Radar',['pvp'],'Radar-assisted duelist','Use the exotic’s radar and marked-target information with a Crucible weapon roll.',[
 'Use radar while aiming and the marked-target information to choose your engagement.','Use your chosen dueling weapon inside its effective range.','Use invisibility or cover to reset an unfavorable fight.'
 ],{guard:'radar',mode:'pvp',priority:{solo:95,team:95},perks:['Keep Away','Eye of the Storm','Opening Shot']})
];
extraRecipes.push(...(typeof module!=='undefined'?require('./coverage-profiles.js'):root.CoverageProfiles).create(goals,presets));
extraRecipes.push(
 profile('hunter-seraph-crystals',1,'Stasis','Mask of Fealty',['shatter','freeze','grenade','adclear'],'Seventh Seraph · Withering crystal detonations','Create Stasis crystals, earn Warmind Charges from qualifying area final blows, then destroy crystals for the four-piece Solar detonation.',[
 'Equip four Seventh Seraph pieces alongside Mask of Fealty. Create crystals with Withering Blade or Glacier Grenade.','Earn Warmind Charges through qualifying area-of-effect final blows, or use a Seventh Seraph / IKELOS weapon as another route.','With Warmind Charges active, destroy a crystal for Rasputin’s Reprisal. The Solar detonation damages enemies and heals allies.','Use Whisper of Shards after crystal shatters to help recharge Glacier Grenade; follow the Withering Blade crystal interaction for more blades.'
 ],{guard:'withering blade',required:['Withering Blade','Glacier Grenade','Touch of Winter','Grim Harvest','Whisper of Shards','Whisper of Fissures'],optional:['Silence and Squall',"Gambler's Dodge",'Whisper of Rime','Whisper of Bonds'],featured:'crystals',preferredSet:'Seventh Seraph',weaponElements:['Stasis'],perks:['Headstone','Rimestealer','Pugilist','Demolitionist'],priority:{solo:102,team:102,endgame:90},cautions:['Two pieces supply Warmind Charges; four pieces supply the crystal-triggered Solar detonation. A Solar subclass is not required.','Warmind Charges must be active. A crystal without a charge does not establish this set detonation.'],sources:['https://www.bungie.net/7/en/News/Article/destiny_update_9_7_0']}),
 profile('titan-seraph-crystals',0,'Stasis','Hoarfrost-Z',['shatter','freeze','grenade','class_ability','adclear'],'Seventh Seraph · crystal barricade detonations','Use Hoarfrost-Z and Glacier Grenade to supply crystals for the Seventh Seraph four-piece effect.',[
 'Equip four Seventh Seraph pieces, Hoarfrost-Z and Glacial Quake. Cast your Barricade or Glacier Grenade to create crystals.','Earn Warmind Charges from qualifying area-damage defeats, or Seventh Seraph / IKELOS weapon final blows.','Destroy a crystal while Warmind Charges are active to trigger the Solar damage-and-healing detonation.','Use Whisper of Shards and class-energy weapon perks to support the next crystal cycle.'
 ],{guard:'stasis super',required:['Glacial Quake','Towering Barricade','Glacier Grenade','Tectonic Harvest','Diamond Lance','Whisper of Shards','Whisper of Fissures'],optional:['Shiver Strike','Whisper of Rime','Whisper of Bonds'],featured:'crystals',preferredSet:'Seventh Seraph',weaponElements:['Stasis'],perks:['Headstone','Rimestealer','Strategist','Demolitionist'],priority:{solo:102,team:102,endgame:90},cautions:['The selected Stasis Super is required by Hoarfrost-Z.','Two set pieces grant the charge effect; four are needed for the construct detonation. Earn charges before destroying the next crystal.'],sources:['https://www.bungie.net/7/en/News/Article/destiny_update_9_7_0']}),
 profile('warlock-seraph-crystals',2,'Stasis',"Verity's Brow",['shatter','freeze','grenade','adclear'],'Seventh Seraph · Glacier crystal detonations','Use a Stasis weapon and Glacier Grenade with Verity’s Brow to supply the Seventh Seraph crystal-and-detonation plan.',[
 'Equip four Seventh Seraph pieces and a Stasis weapon. Matching weapon final blows feed Verity’s Brow grenade energy.','Throw Glacier Grenade to make crystals; earn Warmind Charges with qualifying area final blows or a Seventh Seraph / IKELOS weapon.','With charges active, destroy a crystal to release the four-piece Solar damage-and-healing detonation.','Whisper of Shards supports grenade recharge after crystal destruction. Repeat weapon final blows and crystal creation.'
 ],{guard:'death throes',required:['Glacier Grenade','Iceflare Bolts','Glacial Harvest','Whisper of Shards','Whisper of Fissures'],optional:["Winter's Wrath",'Healing Rift','Penumbral Blast','Whisper of Rime','Whisper of Bonds'],featured:'crystals',preferredSet:'Seventh Seraph',weaponDamage:'Stasis',perks:['Headstone','Rimestealer','Demolitionist'],priority:{solo:102,team:102,endgame:90},cautions:['Stasis weapon final blows, not arbitrary weapon damage, feed Verity’s Brow.','Iceflare Bolts needs a shattered frozen target; destroying an isolated crystal does not by itself fulfill that Aspect trigger.','Warmind Charges and four matching armor pieces are required for the Solar detonation.'],sources:['https://www.bungie.net/7/en/News/Article/destiny_update_9_7_0']})
);
for(const classType of [0,1,2]){
 const base=extraRecipes.find(r=>r.classType===classType&&r.featured==='crystals'),abilitySets=[
  {exotic:'Hoarfrost-Z',guard:'stasis super',required:['Glacial Quake','Towering Barricade','Glacier Grenade','Diamond Lance','Knockout'],optional:['Frenzied Blade','Facet of Ruin','Facet of Protection','Facet of Purpose','Facet of Balance'],steps:['Equip four Seventh Seraph pieces, Hoarfrost-Z and Glacial Quake. Create crystals with your Barricade or Glacier Grenade.','Earn Warmind Charges with qualifying area final blows or the listed Seventh Seraph / IKELOS weapon route.','Destroy a crystal while charged for the four-piece Solar damage-and-healing detonation.','Use the selected Prismatic abilities and recharge tools to prepare the next crystal cycle.']},
  {exotic:'Mask of Fealty',guard:'withering blade',required:['Withering Blade','Duskfield Grenade','Stylish Executioner',"Winter's Shroud"],optional:['Silence and Squall',"Gambler's Dodge",'Facet of Ruin','Facet of Protection','Facet of Purpose','Facet of Balance'],steps:['Equip four Seventh Seraph pieces and use Mask of Fealty Withering Blade hits to create crystals.','Earn Warmind Charges with qualifying area final blows or the listed Seventh Seraph / IKELOS weapon route.','Destroy a crystal while charged for the four-piece Solar damage-and-healing detonation; use the Withering Blade shatter interaction to spread blades.','Use Duskfield for Slow and Freeze control. This Prismatic version uses Mask of Fealty for crystal creation, rather than assuming Touch of Winter is available.']},
  {exotic:'Rime-coat Raiment',guard:'bleak watcher.*stasis crystals',required:['Bleak Watcher','Feed the Void','Coldsnap Grenade'],optional:['Song of Flame','Incinerator Snap','Healing Rift','Facet of Ruin','Facet of Protection','Facet of Purpose','Facet of Balance'],steps:['Equip four Seventh Seraph pieces and deploy a Rime-coat enhanced Bleak Watcher to supply Stasis crystals and its storm.','Earn Warmind Charges through qualifying area final blows or the listed Seventh Seraph / IKELOS weapon route.','Destroy a crystal while charged for the four-piece Solar damage-and-healing detonation.','Use your selected Light abilities alongside the Stasis turret, following Feed the Void and grenade recharge conditions.']}
 ][classType];
 extraRecipes.push({...base,...abilitySets,id:base.id+'-prismatic',element:'Prismatic',title:'Prismatic · '+base.title,summary:'Combine '+abilitySets.exotic+' crystal creation with the Seventh Seraph four-piece detonation on Prismatic.',why:'The same charge-and-construct interaction works on Prismatic when a selected ability or Exotic actually creates crystals.',weaponDamage:undefined,weaponElements:['Stasis'],cautions:['Four matching pieces and active Warmind Charges are required for the armor detonation.','Prismatic has different ability pools: do not substitute unavailable Stasis Aspects or Whispers.','Include both Light and Darkness damage when you also want to build Transcendence.']});
}
for(const recipe of extraRecipes)if(recipe.featured==='crystals')recipe.goalOverrides={grenade:{priority:{solo:70,team:70,endgame:70}},freeze:{priority:{solo:85,team:85,endgame:80}},adclear:{priority:{solo:80,team:80,endgame:75}},class_ability:{priority:{solo:75,team:75,endgame:70}}};
const enrichments={
 'warlock-speaker':['support','survival'],
 'warlock-karnstein':['survival','balanced'],
 'warlock-sunbracers':['adclear','scorch','ignition','balanced'],
 'warlock-contraverse':['devour','control','survival','balanced'],
 'warlock-dawn':['scorch','ignition','adclear'],
 'titan-loreley':['survival','balanced'],
 'titan-scars':['support','survival'],
 'titan-inmost':['jolt','class_ability','balanced'],
 'titan-armamentarium':['balanced'],
 'titan-synthoceps':['balanced'],
 'hunter-wormhusk':['survival','class_ability'],
 'hunter-cowl':['survival','balanced'],
 'hunter-liars':['balanced'],
 'hunter-ahamkara':['scorch','ignition','adclear'],
 'hunter-shinobu':['bolt_charge','support','adclear']
};
const api={goals,presets,extraRecipes,enrichments};
if(typeof module!=='undefined')module.exports=api;else root.BuildOptions=api;
})(globalThis);
