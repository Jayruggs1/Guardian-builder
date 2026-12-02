(function(root){
'use strict';
function farmDetails(f,ctx){
 const box=ctx.el('div',null,'farm-route');box.append(ctx.el('strong',f.route));
 const ol=ctx.el('ol');for(const s of f.steps)ol.append(ctx.el('li',s));box.append(ol,ctx.el('p',f.note,'muted'),ctx.el('small',f.access));
 const sources=ctx.el('details');sources.append(ctx.el('summary','Source notes'),ctx.el('p',f.evidence+' · reviewed '+f.checked));for(const url of f.links)sources.append(ctx.button('Bungie guidance',()=>ctx.open(url),'ghost'));box.append(sources);return box;
}
function preview(pieces,ctx){const row=ctx.el('div',null,'set-piece-preview');for(const i of pieces){const b=ctx.button('',()=>ctx.inspect(i),'piece-preview');b.title=i.name;b.append(ctx.image(i));row.append(b);}return row;}
function detail(set,ctx,{classType,exotic=null}){
 const full=ctx.panel(null,ctx.el('h2',set.name),ctx.el('p',set.profile?.why||'Compare the published bonuses with your playstyle.','muted'));
 full.append(preview(set.pieces,ctx));
 for(const bonus of set.bonuses)full.append(ctx.el('h3',bonus.required+' pieces · '+bonus.name),ctx.el('p',bonus.description));
 if(set.profile?.condition)full.append(ctx.notice(set.profile.condition));
 full.append(ctx.el('h3','Where to farm'),farmDetails(set.farm,ctx),ctx.el('h3','Pieces for your class'));
 const owned=new Set(ctx.state.inventory.map(i=>i.hash));
 for(const i of set.pieces)full.append(ctx.append(ctx.el('div',null,'set-piece-row'),ctx.image(i),ctx.button(i.name,()=>ctx.inspect(i),'text-button'),ctx.el('small',ctx.state.inventory.length?(owned.has(i.hash)?'Owned':'Not in recorded inventory'):'Ownership not checked')));
 const actions=ctx.el('div',null,'row');
 for(const count of [2,4])actions.append(ctx.button('Farm '+count+' pieces',()=>ctx.farmSet(set.hash,classType,count,exotic),'primary'));
 full.append(actions);ctx.modal(set.name,full);
}
function card(set,ctx,options={}){
 const box=ctx.el('section',null,'panel set-card');
 box.append(ctx.append(ctx.el('div',null,'row'),ctx.el('h3',set.name),ctx.chip(set.farm.type)));
 box.append(preview(set.pieces,ctx),ctx.el('p',set.reason||set.profile?.why||'Compare its bonuses with your build.','set-reason'));
 for(const bonus of set.bonuses)box.append(ctx.el('p',bonus.required+' pieces · '+bonus.name,'set-bonus-name'));
 box.append(ctx.el('small',set.farm.activity),ctx.el('small',set.inventoryKnown?set.owned+'/5 class pieces recorded':'Ownership not checked'));
 box.append(ctx.append(ctx.el('div',null,'row'),ctx.button('Bonuses & farming',()=>detail(set,ctx,options)),ctx.button('Use this set',()=>ctx.useSet(set.hash,options.classType,set.recommendedPieces||4),'primary')));
 return box;
}
function recommended(container,direction,settings,ctx){
 const target=ctx.D.weaponTarget(ctx.catalog,direction,ctx.state.inventory),weapon=target?.item;
 const recommendations=ctx.A.recommend(ctx.catalog,{...settings,recipe:direction.recipe,abilities:direction.abilities,exotic:direction.armor,weapon,weaponPerks:target?.perks||[],limit:3},ctx.state.inventory);
 const all=ctx.A.list(ctx.catalog,settings.classType,ctx.state.inventory);
 let selected=all.find(s=>s.hash===Number(settings.armorSetHash));
 if(!selected&&!settings.armorSetHash&&direction.recipe.preferredSet)selected=recommendations.find(s=>s.name===direction.recipe.preferredSet)||all.find(s=>s.name===direction.recipe.preferredSet);
 if(!selected)selected=recommendations[0];if(!selected){container.append(ctx.empty('No checked armor match for these preferences. Browse Armor sets to compare the available bonuses.'),ctx.button('Browse armor sets',()=>ctx.browseSets()));return null;}
 const count=Number(settings.armorPieces)||(selected.name===direction.recipe.preferredSet?4:selected.recommendedPieces||recommendations.find(r=>r.hash===selected.hash)?.recommendedPieces||4);
 let plan;try{plan=ctx.A.plan(ctx.catalog,selected.hash,settings.classType,count,direction.armor,ctx.state.inventory);}catch(e){container.append(ctx.notice(e.message));return null;}
 const box=ctx.el('section',null,'armor-recommendation');
 if(direction.recipe.preferredSet)box.append(ctx.notice('This featured loop requires four '+direction.recipe.preferredSet+' pieces for its detonation.'));
 box.append(ctx.append(ctx.el('div',null,'section-head'),ctx.el('h3','Armor to work toward'),ctx.button('Browse all sets',()=>ctx.browseSets(),'ghost')));
 const choices=[...recommendations];if(!choices.some(s=>s.hash===selected.hash))choices.unshift(selected);
 box.append(ctx.field('Armor set target',ctx.select(choices.map(s=>[s.hash,s.name]),selected.hash,v=>ctx.change('armorSetHash',Number(v)))),ctx.field('Set size',ctx.select([[2,'2 matching pieces · first bonus'],[4,'4 matching pieces · both bonuses']],count,v=>ctx.change('armorPieces',Number(v)))));
 box.append(ctx.el('p',selected.reason||selected.profile?.why||'Use the set’s published bonuses with this build.'),preview(plan.pieces,ctx));
 for(const bonus of selected.bonuses){
 const included=bonus.required<=count,block=ctx.el('section',null,'set-bonus-detail'+(included?' planned':' unplanned'));
 block.append(ctx.append(ctx.el('div',null,'set-bonus-heading'),ctx.el('strong',bonus.required+' pieces · '+bonus.name),ctx.chip(included?'Included in target':'Requires '+bonus.required+' matching pieces')),ctx.el('p',bonus.description||'The effect description is unavailable in these definitions. Inspect the set in game before choosing it.','set-bonus-description'));box.append(block);
 }
 if(selected.condition||selected.profile?.condition)box.append(ctx.append(ctx.el('p',null,'set-build-condition'),ctx.el('strong','Build condition: '),document.createTextNode(selected.condition||selected.profile.condition)));

 box.append(ctx.el('p','Get it: '+plan.farm.route,'gold-text'),ctx.button('How to farm this set',()=>detail(selected,ctx,{classType:settings.classType,exotic:direction.armor})));
 container.append(box);return plan;
}
function render(container,ctx){
 const filters={classType:ctx.state.settings.guide?.classType??2,goal:ctx.state.settings.guide?.goal||'balanced',source:'all',query:'',...(ctx.state.settings.armorFilters||{})};
 if(ctx.fixedClass!==undefined)filters.classType=ctx.fixedClass;
 let count=12;
 const controls=ctx.el('div',null,'armor-filters'),results=ctx.el('div');
 const change=(key,value)=>{filters[key]=value;ctx.state.settings.armorFilters={...filters};ctx.persist();count=12;redraw();};
 controls.append(ctx.field('Armor class',ctx.select([[2,'Warlock'],[0,'Titan'],[1,'Hunter']],filters.classType,v=>change('classType',Number(v)))),ctx.field('Recommend for',ctx.select(ctx.D.goals.map(g=>[g.id,g.label]),filters.goal,v=>change('goal',v))),ctx.field('Farm type',ctx.select([['all','All sources'],['easy','Patrol & matchmade'],['team','Raids & dungeons'],['pvp','Crucible, Trials & Iron Banner']],filters.source,v=>change('source',v))));
 const search=ctx.el('input');search.type='search';search.value=filters.query;search.placeholder='Find a set, perk or activity';search.oninput=()=>change('query',search.value);controls.append(ctx.field('Search armor sets',search));
 if(ctx.fixedClass!==undefined)controls.querySelector('select').disabled=true;
 container.append(ctx.el('p','Pick bonuses that help your playstyle, then farm the matching pieces. Two pieces activate the first bonus; four activate both. Keep one armor slot for your Exotic.','muted'),controls,results);
 function redraw(){
 results.replaceChildren();const rows=ctx.A.list(ctx.catalog,filters.classType,ctx.state.inventory),query=filters.query.trim().toLowerCase();
 const match=s=>(!query||[s.name,s.farm.activity,...s.bonuses.map(b=>b.name+' '+b.description)].join(' ').toLowerCase().includes(query))&&(filters.source==='all'||filters.source==='easy'&&!['Raid','Dungeon','Trials','Iron Banner','Crucible'].includes(s.farm.type)||filters.source==='team'&&['Raid','Dungeon'].includes(s.farm.type)||filters.source==='pvp'&&['Crucible','Trials','Iron Banner'].includes(s.farm.type));
 let direction;
 try{direction=ctx.D.recommend(ctx.catalog,{classType:filters.classType,goal:filters.goal,context:filters.goal==='pvp'?'pvp':'solo'}).directions[0];}catch{}
 const target=direction&&ctx.D.weaponTarget(ctx.catalog,direction,ctx.state.inventory),weapon=target?.item;
 const recs=ctx.A.recommend(ctx.catalog,{classType:filters.classType,goal:filters.goal,recipe:direction?.recipe,abilities:direction?.abilities,exotic:direction?.armor,weapon,weaponPerks:target?.perks||[],limit:3},ctx.state.inventory).filter(match);
 if(recs.length&&!query){results.append(ctx.el('h2','Recommended for your focus'));const grid=ctx.el('div',null,'armor-grid');for(const s of recs)grid.append(card(s,ctx,{classType:filters.classType,exotic:direction?.armor}));results.append(grid);}
 const filtered=rows.filter(match);results.append(ctx.el('h2','Armor sets · '+filtered.length));
 const grid=ctx.el('div',null,'armor-grid');for(const set of filtered.slice(0,count))grid.append(card(set,ctx,{classType:filters.classType,exotic:direction?.armor}));results.append(grid);
 if(!filtered.length)results.append(ctx.empty('No armor sets match. Try another search or farm type.'));
 if(filtered.length>count)results.append(ctx.button('Show more sets',()=>{count+=12;redraw();}));
 }
 redraw();
}
root.ArmorView={render,card,detail,recommended,preview,farmDetails};
})(globalThis);
