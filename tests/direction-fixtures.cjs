const D=require('../directions.js'),I=require('../intelligence.js'),O=require('../build-options.js');
function makeCatalog(){
 let next=1000;const references=[],stats=[{hash:990,name:'Fragment Slots'}],byName=new Map(),items=[];
 const aspects=new Set(['Touch of Flame','Hellion','Heat Rises','Chaos Accelerant','Feed the Void','Child of the Old Gods','Sol Invictus','Roaring Flames','Touch of Thunder','Knockout','Vanishing Step','Stylish Executioner','Lethal Current','Flow State',"Knock 'Em Down",'On Your Mark','Bleak Watcher','Iceflare Bolts','Electrostatic Mind','Arc Soul','Ionic Sentry',"Weaver's Call",'Mindspun Invocation','The Wanderer','Bastion','Offensive Bulwark','Controlled Demolition','Tectonic Harvest','Diamond Lance','Into the Fray','Banner of War','Consecration',"Drengr's Lash",'Touch of Winter','Grim Harvest','Glacial Harvest',"Widow's Silk",'Whirling Maelstrom','Threaded Specter',"Trapper's Ambush",'Ascension','Tempest Strike',"Winter's Shroud"]);
 const supers=new Set(['Well of Radiance','Daybreak','Nova Bomb: Cataclysm','Hammer of Sol','Thundercrash','Shadowshot: Moebius Quiver','Shadowshot: Deadfall','Gathering Storm','Blade Barrage','Golden Gun: Marksman','Chaos Reach',"Winter's Wrath",'Needlestorm','Song of Flame','Glacial Quake','Bladefury','Sentinel Shield','Ward of Dawn','Silence and Squall','Silkstrike','Burning Maul']);
 const variantNames=r=>[...r.required,...r.optional,...Object.values(r.goalOverrides||{}).flatMap(v=>[...(v.required||[]),...(v.optional||[])])];
 function category(name){if(aspects.has(name))return 'aspects';if(/^(Ember|Echo|Spark|Whisper|Thread|Facet) of /.test(name))return 'fragments';if(/Grenade/.test(name)||name==='Grapple')return 'grenades';if(supers.has(name))return 'supers';if(/Dodge|Rift|Dive|Barricade|Thruster/.test(name))return 'class';return 'melee';}
 for(const r of D.recipes)for(const name of variantNames(r))if(!byName.has(name)){const c=category(name),p={hash:next++,name,description:name+' test fixture',category:/^Whisper of /.test(name)?'shared.stasis.trinkets':c==='aspects'&&['Bleak Watcher','Iceflare Bolts','Tectonic Harvest','Diamond Lance','Touch of Winter','Grim Harvest'].includes(name)?'stasis.totems':'test.'+c,fragmentCapacity:c==='aspects'?2:undefined,investmentStats:c==='aspects'?[{statTypeHash:990,value:2}]:[]};byName.set(name,p);references.push(p);}
 for(const classType of [0,1,2])for(const element of ['Solar','Arc','Void','Stasis','Strand','Prismatic']){
 const names=new Set(D.recipes.filter(r=>r.classType===classType&&r.element===element).flatMap(variantNames)),plugs=[...names].map(n=>byName.get(n)),sockets=[];let index=0;
 for(const [c,count]of [['aspects',2],['grenades',1],['melee',1],['class',1],['supers',1],['fragments',6]])for(let n=0;n<count;n++)sockets.push({index:index++,options:plugs.filter(p=>category(p.name)===c).map(p=>p.hash)});
 references.push({hash:next++,name:element,itemType:16,classType,sockets});
 }
 const exotics=new Map();
 for(const recipe of D.recipes){const key=recipe.classType+':'+recipe.exotic;if(!exotics.has(key))exotics.set(key,[]);exotics.get(key).push(recipe);}
 for(const versions of exotics.values()){const recipe=versions[0],text=versions.map(r=>r.guard.replace(/[|.*]/g,' ')).join('; ')+'; selected exotic fixture',p={hash:next++,name:recipe.exotic,kind:'Armor',classType:recipe.classType,tier:'Exotic',type:'Helmet',bucketHash:I.slots[3],description:'Flavor text',source:'Fixture source',stats:[],socketEntries:[{index:0,initial:next,options:[{hash:next++,name:'Intrinsic',description:text,category:'intrinsics'}]},{index:1,options:[{hash:next++,name:'Dynamo',description:'Class ability use near targets grants Super energy',energyCost:3}]}]};items.push(p);}
 for(const classType of [0,1,2])for(let n=3;n<8;n++)items.push({hash:next++,name:'Fixture armor '+classType+'/'+n,kind:'Armor',classType,tier:'Legendary',type:I.labels[n],bucketHash:I.slots[n],source:'Fixture',stats:[],socketEntries:[{index:1,options:[{hash:next++,name:'Bomber',description:'Grenade energy',energyCost:3},{hash:next++,name:'Dynamo',description:'Class ability use near enemies grants Super energy',energyCost:3}]},{index:2,options:[{hash:next++,name:'Recuperation',description:'Health on orb pickup',energyCost:1}]}]});
 const types=[['Auto Rifle',0,1],['Hand Cannon',0,1],['Trace Rifle',1,2],['Grenade Launcher',1,2],['Sword',1,2],['Sword',2,3],['Machine Gun',2,3],['Rocket Launcher',2,3]];
 for(const [type,n,ammo]of types)for(const damage of ['Solar','Arc','Void','Stasis','Strand']){
 const perks=['Demolitionist','Pugilist','Strategist','Thresh','Rewind Rounds','Heal Clip','Incandescent','Voltshot','Hatchling','Bait and Switch','Keep Away','Headstone','Disorienting Grenades'].map(name=>({hash:next++,name,description:name+' fixture'}));
 items.push({hash:next++,name:'Fixture '+damage+' '+type+' '+n,kind:'Weapon',tier:'Legendary',type,ammo,bucketHash:I.slots[n],damage,source:'Fixture',stats:[],socketEntries:[{index:0,options:perks.slice(0,5)},{index:1,options:perks.slice(5)}]});
 }
 const sets=[];
 for(const [name,source]of [['Seventh Seraph',''],['Dreambane',''],['Great Hunt','Source: Last Wish raid.'],['Luminopotent','Random Perks: This item cannot be reacquired from Collections.'],['Crystocrene',''],['Kentarch 3','Source: "Garden of Salvation" Raid'],['Flain','Source: Sundered Doctrine']]){
 const set={hash:next++,name,items:[],bonuses:[{hash:next++,name:name+' first perk',required:2,description:name==='Seventh Seraph'?'Area-of-effect final blows grant Warmind Charges.':'Two-piece fixture effect'},{hash:next++,name:name+' second perk',required:4,description:name==='Seventh Seraph'?'While you have Warmind Charges, destroying constructs including Stasis crystals releases a Solar detonation that damages combatants and heals allies.':'Four-piece fixture effect'}]};
 for(const classType of [0,1,2])for(let n=3;n<8;n++){const p={hash:next++,name:name+' '+classType+' '+I.labels[n],kind:'Armor',classType,tier:'Legendary',type:I.labels[n],bucketHash:I.slots[n],setHash:set.hash,source,stats:[],socketEntries:[]};items.push(p);set.items.push(p.hash);}
 sets.push(set);
 }
 return {items,references,stats,sets,activities:[],version:'fixture',updated:'2026-12-01T00:00:00Z'};
}
module.exports={makeCatalog};

