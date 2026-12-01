const D=require('../directions.js'),I=require('../intelligence.js');
function makeCatalog(){
 let next=1000;const references=[],stats=[{hash:990,name:'Fragment Slots'}],byName=new Map(),items=[];
 const aspects=new Set(['Touch of Flame','Hellion','Heat Rises','Chaos Accelerant','Feed the Void','Sol Invictus','Roaring Flames','Touch of Thunder','Knockout','Vanishing Step','Stylish Executioner','Lethal Current','Flow State','Knock Em Down','On Your Mark']);
 const supers=new Set(['Well of Radiance','Daybreak','Nova Bomb: Cataclysm','Hammer of Sol','Thundercrash','Moebius Quiver','Gathering Storm','Blade Barrage']);
 function category(name){if(aspects.has(name))return 'aspects';if(/^(Ember|Echo|Spark) of /.test(name))return 'fragments';if(/Grenade/.test(name))return 'grenades';if(supers.has(name))return 'supers';if(/Dodge|Rift|Dive|Barricade|Thruster/.test(name))return 'class';return 'melee';}
 for(const r of D.recipes)for(const name of [...r.required,...r.optional])if(!byName.has(name)){const c=category(name),p={hash:next++,name,description:name+' test fixture',category:'test.'+c,investmentStats:c==='aspects'?[{statTypeHash:990,value:2}]:[]};byName.set(name,p);references.push(p);}
 for(const classType of [0,1,2])for(const element of ['Solar','Arc','Void']){
 const names=new Set(D.recipes.filter(r=>r.classType===classType&&r.element===element).flatMap(r=>[...r.required,...r.optional])),plugs=[...names].map(n=>byName.get(n)),sockets=[];let index=0;
 for(const [c,count]of [['aspects',2],['grenades',1],['melee',1],['class',1],['supers',1],['fragments',6]])for(let n=0;n<count;n++)sockets.push({index:index++,options:plugs.filter(p=>p.category==='test.'+c).map(p=>p.hash)});
 references.push({hash:next++,name:element,itemType:16,classType,sockets});
 }
 for(const recipe of D.recipes){const text=recipe.guard.replace(/[|.*]/g,' ')+'; selected exotic fixture',p={hash:next++,name:recipe.exotic,kind:'Armor',classType:recipe.classType,tier:'Exotic',type:'Helmet',bucketHash:I.slots[3],description:'Flavor text',source:'Fixture source',stats:[],socketEntries:[{index:0,initial:next,options:[{hash:next++,name:'Intrinsic',description:text,category:'intrinsics'}]}]};items.push(p);}
 for(const classType of [0,1,2])for(let n=3;n<8;n++)items.push({hash:next++,name:'Fixture armor '+classType+'/'+n,kind:'Armor',classType,tier:'Legendary',type:I.labels[n],bucketHash:I.slots[n],source:'Fixture',stats:[],socketEntries:[{index:1,options:[{hash:next++,name:'Bomber',description:'Grenade energy',energyCost:3}]},{index:2,options:[{hash:next++,name:'Recuperation',description:'Health on orb pickup',energyCost:1}]}]});
 for(let n=0;n<3;n++){const options=['Demolitionist','Pugilist','Heal Clip','Incandescent'].map(name=>({hash:next++,name,description:name+' fixture'}));items.push({hash:next++,name:'Fixture weapon '+n,kind:'Weapon',tier:'Legendary',bucketHash:I.slots[n],damage:'Solar',source:'Fixture',stats:[],socketEntries:[{index:0,options:options.slice(0,2)},{index:1,options:options.slice(2)}]});}
 return {items,references,stats,sets:[],activities:[],version:'fixture',updated:'2026-12-01T00:00:00Z'};
}
module.exports={makeCatalog};
