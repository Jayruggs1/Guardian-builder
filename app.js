'use strict';
const $=id=>document.getElementById(id),I=Intelligence,api=window.lightforge;
let catalog={items:[],references:[],sets:[],activities:[],stats:[]},state={schema:2,builds:[],wishlist:[],inventory:[],protection:[],settings:{},characters:[]},config={},version='',view='dashboard',active=null,saving=Promise.resolve(),toastTimer,updateState={state:'idle'};
const ui={guideOptions:false};
const exoticDirectionCache=ExoticDirections.createCache({load:request=>api.forge({kind:'recommendations',...request}),onChange:entry=>{const item=def(ui.forgeOptions?.anchorHashes?.[0]);if(view==='create'&&item&&entry.key===ExoticDirections.key(item.hash,exoticDirectionOptions(item,{classType:ui.forgeDraft.classType,context:ui.forgeOptions.context})))run(render);}});
function exoticDirectionOptions(item,options={}){return {classType:item.kind==='Armor'?item.classType:Number(options.classType??Guardian.current(state).classType),context:options.context||'solo'};}
function exoticDirections(item,options={},retry=false){return exoticDirectionCache.ensure(item.hash,exoticDirectionOptions(item,options),retry);}
const pages=[['dashboard','Dashboard'],['guide','Build Guide'],['create','Create a Build'],['build','My Builds'],['armor','Equipment'],['planner','Farm Plan'],['settings','Settings']];
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined&&text!==null)n.textContent=String(text);if(cls)n.className=cls;return n;}
function append(parent,...children){parent.append(...children.filter(Boolean));return parent;}
function button(text,fn,cls=''){const n=el('button',text,cls);n.type='button';n.onclick=async()=>{if(n.disabled)return;n.disabled=true;try{return await run(fn);}finally{n.disabled=false;}};return n;}
async function run(fn){try{return await fn();}catch(e){toast(e.message||String(e),true);$('status').textContent=e.message||String(e);}}
function toast(text,error=false){const n=$('toast');n.textContent=text;n.className='visible'+(error?' error':'');clearTimeout(toastTimer);toastTimer=setTimeout(()=>n.className='',5000);}
function status(text){$('status').textContent=text;$('status').hidden=!text;}
function panel(title,...children){const n=el('section',null,'panel');if(title)n.append(el('h3',title));return append(n,...children);}
function notice(text,cls=''){return el('p',text,'notice '+cls);}
function empty(text){return el('div',text,'empty');}
function field(text,input){input.setAttribute('aria-label',text);return append(el('label',text),input);}
function input(value,onchange,{type='text',placeholder=''}={}){const n=el('input');n.type=type;n.value=value??'';n.placeholder=placeholder;n.onchange=()=>run(()=>onchange(n.type==='number'?Number(n.value):n.value));return n;}
function select(options,value,onchange){const n=el('select');for(const o of options){const pair=Array.isArray(o)?o:[o,o];const opt=el('option',pair[1]);opt.value=pair[0];n.append(opt);}n.value=value??'';n.onchange=()=>run(()=>onchange(n.value));return n;}
function check(label,value,onchange){const n=el('input');n.type='checkbox';n.checked=!!value;n.onchange=()=>run(()=>onchange(n.checked));return append(el('label',null,'check'),n,el('span',label));}
function image(item,cls='item-icon'){const n=el('img');n.alt='';n.className=cls;n.loading='lazy';if(/^\/common\/destiny2_content\/icons\/[a-z0-9/_-]+\.(jpg|png)$/i.test(item.icon||'')){n.src='assets/icons/'+item.icon.split('/').pop();let remote=false;n.onerror=()=>{if(!remote){remote=true;n.src='https://www.bungie.net'+item.icon;}else n.removeAttribute('src');};}return n;}
function chip(text,cls=''){return el('span',text,'chip '+cls);}
function heading(title,action){return append(el('div',null,'section-head'),el('h2',title),action);}
function source(text){return el('p',text,'source');}
function def(hash){return catalog.items.find(i=>i.hash===Number(hash))||catalog.references.find(i=>i.hash===Number(hash));}
function activeBuild(){return state.builds.find(b=>b.id===active)||null;}
function touch(b){b.updated=new Date().toISOString();persist();}
function persist(){const snapshot=JSON.parse(JSON.stringify(state));saving=saving.catch(()=>{}).then(()=>api.save(snapshot));saving.catch(e=>toast('Could not save: '+e.message,true));return saving;}
function modal(title,...children){$('modal-title').textContent=title;$('modal-content').replaceChildren(...children);if(!$('modal').open)$('modal').showModal();}
$('close-modal').onclick=()=>$('modal').close();
$('modal').onclick=e=>{if(e.target===$('modal'))$('modal').close();};
$('modal').addEventListener('close',()=>$('modal-content').replaceChildren());

