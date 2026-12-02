(function(root){
'use strict';
const A=root.Artifacts;
function render(container,build,ctx,{mode='edit'}={}){
 const {el,append,button}=ctx,all=ctx.catalog.artifacts||[],box=ctx.el('section',null,'panel artifact-panel');
 box.append(el('h3',mode==='preview'?'Suggested artifact':'Artifact & perks'));
 if(!all.length){box.append(el('p','Current artifact definitions are unavailable. Sync gear to load artifact choices.','muted'));container.append(box);return;}
 const plan=build.artifactPlan,checked=A.validate(ctx.catalog,build),best=A.recommend(ctx.catalog,build,1)[0],artifact=all.find(a=>a.hash===plan?.artifactHash)||best?.artifact;
 if(!artifact){box.append(el('p','Finish the core loadout to get an artifact suggestion.'));container.append(box);return;}
 const suggested=plan?plan.selections:A.suggest(ctx.catalog,build,artifact).selections,current=plan?build:A.assign(ctx.catalog,build,{artifactHash:artifact.hash});
 box.append(append(el('div',null,'walkthrough-item-title'),ctx.image(artifact,'detail-icon'),append(el('div'),el('strong',artifact.name),ctx.chip((suggested||[]).length+'/'+artifact.maxPerks+' perks planned'))),el('p',A.text(artifact.description),'artifact-affinity'));
 if(A.competitive(build))box.append(ctx.notice('Artifact perks are disabled in competitive Crucible, including Glory and Trials. These effects are excluded from the review.'));
 if(mode==='edit'){
 box.append(ctx.field('Build artifact',ctx.select([['','Recommend an artifact'],...all.map(a=>[a.hash,a.name])],plan?.artifactHash||'',hash=>ctx.onArtifactChange(A.assign(ctx.catalog,build,{artifactHash:hash||undefined})))));
 const f=A.features(ctx.catalog,build),fields=el('div',null,'artifact-slot-grid');
 for(const slot of artifact.slots){const selected=(suggested||[]).find(p=>p.socket===slot.index),perks=artifact.perks.filter(p=>slot.options.includes(p.hash)).sort((a,b)=>a.tier-b.tier||a.name.localeCompare(b.name));
 const card=el('div',null,'artifact-slot'),control=ctx.select([['','No perk selected'],...perks.map(p=>[p.hash,p.name+' · tier '+p.tier])],selected?.hash||'',hash=>{const copy=structuredClone(current);copy.artifactPlan.selections=copy.artifactPlan.selections.filter(p=>p.socket!==slot.index);if(hash)copy.artifactPlan.selections.push({socket:slot.index,hash:Number(hash)});copy.artifactPlan.source='manual';ctx.onArtifactChange(copy);});
 card.append(ctx.field('Artifact slot '+(slot.index+1)+' · '+(slot.bucket===1?'tier 1':slot.bucket===2?'tier 1–2':'any tier'),control));const p=artifact.perks.find(p=>p.hash===selected?.hash);if(p){const fit=A.fit(p,f);card.append(el('p',A.text(p.description)),el('small',fit.gaps.length?fit.gaps.join(' '):fit.reasons.join(' '),fit.gaps.length?'review-warnings':'muted'));}fields.append(card);}
 const custom=el('details');custom.open=!!ctx.ui.artifactEditOpen;custom.ontoggle=()=>{if(custom.isConnected)ctx.ui.artifactEditOpen=custom.open;};const summary=el('summary','Customize planned perks');summary.onclick=()=>ctx.ui.artifactEditOpen=!custom.open;custom.append(summary,fields,button('Suggest perks for this artifact',()=>ctx.onArtifactChange(A.assign(ctx.catalog,build,{artifactHash:artifact.hash})),'ghost'));
 if(build.activity==='Crucible')custom.append(ctx.check('Competitive Crucible (Glory / Trials)',!!plan?.competitive,v=>{const copy=structuredClone(current);copy.artifactPlan.competitive=v;ctx.onArtifactChange(copy);}));box.append(custom);
 }else{
 const list=el('details');list.open=mode==='full';list.append(el('summary','Recommended perks & reasons'));
 const f=A.features(ctx.catalog,build);for(const pick of suggested||[]){const p=artifact.perks.find(p=>p.hash===pick.hash);if(!p)continue;const fit=A.fit(p,f);const row=el('div',null,'artifact-perk-summary');row.append(ctx.image(p),append(el('div'),el('strong',p.name),el('p',A.text(p.description)),el('small',fit.gaps.length?fit.gaps.join(' '):fit.reasons.join(' '))));list.append(row);}box.append(list);
 }
 if(build.activity==='Crucible'&&!A.competitive(build))box.append(ctx.notice('Artifact effects apply only where artifacts are active. They are disabled in Glory and Trials.'));
 for(const err of checked.errors)box.append(ctx.notice(err,'warning'));
 if(mode!=='preview'){const every=el('details');every.append(el('summary','All perks on '+artifact.name+' · '+artifact.perks.length));const grid=el('div',null,'artifact-all-perks');for(const p of artifact.perks)grid.append(append(el('article'),ctx.image(p),el('strong',p.name+' · tier '+p.tier),el('p',A.text(p.description))));every.append(grid);box.append(every);}
 const notes=el('details');notes.append(el('summary','How artifact suggestions work'),el('p','Perks are matched to selected abilities, weapon types, elements and your focus. Read each activation condition. A shared keyword is a suggestion to investigate, not proof of a working loop.'),el('p','Slot restrictions and duplicate-perk checks use the current Bungie definitions. Ownership and account unlocks are not checked. Selections here plan your build; equip them in Destiny.'),button('Bungie artifact guidance',()=>ctx.open(artifact.guideURL),'ghost'),button('Artifact rules',()=>ctx.open(artifact.rulesURL),'ghost'));box.append(notes);container.append(box);
}
function preview(catalog,direction,settings,inventory=[]){
 const I=root.Intelligence,D=root.Directions,b=I.newBuild();b.name=direction.recipe.title;b.guide={id:direction.recipe.id,goal:settings.goal};b.classType=direction.recipe.classType;b.objective=D.goals.find(g=>g.id===settings.goal)?.objective||'Balanced';b.subclassHash=direction.subclass.hash;b.abilities=direction.abilities;b.equipment=[{hash:direction.armor.hash,perks:[]}];
 const w=D.weaponSuggestions(catalog,direction,inventory,100).find(w=>w.item.tier==='Legendary');if(w)b.equipment.push({hash:w.item.hash,perks:D.targetRoll(w.item,direction.recipe.perks,b.objective)});b.activity=settings.context==='pvp'?'Crucible':settings.context?.startsWith('team')?'General PvE':'Solo PvE';return A.assign(catalog,b,{artifactHash:settings.artifactHash});
}
function browser(container,ctx){
 const {el,append,button}=ctx;let base=ctx.ui.artifactCompareBuildId===undefined?root.Guardian.activeBuild(ctx.state):ctx.state.builds.find(b=>b.id===ctx.ui.artifactCompareBuildId),description;
 const controls=el('div',null,'row');controls.append(ctx.field('Artifact recommendations for',ctx.select([['','Current Build Guide preview'],...ctx.state.builds.map(b=>[b.id,b.name])],base?.id||'',id=>{ctx.ui.artifactCompareBuildId=id;ctx.render();})));container.append(controls);
 if(!base){try{const settings={classType:root.Guardian.current(ctx.state).classType,goal:'balanced',context:'solo',...ctx.state.settings.guide},directions=root.Directions.recommend(ctx.catalog,settings,ctx.state.inventory).directions,d=directions.find(d=>d.recipe.id===settings.directionId)||directions[0];if(d)base=preview(ctx.catalog,d,settings,ctx.state.inventory);description='Based on your current Build Guide preview.';}catch{}}
 if(!base){container.append(ctx.empty('Choose or save a build to get tailored artifact suggestions.'));return;}
 container.append(el('p',description||'Based on '+base.name+'.','muted'));const rows=A.recommend(ctx.catalog,base,100),grid=el('div',null,'artifact-browser-grid');
 if(!rows.length){container.append(ctx.empty('Sync gear to load current artifact definitions.'));return;}
 for(const [index,r]of rows.entries()){const card=ctx.panel();card.append(append(el('div',null,'walkthrough-item-title'),ctx.image(r.artifact,'detail-icon'),append(el('div'),el('h3',r.artifact.name),ctx.chip(index===0?'Suggested for this build':'Alternative'))),el('p',A.text(r.artifact.description)),el('p',r.reasons.join(' '),'artifact-reason'),el('small',r.selections.length+' compatible perk suggestions · '+r.artifact.maxPerks+' available slots'),append(el('div',null,'row'),button('Perks & explanation',()=>{const body=el('div');render(body,A.assign(ctx.catalog,base,{artifactHash:r.artifact.hash}),ctx,{mode:'full'});ctx.modal(r.artifact.name,body);}),button('Use in Create a Build',()=>ctx.useArtifact(r.artifact.hash,base),'primary')));grid.append(card);}
 container.append(grid);
}
root.ArtifactView={render,preview,browser};
})(globalThis);
