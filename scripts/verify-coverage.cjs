const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),D=require('../directions.js'),I=require('../intelligence.js'),A=require('../armor-sets.js'),F=require('../forge.js');
const c=require('../catalog.cjs').unpack(JSON.parse(fs.readFileSync(path.join(__dirname,'../data/catalog.json'),'utf8'))),rows=[],built=new Map(),started=Date.now();
for(const classType of [0,1,2])for(const element of ['Solar','Arc','Void','Stasis','Strand','Prismatic'])for(const goal of D.goals){
 const options={classType,element,goal:goal.id,context:goal.id==='pvp'?'pvp':'solo',ownership:'all'};
 try{
 const r=D.recommend(c,options),d=r.directions[0]||r.alternatives[0];assert.ok(d,'No direct build or explained alternative');const exact=!!r.directions.length,effective=exact?options:d.alternativeOptions,key=[d.recipe.id,d.goal,effective.context].join(':');
 assert.equal(d.recipe.classType,classType);if(exact)assert.equal(d.recipe.element,element);else assert.ok(d.difference,'Alternative must explain the changed constraint');
 let build=built.get(key);if(!build){build=D.makeBuild(c,d.recipe.id,effective);assert.deepEqual(I.validate(build,c),[]);assert.deepEqual(D.checkRequirements(c,build,d.recipe),[]);assert.equal(build.equipment.length,8);assert.deepEqual(F.review(c,build).errors,[]);built.set(key,build);}
 rows.push({...options,status:exact?'direct':'alternative',recipe:d.recipe.id,actualGoal:d.goal,actualElement:d.recipe.element,explanation:exact?undefined:d.difference});
 }catch(e){rows.push({...options,status:'failure',error:e.message});}
 if(rows.length%100===0)console.log('COVERAGE_PROGRESS '+rows.length+'/558');
}
const report={manifest:c.version,seconds:Math.round((Date.now()-started)/1000),combinations:rows.length,uniqueBuilds:built.size,direct:rows.filter(r=>r.status==='direct').length,alternatives:rows.filter(r=>r.status==='alternative').length,failures:rows.filter(r=>r.status==='failure'),rows};
fs.writeFileSync(path.join(__dirname,'../coverage-audit.json'),JSON.stringify(report,null,2));console.log('BUILD_COVERAGE '+JSON.stringify({...report,rows:undefined}));if(report.failures.length)process.exitCode=1;
