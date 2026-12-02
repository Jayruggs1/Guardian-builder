(function(root){
'use strict';
function render(container,ctx){
 const {D,catalog,state,el,append,button,panel,field,select,notice,empty,chip,image,inspect,persist}=ctx;
 const settings={classType:2,goal:'melee',context:'solo',ownership:'all',element:'',secondary:'',farmAccess:'easy',...(state.settings.guide||{})};
 const supported=new Set(D.supportedGoals(settings.classType).map(g=>g.id));
 if(!supported.has(settings.goal))settings.goal='balanced';
 const focusSelect=(value,secondary=false)=>{
 const control=el('select');if(secondary)control.append(new Option('No secondary focus',''));
 const groups=new Map();
 for(const goal of D.goals){
 if(secondary&&(goal.id===settings.goal||goal.id==='pvp'))continue;
 if(!groups.has(goal.group)){const group=el('optgroup');group.label=goal.group;groups.set(goal.group,group);control.append(group);}
 const option=new Option(goal.label+(supported.has(goal.id)?'':' (view alternatives)'),goal.id);groups.get(goal.group).append(option);
 }
 control.value=value;control.onchange=()=>change(secondary?'secondary':'goal',control.value);return control;
 };
 const change=(key,value)=>{settings[key]=value;if(['goal','classType','element','directionId','farmAccess'].includes(key)){delete settings.armorSetHash;delete settings.armorPieces;}
 if(key==='goal'){if(value==='pvp'){settings.context='pvp';settings.secondary='';}else if(settings.context==='pvp')settings.context='solo';if(settings.secondary===value)settings.secondary='';}
 if(key==='context'&&value==='pvp'){settings.goal='pvp';settings.secondary='';}
 if(key==='context'&&value!=='pvp'&&settings.goal==='pvp')settings.goal='balanced';
 if(key==='classType'){const available=new Set(D.supportedGoals(value).map(g=>g.id));if(!available.has(settings.goal))settings.goal='balanced';if(!available.has(settings.secondary))settings.secondary='';}
 if(!['directionId','artifactHash'].includes(key))delete settings.directionId;state.settings.guide={...settings};Guardian.savePreferences(state,settings);persist();ctx.rerender();};
 const controls=el('div',null,'guide-controls');
 controls.append(field('Guardian class',select([[2,'Warlock'],[0,'Titan'],[1,'Hunter']],settings.classType,v=>change('classType',Number(v)))),
 field('Where will you play?',select([['solo','Solo PvE'],['team','Fireteam PvE'],['solo-endgame','Harder solo PvE'],['team-endgame','Harder fireteam PvE'],['pvp','Crucible / PvP']],settings.context,v=>change('context',v))),field('Subclass preference',select([['','Choose for me'],['Solar','Solar'],['Void','Void'],['Arc','Arc'],['Stasis','Stasis'],['Strand','Strand'],['Prismatic','Prismatic']],settings.element,v=>change('element',v))));
 const options=el('details',null,'guide-options');options.open=!!ctx.ui.guideOptions;options.ontoggle=()=>{if(options.isConnected)ctx.ui.guideOptions=options.open;};
 options.append(el('summary','More options'),field('Armor farming preference',select([['easy','Patrol & matchmade farms'],['all','Include raids & dungeons']],settings.farmAccess,v=>change('farmAccess',v))),field('Secondary focus',focusSelect(settings.secondary,true)),field('Equipment preference',select([['all','Any gear'],['prefer','Prefer exotics I own'],['owned','Only exotics I own']],settings.ownership,v=>change('ownership',v))));
 if(catalog.artifacts?.length)options.append(field('Artifact preference',select([['','Recommend for this build'],...catalog.artifacts.map(a=>[a.hash,a.name])],settings.artifactHash||'',v=>change('artifactHash',Number(v)||null))));
 controls.append(options);container.append(controls);
 const goals=el('div',null,'guide-focus');
 goals.append(field('What should this build focus on?',focusSelect(settings.goal)),el('small',supported.size+' build focuses for this class. Choose a second focus in More options.','muted'));
 container.append(goals);
 if(!catalog.items.length){container.append(empty('Sync gear to get build recommendations.'));return;}
 if(settings.ownership!=='all'&&!state.inventory.length){
 container.append(notice('Add your inventory in Settings to use owned gear.'));
 if(settings.ownership==='owned'){container.append(button('Show directions to pursue',()=>change('ownership','all'),'primary'));return;}
 }
 const result=D.recommend(catalog,settings,state.inventory);
 const featured=D.recipes.filter(r=>r.classType===Number(settings.classType)&&(r.featured==='crystals'||r.id==='foundation-1-stasis-super')&&(!settings.element||r.element===settings.element)).map(r=>D.resolve(catalog,r,state.inventory)).filter(d=>d.available&&(settings.ownership!=='owned'||state.inventory.some(i=>i.hash===d.armor.hash)));
 if(featured.length){const grid=el('section',null,'featured-builds');grid.append(el('h2','Builds to try'));const cards=el('div',null,'featured-build-grid');for(const d of featured){const b=button('',()=>{Object.assign(settings,{goal:d.recipe.goals[0],element:d.recipe.element,directionId:d.recipe.id,context:settings.context==='pvp'?'solo':settings.context,armorSetHash:undefined,armorPieces:undefined});change('directionId',d.recipe.id);},'featured-build');b.append(image(d.armor),append(el('span'),el('strong',d.recipe.title),el('small',d.recipe.featured==='crystals'?'PvE · four-piece armor synergy · Cosmodrome farm':'PvE · Stasis Hunter · orb-driven Super recovery')));cards.append(b);}grid.append(cards);container.append(grid);}

 if(!result.directions.length){
 container.append(notice('No direct '+(D.goals.find(g=>g.id===settings.goal)?.label||'focus')+' plan matches '+(settings.element||'these preferences')+' in the current definitions. The working alternatives below explain what changes.'));
 if(result.alternatives.length){const box=el('section',null,'working-alternatives');box.append(el('h2','Working alternatives'));for(const d of result.alternatives){const card=panel();card.append(el('h3',d.recipe.title),el('p',d.difference),el('p',d.recipe.summary),button('View this build',()=>{Object.assign(settings,d.alternativeOptions);change('directionId',d.recipe.id);},'primary'));box.append(card);}container.append(box);}

 if(settings.element)container.append(button('Recommend a subclass for me',()=>change('element',''),'primary'));
 if(settings.ownership==='owned')container.append(button('Show directions to farm',()=>change('ownership','all')));
 if(result.blocked.length){const why=el('details');why.append(el('summary','Why?'));for(const d of result.blocked)why.append(el('p',d.recipe.title+': '+d.problems.join(' ')));container.append(why);}return;
 }
 if(settings.secondary)container.append(notice(result.secondaryMatched?'Prioritizing builds that cover both focuses.':'No checked combination covers both focuses with these preferences. Showing the primary focus.'));
 const direction=result.directions.find(d=>d.recipe.id===settings.directionId)||result.directions[0],{recipe,armor}=direction;
 const learningCtx={...ctx,I:Intelligence,A:ArmorSets,D,catalog,state,ui:ctx.ui,open:ctx.open};
 const card=el('section',null,'panel direction-card recommended');
 card.append(append(el('div',null,'direction-title'),image(armor,'detail-icon'),append(el('div'),el('h2',recipe.title),el('p',recipe.element+' · '+armor.name,'gold-text'))));
 card.dataset.element=recipe.element.toLowerCase();
 card.append(append(el('div',null,'row build-tags'),chip(['Titan','Hunter','Warlock'][settings.classType]),chip(recipe.element),chip(D.goals.find(g=>g.id===settings.goal).label)));
 card.append(el('p',recipe.summary,'direction-summary'));if(recipe.foundation)card.append(el('small','Foundational build · legal equipment and published conditions; compare specialized builds and test performance in game.','muted'));
 if(state.settings.identity?.experience==='new')card.append(notice('This is a target loadout. Check the Exotic and ability unlocks in Destiny, practice the available abilities, then use the farm plan for missing gear.'));
 card.append(Learning.help(learningCtx,recipe));
 card.append(append(el('div',null,'row direction-actions'),button('Create this build',()=>ctx.create(recipe.id,settings),'primary'),button('Farm missing gear',()=>ctx.farm(direction,settings)),button('Why these choices?',()=>ctx.explainDirection(direction,settings),'ghost'),direction.ownedAnchor?chip('Exotic owned','green'):null));
 const columns=el('div',null,'two'),gear=el('div'),loop=el('div');
 const selectedAbilities=Object.values(direction.abilities).map(h=>ctx.def(h)).filter(Boolean);
 gear.append(el('h3','Subclass & abilities'),Learning.abilityTiles(selectedAbilities.filter(i=>!Intelligence.isFragment(i)),learningCtx),el('h3','Fragments'));
 const fragments=Object.values(direction.abilities).map(h=>ctx.def(h)).filter(i=>i&&Intelligence.isFragment(i));
 gear.append(fragments.length?Learning.abilityTiles(fragments,learningCtx,true):el('p','Review suggested fragments in Details.'),el('h3','Stats to prioritize'),Learning.statNotes(recipe.stats,learningCtx),el('h3','Weapon perks to look for'),el('p',recipe.perks.join(' · ')));
 loop.append(el('h3','Play loop'));const steps=el('ol');for(const step of recipe.steps)steps.append(el('li',step));loop.append(steps);
 ArmorView.recommended(loop,direction,settings,{...learningCtx,compact:true,change,useSet:ctx.useSet,farmSet:ctx.farmSet,browseSets:ctx.browseSets,modal:ctx.modal});
 const pairings=BuildInsights.pairings(catalog,direction,state.inventory,settings.context);
 if(pairings.exotics.length||pairings.legendaries.length){
 const support=el('section',null,'supporting-weapons');support.append(el('h3','Supporting weapons'));
 if(pairings.exotics.length){support.append(el('h4','Exotic pairings'),el('small','Optional: equip one Exotic weapon alongside your Exotic armor.','muted'));
 for(const w of pairings.exotics){const link=button('',()=>inspect(w.item),'weapon-link exotic-weapon-link');link.title='Inspect effects and acquisition details';link.append(image(w.item),append(el('span'),el('strong',w.item.name),el('small',w.why),el('small',w.caution,'pairing-condition')));support.append(link);}}
 if(pairings.legendaries.length){support.append(el('h4','Legendary options'));for(const w of pairings.legendaries)support.append(append(button('',()=>inspect(w.item),'weapon-link legendary-weapon-link'),image(w.item),append(el('span'),el('strong',w.item.name),el('small',w.why))));support.append(el('small','Listed perks are possible rolls; inspect your copy.','muted'));}
 loop.append(support);
 }
 if(catalog.artifacts?.length)ArtifactView.render(loop,ArtifactView.preview(catalog,direction,settings,state.inventory),learningCtx,{mode:'preview'});
 columns.append(gear,loop);card.append(columns);
 const details=el('details',null,'guide-details');details.append(el('summary','Details'),el('p',recipe.why),...recipe.cautions.map(s=>el('p',s,'muted')),el('p','Other choices: '+recipe.optional.join(' · '),'muted'),button('Inspect exotic',()=>inspect(armor),'ghost'));
 if(direction.unassigned.length)details.append(el('p','Review: '+direction.unassigned.map(x=>x.name+' ('+x.reason+')').join('; '),'muted'));
 const sources=el('details');sources.append(el('summary','Sources'),el('p',D.intrinsic(armor)),el('small',(recipe.foundation?'Foundational build':settings.goal==='pvp'?'Curated Crucible direction':'Curated PvE direction')+' · Bungie manifest '+catalog.version));
 for(const url of recipe.sources)sources.append(button('Bungie notes',()=>ctx.open(url),'ghost'));details.append(sources);card.append(details);container.append(card);
 if(result.directions.length>1)container.append(field('Try another build',select(result.directions.map((d,i)=>[d.recipe.id,(i===0?'Recommended: ':'')+d.recipe.title]),direction.recipe.id,v=>change('directionId',v))));
}
root.BuildGuide={render};
})(globalThis);

