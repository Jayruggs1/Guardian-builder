const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),F=require('../forge.js'),I=require('../intelligence.js'),{unpack}=require('../catalog.cjs');
const started=Date.now(),c=unpack(JSON.parse(fs.readFileSync(path.join(__dirname,'../data/catalog.json'),'utf8'))),rows=[];
assert.equal(c.artifacts?.length,7,'Expected seven current artifacts');
const canonical=F.families(c),canonicalHashes=new Set(canonical.map(i=>i.hash)),cases=[...canonical.flatMap(item=>(item.kind==='Armor'?[item.classType]:[0,1,2]).map(classType=>({item,classType}))),...c.items.filter(i=>F.functional(i)&&!canonicalHashes.has(i.hash)).map(item=>({item,classType:item.kind==='Armor'?item.classType:2}))];
for(const {item,classType}of cases){
 if(rows.length&&rows.length%100===0)console.log('EXOTIC_PROGRESS '+rows.length+'/'+cases.length);
 try{const choices=F.recommendations(c,item,{classType});assert.ok(choices.length,'No recommendation');const b=F.propose(c,{anchorHashes:[item.hash],classType}),r=F.review(c,b);assert.ok(b.equipment.some(e=>e.hash===item.hash),'Anchor lost');assert.equal(b.equipment.length,8,'Missing equipment');assert.deepEqual(I.validate(b,c),[],'Illegal equipment');rows.push({name:item.name,hash:item.hash,classType,status:r.status,errors:r.errors,equipment:b.equipment.map(e=>e.hash),abilities:Object.values(b.abilities)});}
 catch(e){rows.push({name:item.name,hash:item.hash,classType,failure:e.message});}
}
const report={seconds:Math.round((Date.now()-started)/1000),artifacts:c.artifacts.length,families:F.families(c).length,cases:rows.length,failed:rows.filter(r=>r.failure),needsChanges:rows.filter(r=>r.errors?.length),rows};
fs.writeFileSync(path.join(__dirname,'../exotic-audit.json'),JSON.stringify(report,null,2));console.log('EXOTIC_PROPOSALS '+JSON.stringify({seconds:report.seconds,families:report.families,cases:report.cases,failures:report.failed,needsChanges:report.needsChanges.map(r=>({name:r.name,classType:r.classType,errors:r.errors}))}));if(report.failed.length||report.needsChanges.length)process.exitCode=1;
