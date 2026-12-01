(function(root){
'use strict';
function render(container,ctx){
 const {D,catalog,state,el,append,button,panel,field,select,notice,empty,heading,chip,image,source,inspect,persist}=ctx;
 const settings={classType:2,goal:'melee',context:'solo',ownership:'all',element:'',...(state.settings.guide||{})};
 const change=(key,value)=>{settings[key]=value;state.settings.guide={...settings};persist();ctx.rerender();};
 const hero=el('section',null,'hero guide-hero');
 hero.append(el('p','TELL LIGHTFORGE WHAT YOU WANT TO DO','eyebrow'),el('h2','Choose a goal. Get a build direction.'),el('p','Pick the action you want to repeat. Lightforge recommends an exotic and subclass, explains the ability loop, and builds a loadout you can edit.'));
 container.append(hero);
 const controls=el('div',null,'guide-controls');
 controls.append(field('Guardian class',select([[2,'Warlock'],[0,'Titan'],[1,'Hunter']],settings.classType,v=>change('classType',Number(v)))),
 field('Where will you play?',select([['solo','Solo PvE'],['team','Fireteam PvE'],['solo-endgame','Harder solo PvE'],['team-endgame','Harder fireteam PvE']],settings.context,v=>change('context',v))),
 field('Equipment preference',select([['all','Show the best direction to pursue'],['prefer','Prefer core exotics I own'],['owned','Only core exotics I own']],settings.ownership,v=>change('ownership',v))),
 field('Subclass preference',select([['','Recommend a subclass'],['Solar','Solar'],['Void','Void'],['Arc','Arc'],['Stasis','Stasis'],['Strand','Strand'],['Prismatic','Prismatic']],settings.element,v=>change('element',v))));
 container.append(controls);
 const goals=el('div',null,'guide-goals');
 for(const goal of D.goals){
 const b=button('',()=>change('goal',goal.id),'guide-goal'+(settings.goal===goal.id?' selected':''));
 b.setAttribute('aria-pressed',String(settings.goal===goal.id));b.setAttribute('aria-label',goal.label);
 b.append(el('span',goal.id==='heal'?'+':goal.id==='grenade'?'◉':'✦','goal-icon'),el('strong',goal.label),el('small',goal.description));goals.append(b);
 }
 container.append(goals);
 if(!catalog.items.length){container.append(empty('Sync game data to get recommendations checked against the official equipment and subclass definitions.'));return;}
 if(settings.ownership!=='all'&&!state.inventory.length){
 container.append(notice('No owned inventory is recorded yet. Connect Bungie or import inventory in Vault, or choose “Show the best direction to pursue”.'));
 if(settings.ownership==='owned'){container.append(button('Show directions to pursue',()=>change('ownership','all'),'primary'));return;}
 }
 const result=D.recommend(catalog,settings,state.inventory),top=result.directions[0];
 if(!top){
 container.append(empty(settings.element?'No checked direction matches this goal and subclass preference yet. Try “Recommend a subclass”.':'No checked direction matches these equipment constraints.'));
 if(settings.element)container.append(button('Recommend a subclass for me',()=>change('element',''),'primary'));
 if(settings.ownership==='owned')container.append(button('Show directions to farm',()=>change('ownership','all')));
 if(result.blocked.length){const details=el('details');details.append(el('summary','Why these directions are unavailable'));for(const d of result.blocked)details.append(el('p',d.recipe.title+': '+d.problems.join(' ')));container.append(details);}
 return;
 }
 container.append(heading('Your recommended direction'),directionCard(top,true));
 if(result.directions.length>1){
 container.append(heading('Other directions that fit'));const alternatives=el('div',null,'guide-alternatives');for(const d of result.directions.slice(1))alternatives.append(directionCard(d,false));container.append(alternatives);
 }
 const evidence=el('details',null,'guide-evidence');evidence.append(el('summary','How Lightforge chooses a direction'),el('p','Directions are curated build plans, ranked by your goal, class, solo or team context, harder-content reliability, and whether you own the core exotic. A higher recommendation is not a measured DPS or healing leaderboard.'),source('Recipes version 0.4.0 · official manifest '+catalog.version+' · retrieved '+new Date(catalog.updated).toLocaleString()),el('p','Core exotics, subclasses, and required ability names must resolve to valid official definitions. Stale exotic descriptions and missing required sockets block a recommendation. Unlocks and undisclosed in-game restrictions still need in-game confirmation.'));
 container.append(evidence);
 function directionCard(direction,primary){
 const {recipe,armor,subclass}=direction,card=el('section',null,primary?'panel direction-card recommended':'panel direction-card');
 const title=append(el('div',null,'direction-title'),image(armor,'detail-icon'),append(el('div'),el('p',primary?'START HERE':'ALTERNATIVE','eyebrow'),el('h2',recipe.title),el('p',recipe.element+' · '+armor.name,'gold-text')));
 card.append(title,el('p',recipe.summary,'direction-summary'),el('p',recipe.why),append(el('div',null,'row'),chip(direction.ownedAnchor?'Core exotic owned':'Core exotic to pursue',direction.ownedAnchor?'green':'gold'),chip('Curated direction'),chip(['Titan','Hunter','Warlock'][recipe.classType])));
 card.append(append(el('div',null,'toolbar direction-actions'),button('Create this build',()=>ctx.create(direction.recipe.id,settings),'primary'),button('Farm missing gear',()=>ctx.farm(direction,settings)),button('Inspect exotic',()=>inspect(armor),'ghost')));
 if(primary){
 card.append(notice(direction.reason.join(' '),'success'));
 const columns=el('div',null,'two'),config=el('div'),loop=el('div');
 config.append(el('h3','What to equip'),definitionRow('Subclass',subclass.name,()=>inspect(subclass)),definitionRow('Core exotic',armor.name,()=>inspect(armor)));
 for(const name of recipe.required){const selected=Object.values(direction.abilities).map(h=>ctx.def(h)).find(i=>i&&D.normalize(i.name)===D.normalize(name));config.append(definitionRow('Ability / aspect',selected?.name||name,selected?()=>inspect(selected):null));}
 config.append(el('h3','Stat priorities'),el('p',recipe.stats.join(' → ')),el('h3','Weapon perks to pursue'),el('p',recipe.perks.join(' · ')));
 if(recipe.weapon)config.append(el('p','Optional weapon: '+recipe.weapon+'. Use it for melee recovery, or use a Pugilist legendary to leave your exotic weapon slot free.','muted'));
 loop.append(el('h3','How to play it'));const steps=el('ol',null,'guide-steps');for(const step of recipe.steps)steps.append(el('li',step));loop.append(steps,el('h3','When this loop struggles'));for(const caution of recipe.cautions)loop.append(el('p',caution,'muted'));columns.append(config,loop);card.append(columns);
 const options=el('details');options.append(el('summary','Suggested fragments and other supporting abilities'),el('p',recipe.optional.join(' · ')));
 if(direction.unassigned.length)options.append(notice('Some supporting selections remain a checklist: '+direction.unassigned.map(x=>x.name+' ('+x.reason+')').join('; ')));
 card.append(options);
 const weapons=D.weaponSuggestions(catalog,direction,state.inventory,5);card.append(heading('Weapons that support this direction'));
 if(!weapons.length)card.append(el('p','No named or perk-matched weapon definitions are available in this data snapshot.','muted'));
 else{const grid=el('div',null,'grid');for(const w of weapons)grid.append(append(button('',()=>inspect(w.item),'card '+w.item.tier.toLowerCase()),image(w.item),append(el('div'),el('div',w.item.name,'name'),el('small',w.reason),el('small',w.owned?'Recorded as owned':'Pursue this roll; ownership not recorded'))));card.append(grid);}
 const targets=D.wishlistTargets(catalog,direction,state.inventory);
 card.append(heading('What to get next'),el('p',state.inventory.length?'Based on your recorded inventory.':'Ownership is unknown until you connect or import inventory. Treat this as a target list.'));
 if(targets.length)for(const target of targets)card.append(append(el('div',null,'activity'),el('strong',target.name),el('p',target.reason),source(target.source)));
 else card.append(el('p','The core exotic is already recorded as owned. Review the weapon targets above for a supporting roll.'));
 const proof=el('details');proof.append(el('summary','Current exotic effect and source evidence'),el('p',D.intrinsic(armor)),source('Bungie official manifest '+catalog.version));
 for(const url of recipe.sources)proof.append(button('Read Bungie reference',()=>ctx.open(url),'ghost'));card.append(proof);
 }
 return card;
 }
 function definitionRow(label,value,action){return append(el('div',null,'stat'),el('span',label),action?button(value,action,'ghost'):el('strong',value));}
}
root.BuildGuide={render};
})(globalThis);