function goto(next){view=pages.some(p=>p[0]===next)?next:'dashboard';render();window.scrollTo(0,0);}
function renderNav(){
 const nav=$('navigation');nav.replaceChildren();
 for(const [id,label]of pages.filter(([id])=>id!=='build')){const b=button(label,()=>{if(id==='build'&&view!=='build')active=null;goto(id);},view===id?'active':'ghost');if(view===id)b.setAttribute('aria-current','page');nav.append(b);}
 $('title').textContent=pages.find(p=>p[0]===view)[1];
}
function identityContext(){
 return {state,catalog,ui,D:Directions,el,append,button,panel,field,input,select,check,modal,persist,render,
 manage:manageGuardians,next:nextGuardianAction,finish:finishSetup,skip:skipSetup,
 selectProfile:async id=>{Guardian.select(state,id);active=null;await persist();$('modal').close();goto('dashboard');},
 configure:async draft=>{Guardian.configure(state,draft);Guardian.select(state,draft.id);await persist();$('modal').close();render();},
 add:async draft=>{const p=Guardian.create(Guardian.ensure(state),draft);Guardian.select(state,p.id);active=null;await persist();$('modal').close();goto('dashboard');},
 activate:activateSavedBuild,
 remove:id=>modal('Remove Guardian profile?',el('p','Remove this local profile? Saved builds, farm targets and inventory are kept.'),button('Remove profile',async()=>{Guardian.remove(state,id);active=null;await persist();$('modal').close();goto('dashboard');},'danger')),
 activateFor:async(b,id)=>{Guardian.select(state,id);await commitActiveBuild(b);},
 createFor:async b=>{const p=Guardian.create(Guardian.ensure(state),{classType:b.classType,name:b.name,preferences:{goal:b.guide?.goal||'balanced',context:'solo',farmAccess:'easy'}});Guardian.select(state,p.id);await commitActiveBuild(b);}
 };
}
async function finishSetup(draft){if(draft.experience==='new'&&!draft.element){const solar=Directions.recommend(catalog,{classType:draft.classType,goal:draft.goal,context:draft.context,element:'Solar'}).directions[0];if(solar)draft.element='Solar';}Guardian.finish(state,draft);ui.setupDraft=null;ui.setupStep=0;active=null;await persist();goto('dashboard');}
async function skipSetup(){Guardian.ensure(state).onboardingDone=true;ui.setupDraft=null;ui.setupStep=0;await persist();goto('dashboard');}
function manageGuardians(){GuardianView.manager(identityContext());}
async function commitActiveBuild(b){Guardian.activate(state,b,catalog);Guardian.select(state,Guardian.current(state).id);await persist();if($('modal').open)$('modal').close();render();toast('Active build updated for '+Guardian.current(state).name+'.');}
async function activateSavedBuild(b){if(!b)return;const assessment=Forge.review(catalog,b);if(assessment.errors.length){active=b.id;ui.buildSection='viability';if($('modal').open)$('modal').close();goto('build');toast('Resolve the viability issues before activating this build.',true);return;}if(Guardian.current(state).classType!==b.classType){GuardianView.activateChoice(b,identityContext());return;}await commitActiveBuild(b);}
function nextGuardianAction(next){
 if(next.kind==='build'){goto('guide');document.querySelector('.guide-focus select')?.focus();document.querySelector('.guide-controls')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});return;}
 if(next.kind==='farm'){ui.focusFarmHash=next.targetHash;goto('planner');return;}
 active=next.buildId;ui.buildSection='loadout';goto('build');document.querySelector('.build-checklist')?.scrollIntoView({block:'start'});
}
function render(){
 const identity=Guardian.ensure(state),p=Guardian.current(state);document.documentElement.dataset.element=(p.element||'neutral').toLowerCase();document.documentElement.dataset.experience=identity.experience;
 renderNav();$('navigation').hidden=!identity.onboardingDone;$('sync').hidden=!identity.onboardingDone;$('guardian-switch').hidden=!identity.onboardingDone;
 GuardianView.header($('guardian-switch'),identityContext());$('character-badge').textContent='';$('footer-version').textContent='Lightforge '+version;
 const c=$('content');c.replaceChildren();
 if(!identity.onboardingDone){$('title').textContent='Welcome to Lightforge';GuardianView.onboarding(c,identityContext());return;}
 ({dashboard:dashboard,guide:guidedBuild,build:buildLab,create:forgeScreen,armor:armorBrowser,planner:farmPlanner,settings}[view])(c);
}
function guidedBuild(c){
 c.append(button('Create your own build',()=>goto('create'),'ghost'));
 c.append(el('p','Choose a direction to explore. Save a build, then activate it when you are ready.','preview-note'));
 BuildGuide.render(c,{...armorContext(),D:Directions,catalog,state,ui,el,append,button,panel,field,select,notice,empty,heading,chip,image,source,inspect,persist,def,open:url=>api.open(url),rerender:render,
 explainDirection:(direction,options)=>{const body=el('div');WalkthroughView.render(body,BuildInsights.preview(catalog,direction,options,state.inventory),walkthroughContext());modal('Build walkthrough',body);},
 create:async(id,options)=>{status('Creating build…');const b=await api.direction(id,options);state.builds.push(b);active=b.id;ui.buildSection='loadout';await persist();status('');goto('build');toast('Build saved.');},
 farm:async (d,options)=>{const targets=Directions.wishlistTargets(catalog,d,state.inventory,options);let added=0;for(const t of targets)if(!state.wishlist.some(w=>w.hash===t.hash)){state.wishlist.push({id:crypto.randomUUID(),hash:t.hash,priority:t.priority,acquired:false,notes:t.reason,roll:t.roll,setHash:t.setHash,farm:t.farm,tier:'',archetype:''});added++;}await persist();toast(added?added+' farming goals added.':'Targets already owned or saved.');goto('planner');}
 });
}
function initForge(classType=Guardian.current(state).classType){
 const b=I.newBuild();b.name='New build';b.classType=classType;b.objective='Balanced';b.priorities=['Health','Weapons','Class'];b.workshop={version:1,source:'blank',anchorHashes:[],goal:'balanced',context:'solo'};
 ui.forgeDraft=b;ui.forgeOptions={classType,anchorHashes:[],goal:'balanced',context:'solo',farmAccess:'easy'};ui.forgeEditingId=null;ui.forgeDirty=false;
}
function openForgeItem(item,recommendationId){
 const begin=async()=>{initForge(item.kind==='Armor'?item.classType:Guardian.current(state).classType);const b=ui.forgeDraft;b.name=item.name+' build';b.equipment=[{hash:item.hash,perks:[],locked:true,reason:'Chosen Exotic'}];ui.forgeOptions.anchorHashes=[item.hash];ui.forgeOpening=true;if($('modal').open)$('modal').close();goto('create');const revision=ui.forgeRevision,sourceCatalog=catalog;try{const entry=await exoticDirections(item,{classType:b.classType,context:'solo'}).promise;if(ui.forgeDraft!==b||revision!==ui.forgeRevision||catalog!==sourceCatalog)return;if(entry.error)throw Error(entry.error);const rec=entry.rows.find(r=>r.id===recommendationId)||entry.rows[0];ui.forgeOptions.recommendationId=rec?.id||'starter';ui.forgeOptions.goal=rec?.goal||'balanced';}finally{if(ui.forgeDraft===b){ui.forgeOpening=false;render();}}if(ui.forgeDraft===b&&revision===ui.forgeRevision&&catalog===sourceCatalog)await generateForge();};
 if(ui.forgeDirty){modal('Start a new build?',el('p','Your current Create a Build draft has unsaved changes. Save it first or start a new draft around '+item.name+'.'),button('Keep current draft',()=>{$('modal').close();goto('create');},'ghost'),button('Start new draft',begin,'primary'));return;}return begin();
}
function editInForge(b){ui.forgeRevision=0;ui.forgeJobToken=(ui.forgeJobToken||0)+1;ui.forgeBusy=false;ui.forgeOpening=false;ui.forgeDraft=structuredClone(b);ui.forgeEditingId=b.id;ui.forgeDirty=false;ui.forgeOptions={classType:b.classType,anchorHashes:b.equipment.filter(e=>Forge.functional(def(e.hash))).map(e=>e.hash),goal:b.workshop?.goal||b.guide?.goal||'balanced',context:b.workshop?.context||(b.activity==='Crucible'?'pvp':b.activity==='General PvE'?'team':'solo'),recommendationId:'starter',farmAccess:'easy'};goto('create');}
async function generateForge(kind='propose'){
 if(ui.forgeBusy||ui.forgeOpening)return;const b=ui.forgeDraft,sourceCatalog=catalog,revision=ui.forgeRevision,token=ui.forgeJobToken=(ui.forgeJobToken||0)+1,options={...ui.forgeOptions,classType:b.classType,name:b.name};ui.forgeBusy=true;render();
 try{const result=await api.forge(kind==='fill'?{kind:'fill',build:b}:{kind:'propose',options});if(token!==ui.forgeJobToken||ui.forgeDraft!==b)return;if(revision!==ui.forgeRevision||sourceCatalog!==catalog){toast('Your draft changed while the suggestion was preparing. Suggest again to use the new choices.');return;}ui.forgeDraft=result;ui.forgeOptions.anchorHashes=result.equipment.filter(e=>Forge.functional(def(e.hash))).map(e=>e.hash).sort((a,b)=>Number(b===options.anchorHashes[0])-Number(a===options.anchorHashes[0]));ui.forgeDirty=true;}finally{if(token===ui.forgeJobToken){ui.forgeBusy=false;if(view==='create')render();}}
}
function forgeContext(){
 const b=ui.forgeDraft,changed=()=>{ui.forgeRevision=(ui.forgeRevision||0)+1;ui.forgeDirty=true;b.updated=new Date().toISOString();b.workshop||={version:1,source:'blank'};b.workshop.goal=ui.forgeOptions.goal;b.workshop.context=ui.forgeOptions.context;};
 return {...armorContext(),L:Learning,input,render,changed,recommendations:exoticDirections,retryRecommendations:(item,options)=>{exoticDirections(item,options,true);render();},generate:()=>generateForge(),fill:()=>generateForge('fill'),
 addAnchor:item=>{const removed=b.equipment.filter(e=>I.slot(def(e.hash)||{})===I.slot(item)||def(e.hash)?.kind===item.kind&&def(e.hash)?.tier==='Exotic').map(e=>e.hash);b.equipment=b.equipment.filter(e=>!removed.includes(e.hash)&&I.slot(def(e.hash)||{})!==I.slot(item));b.mods=b.mods.filter(m=>!removed.includes(m.itemHash));b.equipment.push({hash:item.hash,perks:[],locked:true,reason:'Chosen Exotic'});ui.forgeOptions.anchorHashes=ui.forgeOptions.anchorHashes.filter(h=>!removed.includes(h));ui.forgeOptions.anchorHashes.push(item.hash);ui.forgeOptions.recommendationId='starter';if(b.name==='New build')b.name=item.name+' build';changed();$('modal').close();render();},
 replace:(slot,item)=>{const removed=b.equipment.filter(e=>I.slot(def(e.hash)||{})===slot).map(e=>e.hash);b.equipment=b.equipment.filter(e=>!removed.includes(e.hash));b.mods=b.mods.filter(m=>!removed.includes(m.itemHash));b.equipment.push({hash:item.hash,perks:I.roll(item,b.objective).map(p=>({socket:p.socket,hash:p.hash})),locked:true,reason:'Selected by you'});ui.forgeOptions.anchorHashes=b.equipment.filter(e=>Forge.functional(def(e.hash))).map(e=>e.hash);changed();$('modal').close();render();},
 remove:entry=>{b.equipment=b.equipment.filter(e=>e!==entry);b.mods=b.mods.filter(m=>m.itemHash!==entry.hash);ui.forgeOptions.anchorHashes=ui.forgeOptions.anchorHashes.filter(h=>h!==entry.hash);changed();render();},
 save:async()=>{const copy=structuredClone(b);copy.updated=new Date().toISOString();const existing=ui.forgeEditingId&&state.builds.findIndex(x=>x.id===ui.forgeEditingId);if(typeof existing==='number'&&existing>=0){copy.id=ui.forgeEditingId;state.builds[existing]=copy;}else{copy.id=crypto.randomUUID();state.builds.push(copy);}await persist();ui.forgeDraft=structuredClone(copy);ui.forgeEditingId=copy.id;ui.forgeDirty=false;active=copy.id;ui.buildSection='viability';goto('build');toast('Build saved. Review its viability before activating.');}
 };
}
function forgeScreen(c){if(!ui.forgeDraft)initForge();c.append(button('New blank build',()=>{const begin=()=>{initForge();if($('modal').open)$('modal').close();render();};if(ui.forgeDirty)modal('Start a blank build?',el('p','The current unsaved draft will be replaced.'),button('Start blank build',begin,'primary'));else begin();},'ghost'));ForgeView.render(c,forgeContext());}
function walkthroughContext(){return {...armorContext(),L:Learning,setSource:(hash,classType)=>{const set=ArmorSets.list(catalog,classType,state.inventory).find(s=>s.hash===hash);if(set)ArmorView.detail(set,armorContext(),{classType});}};}
function dashboard(c){DashboardView.render(c,{...armorContext(),findBuild:()=>goto('guide'),createBuild:()=>goto('create'),equipment:()=>goto('armor'),saved:()=>{active=null;goto('build');},next:nextGuardianAction,openBuild:b=>{active=b.id;ui.buildSection='loadout';goto('build');},openWalkthrough:b=>{active=b.id;ui.buildSection='walkthrough';goto('build');}});}
function armorContext(){
 return {A:ArmorSets,D:Directions,I,catalog,state,ui,el,append,button,panel,field,select,notice,empty,heading,chip,image,inspect,persist,def,check,modal,render,buildAround:openForgeItem,useArtifact:(hash,source)=>{const begin=async()=>{if(source&&state.builds.some(b=>b.id===source.id)){editInForge(source);ui.forgeDraft=Artifacts.assign(catalog,ui.forgeDraft,{artifactHash:hash});ui.forgeOptions.artifactHash=hash;ui.forgeDirty=true;render();}else{initForge(source?.classType??Guardian.current(state).classType);if(source){ui.forgeDraft=structuredClone(source);ui.forgeOptions.anchorHashes=source.equipment.filter(e=>Forge.functional(def(e.hash))).map(e=>e.hash);ui.forgeOptions.recommendationId=source.guide?.id?'profile:'+source.guide.id:'starter';ui.forgeOptions.goal=source.guide?.goal||'balanced';}ui.forgeOptions.artifactHash=hash;goto('create');await generateForge();}if($('modal').open)$('modal').close();};if(ui.forgeDirty)modal('Use this artifact?',el('p','Apply this artifact to the current draft, or start from the selected build?'),button('Use in current draft',()=>{ui.forgeDraft=Artifacts.assign(catalog,ui.forgeDraft,{artifactHash:hash});ui.forgeOptions.artifactHash=hash;$('modal').close();goto('create');},'primary'),button('Start from selected build',begin,'ghost'));else return begin();},track:editWish,open:url=>api.open(url),browseSets:()=>{ui.equipmentTab='armor';state.settings.armorFilters={...state.settings.armorFilters,classType:state.settings.guide?.classType??2,goal:state.settings.guide?.goal||'balanced'};persist();goto('armor');},
 useSet:async(hash,classType,count)=>{
 if(view==='build'&&activeBuild()){Object.assign(activeBuild(),ArmorSets.apply(catalog,activeBuild(),hash,count,state.inventory));await persist();if($('modal').open)$('modal').close();render();toast('Armor set applied.');return;}
 const goal=state.settings.armorFilters?.goal||state.settings.guide?.goal||'balanced';state.settings.guide={...state.settings.guide,classType,goal:Directions.supportedGoals(classType).some(g=>g.id===goal)?goal:'balanced',element:'',directionId:null,armorSetHash:hash,armorPieces:count};if($('modal').open)$('modal').close();await persist();goto('guide');
 },
 farmSet:async(hash,classType,count,exotic)=>{
 const p=ArmorSets.plan(catalog,hash,classType,count,exotic,state.inventory);let added=0;
 for(const t of ArmorSets.targets(catalog,p,state.inventory))if(!state.wishlist.some(w=>w.hash===t.hash)){state.wishlist.push({id:crypto.randomUUID(),hash:t.hash,priority:t.priority,acquired:false,roll:[],notes:t.reason,setHash:t.setHash,farm:t.farm});added++;}
 await persist();if($('modal').open)$('modal').close();goto('planner');toast(added?added+' armor pieces added.':'Armor targets already recorded or owned.');
 }};
}
function armorBrowser(c){EquipmentView.render(c,armorContext());}
function savedArmor(c,b){
 const matches=ArmorSets.active(catalog,b),box=panel('Armor set bonuses');
 if(!matches.length)box.append(el('p','No armor set bonus is active in this loadout. Choose matching pieces to activate one.','muted'));
 for(const m of matches){box.append(el('h3',m.set.name+' · '+m.count+' equipped'));if(!m.bonuses.length)box.append(el('p','Add a second matching piece for the first bonus.','muted'));for(const bonus of m.bonuses)box.append(el('p',bonus.required+' pieces · '+bonus.name+': '+bonus.description));box.append(button('Where to farm',()=>ArmorView.detail(ArmorSets.list(catalog,b.classType,state.inventory).find(s=>s.hash===m.set.hash),armorContext(),{classType:b.classType,exotic:b.equipment.map(e=>def(e.hash)).find(i=>i?.kind==='Armor'&&i.tier==='Exotic')})));}
 box.append(button('Choose an armor set',()=>{const ctx={...armorContext(),fixedClass:b.classType},wrap=el('div');ArmorView.render(wrap,ctx);modal('Choose armor for '+b.name,wrap);},'ghost'));c.append(box);
}
function itemCard(item,fn=()=>inspect(item)){
 return append(button('',fn,'card '+String(item.tier||'').toLowerCase()),image(item),append(el('span'),el('strong',item.name),el('small',item.type||item.tier||'')));
}
function buildCard(b){
 return panel(null,el('h2',b.name),el('p',(['Titan','Hunter','Warlock'][b.classType]||'Guardian')+' · '+(b.guide?.exotic||b.objective),'muted'),button('Open build',()=>{active=b.id;ui.buildSection='loadout';render();},'primary'));
}
function buildLab(c){
 let b=activeBuild();
 if(!b){
 const actions=append(el('div',null,'toolbar'),button('Find a build',()=>goto('guide'),'primary'),button('Create a Build',()=>goto('create'),'primary'),button('Import build',importBuild,'ghost'));
 c.append(actions);if(!state.builds.length){c.append(empty('No saved builds yet. Choose a goal to create one.'));return;}
 const grid=el('div',null,'saved-grid');for(const saved of state.builds)grid.append(buildCard(saved));c.append(grid);return;
 }
 c.append(append(el('div',null,'toolbar'),button('All saved builds',()=>{active=null;render();},'ghost'),button('Change goal',()=>{state.settings.guide={...state.settings.guide,classType:b.classType,goal:b.guide?.goal||(/Grenade/.test(b.objective)?'grenade':/Melee/.test(b.objective)?'melee':'heal'),element:'',directionId:null};persist();goto('guide');},'ghost'),button(Guardian.activeBuild(state)?.id===b.id?'Active for '+Guardian.current(state).name:'Set as active build',()=>activateSavedBuild(b),'primary')));
 const tabs=el('div',null,'build-section-tabs');tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Build sections');
 for(const [id,label]of [['loadout','Loadout'],['walkthrough','Walkthrough'],['viability','Viability']]){const tab=button(label,()=>{ui.buildSection=id;render();},(ui.buildSection||'loadout')===id?'selected':'ghost');tab.setAttribute('role','tab');tab.setAttribute('aria-selected',String((ui.buildSection||'loadout')===id));tabs.append(tab);}c.append(tabs);
 if(ui.buildSection==='viability'){ForgeView.review(c,b,armorContext());ArtifactView.render(c,b,armorContext(),{mode:'summary'});c.append(button('Edit in Create a Build',()=>editInForge(b),'primary'));return;}
 if(ui.buildSection==='walkthrough'){WalkthroughView.render(c,BuildInsights.explain(catalog,b,state.inventory),walkthroughContext());c.append(Learning.checklist(b,armorContext()));return;}
 const top=panel(null,el('h2',b.name),el('p',b.guide?b.guide.element+' · '+b.guide.exotic:([def(b.subclassHash)?.name,b.objective].filter(Boolean).join(' · ')),'gold-text'));
 top.dataset.element=b.guide?.element?.toLowerCase()||'';top.classList.add('build-overview');
 if(b.guide?.steps?.length){top.append(el('h3','Play loop'));const steps=el('ol');for(const s of b.guide.steps)steps.append(el('li',s));top.append(steps);}
 const abilities=Object.values(b.abilities||{}).map(def).filter(Boolean),nonFragments=abilities.filter(i=>!Intelligence.isFragment(i)),fragments=abilities.filter(i=>Intelligence.isFragment(i));
 if(nonFragments.length)top.append(el('h3','Subclass & abilities'),Learning.abilityTiles(nonFragments,armorContext()));
 if(fragments.length)top.append(el('h3','Fragments'),Learning.abilityTiles(fragments,armorContext(),true));
 top.append(el('h3','Stats to prioritize'),Learning.statNotes(b.priorities||[],armorContext()));c.append(top,Learning.checklist(b,armorContext()));savedArmor(c,b);ArtifactView.render(c,b,armorContext(),{mode:'summary'});
 const gear=el('div',null,'equipment-grid');for(const slot of I.slots){const e=b.equipment.find(e=>I.slot(def(e.hash)||{})===slot),item=e&&def(e.hash);gear.append(item?itemCard(item):el('div','Missing '+I.labels[I.slots.indexOf(slot)],'empty'));}c.append(heading('Equipment'),gear);
 c.append(button('Farm missing loadout pieces',async()=>{for(const e of b.equipment){const item=def(e.hash);if(!item||state.inventory.some(i=>i.hash===e.hash)||state.wishlist.some(w=>w.hash===e.hash))continue;const set=catalog.sets.find(s=>s.hash===item.setHash);state.wishlist.push({id:crypto.randomUUID(),hash:e.hash,priority:item.tier==='Exotic'?1:2,acquired:false,notes:'For '+b.name,roll:e.perks||[],setHash:item.setHash,farm:ArmorSets.itemFarm(catalog,item)});}await persist();goto('planner');},'primary'));
 const issues=I.validate(b,catalog);if(issues.length)c.append(notice(issues.join(' '),'warning'));
 c.append(button('Edit in Create a Build',()=>editInForge(b),'ghost'));
 const edit=el('details');edit.append(el('summary','Edit loadout'),manualEditor(b));c.append(edit);
 const actions=el('details');actions.append(el('summary','More actions'),append(el('div',null,'toolbar'),button('Duplicate',()=>duplicateBuild(b)),button('Export build',()=>api.export({kind:'build',data:{format:'lightforge-build',schema:2,build:b}})),button('Delete build',()=>confirmDelete(b),'danger')));c.append(actions);
}
function manualEditor(b){
 const wrap=el('div'),fields=el('div',null,'field-grid');
 fields.append(field('Build name',input(b.name,v=>{b.name=v.slice(0,120)||'Untitled';touch(b);})),field('Guardian',select([[0,'Titan'],[1,'Hunter'],[2,'Warlock']],b.classType,v=>{b.classType=Number(v);b.subclassHash=null;b.abilities={};touch(b);render();})),field('Primary objective',select(Object.keys(I.objectives),b.objective,v=>{b.objective=v;touch(b);})),field('Stat priorities',input((b.priorities||[]).join(', '),v=>{b.priorities=v.split(',').map(s=>s.trim()).filter(Boolean).slice(0,6);touch(b);})));
 const subclasses=catalog.references.filter(i=>i.itemType===16&&i.classType===b.classType);
 fields.append(field('Subclass',select([['','Select a subclass'],...subclasses.map(i=>[i.hash,i.name])],b.subclassHash,v=>{b.subclassHash=Number(v)||null;b.abilities={};touch(b);render();})));wrap.append(fields);
 const abilityDetails=el('details');abilityDetails.append(el('summary','Ability choices'));const abilityFields=el('div',null,'field-grid');
 for(const socket of def(b.subclassHash)?.sockets||[]){const opts=socket.options.map(def).filter(Boolean);if(!opts.length)continue;const category=opts.find(i=>i.category&&!/empty/.test(i.category))?.category?.split('.').slice(-1)[0]||'Ability';abilityFields.append(field(category+' · '+(socket.index+1),select([['','Unselected'],...opts.map(p=>[p.hash,p.name])],b.abilities[socket.index],v=>{if(v)b.abilities[socket.index]=Number(v);else delete b.abilities[socket.index];touch(b);})));}abilityDetails.append(abilityFields);wrap.append(abilityDetails);
 const grid=el('div',null,'equipment-grid');
 for(const slot of I.slots){
 const e=b.equipment.find(e=>I.slot(def(e.hash)||{})===slot),item=e&&def(e.hash),card=panel(I.labels[I.slots.indexOf(slot)]);
 card.append(button(item?item.name:'Choose equipment',()=>pickEquipment(b,slot),'wide'));
 if(item){
 card.append(append(el('div',null,'row'),check('Lock',e.locked,v=>{e.locked=v;touch(b);}),button('Remove',()=>{b.equipment=b.equipment.filter(x=>x!==e);b.mods=(b.mods||[]).filter(m=>m.itemHash!==e.hash);touch(b);render();},'danger')));
 const plugs=el('details');plugs.append(el('summary','Perks and mods'));
 for(const socket of I.entries(item)){if(!socket.options.length)continue;const mod=item.kind==='Armor'&&socket.options.some(p=>p.energyCost>0),selected=mod?(b.mods||[]).find(p=>p.itemHash===e.hash&&p.socket===socket.index):(e.perks||[]).find(p=>p.socket===socket.index);
 plugs.append(field('Socket '+(socket.index+1),select([['','Unselected'],...socket.options.map(p=>[p.hash,p.name+(p.energyCost?' · '+p.energyCost+' energy':'')])],selected?.hash,v=>{if(mod){b.mods=(b.mods||[]).filter(m=>!(m.itemHash===e.hash&&m.socket===socket.index));if(v)b.mods.push({itemHash:e.hash,socket:socket.index,hash:Number(v)});}else{e.perks=(e.perks||[]).filter(p=>p.socket!==socket.index);if(v)e.perks.push({socket:socket.index,hash:Number(v)});}touch(b);})));
 }card.append(plugs);}
 grid.append(card);
 }wrap.append(grid);
 const notes=el('textarea');notes.value=b.notes||'';notes.onchange=()=>{b.notes=notes.value;touch(b);};wrap.append(field('Notes',notes));return wrap;
}
function inspect(item){
 const body=el('div');body.append(append(el('div',null,'direction-title'),image(item,'detail-icon'),append(el('div'),el('h2',item.name),el('p',[item.tier,item.type,item.damage].filter(Boolean).join(' · '),'muted'))),el('p',item.description||''));
 if(Forge.functional(item)){let entry=exoticDirections(item,{classType:Guardian.current(state).classType});const section=panel('Recommended build'),summary=el('div');section.classList.add('exotic-build-entry');const draw=()=>{summary.replaceChildren();const rec=entry.rows[0];if(rec)summary.append(el('strong',rec.title),el('p',rec.why,'muted'),chip(rec.kind==='curated'?'Curated direction':rec.kind==='pairing'?'Weapon pairing':'Starter proposal'));else if(entry.status==='error')summary.append(notice('Build directions could not load: '+entry.error),button('Retry directions',()=>{entry=exoticDirections(item,{},true);draw();entry.promise.then(()=>{if(summary.isConnected)draw();});},'ghost'));else summary.append(el('p','Finding build directions...','muted'));};draw();entry.promise.then(()=>{if(summary.isConnected)draw();});section.append(summary,button('Build around this',()=>openForgeItem(item,entry.rows[0]?.id),'primary'));body.append(section);}
 if(item.kind){const route=ArmorSets.itemFarm(catalog,item);body.append(el('h3','Where to get it'),route?ArmorView.farmDetails(route,armorContext()):el('p',item.source||'Source not listed.'),button(state.wishlist.some(w=>w.hash===item.hash)?'Edit farm target':'Add to farm list',()=>editWish(item),'primary'));}
 const data=el('details');data.append(el('summary','Gear details'),el('small','Definition #'+item.hash+' · '+(catalog.version||'')));
 for(const socket of I.entries(item)){const s=el('details');s.append(el('summary','Socket '+(socket.index+1)));for(const p of socket.options)s.append(el('p',p.name+(p.description?': '+p.description:'')));data.append(s);}
 if(item.stats?.length)for(const s of item.stats)data.append(append(el('div',null,'stat'),el('span',s.name),el('strong',s.value)));
 const set=catalog.sets.find(s=>s.hash===item.setHash);if(set)for(const p of set.bonuses)data.append(el('p',p.required+' pieces: '+p.name+' · '+p.description));
 body.append(data);modal(item.name,body);
}
function roadmap(){
 const groups=new Map();
 for(const w of state.wishlist.filter(w=>state.settings.showAcquiredFarms||!w.acquired)){const item=def(w.hash),set=catalog.sets.find(s=>s.hash===item?.setHash),farm=ArmorSets.itemFarm(catalog,item)||w.farm,key=farm?.activity||item?.source||'Source not listed';if(!groups.has(key))groups.set(key,{source:key,farm,items:[],priority:3});const group=groups.get(key);group.items.push({...w,item});group.priority=Math.min(group.priority,w.priority||2);}
 return [...groups.values()].sort((a,b)=>a.priority-b.priority||a.source.localeCompare(b.source));
}
function farmPlanner(c){
 c.append(check('Show acquired',state.settings.showAcquiredFarms,v=>{state.settings.showAcquiredFarms=v;persist();render();}));
 const groups=roadmap();if(!groups.length){c.append(empty('No active farm targets. Choose “Farm missing gear” on a recommended build.'));return;}
 for(const group of groups){
 const box=panel(group.source);if(group.farm)box.append(ArmorView.farmDetails(group.farm,armorContext()));
 for(const target of group.items){const original=state.wishlist.find(w=>w.id===target.id),item=target.item,row=el('div',null,'farm-row'),info=el('div');
 info.append(button(item?.name||'Missing definition '+target.hash,()=>item&&inspect(item),'text-button'));
 const roll=(target.roll||[]).map(p=>I.entries(item||{}).find(s=>s.index===p.socket)?.options.find(o=>o.hash===p.hash)?.name).filter(Boolean);
 if(roll.length)info.append(el('p',roll.join(' · '),'muted'));if(target.notes)info.append(el('small',target.notes));
 if(ui.focusFarmHash===target.hash){row.classList.add('farm-focus');row.tabIndex=-1;ui.focusFarmHash=null;requestAnimationFrame(()=>{row.scrollIntoView({block:'center'});row.focus({preventScroll:true});});}
 row.append(info,append(el('div',null,'row'),button(target.acquired?'Mark missing':'Mark acquired',()=>{original.acquired=!original.acquired;persist();render();}),button('Edit',()=>item&&editWish(item),'ghost'),button('Remove',()=>{state.wishlist=state.wishlist.filter(w=>w!==original);persist();render();},'danger')));box.append(row);
 }c.append(box);
 }
}
function editWish(item){
 const existing=state.wishlist.find(w=>w.hash===item.hash),draft=structuredClone(existing||{id:crypto.randomUUID(),hash:item.hash,priority:2,acquired:false,roll:[],notes:'',tier:'',archetype:''}),notes=el('textarea');notes.value=draft.notes||'';notes.oninput=()=>draft.notes=notes.value;
 modal('Farm target · '+item.name,field('Priority',select([[1,'High'],[2,'Medium'],[3,'Low']],draft.priority,v=>draft.priority=Number(v))),field('Notes',notes),check('Acquired',draft.acquired,v=>draft.acquired=v),button('Save target',async()=>{if(existing)Object.assign(existing,draft);else state.wishlist.push(draft);await persist();$('modal').close();render();toast('Farm target saved.');},'primary'));
}
function updatePanel(container){
 if(!container)return;container.replaceChildren(el('h3','Updates'),el('p','Lightforge '+version),button('Check for updates',async()=>{updateState=await api.checkUpdate();updatePanel(container);}));
 if(updateState.state==='update-available')container.append(el('p','Version '+updateState.version+' is available.'),button('Download update',()=>api.downloadUpdate(),'primary'));
 if(updateState.state==='update-downloaded')container.append(button('Install update',()=>api.installUpdate(),'primary'));
 if(updateState.state==='downloading')container.append(el('p','Downloading '+(updateState.percent||0)+'%'));
 if(updateState.state==='update-not-available')container.append(el('p','You’re up to date.','muted'));
 if(updateState.message)container.append(el('p',updateState.message,'muted'));
 container.append(check('Check on launch',state.settings.autoUpdate,v=>{state.settings.autoUpdate=v;persist();}));
}
function settings(c){
 const identity=Guardian.ensure(state),preferences=panel('Your experience');
 preferences.append(field('Guidance level',select(Guardian.experience.map(e=>[e.id,e.name]),identity.experience,v=>{Guardian.setExperience(state,v);ui.learningOpen=false;persist();render();})),el('p','Every level keeps access to all features. Choose how much explanation stays visible.','muted'),append(el('div',null,'row'),button('Manage Guardians',manageGuardians),button('Run setup again',()=>{identity.onboardingDone=false;ui.setupDraft=null;ui.setupStep=0;persist();goto('guide');},'ghost')));c.append(preferences);
 const updates=panel();updates.id='update-panel';updatePanel(updates);c.append(updates);
 const gear=el('details');gear.append(el('summary','Use my gear'),el('p',state.inventory.length+' inventory items recorded.','muted'),button('Import inventory JSON',async()=>{const d=await api.import();if(!d)return;const list=Array.isArray(d)?d:d.inventory;if(!Array.isArray(list)||list.length>100000||list.some(i=>!Number.isInteger(i.hash)||typeof i.instanceId!=='string'||!Array.isArray(i.perks||[])))throw Error('Invalid inventory JSON');state.inventory=list;await persist();toast('Inventory imported.');render();}));
 const connection=el('details');connection.append(el('summary','Bungie connection'));
 const key=input('',()=>{},{type:'password',placeholder:config.configured?'Saved; leave blank to keep':'API key'}),client=input(config.clientId,()=>{}),redirect=input(config.redirectUri,()=>{});
 connection.append(el('p','Optional. Add a public Bungie application to sync your inventory.','muted'),field('Bungie API key',key),field('Public client ID',client),field('Registered HTTPS redirect URL',redirect),button('Save connection',async()=>{config=await api.configure({apiKey:key.value,clientId:client.value,redirectUri:redirect.value});key.value='';toast('Connection saved.');}),button('Bungie application portal',()=>api.open('https://www.bungie.net/en/Application'),'ghost'));
 const auth=el('div'),callback=el('textarea');callback.setAttribute('aria-label','Bungie callback URL');callback.placeholder='Paste the full redirect URL after signing in.';
 connection.append(button('Sign in in browser',async()=>{const r=await api.signIn();auth.replaceChildren(notice(r.message));}),auth,callback,button('Complete sign-in',async()=>{await api.finishSignIn(callback.value);callback.value='';toast('Connected. Load your accounts below.');}),button('Load accounts',()=>loadAccounts(auth)),button('Sign out',async()=>{await api.signOut();toast('Signed out.');},'ghost'));gear.append(connection);c.append(gear);
 const backup=el('details');backup.append(el('summary','Backup and restore'),button('Export workspace',()=>api.export({kind:'workspace',data:state})),button('Restore workspace',async()=>{const d=await api.import();if(!d)return;if(!Array.isArray(d.builds)||!Array.isArray(d.wishlist)||!Array.isArray(d.inventory))throw Error('Invalid workspace backup');modal('Restore workspace?',el('p','Replace saved builds, farm targets and inventory with this backup?'),button('Restore',async()=>{await api.save(d);state={...state,...d};active=null;$('modal').close();render();},'primary'));}));c.append(backup);
 const about=el('details');about.append(el('summary','About'),el('p','Independent Destiny 2 companion. Game data and artwork: Bungie. Curated PvE recommendations.'),el('small',catalog.updated?'Gear updated '+new Date(catalog.updated).toLocaleString():''),button('Release notes',()=>api.open('https://github.com/Jayruggs1/Guardian-builder/releases'),'ghost'));c.append(about);
}
function createBuild(){const b=I.newBuild();b.name='Build '+(state.builds.length+1);state.builds.push(b);active=b.id;persist();goto('build');}
function duplicateBuild(b){const copy=structuredClone(b);copy.id=crypto.randomUUID();copy.name=b.name+' copy';state.builds.push(copy);active=copy.id;persist();render();}
function confirmDelete(b){modal('Delete build?',el('p','Delete "'+b.name+'"? This removes the saved build from this workspace.'),button('Delete build',()=>{state.builds=state.builds.filter(x=>x.id!==b.id);active=null;for(const p of Guardian.ensure(state).profiles)if(p.activeBuildId===b.id)p.activeBuildId=null;persist();$('modal').close();render();},'danger'));}
async function importBuild(){const data=await api.import();if(!data)return;const candidate=data.build||data;if(!candidate||typeof candidate.name!=='string'||!Array.isArray(candidate.equipment)||candidate.equipment.length>20)throw Error('Not a supported Lightforge build');const b={...I.newBuild(),...candidate,id:crypto.randomUUID()};b.equipment=b.equipment.filter(e=>Number.isInteger(e.hash)).map(e=>({...e,perks:Array.isArray(e.perks)?e.perks:[]}));b.mods=Array.isArray(b.mods)?b.mods:[];state.builds.push(b);active=b.id;await persist();render();toast('Build imported. Check validation for missing definitions.');}
function pickEquipment(b,slot){const wrap=el('div'),q=el('input'),grid=el('div',null,'grid');q.type='search';q.placeholder='Search equipment or perk';q.setAttribute('aria-label','Search slot equipment');let count=80;const redraw=()=>{const query=q.value.toLowerCase();grid.replaceChildren();const list=catalog.items.filter(i=>I.slot(i)===slot&&(i.kind==='Weapon'||i.classType===b.classType||i.classType===3)&&(!query||[i.name,...(i.sockets||[]).flat().map(p=>p.name)].join(' ').toLowerCase().includes(query))).sort((a,b)=>I.merit(b,activeBuild().objective)-I.merit(a,activeBuild().objective)||a.name.localeCompare(b.name));for(const item of list.slice(0,count))grid.append(itemCard(item,()=>{const removed=b.equipment.filter(e=>I.slot(def(e.hash)||{})===slot).map(e=>e.hash);b.mods=b.mods.filter(m=>!removed.includes(m.itemHash));b.equipment=b.equipment.filter(e=>I.slot(def(e.hash)||{})!==slot);b.equipment.push({hash:item.hash,perks:I.roll(item,b.objective).map(p=>({socket:p.socket,hash:p.hash}))});touch(b);$('modal').close();render();}));if(list.length>count)grid.append(button('More',()=>{count+=80;redraw();}));if(!list.length)grid.append(empty('No equipment matches this slot and class.'));};q.oninput=()=>{count=80;redraw();};append(wrap,q,el('p','Click a piece to replace this slot. Role matches are heuristic.','muted'),grid);modal('Choose '+I.labels[I.slots.indexOf(slot)],wrap);redraw();}
async function loadAccounts(container){const r=await api.memberships();container.replaceChildren();const memberships=r.destinyMemberships||[];if(!memberships.length)container.append(empty('No Destiny memberships returned.'));for(const m of memberships)container.append(button((m.displayName||m.membershipId)+' · platform '+m.membershipType,async()=>{const data=await api.profile(m);state.inventory=data.inventory;state.characters=data.characters;state.settings.membership={membershipId:m.membershipId,membershipType:m.membershipType};state.collections=data.collections;await persist();container.append(notice('Synced '+data.inventory.length+' instances and '+data.characters.length+' characters.','success'));for(const ch of data.characters)container.append(button(['Titan','Hunter','Warlock'][ch.classType]+' · '+ch.light,()=>{state.settings.characterId=ch.id;const identity=Guardian.ensure(state);let p=identity.profiles.find(p=>p.bungieCharacterId===ch.id);if(!p)p=Guardian.create(identity,{classType:ch.classType,name:Guardian.classes[ch.classType].name,bungieCharacterId:ch.id,preferences:{goal:'balanced',context:'solo',farmAccess:'easy'}});Guardian.select(state,p.id);persist();$('modal').close();goto('guide');toast('Linked Guardian selected.');}));}));}

