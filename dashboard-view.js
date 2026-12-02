(function(root){
'use strict';
function render(container,ctx){
 const {el,append,button}=ctx,m=root.BuildInsights.dashboard(ctx.catalog,ctx.state),{profile,build,insight,next}=m,hero=el('section',null,'dash-feature');
 hero.dataset.element=(profile.element||'neutral').toLowerCase();
 const copy=el('div',null,'dash-feature-copy');copy.append(el('span',build?'YOUR ACTIVE BUILD':'WELCOME, '+profile.name.toUpperCase(),'eyebrow'),el('h2',build?build.name:"Let’s build your Guardian"),el('p',build?insight.summary:'Choose how you want to play. We’ll explain the gear, abilities and next steps for your '+root.Guardian.classes[profile.classType].name+'.','dash-summary'));
 if(build){copy.append(append(el('div',null,'row dash-tags'),ctx.chip((profile.element?profile.element+' ':'')+root.Guardian.classes[profile.classType].name),ctx.chip(next.done+'/4 setup checks recorded')));copy.append(button('Continue build',()=>ctx.openBuild(build),'primary'));}
 else copy.append(button('Find my build',ctx.findBuild,'primary'));
 const art=el('div',null,'dash-feature-art');art.setAttribute('aria-hidden','true');if(insight?.exotic)art.append(ctx.image(insight.exotic,'dash-exotic-art'));else art.append(el('span',profile.element||'LIGHTFORGE','dash-element-word'));
 copy.append(button('Create a Build',ctx.createBuild,'ghost'));hero.append(copy,art);container.append(hero);
 const grid=el('div',null,'dashboard-grid'),step=el('section',null,'panel dashboard-step'),gear=el('section',null,'panel dashboard-gear'),learn=el('section',null,'panel dashboard-learn');
 step.append(el('span','01 / NEXT STEP','eyebrow'),el('h3',build?next.label:'Choose your playstyle'),el('p',build?next.description:'Pick a focus such as healing, ability uptime or weapon play. You can explore every option before committing.'));
 if(build){const progress=el('progress');progress.max=4;progress.value=next.done;progress.setAttribute('aria-label','Setup checks recorded');step.append(progress,el('small','You record these checks after equipping and practicing in Destiny.'),button(next.kind==='farm'?'Open farm plan':next.kind==='ready'?'Review build':'View setup checklist',()=>ctx.next(next),'ghost'));}
 else step.append(el('small','No gear or account connection needed to start.'));
 gear.append(el('span','02 / GEAR TO PURSUE','eyebrow'),el('h3',build?'Your next gear targets':'Gear with a purpose'));
 if(m.targets.length){
 gear.append(el('small',m.inventoryKnown?'Excluded: recorded inventory and targets marked acquired.':'Ownership is not checked. These are targets from your chosen loadout.'));
 for(const t of m.targets){const row=button('',()=>ctx.inspect(t.item),'dash-gear-row');row.append(ctx.image(t.item),append(el('span'),el('strong',t.item.name),el('small',t.why,'dash-gear-reason'),el('small',t.farm?.activity||t.item.source||'Inspect for acquisition information','dash-gear-source')));gear.append(row);}
 }else gear.append(el('p',build?'No unrecorded gear targets remain for this loadout. Review your rolls and practice the loop.':'Once you choose a build, see up to three items here, why they help and where to get them.'));
 gear.append(button(build?'View loadout & sources':'Browse equipment',()=>build?ctx.openBuild(build):ctx.equipment(),'ghost'));
 learn.append(el('span','03 / LEARN YOUR BUILD','eyebrow'),el('h3',build?'Understand the loop':'Build with confidence'));
 const steps=el('ol',null,'dash-loop'),texts=insight?.checked?insight.steps.slice(0,3):['Start with the Exotic armor effect that supports your playstyle.','Match the abilities that activate and recharge that effect.','Add supporting weapons and armor, then practice the loop.'];
 for(const text of texts)steps.append(el('li',text));learn.append(steps);
 if(build)learn.append(button('Open walkthrough',()=>ctx.openWalkthrough(build),'ghost'));else learn.append(el('small','Each build explains the core requirements and flexible choices.'));
 grid.append(step,gear,learn);container.append(grid);
 const saved=el('section',null,'dashboard-saved'),head=el('div',null,'section-head');head.append(el('h2','My builds'),button('View all builds',ctx.saved,'ghost'));saved.append(head);
 if(m.saved.length){const list=el('div',null,'dashboard-saved-list');for(const b of m.saved){const row=button('',()=>ctx.openBuild(b),'saved-build-link');row.append(el('strong',b.name),el('small',b.id===build?.id?'Active build':(b.guide?.element||root.Guardian.classes[b.classType].name)+' · Saved build'));list.append(row);}saved.append(list);}
 else saved.append(el('p','Your saved builds will be here when you’re ready.','muted'));container.append(saved);
}
root.DashboardView={render};
})(globalThis);
