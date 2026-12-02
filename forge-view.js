(function(root){
'use strict';
const F=root.Forge,I=root.Intelligence;
function review(container,build,ctx){
 const r=F.review(ctx.catalog,build),box=ctx.el('section',null,'panel viability-review');box.append(ctx.append(ctx.el('div',null,'section-head'),ctx.el('h2','Viability review'),ctx.chip(r.status,r.errors.length?'bad':r.warnings.length?'review':'green')),ctx.el('p',r.notice,'muted'));
 const list=(title,rows,cls)=>{if(!rows.length)return;box.append(ctx.el('h3',title));const ul=ctx.el('ul',null,cls);for(const row of rows)ul.append(ctx.el('li',typeof row==='string'?row:row.text));box.append(ul);};
 list('Changes needed',r.errors,'review-errors');list('Review before playing',r.warnings,'review-warnings');
 if(r.supported.length){const details=ctx.el('details');details.open=!r.errors.length;details.append(ctx.el('summary','Supported choices · '+r.supported.length));const ul=ctx.el('ul');for(const s of r.supported)ul.append(ctx.el('li',s));details.append(ul);box.append(details);}
 const effects=ctx.el('details');effects.append(ctx.el('summary','Exotic effects & activation conditions'));
 for(const check of r.checks){effects.append(ctx.el('h3',check.name),ctx.el('p',check.effect||'Effect unavailable. Inspect this item in game.','effect-text'));if(check.classItem)effects.append(ctx.el('p','These are manifest defaults. Confirm the actual Spirit perks on your copy.','review-warnings'));}
 if(!r.checks.length)effects.append(ctx.el('p','No Exotic is equipped. You can still create and review a Legendary loadout.'));box.append(effects);
 const links=ctx.el('details');links.append(ctx.el('summary','Selected interactions · '+r.analysis.edges.length));for(const edge of r.analysis.edges)links.append(ctx.el('p',edge.from+' → '+edge.to+' · '+edge.source),ctx.el('small',edge.condition));if(!r.analysis.edges.length)links.append(ctx.el('p','No structured interaction rule matched these selected effects. Read the published trigger conditions and test the proposal.'));box.append(links,ctx.el('small','Use this review to check compatibility. Test performance and your account unlocks in game.'));container.append(box);return r;
}
function pick(ctx,{kind,slot,onPick,exoticsOnly=false}){
 const wrap=ctx.el('div'),search=ctx.el('input'),grid=ctx.el('div',null,'forge-picker-grid');search.type='search';search.setAttribute('aria-label','Find build equipment');search.placeholder='Name or weapon type';let count=36;
 let pool=exoticsOnly?F.families(ctx.catalog,ctx.state.inventory):ctx.catalog.items.filter(i=>['Weapon','Armor'].includes(i.kind)&&['Legendary','Exotic'].includes(i.tier));
 pool=pool.filter(i=>(!kind||i.kind===kind)&&(slot===undefined||I.slot(i)===slot)&&(i.kind!=='Armor'||i.classType===ctx.ui.forgeDraft.classType||i.classType===3));
 const redraw=()=>{grid.replaceChildren();const text=search.value.toLowerCase(),seen=new Set(),rows=pool.filter(i=>!text||(i.name+' '+i.type).toLowerCase().includes(text)).sort((a,b)=>a.name.localeCompare(b.name)||a.hash-b.hash).filter(i=>{const key=[i.name,i.type,i.damage,i.bucketHash].join(':');if(seen.has(key))return false;seen.add(key);return true;});
 for(const item of rows.slice(0,count)){const b=ctx.button('',()=>onPick(item),'forge-picker-item');b.append(ctx.image(item),ctx.append(ctx.el('span'),ctx.el('strong',item.name),ctx.el('small',[item.tier,item.type,item.damage].filter(Boolean).join(' · '))));grid.append(b);}if(!rows.length)grid.append(ctx.empty('No matching equipment. Try another name.'));if(rows.length>count)grid.append(ctx.button('Show more equipment',()=>{count+=36;redraw();}));};
 search.oninput=()=>{count=36;redraw();};wrap.append(search,grid);ctx.modal(exoticsOnly?'Choose an Exotic':'Choose equipment',wrap);redraw();
}
function render(container,ctx){
 const {el,append,button,field,select}=ctx,b=ctx.ui.forgeDraft,meta=b.workshop||{},anchors=(ctx.ui.forgeOptions.anchorHashes||[]).map(ctx.def).filter(Boolean),primary=anchors[0];
 container.append(el('p','Start with any Exotic or create your own loadout. Suggestions stay as an unsaved draft until you save.','preview-note'));
 const options=ctx.ui.forgeOptions,controls=el('div',null,'forge-controls');
 controls.append(field('Draft name',ctx.input(b.name,v=>{b.name=v.slice(0,120)||'New build';ctx.changed();})),field('Build class',select([[0,'Titan'],[1,'Hunter'],[2,'Warlock']],b.classType,v=>{b.classType=Number(v);options.classType=b.classType;ctx.changed();ctx.render();})),field('Build focus',select(root.Directions.goals.map(g=>[g.id,g.label]),options.goal||'balanced',v=>{options.goal=v;b.objective=root.Directions.goals.find(g=>g.id===v).objective;b.priorities=root.Directions.goals.find(g=>g.id===v).stats;ctx.changed();ctx.render();})),field('Build activity',select([['solo','Solo PvE'],['team','Fireteam PvE'],['solo-endgame','Harder solo PvE'],['team-endgame','Harder fireteam PvE'],['pvp','Crucible']],options.context||'solo',v=>{options.context=v;b.activity=v==='pvp'?'Crucible':v.startsWith('team')?'General PvE':'Solo PvE';b.workshop||={};b.workshop.context=v;ctx.changed();ctx.render();})));
 container.append(controls);
 const anchorBox=ctx.panel('Choose your core Exotics'),anchorGrid=el('div',null,'forge-anchor-grid');
 for(const [kind,label]of [['Armor','Exotic armor'],['Weapon','Exotic weapon']]){
 const entry=b.equipment.find(e=>ctx.def(e.hash)?.kind===kind&&ctx.def(e.hash)?.tier==='Exotic'),item=entry&&ctx.def(entry.hash),card=el('div',null,'forge-anchor');card.append(el('small',label));
 if(item&&item.kind==='Armor'&&I.slot(item)===I.slots[7])card.append(el('p','Example manifest roll: verify the two Spirit perks on your copy.','review-warnings'));
 if(item)card.append(append(el('div',null,'walkthrough-item-title'),ctx.image(item,'detail-icon'),el('strong',item.name)),el('p',F.effect(item,entry)||'Inspect the published effect in game.','anchor-effect'),button('Inspect '+item.name,()=>ctx.inspect(item),'ghost'),button('Clear '+label.toLowerCase(),()=>{b.equipment=b.equipment.filter(e=>e.hash!==item.hash);b.mods=b.mods.filter(m=>m.itemHash!==item.hash);options.anchorHashes=options.anchorHashes.filter(h=>h!==item.hash);ctx.changed();ctx.render();},'ghost'));
 card.append(button(item?'Change '+label.toLowerCase():'Choose '+label.toLowerCase(),()=>pick(ctx,{kind,exoticsOnly:true,onPick:item=>ctx.addAnchor(item)}),'primary'));anchorGrid.append(card);
 }
 anchorBox.append(anchorGrid);
 if(primary){const entry=ctx.recommendations(primary,{classType:b.classType,context:options.context}),recs=entry.rows;if(recs.length)anchorBox.append(field('Suggested build direction',select(recs.map(r=>[r.id,r.title+' · '+(r.kind==='curated'?'curated direction':r.kind==='pairing'?'weapon pairing':'starter proposal')]),options.recommendationId||recs[0]?.id,v=>{options.recommendationId=v;const rec=recs.find(r=>r.id===v);if(rec){options.goal=rec.goal;b.objective=root.Directions.goals.find(g=>g.id===rec.goal).objective;}ctx.changed();ctx.render();})),el('small','The selected Exotic is kept. Other pieces and abilities are proposed from the selected direction and published effects.'));if(entry.status==='loading'){const pending=el('p','Finding build directions...','direction-loading');pending.setAttribute('role','status');anchorBox.append(pending);}else if(entry.status==='error')anchorBox.append(ctx.notice('Build directions could not load: '+entry.error),button('Retry directions',()=>ctx.retryRecommendations(primary,{classType:b.classType,context:options.context}),'ghost'));}
 const generate=button(ctx.ui.forgeBusy?'Preparing suggestion...':ctx.ui.forgeOpening?'Finding directions...':'Suggest a build',ctx.generate,'primary');generate.disabled=!!(ctx.ui.forgeBusy||ctx.ui.forgeOpening);anchorBox.append(append(el('div',null,'row forge-actions'),generate,button('Fill missing slots',ctx.fill,'ghost')));container.append(anchorBox);
 if(ctx.ui.forgeBusy){container.append(ctx.notice('Preparing a legal loadout around your selected gear…'));return;}
 if(meta.rationale)container.append(ctx.notice(meta.rationale));
 const setup=ctx.panel('Subclass & abilities'),subs=ctx.catalog.references.filter(i=>i.itemType===16&&i.classType===b.classType&&i.sockets?.length),sub=ctx.def(b.subclassHash);
 setup.append(field('Build subclass',select([['','Choose a subclass'],...subs.map(s=>[s.hash,s.name])],b.subclassHash,v=>{b.subclassHash=Number(v)||null;b.abilities={};options.subclassHash=b.subclassHash;ctx.changed();ctx.render();})));
 const abilityFields=el('div',null,'forge-abilities');
 for(const s of sub?.sockets||[]){const opts=s.options.map(ctx.def).filter(p=>p&&!/empty|unselected|default|not selected/i.test(p.name));if(!opts.length)continue;const kind=F.category(opts[0]);abilityFields.append(field(kind+' slot '+(s.index+1),select([['','Unselected'],...opts.map(p=>[p.hash,p.name])],b.abilities[s.index],v=>{if(v)b.abilities[s.index]=Number(v);else delete b.abilities[s.index];ctx.changed();ctx.render();})));}
 setup.append(abilityFields);container.append(setup);
 const gear=el('div',null,'forge-equipment-grid');
 for(const slot of I.slots){const entry=b.equipment.find(e=>I.slot(ctx.def(e.hash)||{})===slot),item=entry&&ctx.def(entry.hash),card=ctx.panel(I.labels[I.slots.indexOf(slot)]);
 if(item)card.append(append(el('div',null,'walkthrough-item-title'),ctx.image(item),el('strong',item.name)),el('small',entry.reason||'Selected by you'),button('Inspect effect & source',()=>ctx.inspect(item),'ghost'));
 card.append(button(item?'Change equipment':'Choose equipment',()=>pick(ctx,{slot,onPick:item=>ctx.replace(slot,item)}),item?'':'primary'));
 if(item){card.append(button('Remove item',()=>ctx.remove(entry),'ghost'));const perks=el('details');perks.append(el('summary','Perks & armor mods'));
 for(const s of I.entries(item)){const mod=item.kind==='Armor'&&s.options.some(p=>p.energyCost>0),opts=s.options.filter(p=>mod?p.energyCost>0:!p.category?.match(/skins|ornament|shader|tracker|empty|tuning|masterwork/i)&&!(/deprecated|no longer functions/i.test(p.description||'')));if(!opts.length)continue;if(!mod&&opts.length===1){perks.append(el('small',opts[0].name+' · fixed perk'));continue;}const chosen=mod?b.mods.find(m=>m.itemHash===item.hash&&m.socket===s.index):entry.perks?.find(p=>p.socket===s.index);
 perks.append(field(item.name+' socket '+(s.index+1),select([['','Unselected'],...opts.map(p=>[p.hash,p.name+(p.energyCost?' · '+p.energyCost+' energy':'')])],chosen?.hash,v=>{if(mod){b.mods=b.mods.filter(m=>!(m.itemHash===item.hash&&m.socket===s.index));if(v)b.mods.push({itemHash:item.hash,socket:s.index,hash:Number(v)});}else{entry.perks=(entry.perks||[]).filter(p=>p.socket!==s.index);if(v)entry.perks.push({socket:s.index,hash:Number(v)});}ctx.changed();ctx.render();})));
 }card.append(perks);}gear.append(card);
 }
 container.append(ctx.heading('Your proposed loadout'),gear);if(b.subclassHash&&b.equipment.length)root.ArtifactView.render(container,b,{...ctx,onArtifactChange:copy=>{Object.assign(b,copy);ctx.ui.forgeOptions.artifactHash=copy.artifactPlan?.artifactHash;ctx.changed();ctx.render();}});const r=review(container,b,ctx);
 const notes=el('textarea');notes.value=b.notes||'';notes.onchange=()=>{b.notes=notes.value;ctx.changed();};container.append(field('Build notes',notes));
 const actions=el('div',null,'forge-save-bar');actions.append(el('small',ctx.ui.forgeEditingId?'Editing a saved build. Save changes when ready.':'Unsaved draft · your active Guardian is unchanged.'),button(ctx.ui.forgeEditingId?'Save changes':r.errors.length?'Save draft':'Save build',ctx.save,'primary'),button('Check viability',()=>{ctx.render();document.querySelector('.viability-review')?.scrollIntoView({block:'start'});},'ghost'));container.append(actions);
}
root.ForgeView={render,review,pick};
})(globalThis);
