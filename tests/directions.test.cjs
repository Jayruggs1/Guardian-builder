const {test}=require('node:test'),assert=require('node:assert/strict'),D=require('../directions.js'),I=require('../intelligence.js'),{makeCatalog}=require('./direction-fixtures.cjs');
test('every class and primary action gets a checked direction and legal eight-slot loadout',()=>{const c=makeCatalog();for(const classType of [0,1,2])for(const goal of ['heal','grenade','melee'])for(const context of ['solo','team','solo-endgame','team-endgame']){const options={classType,goal,context,ownership:'all'},r=D.recommend(c,options);assert.ok(r.directions.length,classType+'/'+goal+'/'+context);const b=D.makeBuild(c,r.directions[0].recipe.id,options);assert.equal(b.equipment.length,8);assert.deepEqual(I.validate(b,c),[]);assert.equal(b.classType,classType);assert.ok(b.guide.steps.length>=3);}});
test('healing distinguishes solo sustain from fireteam support',()=>{const c=makeCatalog();assert.equal(D.recommend(c,{classType:2,goal:'heal',context:'solo'}).directions[0].recipe.id,'warlock-karnstein');assert.equal(D.recommend(c,{classType:2,goal:'heal',context:'team'}).directions[0].recipe.id,'warlock-speaker');});
test('harder-content context changes the relative grenade ordering',()=>{const c=makeCatalog();c.items=c.items.filter(i=>i.kind!=='Armor'||i.tier!=='Exotic'||['Sunbracers','Contraverse Hold'].includes(i.name));assert.equal(D.recommend(c,{classType:2,goal:'grenade',context:'solo'}).directions[0].recipe.id,'warlock-sunbracers');assert.equal(D.recommend(c,{classType:2,goal:'grenade',context:'solo-endgame'}).directions[0].recipe.id,'warlock-contraverse');});
test('owned-only never recommends an unowned core exotic; preferred ownership changes ordering',()=>{const c=makeCatalog(),armor=c.items.find(i=>i.name==='Karnstein Armlets'),inventory=[{hash:armor.hash,instanceId:'own-1',perks:[]}];assert.equal(D.recommend(c,{classType:2,goal:'melee',ownership:'owned'}).directions.length,0);const r=D.recommend(c,{classType:2,goal:'melee',ownership:'prefer'},inventory);assert.equal(r.directions[0].recipe.id,'warlock-karnstein');const b=D.makeBuild(c,'warlock-karnstein',{goal:'melee',ownership:'owned'},inventory);assert.equal(b.equipment.length,8);assert.equal(b.equipment.find(e=>e.hash===armor.hash).instanceId,'own-1');});
test('stale exotic descriptions and missing required abilities block the direction',()=>{const c=makeCatalog(),r=D.recipes.find(r=>r.id==='warlock-sunbracers'),a=c.items.find(i=>i.name==='Sunbracers');a.socketEntries=[];a.description='Changed mechanic';assert.equal(D.resolve(c,r).available,false);assert.throws(()=>D.makeBuild(c,r.id),/current exotic description/);const c2=makeCatalog();c2.references=c2.references.filter(i=>i.name!=='Solar Grenade');assert.equal(D.resolve(c2,r).available,false);});
test('create locks the actual exotic, preserves requested abilities and respects fragment capacity',()=>{const c=makeCatalog(),b=D.makeBuild(c,'warlock-contraverse',{goal:'grenade'}),r=D.recipes.find(r=>r.id==='warlock-contraverse'),selected=Object.values(b.abilities).map(h=>c.references.find(i=>i.hash===h));for(const name of r.required)assert.ok(selected.some(p=>D.normalize(p.name)===D.normalize(name)),name);assert.ok(selected.filter(p=>/fragments/.test(p.category)).length<=4);assert.equal(b.equipment.find(e=>c.items.find(i=>i.hash===e.hash)?.tier==='Exotic').locked,true);});
test('supporting weapon roll uses one choice per actual socket',()=>{const c=makeCatalog(),b=D.makeBuild(c,'warlock-dawn',{goal:'melee'});for(const e of b.equipment){assert.equal(new Set(e.perks.map(p=>p.socket)).size,e.perks.length);}assert.deepEqual(I.validate(b,c),[]);});
test('farm targets exclude owned core exotic and retain exact source and roll columns',()=>{const c=makeCatalog(),r=D.recommend(c,{classType:2,goal:'melee'}).directions[0];assert.equal(D.wishlistTargets(c,r)[0].name,'Dawn Chorus');const targets=D.wishlistTargets(c,r,[{hash:r.armor.hash,instanceId:'owned'}]);assert.equal(targets.some(t=>t.hash===r.armor.hash),false);assert.ok(targets.every(t=>t.farm?.route||t.source==='Fixture'||t.source==='Fixture source'));});
test('mismatched class, invalid goal and unavailable subclass constraints cannot create misleading builds',()=>{const c=makeCatalog();assert.throws(()=>D.makeBuild(c,'warlock-dawn',{classType:0}),/another Guardian/);assert.throws(()=>D.recommend(c,{goal:'made-up'}),/Invalid/);const stasis=D.recommend(c,{classType:2,goal:'melee',element:'Stasis'});assert.ok(stasis.directions.length);assert.ok(stasis.directions.every(d=>d.recipe.element==='Stasis'));assert.equal(D.recommend(c,{classType:2,goal:'melee',element:'made-up'}).directions.length,0);});

