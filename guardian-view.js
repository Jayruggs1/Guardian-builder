(function(root){
'use strict';
const G=root.Guardian;
function portrait(ctx,classType,element='',cls=''){
 const n=ctx.el('div',null,'guardian-art '+cls);n.dataset.class=String(classType);n.dataset.element=(element||'neutral').toLowerCase();n.setAttribute('aria-hidden','true');n.append(ctx.el('div',null,'element-halo'),ctx.el('div',null,'guardian-portrait'),ctx.el('div',null,'element-particles'));return n;
}
function header(container,ctx){
 const p=G.current(ctx.state),active=G.activeBuild(ctx.state);container.replaceChildren();
 container.dataset.element=(p.element||'neutral').toLowerCase();
 container.append(portrait(ctx,p.classType,p.element,'avatar-small'),ctx.append(ctx.el('span'),ctx.el('strong',p.name),ctx.el('small',(p.element?p.element+' ':'')+G.classes[p.classType].name)));
 container.setAttribute('aria-label','Manage Guardian: '+p.name+' · '+(active?.name||'No active build'));container.title='Switch Guardians, subclass and active build';container.onclick=()=>ctx.manage();
}
function home(container,ctx){
 const p=G.current(ctx.state),build=G.activeBuild(ctx.state),next=G.nextAction(ctx.state),hero=ctx.el('section',null,'guardian-home');
 hero.dataset.element=(p.element||'neutral').toLowerCase();
 const info=ctx.el('div',null,'guardian-home-copy');info.append(ctx.el('span','YOUR GUARDIAN','eyebrow'),ctx.el('h2',p.name),ctx.el('p',(p.element?p.element+' · ':'')+G.classes[p.classType].name,'guardian-subtitle'));
 if(build)info.append(ctx.el('p',build.name,'active-build-name'));else info.append(ctx.el('p','Choose a build to make it your active loadout.','muted'));
 const action=ctx.el('div',null,'next-action');action.append(ctx.el('small','NEXT STEP'),ctx.el('strong',next.label),ctx.el('p',next.description));
 action.append(ctx.button(next.kind==='build'?'Choose your playstyle':next.kind==='farm'?'Open farm plan':'Open active build',()=>ctx.next(next),'primary'));
 if(build)action.append(ctx.el('small',next.done+'/4 setup checks recorded · self-reported'));
 info.append(action);hero.append(info,portrait(ctx,p.classType,p.element,'hero-portrait'));container.append(hero);
}
function choice(ctx,title,description,selected,fn,art){
 const b=ctx.button('',fn,'setup-choice'+(selected?' selected':''));b.setAttribute('aria-pressed',String(selected));if(art)b.append(art);b.append(ctx.el('strong',title),ctx.el('span',description));return b;
}
function onboarding(container,ctx){
 const current=G.current(ctx.state);
 ctx.ui.setupDraft||={experience:ctx.state.settings.identity.experience||'new',classType:current.classType,name:current.name,element:current.element,goal:current.preferences.goal||'balanced',secondary:current.preferences.secondary||'',context:current.preferences.context||'solo'};
 const draft=ctx.ui.setupDraft,step=ctx.ui.setupStep||0,wrap=ctx.el('section',null,'setup-shell'),content=ctx.el('div',null,'setup-content');
 wrap.append(ctx.el('span','LIGHTFORGE · YOUR GUARDIAN, YOUR WAY','eyebrow'),ctx.el('p','Step '+(step+1)+' of 3','setup-progress'));
 const go=n=>{ctx.ui.setupStep=n;ctx.render();};
 if(step===0){
 content.append(ctx.el('h1','How much guidance would you like?'),ctx.el('p','All features stay available. You can change this anytime.','muted'));
 const choices=ctx.el('div',null,'setup-choices experience-choices');
 for(const e of G.experience)choices.append(choice(ctx,e.name,e.description,draft.experience===e.id,()=>{draft.experience=e.id;ctx.render();}));content.append(choices);
 }else if(step===1){
 content.append(ctx.el('h1','Choose your Guardian'),ctx.el('p','Use a local profile to keep your class, preferences and active build together. No account needed.','muted'));
 const choices=ctx.el('div',null,'setup-choices class-choices');
 for(const c of G.classes)choices.append(choice(ctx,c.name,c.description,draft.classType===c.id,()=>{const prior=G.classes[draft.classType].name;if(draft.name===prior)draft.name=c.name;draft.classType=c.id;if(!ctx.D.supportedGoals(c.id).some(g=>g.id===draft.goal))draft.goal='balanced';draft.secondary='';ctx.render();},portrait(ctx,c.id,draft.element,'class-portrait')));
 content.append(choices,ctx.field('Guardian name (optional)',ctx.input(draft.name,v=>draft.name=v,{placeholder:'Name your Guardian'})),ctx.el('small','Illustrative class portraits, not a live render of your in-game character.'));
 }else{
 content.append(ctx.el('h1','How do you want to play?'),ctx.el('p','Start with a focus. Lightforge will suggest a direction and explain the choices.','muted'));
 const supported=ctx.D.supportedGoals(draft.classType);
 content.append(ctx.field('Primary playstyle',ctx.select(supported.map(g=>[g.id,g.label]),draft.goal,v=>{draft.goal=v;if(v==='pvp'){draft.context='pvp';draft.secondary='';}else if(draft.context==='pvp')draft.context='solo';if(draft.secondary===v)draft.secondary='';ctx.render();})));
 const extra=ctx.el('details');extra.open=!!ctx.ui.setupOptional;extra.ontoggle=()=>ctx.ui.setupOptional=extra.open;extra.append(ctx.el('summary','Optional preferences'),
 ctx.field('Secondary playstyle',ctx.select([['','No secondary focus'],...supported.filter(g=>g.id!==draft.goal&&g.id!=='pvp').map(g=>[g.id,g.label])],draft.secondary,v=>draft.secondary=v)),
 ctx.field('Preferred subclass',ctx.select([['','Recommend one for me'],...G.elements.map(e=>[e,e+' · '+G.elementHelp[e]])],draft.element,v=>draft.element=v)),
 ctx.field('Play context',ctx.select([['solo','Solo PvE'],['team','Fireteam PvE'],['solo-endgame','Harder solo PvE'],['team-endgame','Harder fireteam PvE'],['pvp','Crucible / PvP']],draft.context,v=>{draft.context=v;if(v==='pvp'){draft.goal='pvp';draft.secondary='';}else if(draft.goal==='pvp')draft.goal='balanced';ctx.render();})),
 ctx.el('small','Subclass and activity access depend on your Destiny unlocks. For New Lights, automatic choices start with Solar where a checked matching build is available.'));content.append(extra);
 }
 wrap.append(content);
 const actions=ctx.el('div',null,'setup-actions');
 if(step>0)actions.append(ctx.button('Back',()=>go(step-1),'ghost'));
 actions.append(ctx.button(step===2?'Find my build':'Continue',()=>step<2?go(step+1):ctx.finish({...draft}),'primary'),ctx.button('Skip setup',()=>ctx.skip(),'ghost'));wrap.append(actions);container.append(wrap);
}
function manager(ctx){
 const p=G.current(ctx.state),i=G.ensure(ctx.state),wrap=ctx.el('div',null,'guardian-manager');
 wrap.append(ctx.el('p','Local Guardian profiles organize Lightforge. Switching here does not change your character in Destiny.','muted'));
 const list=ctx.el('div',null,'profile-list');
 for(const profile of i.profiles){
 const b=ctx.button('',()=>ctx.selectProfile(profile.id),'profile-choice'+(p.id===profile.id?' selected':''));b.setAttribute('aria-pressed',String(p.id===profile.id));b.append(portrait(ctx,profile.classType,profile.element,'avatar-small'),ctx.append(ctx.el('span'),ctx.el('strong',profile.name),ctx.el('small',(profile.element?profile.element+' · ':'')+G.classes[profile.classType].name)));list.append(b);
 }
 wrap.append(list);
 let name=p.name,element=p.element;
 wrap.append(ctx.field('Profile name',ctx.input(name,v=>name=v)),ctx.field('Guardian subclass',ctx.select([['','Not selected'],...G.elements.map(e=>[e,e])],element,v=>element=v)),ctx.el('small','Changing subclass clears the active-build link. Your saved builds are kept.'),ctx.button('Save Guardian',()=>ctx.configure({id:p.id,name,element}),'primary'));
 const compatible=ctx.state.builds.filter(b=>b.classType===p.classType);let buildId=G.activeBuild(ctx.state)?.id||compatible[0]?.id||'';
 if(compatible.length)wrap.append(ctx.field('Saved build to activate',ctx.select(compatible.map(b=>[b.id,b.name]),buildId,v=>buildId=v)),ctx.button('Activate selected build',()=>ctx.activate(ctx.state.builds.find(b=>b.id===buildId)),'primary'));
 else wrap.append(ctx.el('p','Save a build for this class to activate it here.','muted'));
 const add=ctx.el('details');add.append(ctx.el('summary','Add a Guardian'));let classType=2,newName='';
 add.append(ctx.field('New Guardian class',ctx.select(G.classes.map(c=>[c.id,c.name]),classType,v=>classType=Number(v))),ctx.field('New Guardian name',ctx.input('',v=>newName=v)),ctx.button('Create Guardian',()=>ctx.add({classType,name:newName,preferences:{goal:'balanced',context:'solo',farmAccess:'easy',ownership:'all'}})));wrap.append(add);
 if(i.profiles.length>1)wrap.append(ctx.button('Remove this profile',()=>ctx.remove(p.id),'danger'));
 ctx.modal('Your Guardians',wrap);
}
function activateChoice(build,ctx){
 const identity=G.ensure(ctx.state),matching=identity.profiles.filter(p=>p.classType===build.classType),wrap=ctx.el('div');
 wrap.append(ctx.el('p','Choose a '+G.classes[build.classType].name+' profile for '+build.name+'.'));
 for(const p of matching)wrap.append(ctx.button('Activate for '+p.name,()=>ctx.activateFor(build,p.id),'primary'));
 wrap.append(ctx.button('Create a '+G.classes[build.classType].name+' profile',()=>ctx.createFor(build),'ghost'));ctx.modal('Activate build',wrap);
}
root.GuardianView={portrait,header,home,onboarding,manager,activateChoice};
})(globalThis);
