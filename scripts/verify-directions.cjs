const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {unpack}=require('../catalog.cjs'),D=require('../directions.js'),I=require('../intelligence.js'),A=require('../armor-sets.js');
const catalog=unpack(JSON.parse(fs.readFileSync(path.join(__dirname,'../data/catalog.json'),'utf8'))),report={manifest:catalog.version,focuses:D.goals.length,recipes:[],cases:[]};
let failure=false;
function check(recipeId,options,label){
 try{
 const recipe=D.recipeForGoal(D.recipes.find(r=>r.id===recipeId),options.goal,options.secondary),resolved=D.resolve(catalog,recipe);
 assert.ok(resolved.available,resolved.problems.join(' '));
 const build=D.makeBuild(catalog,recipeId,options);assert.equal(build.equipment.length,8);assert.deepEqual(I.validate(build,catalog),[]);assert.equal(build.classType,options.classType);
 const selected=Object.values(build.abilities).map(h=>catalog.references.find(i=>i.hash===h)).filter(Boolean),fragments=selected.filter(i=>I.isFragment(i));
 assert.ok(fragments.length>0,'Expected recommended fragments');assert.ok(fragments.length<=I.fragmentCapacity(build,catalog),'Fragment capacity exceeded');
 for(const name of recipe.required)assert.ok(selected.some(p=>D.normalize(p.name)===D.normalize(name)),'Required ability not selected: '+name);
 if(build.armorPlan){const active=A.active(catalog,build).find(x=>x.set.hash===build.armorPlan.setHash);assert.ok(active,'Armor target missing from loadout');assert.ok(active.count>=build.armorPlan.count,'Armor target count not reached');}
 const exotic=build.equipment.map(e=>catalog.items.find(i=>i.hash===e.hash)).find(i=>i.kind==='Armor'&&i.tier==='Exotic');assert.equal(exotic.hash,resolved.armor.hash);
 if(recipe.weaponTypes)assert.ok(build.equipment.some(e=>{const item=catalog.items.find(i=>i.hash===e.hash);return e.locked&&item?.kind==='Weapon'&&recipe.weaponTypes.some(t=>D.normalize(item.type).includes(D.normalize(t)))&&(!recipe.weaponAmmo||item.ammo===recipe.weaponAmmo);}));
 report.cases.push({label,...options,recommended:recipeId,valid:true});
 }catch(e){failure=true;report.cases.push({label,...options,recommended:recipeId,error:e.message});}
}
for(const recipe of D.recipes){
 const r=D.resolve(catalog,recipe);report.recipes.push({id:recipe.id,available:r.available,problems:r.problems,subclass:r.subclass?.name,exotic:r.armor?.name});
 check(recipe.id,{classType:recipe.classType,goal:recipe.goals[0],context:recipe.mode==='pvp'?'pvp':'solo'},'profile');
}
for(const classType of [0,1,2])for(const goal of D.supportedGoals(classType).map(g=>g.id)){
 const contexts=goal==='pvp'?['pvp']:['solo',...(['heal','grenade','melee'].includes(goal)?['team','solo-endgame','team-endgame']:[])];
 for(const context of contexts){
 const options={classType,goal,context,ownership:'all'},r=D.recommend(catalog,options);
 if(!r.directions.length){failure=true;report.cases.push({...options,error:'No checked direction offered'});continue;}
 check(r.directions[0].recipe.id,options,'focus');
 }
}
for(const options of [{classType:2,goal:'grenade',secondary:'devour'},{classType:1,goal:'suspend',element:'Strand'},{classType:1,goal:'class_ability',secondary:'suspend',element:'Strand'}]){
 const r=D.recommend(catalog,options);if(!r.directions.length){failure=true;report.cases.push({...options,error:'No combined direction'});continue;}check(r.directions[0].recipe.id,options,'combination');
}
report.armorSets=[];
for(const classType of [0,1,2])for(const set of A.list(catalog,classType)){
 try{for(const count of [2,4]){const exotic=catalog.items.find(i=>i.kind==='Armor'&&i.tier==='Exotic'&&i.classType===classType),p=A.plan(catalog,set.hash,classType,count,exotic);assert.equal(p.pieces.length,count);assert.equal(new Set(p.pieces.map(I.slot)).size,count);assert.ok(p.pieces.every(i=>i.classType===classType&&I.slot(i)!==I.slot(exotic)));assert.ok(p.farm.route&&p.farm.steps.length);}
 report.armorSets.push({classType,set:set.name,valid:true,farm:A.farm(catalog,set).activity});}catch(e){failure=true;report.armorSets.push({classType,set:set.name,error:e.message});}
}
console.log('ARMOR_SETS_LIVE '+JSON.stringify({sets:catalog.sets.length,classPlans:report.armorSets.length,failures:report.armorSets.filter(r=>!r.valid)}));
fs.writeFileSync(path.join(__dirname,'../direction-audit.json'),JSON.stringify(report,null,2));
for(const recipe of report.recipes)console.log('DIRECTION '+JSON.stringify(recipe));
console.log('DIRECTION_CASES '+JSON.stringify(report.cases));
if(failure)process.exitCode=1;else console.log('DIRECTIONS_LIVE_OK '+report.cases.length+' generated profile/focus/context builds');