$('creator-credit').onclick=e=>{e.preventDefault();run(()=>api.open(AppConfig.creator.url));};
$('brand-home').onclick=e=>{e.preventDefault();goto('dashboard');};
$('sync').onclick=()=>run(async()=>{const b=$('sync');b.disabled=true;status('Updating gear…');try{catalog=await api.sync();exoticDirectionCache.clear();status('');render();toast('Gear is up to date.');}finally{b.disabled=false;}});
api.onProgress(()=>status('Updating gear…'));
api.onUpdate(value=>{updateState=value;updatePanel($('update-panel'));});
window.LightforgeSmoke=async()=>{
 if(!window.__lightforgeReady)throw Error('Not ready');if(!Guardian.ensure(state).onboardingDone)await skipSetup();
 const originalRecommendations=Forge.recommendations;Forge.recommendations=()=>{throw Error('Recommendations must run in the worker, not the renderer.');};
 initForge(0);goto('create');const choose=[...$('content').querySelectorAll('button')].find(b=>b.textContent==='Choose exotic armor');await choose.onclick();const picker=[...$('modal').querySelectorAll('.forge-picker-item')].find(b=>b.textContent.includes('Ashen Wake'));if(!picker)throw Error('Missing Ashen Wake picker entry');const pickerStart=performance.now();await picker.onclick();const pickerMs=Math.round(performance.now()-pickerStart);if($('modal').open||pickerMs>1500||!document.querySelector('.forge-anchor-grid').textContent.includes('Ashen Wake'))throw Error('Exotic picker blocked or failed to close: '+pickerMs+'ms');const ashen=def(ui.forgeOptions.anchorHashes[0]);await exoticDirections(ashen,{classType:0}).promise;inspect(ashen);if(!$('modal').open)throw Error('Exotic inspection did not open');$('modal').close();initForge(0);await openForgeItem(ashen);if(ui.forgeDraft.equipment.length!==8||I.validate(ui.forgeDraft,catalog).length)throw Error('Exotic entry did not create a legal proposal');Forge.recommendations=originalRecommendations;
 const before=state.builds.length;createBuild();duplicateBuild(activeBuild());await saving;
 if(state.builds.length!==before+2)throw Error('Build create or duplicate failed');
 const readback=await api.bootstrap();if(readback.state.builds.length!==state.builds.length)throw Error('Persistence failed');
 state.settings.guide={classType:Guardian.current(state).classType,goal:'balanced',context:'solo',element:'',ownership:'all',farmAccess:'easy'};goto('guide');
 const create=[...$('content').querySelectorAll('button')].find(b=>b.textContent==='Create this build');if(!create)throw Error('Missing guided create control');
 await create.onclick();if(!activeBuild()?.guide||activeBuild().equipment.length!==8)throw Error('Guided build failed');
 goto('guide');const farm=[...$('content').querySelectorAll('button')].find(b=>b.textContent==='Farm missing gear');if(!farm)throw Error('Missing farm control');await farm.onclick();if(!state.wishlist.length)throw Error('Guided farming failed');
 const item=catalog.items.find(i=>i.kind==='Weapon');if(item){inspect(item);if(!$('modal').open)throw Error('Item details failed');$('modal').close();}
 ui.buildSection='loadout';for(const [id]of pages){goto(id);if(!$('content').children.length)throw Error('Blank page '+id);}
 if(document.querySelectorAll('nav button').length!==6)throw Error('Unexpected navigation count');
 const anchor=Forge.families(catalog).find(i=>i.kind==='Armor'&&i.classType===2);if(anchor){const proposal=await api.forge({kind:'propose',options:{classType:2,anchorHashes:[anchor.hash]}});if(proposal.equipment.length!==8||!proposal.equipment.some(e=>e.hash===anchor.hash)||I.validate(proposal,catalog).length)throw Error('Exotic proposal failed');if(catalog.artifacts.length!==7||!proposal.artifactPlan||Artifacts.validate(catalog,proposal).errors.length)throw Error('Artifact proposal failed');}
 for(const classType of [0,1,2])for(const element of Guardian.elements){state.settings.guide={classType,element,goal:'super',context:'solo',ownership:'all',farmAccess:'easy'};goto('guide');if(!document.querySelector('.direction-card'))throw Error('Missing Super preview '+classType+'/'+element);}
 state.settings.guide={classType:1,element:'Stasis',goal:'super',context:'solo',ownership:'all',farmAccess:'easy'};goto('guide');if(document.querySelectorAll('.featured-build').length!==2||!$('content').textContent.includes('Whisper of Bonds'))throw Error('Missing featured Stasis Hunter Super cycle');
 const superCreate=[...$('content').querySelectorAll('button')].find(b=>b.textContent==='Create this build');await superCreate.onclick();const superBuild=activeBuild();if(!superBuild||!superBuild.equipment.some(e=>def(e.hash)?.name==='Star-Eater Scales')||!Object.values(superBuild.abilities).some(h=>def(h)?.name==='Silence and Squall'))throw Error('Stasis Hunter worker build failed');
 for(const classType of [0,1,2])for(const element of ['Stasis','Prismatic']){const r=Directions.recipes.find(r=>r.classType===classType&&r.element===element&&r.featured==='crystals'),b=await api.direction(r.id,{classType,goal:'shatter',element}),plan=ArmorSets.active(catalog,b).find(s=>s.set.name==='Seventh Seraph');if(plan?.count!==4||Directions.checkRequirements(catalog,b,r).length||Forge.review(catalog,b).errors.length)throw Error('Crystal build failed '+classType);}
 state.settings.guide={classType:2,element:'Solar',goal:'woven_mail',context:'solo',ownership:'all',farmAccess:'easy'};goto('guide');const alternative=document.querySelector('.working-alternatives button');if(!alternative)throw Error('Missing working alternative');await alternative.onclick();if(!document.querySelector('.direction-card')||state.settings.guide.classType!==2||state.settings.guide.goal!=='woven_mail'||state.settings.guide.element!=='Strand')throw Error('Alternative did not preserve class and explain the focus');
 const saved=state.builds.find(b=>b.guide);if(!saved)throw Error('Missing saved guide');active=saved.id;ui.buildSection='walkthrough';goto('build');if(!document.querySelector('.walkthrough'))throw Error('Missing walkthrough');ui.buildSection='loadout';goto('dashboard');if(!document.querySelector('.dash-feature')||document.querySelectorAll('.dashboard-grid>section').length!==3)throw Error('Missing dashboard');await $('creator-credit').querySelector('img').decode();const artwork=new Image();artwork.src='assets/guardian-portraits.png';await artwork.decode();return {guidedBuild:true,guidedFarming:true,equipment:catalog.items.length,views:7,createBuild:true,pickerResponsive:true,pickerMs,subclassCoverage:true,crystalBuilds:6,stasisHunterSuper:true,workingAlternatives:true,dashboard:true,walkthrough:true,armorSets:catalog.sets.length,persistence:true,itemDetails:true,guardianIdentity:!!Guardian.current(state),creatorLink:$('creator-credit').href};
};
run(async()=>{
 const data=await api.bootstrap();catalog={...catalog,...(data.catalog||{})};catalog.references||=[];catalog.artifacts||=[];catalog.sets||=[];catalog.stats||=[];
 state={...state,...data.state};state.settings||={};state.protection||=[];config=data.config||{};version=data.version;
 try{
 if(!state.settings.legacyMigrated){
 const legacy=JSON.parse(localStorage.getItem('lf-build')||'[]'),wish=JSON.parse(localStorage.getItem('lf-wish')||'[]');
 if(Array.isArray(legacy)&&legacy.length){const b=I.newBuild();b.name='Imported 0.2 loadout';b.equipment=legacy.map(hash=>({hash,perks:[]}));state.builds.push(b);}
 if(Array.isArray(wish))for(const hash of wish)if(!state.wishlist.some(w=>w.hash===hash))state.wishlist.push({id:crypto.randomUUID(),hash,priority:2,acquired:false,notes:'',roll:[]});
 state.settings.legacyMigrated=true;await persist();
 }
 }catch(e){toast('Could not import the older workspace: '+e.message,true);}
 render();window.__lightforgeReady=true;
});