test('official subclass energy capacity fills fragments even when localized stat names are absent',()=>{const c=makeCatalog();c.stats=[];for(const p of c.references)if(/aspects/.test(p.category||''))p.fragmentCapacity=2;const b=D.makeBuild(c,'warlock-dawn',{goal:'melee'}),selected=Object.values(b.abilities).map(h=>c.references.find(p=>p.hash===h));assert.equal(I.fragmentCapacity(b,c),4);assert.equal(selected.filter(p=>/fragments/.test(p.category)).length,4);assert.ok(selected.some(p=>p.name==='Ember of Searing'));assert.deepEqual(I.validate(b,c),[]);});

test('upgraded installs use the newer bundled data model without dropping a newer compatible user cache',()=>{const {choose}=require('../services/manifest.cjs'),old={schema:5,version:'old'},fresh={schema:6,version:'bundled'},cache={schema:6,version:'user-synced'};assert.strictEqual(choose(old,fresh),fresh);assert.strictEqual(choose(cache,fresh),cache);assert.strictEqual(choose(null,fresh),fresh);});

test('broad grouped focuses offer checked paths across all six subclasses',()=>{
 const c=makeCatalog();assert.equal(D.goals.length,31);assert.equal(new Set(D.goals.map(g=>g.id)).size,D.goals.length);
 for(const classType of [0,1,2]){
 assert.ok(D.supportedGoals(classType).length>=28);
 for(const goal of D.supportedGoals(classType)){
 const o={classType,goal:goal.id,context:goal.id==='pvp'?'pvp':'solo'};
 const r=D.recommend(c,o);assert.ok(r.directions.length,classType+'/'+goal.id);
 const b=D.makeBuild(c,r.directions[0].recipe.id,o);assert.deepEqual(I.validate(b,c),[]);assert.equal(b.equipment.length,8);
 }
 assert.equal(new Set(D.recipes.filter(r=>r.classType===classType).map(r=>r.element)).size,6);
 }
});
test('every curated profile generates a legal build with its required abilities',()=>{
 const c=makeCatalog();
 for(const r of D.recipes){
 const b=D.makeBuild(c,r.id,{goal:r.goals[0]});assert.deepEqual(I.validate(b,c),[],r.id);
 const selected=Object.values(b.abilities).map(h=>c.references.find(p=>p.hash===h)?.name);
 for(const name of r.required)assert.ok(selected.includes(name),r.id+': '+name);
 }
});
test('secondary focus ranks checked combinations and reports unsupported pairings',()=>{
 const c=makeCatalog(),r=D.recommend(c,{classType:2,goal:'grenade',secondary:'devour'});
 assert.equal(r.secondaryMatched,true);assert.equal(r.directions[0].secondaryCovered,true);assert.ok(r.directions[0].recipe.goals.includes('devour'));
 const none=D.recommend(c,{classType:2,goal:'boss',secondary:'invisibility'});assert.equal(none.secondaryMatched,false);assert.ok(none.directions.length);
 const b=D.makeBuild(c,r.directions[0].recipe.id,{goal:'grenade',secondary:'devour'});assert.equal(b.guide.secondary,'devour');
});
test('Suspend variants actually select Shackle Grenade for primary and secondary requests',()=>{
 const c=makeCatalog();for(const options of [{goal:'suspend'},{goal:'class_ability',secondary:'suspend'}]){
 const b=D.makeBuild(c,'hunter-coyote',options),names=Object.values(b.abilities).map(h=>c.references.find(p=>p.hash===h)?.name);
 assert.ok(names.includes('Shackle Grenade'));assert.equal(names.includes('Threadling Grenade'),false);
 }
});
test('weapon-specific engines lock compatible weapons and fail when none exist',()=>{
 const c=makeCatalog();
 for(const [id,type,ammo]of [['titan-stronghold','Sword',3],['titan-hazardous','Rocket Launcher',3],['hunter-lucky','Hand Cannon',1],['warlock-cenotaph','Trace Rifle',2]]){
 const b=D.makeBuild(c,id),weapon=b.equipment.find(e=>e.locked&&c.items.find(i=>i.hash===e.hash)?.type===type);
 assert.ok(weapon,id);assert.equal(c.items.find(i=>i.hash===weapon.hash).ammo,ammo);
 }
 const missing={...c,items:c.items.filter(i=>i.type!=='Sword'||i.ammo!==3)};assert.throws(()=>D.makeBuild(missing,'titan-stronghold'),/No compatible/);
});
test('Crucible directions do not leak into PvE and set the saved activity',()=>{
 const c=makeCatalog();
 for(const classType of [0,1,2]){
 const r=D.recommend(c,{classType,goal:'pvp',context:'team'});assert.ok(r.directions.every(d=>d.recipe.mode==='pvp'&&d.context==='pvp'));
 const b=D.makeBuild(c,r.directions[0].recipe.id,{goal:'pvp'});assert.equal(b.activity,'Crucible');
 assert.equal(D.recommend(c,{classType,goal:'balanced'}).directions.some(d=>d.recipe.mode==='pvp'),false);
 }
 assert.throws(()=>D.makeBuild(c,'warlock-dawn',{goal:'melee',context:'pvp'}),/Crucible/);
});
test('required fragments cannot exceed the selected aspect capacity',()=>{
 const c=makeCatalog(),r=D.recipes.find(r=>r.id==='titan-doomfang');
 for(const p of c.references)if(/aspects/.test(p.category))p.fragmentCapacity=0;
 const resolved=D.resolve(c,r);assert.equal(resolved.available,false);assert.ok(resolved.problems.some(s=>/capacity/.test(s)));
});
test('exotic checks ignore shaders and unselected socket options',()=>{
 const i={description:'Fallback',socketEntries:[{index:0,initial:1,options:[{hash:1,category:'intrinsics',description:'Current actual effect'},{hash:2,category:'intrinsics',description:'Unselected legacy effect'}]},{index:1,initial:3,options:[{hash:3,category:'shader',description:'Shader text'}]}]};
 assert.equal(D.intrinsic(i),'Current actual effect');
});

