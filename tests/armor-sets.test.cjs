const {test}=require('node:test'),assert=require('node:assert/strict'),A=require('../armor-sets.js'),D=require('../directions.js'),I=require('../intelligence.js'),{makeCatalog}=require('./direction-fixtures.cjs');
test('set plans preserve the Exotic and occupy distinct compatible class slots',()=>{
 const c=makeCatalog();
 for(const classType of [0,1,2])for(const set of A.list(c,classType))for(const count of [2,4]){
 const exotic=c.items.find(i=>i.kind==='Armor'&&i.tier==='Exotic'&&i.classType===classType),p=A.plan(c,set.hash,classType,count,exotic);
 assert.equal(p.pieces.length,count);assert.equal(new Set(p.pieces.map(I.slot)).size,count);assert.ok(p.pieces.every(i=>i.classType===classType&&I.slot(i)!==I.slot(exotic)));assert.equal(p.bonuses.length,count===4?2:1);
 }
});
test('the recommended armor is actually in a generated build and its exact missing pieces are farmed',()=>{
 const c=makeCatalog(),options={classType:2,goal:'melee',farmAccess:'easy'},d=D.recommend(c,options).directions[0],p=D.armorPlan(c,d,options),b=D.makeBuild(c,d.recipe.id,options);
 assert.equal(b.armorPlan.setHash,p.setHash);assert.ok(p.pieces.every(i=>b.equipment.some(e=>e.hash===i.hash&&e.locked)));
 assert.equal(A.active(c,b).find(x=>x.set.hash===p.setHash).count,p.count);assert.deepEqual(I.validate(b,c),[]);
 const owned=[{hash:p.pieces[0].hash,instanceId:'actual-owned-piece',perks:[]}],targets=D.wishlistTargets(c,d,owned,options).filter(t=>t.setHash);
 assert.equal(targets.length,p.count-1);assert.equal(targets.some(t=>t.hash===p.pieces[0].hash),false);assert.ok(targets.every(t=>t.farm.route&&t.farm.steps.length));
});
test('explicit two-piece choices agree between the preview, loadout and farming targets',()=>{
 const c=makeCatalog(),set=c.sets.find(s=>s.name==='Great Hunt'),options={classType:2,goal:'grenade',armorSetHash:set.hash,armorPieces:2},d=D.recommend(c,options).directions[0],b=D.makeBuild(c,d.recipe.id,options),targets=D.wishlistTargets(c,d,[],options).filter(t=>t.setHash===set.hash);
 assert.equal(b.armorPlan.count,2);assert.equal(A.active(c,b).find(x=>x.set.hash===set.hash).count,2);assert.equal(targets.length,2);
 assert.ok(targets.every(t=>b.equipment.some(e=>e.hash===t.hash)));
});
test('new-player recommendations omit raid farms and respect elemental conditions',()=>{
 const c=makeCatalog(),recipe=D.recipes.find(r=>r.id==='warlock-dawn');
 const easy=A.recommend(c,{classType:2,goal:'melee',recipe,farmAccess:'easy'});assert.ok(easy.length);assert.ok(easy.every(s=>!['Raid','Dungeon'].includes(s.farm.type)));
 assert.equal(A.recommend(c,{classType:2,goal:'jolt',recipe:{element:'Solar'}}).some(s=>s.name==='Luminopotent'),false);
 assert.ok(A.recommend(c,{classType:2,goal:'jolt',recipe:{element:'Arc'}}).some(s=>s.name==='Luminopotent'));
});
test('applying a set preserves weapons, Exotic, notes and unrelated armor mods',()=>{
 const c=makeCatalog(),b=D.makeBuild(c,'warlock-dawn',{goal:'melee'}),before=b.equipment.filter(e=>c.items.find(i=>i.hash===e.hash)?.kind==='Weapon').map(e=>e.hash),exotic=b.equipment.find(e=>c.items.find(i=>i.hash===e.hash)?.tier==='Exotic').hash;
 b.notes='Keep these notes';const next=A.apply(c,b,c.sets.find(s=>s.name==='Great Hunt').hash,4);
 assert.deepEqual(next.equipment.filter(e=>c.items.find(i=>i.hash===e.hash)?.kind==='Weapon').map(e=>e.hash),before);assert.ok(next.equipment.some(e=>e.hash===exotic));assert.equal(next.notes,b.notes);assert.deepEqual(I.validate(next,c),[]);assert.notEqual(next,b);
});
test('unknown or incomplete sets fail explicitly and Collections boilerplate is never a farm',()=>{
 const c=makeCatalog();assert.throws(()=>A.plan(c,99999999,2),/unavailable/);assert.throws(()=>A.plan(c,c.sets[0].hash,2,3),/two-piece/);
 const unknown={hash:999,name:'Unknown future set',items:[],bonuses:[]},catalog={...c,sets:[...c.sets,unknown]};
 const f=A.farm(catalog,unknown);assert.equal(f.known,false);assert.match(f.note,/not advertised/);
 const v=A.farm(c,c.sets.find(s=>s.name==='Luminopotent'));assert.match(v.route,/Zavala/);assert.equal(v.route.includes('reacquired'),false);
});
test('raid farming discloses rotations and reward limits without asserting a current week',()=>{
 const c=makeCatalog(),f=A.farm(c,c.sets.find(s=>s.name==='Great Hunt'));
 assert.equal(f.type,'Raid');assert.match(f.route,/Last Wish/i);assert.match(f.note,/weekly/);assert.match(f.note,/does not know/);
});
test('subclass tooltips retain official visible effect text when the item description is empty',()=>{
 const {compile}=require('../catalog.cjs'),c=compile({DestinyInventoryItemDefinition:{1:{hash:1,itemType:19,displayProperties:{name:'Effect'},perks:[{perkHash:10,perkVisibility:0},{perkHash:11,perkVisibility:2}]}},DestinySandboxPerkDefinition:{10:{displayProperties:{description:'Visible official effect'}},11:{displayProperties:{description:'Hidden spoiler effect'}}}},'fixture');
 assert.equal(c.references[0].description,'Visible official effect');
});

