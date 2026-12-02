const test=require('node:test'),assert=require('node:assert/strict'),D=require('../directions.js'),I=require('../intelligence.js'),A=require('../armor-sets.js'),F=require('../forge.js'),{makeCatalog}=require('./direction-fixtures.cjs');
const elements=['Solar','Arc','Void','Stasis','Strand','Prismatic'];
test('all eighteen class/subclass combinations have functional general playstyle builds',()=>{
 const c=makeCatalog();for(const classType of [0,1,2])for(const element of elements)for(const goal of ['balanced','heal','survival','support','grenade','melee','super','class_ability','adclear','boss','burst','sustained','weapon_damage','ammo','control','pvp']){
 const o={classType,element,goal,context:goal==='pvp'?'pvp':'solo'},r=D.recommend(c,o);assert.ok(r.directions.length,JSON.stringify(o));const d=r.directions[0],b=D.makeBuild(c,d.recipe.id,o);assert.equal(d.recipe.element,element);assert.equal(b.classType,classType);assert.equal(b.equipment.length,8);assert.deepEqual(I.validate(b,c),[]);assert.deepEqual(D.checkRequirements(c,b,d.recipe),[]);
 }
});
test('Stasis Hunter Super direction uses Silence and Squall, Star-Eater Scales and Bonds orbs',()=>{
 const c=makeCatalog(),o={classType:1,element:'Stasis',goal:'super'},d=D.recommend(c,o).directions[0],b=D.makeBuild(c,d.recipe.id,o),names=Object.values(b.abilities).map(h=>c.references.find(p=>p.hash===h)?.name);
 assert.equal(d.recipe.exotic,'Star-Eater Scales');assert.ok(names.includes('Silence and Squall'));assert.ok(names.includes('Whisper of Bonds'));assert.ok(d.recipe.steps.some(s=>/collect.*orbs|collect the orbs/i.test(s)));assert.equal(d.recipe.steps.some(s=>/infinite|instant super/i.test(s)),false);
});
test('all three featured crystal builds equip four Seventh Seraph pieces and farm exact compatible slots',()=>{
 const c=makeCatalog();for(const classType of [0,1,2])for(const element of ['Stasis','Prismatic']){const o={classType,element,goal:'shatter'},d=D.recommend(c,o).directions[0],b=D.makeBuild(c,d.recipe.id,o),active=A.active(c,b).find(s=>s.set.name==='Seventh Seraph');assert.equal(d.recipe.featured,'crystals');assert.equal(active.count,4);assert.equal(active.bonuses.length,2);assert.ok(d.recipe.required.includes('Glacier Grenade')||d.recipe.required.includes('Withering Blade')||d.recipe.required.includes('Bleak Watcher'));const targets=D.wishlistTargets(c,d,[],o).filter(t=>t.setHash===active.set.hash);assert.equal(targets.length,4);assert.ok(targets.every(t=>t.farm.route.includes('Cosmodrome')));assert.equal(new Set(targets.map(t=>I.slot(c.items.find(i=>i.hash===t.hash)))).size,4);}
});
test('a changed set effect blocks the featured crystal claim',()=>{
 const c=makeCatalog(),set=c.sets.find(s=>s.name==='Seventh Seraph');set.bonuses[1].description='An unrelated new effect';const r=D.resolve(c,D.recipes.find(r=>r.id==='hunter-seraph-crystals'));assert.equal(r.available,false);assert.ok(r.problems.some(p=>/set effects/.test(p)));
});
test('two pieces cannot be saved as the featured four-piece detonation engine',()=>{const c=makeCatalog();assert.throws(()=>D.makeBuild(c,'hunter-seraph-crystals',{goal:'shatter',armorPieces:2}),/four Seventh Seraph/);});
test('an unsupported focus gets explained working alternatives without silently changing class',()=>{
 const c=makeCatalog(),o={classType:2,element:'Solar',goal:'woven_mail'},r=D.recommend(c,o);assert.equal(r.directions.length,0);assert.ok(r.alternatives.length);for(const d of r.alternatives){assert.equal(d.recipe.classType,2);assert.ok(d.difference);const b=D.makeBuild(c,d.recipe.id,d.alternativeOptions);assert.deepEqual(I.validate(b,c),[]);assert.equal(b.guide.goal,d.goal);}assert.equal(r.options.element,'Solar');assert.equal(r.options.goal,'woven_mail');
});
test('weapon-based control requires the actual selected Disorienting Grenades perk',()=>{
 const c=makeCatalog(),r=D.recipes.find(r=>r.id==='foundation-2-solar-control'),b=D.makeBuild(c,r.id,{goal:'control'});assert.deepEqual(D.checkRequirements(c,b,r),[]);for(const e of b.equipment)e.perks=[];assert.ok(D.checkRequirements(c,b,r).some(t=>/Disorienting Grenades/.test(t)));assert.ok(F.review(c,b).errors.some(t=>/Disorienting Grenades/.test(t.text)));
});
test('removing a required weapon element or Super mod is surfaced in the review',()=>{
 const c=makeCatalog(),r=D.recipes.find(r=>r.id==='foundation-2-stasis-super'),b=D.makeBuild(c,r.id,{goal:'super'});b.equipment=b.equipment.filter(e=>c.items.find(i=>i.hash===e.hash)?.damage!=='Stasis');assert.ok(D.checkRequirements(c,b,r).some(t=>/Stasis weapon/.test(t)));const t=D.recipes.find(r=>r.id==='foundation-0-stasis-super'),tb=D.makeBuild(c,t.id,{goal:'super'});tb.mods=[];assert.ok(F.review(c,tb).errors.some(s=>/Super-energy mods/.test(s.text)));
});
test('natural elemental mechanics select their real source rather than relabeling a balanced build',()=>{
 const c=makeCatalog();for(const [goal,element,source]of [['woven_mail','Strand','Thread of Warding'],['devour','Void','Echo of Starvation'],['volatile','Void','Echo of Instability'],['jolt','Arc','Spark of Shock'],['bolt_charge','Arc','Spark of Discharge'],['freeze','Stasis','Coldsnap Grenade'],['suspend','Strand','Shackle Grenade']])for(const classType of [0,1,2]){const r=D.recommend(c,{classType,element,goal});assert.ok(r.directions.length);const foundation=D.recipes.find(r=>r.id==='foundation-'+classType+'-'+element.toLowerCase()+'-'+goal);assert.ok(foundation.required.includes(source));}
});

test('featured target counts never inherit a two-piece count from a different armor set',()=>{const c=makeCatalog(),original=c.sets.find(s=>s.name==='Dreambane'),other={...structuredClone(original),hash:987001,name:'Exodus Down',items:[]};let hash=987010;for(const i of c.items.filter(i=>i.setHash===original.hash)){const piece={...structuredClone(i),hash:hash++,setHash:other.hash};c.items.push(piece);other.items.push(piece.hash);}c.sets=c.sets.filter(s=>s.name==='Seventh Seraph').concat(other);const o={classType:0,element:'Prismatic',goal:'class_ability'},d=D.recommend(c,o).directions[0],p=D.armorPlan(c,d,o),b=D.makeBuild(c,d.recipe.id,o);assert.equal(d.recipe.featured,'crystals');assert.equal(p.name,'Seventh Seraph');assert.equal(p.count,4);assert.equal(b.armorPlan.count,4);const rec=A.recommend(c,{...o,recipe:d.recipe})[0];assert.equal(rec.name,'Seventh Seraph');assert.equal(rec.recommendedPieces,4);});
