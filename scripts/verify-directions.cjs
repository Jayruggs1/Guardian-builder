const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {unpack}=require('../catalog.cjs'),D=require('../directions.js'),I=require('../intelligence.js');
const catalog=unpack(JSON.parse(fs.readFileSync(path.join(__dirname,'../data/catalog.json'),'utf8'))),report={manifest:catalog.version,recipes:[],cases:[]};
for(const recipe of D.recipes){const r=D.resolve(catalog,recipe);report.recipes.push({id:recipe.id,available:r.available,problems:r.problems,subclass:r.subclass?.name,exotic:r.armor?.name,fragmentCapacity:r.capacity,selected:Object.values(r.abilities).map(h=>catalog.references.find(i=>i.hash===h)?.name),unassigned:r.unassigned});}
let failure=false;
for(const classType of [0,1,2])for(const goal of D.goals.map(g=>g.id))for(const context of ['solo','team','solo-endgame','team-endgame']){
 try{const options={classType,goal,context,ownership:'all'},r=D.recommend(catalog,options);assert.ok(r.directions.length,'No checked direction for '+classType+'/'+goal+'/'+context);
 const build=D.makeBuild(catalog,r.directions[0].recipe.id,options);assert.equal(build.equipment.length,8);assert.deepEqual(I.validate(build,catalog),[]);assert.equal(build.classType,classType);
 const selectedAbilities=Object.values(build.abilities).map(h=>catalog.references.find(i=>i.hash===h)).filter(Boolean);
 const selectedFragments=selectedAbilities.filter(i=>/fragment/i.test(i.category));
 assert.ok(selectedFragments.length>0,'Expected recommended fragments to be selected');
 assert.ok(selectedFragments.length<=I.fragmentCapacity(build,catalog),'Fragment capacity exceeded');
 const exotic=build.equipment.map(e=>catalog.items.find(i=>i.hash===e.hash)).find(i=>i.kind==='Armor'&&i.tier==='Exotic');assert.equal(exotic.hash,r.directions[0].armor.hash);
 report.cases.push({classType,goal,context,recommended:r.directions[0].recipe.id,valid:true});
 }catch(e){failure=true;report.cases.push({classType,goal,context,error:e.message});}
}
fs.writeFileSync(path.join(__dirname,'../direction-audit.json'),JSON.stringify(report,null,2));
for(const recipe of report.recipes)console.log('DIRECTION '+JSON.stringify(recipe));
console.log('DIRECTION_CASES '+JSON.stringify(report.cases));
if(failure)process.exitCode=1;else console.log('DIRECTIONS_LIVE_OK '+report.cases.length+' generated class/goal/context builds');