test('supporting weapon suggestions do not repeat the same named weapon variants',()=>{
 const c=makeCatalog(),weapon=c.items.find(i=>i.kind==='Weapon');c.items.push({...structuredClone(weapon),hash:999999,name:weapon.name});
 const d=D.recommend(c,{classType:2,goal:'melee'}).directions[0],suggestions=D.weaponSuggestions(c,d,[],100),keys=suggestions.map(w=>[w.item.name,w.item.type,w.item.damage,w.item.bucketHash].join(':'));
 assert.equal(new Set(keys).size,keys.length);
 const core=D.wishlistTargets(c,d).find(t=>t.priority===1);assert.match(core.farm.route,/Rahool/);
});

test('selected weapon effects unlock cross-element set matches for all three classes',()=>{for(const classType of [0,1,2]){const c=makeCatalog(),set=c.sets.find(s=>s.name==='Luminopotent');set.bonuses[1].description='Defeating Jolted targets creates an Ionic Trace.';const weapon=c.items.find(i=>i.kind==='Weapon'&&i.damage==='Arc'),socket=I.entries(weapon).find(s=>s.options.some(p=>p.name==='Voltshot')),perk=socket.options.find(p=>p.name==='Voltshot');perk.description='Reloading after a final blow makes your next hit jolt the target.';const o={classType,goal:'jolt',recipe:{element:'Solar'},weapon,weaponPerks:[{socket:socket.index,hash:perk.hash}]};const match=A.recommend(c,o).find(s=>s.name==='Luminopotent');assert.ok(match);assert.equal(match.recommendedPieces,4);assert.match(match.reason,/Cross-element fit through Voltshot/);assert.equal(A.recommend(c,{...o,weaponPerks:[]}).some(s=>s.name==='Luminopotent'),false);perk.description='An unrelated new effect';assert.equal(A.recommend(c,o).some(s=>s.name==='Luminopotent'),false);}});
test('a set must still publish the effect before a cross-element match is claimed',()=>{const c=makeCatalog(),set=c.sets.find(s=>s.name==='Luminopotent'),weapon=c.items.find(i=>i.kind==='Weapon'),socket=I.entries(weapon).find(s=>s.options.some(p=>p.name==='Voltshot')),perk=socket.options.find(p=>p.name==='Voltshot');perk.description='Reloading after a kill causes your next hit to jolt.';set.bonuses[1].description='A changed effect without the previous interaction';assert.equal(A.recommend(c,{classType:2,goal:'jolt',recipe:{element:'Solar'},weapon,weaponPerks:[{socket:socket.index,hash:perk.hash}]}).some(s=>s.name==='Luminopotent'),false);});

test('the preview, generated build and farm targets use the same supporting weapon roll',()=>{const c=makeCatalog();for(const classType of [0,1,2]){const o={classType,goal:'super',element:'Stasis'},d=D.recommend(c,o).directions[0],target=D.weaponTarget(c,d),b=D.makeBuild(c,d.recipe.id,o),entry=b.equipment.find(e=>e.hash===target.item.hash),farm=D.wishlistTargets(c,d,[],o).find(t=>t.hash===target.item.hash);assert.ok(entry);assert.deepEqual(entry.perks,target.perks);assert.deepEqual(farm.roll,target.perks);const inventory=[{hash:target.item.hash,instanceId:'owned-'+classType,perks:[target.perks[0]]}],owned=D.makeBuild(c,d.recipe.id,o,inventory),ownedEntry=owned.equipment.find(e=>e.instanceId==='owned-'+classType);assert.ok(ownedEntry);assert.deepEqual(ownedEntry.perks,[target.perks[0]]);}});