test('Stasis totems and trinkets respect capacity, fill fragments and survive compilation',()=>{
 const c=makeCatalog(),b=D.makeBuild(c,'warlock-rimecoat'),selected=Object.values(b.abilities).map(h=>c.references.find(p=>p.hash===h));
 assert.equal(I.fragmentCapacity(b,c),4);assert.equal(selected.filter(I.isFragment).length,4);assert.equal(selected.filter(I.isAspect).length,2);assert.deepEqual(I.validate(b,c),[]);
 const extra=c.references.find(p=>I.isFragment(p)&&!selected.includes(p)),subclass=c.references.find(p=>p.hash===b.subclassHash);
 subclass.sockets.push({index:50,options:[extra.hash]});b.abilities[50]=extra.hash;assert.ok(I.validate(b,c).some(s=>/capacity/.test(s)));
 const compiled=require('../catalog.cjs').compile({DestinyInventoryItemDefinition:{1:{hash:1,itemType:19,itemTypeDisplayName:'Stasis Aspect',displayProperties:{name:'Bleak Watcher'},plug:{plugCategoryIdentifier:'warlock.stasis.totems',energyCapacity:{energyType:5,capacityValue:2}}}}},'fixture');
 assert.equal(compiled.schema,7);assert.equal(compiled.references[0].fragmentCapacity,2);
});

