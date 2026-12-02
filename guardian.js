(function(root){
'use strict';
const classes=[{id:0,name:'Titan',tag:'Stand your ground',description:'An armored front-line fighter with defensive tools and hard-hitting ability builds.'},{id:1,name:'Hunter',tag:'Move with purpose',description:'An agile specialist with dodges, precision tools and evasive playstyles.'},{id:2,name:'Warlock',tag:'Shape the battlefield',description:'An ability-focused fighter with healing, support and elemental control tools.'}];
const elements=['Solar','Arc','Void','Stasis','Strand','Prismatic'];
const experience=[{id:'new',name:'New Light',description:'Explain the choices and guide me through the basics.'},{id:'returning',name:'Returning Guardian',description:'Keep the essentials visible and explain unfamiliar systems.'},{id:'experienced',name:'Experienced Guardian',description:'Keep the view compact; I can open the details when needed.'}];
const elementHelp={Solar:'Fire, healing and explosive effects.',Arc:'Lightning, speed and aggressive ability play.',Void:'Defensive tools, weakening and Void effects.',Stasis:'Ice, freezing and crystal control.',Strand:'Woven defences, suspension and Threadlings.',Prismatic:'Combine selected Light and Darkness abilities.'};
const makeId=()=>globalThis.crypto?.randomUUID?.()||'guardian-'+Date.now()+'-'+Math.random().toString(36).slice(2);
function cleanName(value,classType){return String(value||'').trim().slice(0,60)||classes.find(c=>c.id===classType).name;}
function validClass(v){if(![0,1,2].includes(Number(v)))throw Error('Choose Titan, Hunter or Warlock');return Number(v);}
function validElement(v){if(v!==''&&!elements.includes(v))throw Error('Choose a supported subclass');return v;}
function create(identity,{name='',classType=2,element='',preferences={},bungieCharacterId}={}){
 classType=validClass(classType);element=validElement(element);
 if(identity.profiles.length>=12)throw Error('You can keep up to twelve local Guardian profiles');
 const p={id:makeId(),name:cleanName(name,classType),classType,element,activeBuildId:null,preferences:{...preferences,classType,element},...(bungieCharacterId?{bungieCharacterId:String(bungieCharacterId)}:{})};
 identity.profiles.push(p);return p;
}
function ensure(state){
 state.settings||={};let identity=state.settings.identity;
 if(identity?.schema>1)throw Error('Guardian profiles require a newer Lightforge version');
 if(!identity||!Array.isArray(identity.profiles)||!identity.profiles.length){
 const guide=state.settings.guide||{},classType=[0,1,2].includes(Number(guide.classType))?Number(guide.classType):2,existing=!!(state.builds?.length||state.wishlist?.length||state.inventory?.length);
 identity={schema:1,profiles:[],activeId:null,experience:'returning',onboardingDone:existing};
 const p=create(identity,{classType,element:elements.includes(guide.element)?guide.element:'',preferences:{goal:'balanced',context:'solo',secondary:'',farmAccess:'easy',ownership:'all',...guide}});identity.activeId=p.id;state.settings.identity=identity;if(!state.settings.guide)state.settings.guide={...p.preferences};
 }
 identity.experience=experience.some(e=>e.id===identity.experience)?identity.experience:'returning';
 if(!identity.profiles.some(p=>p.id===identity.activeId))identity.activeId=identity.profiles[0].id;
 return identity;
}
function current(state){const i=ensure(state);return i.profiles.find(p=>p.id===i.activeId);}
function select(state,id){
 const i=ensure(state),p=i.profiles.find(p=>p.id===id);if(!p)throw Error('Guardian profile not found');
 i.activeId=p.id;state.settings.guide={classType:p.classType,goal:'balanced',context:'solo',element:p.element,secondary:'',farmAccess:'easy',ownership:'all',...p.preferences,classType:p.classType};return p;
}
function finish(state,{experience:level='returning',name='',classType=2,element='',goal='balanced',secondary='',context='solo'}={}){
 if(!experience.some(e=>e.id===level))throw Error('Choose an experience level');
 classType=validClass(classType);element=validElement(element);
 const i=ensure(state),p=current(state),previousElement=p.element;
 Object.assign(p,{name:cleanName(name,classType),classType,element,preferences:{classType,element,goal,secondary:secondary===goal?'':secondary,context,ownership:'all',farmAccess:'easy'}});
 if(p.activeBuildId&&(previousElement!==element||state.builds.find(b=>b.id===p.activeBuildId)?.classType!==classType))p.activeBuildId=null;
 i.experience=level;i.onboardingDone=true;state.settings.guide={...p.preferences};return p;
}
function setExperience(state,value){if(!experience.some(e=>e.id===value))throw Error('Choose an experience level');ensure(state).experience=value;}
function savePreferences(state,preferences){const p=current(state);if(Number(preferences.classType)===p.classType)p.preferences={...preferences};}
function elementForBuild(build,catalog){
 const name=(catalog.references||[]).find(i=>i.hash===build.subclassHash)?.name||'';
 const aliases={Solar:/solar|dawnblade|sunbreaker|gunslinger/i,Arc:/arc|stormcaller|striker|arcstrider/i,Void:/void|voidwalker|sentinel|nightstalker/i,Stasis:/stasis|shadebinder|behemoth|revenant/i,Strand:/strand|broodweaver|berserker|threadrunner/i,Prismatic:/prismatic/i};
 return elements.find(e=>aliases[e].test(name))||(elements.includes(build.guide?.element)?build.guide.element:'');
}
function activate(state,build,catalog){
 const p=current(state);if(p.classType!==Number(build.classType))throw Error('Choose a matching Guardian before activating this build');
 if(!state.builds.some(b=>b.id===build.id))throw Error('Save the build before activating it');
 p.activeBuildId=build.id;p.element=elementForBuild(build,catalog);p.preferences={...p.preferences,classType:p.classType,element:p.element,goal:build.guide?.goal||'balanced',secondary:build.guide?.secondary||'',directionId:build.guide?.id};return p;
}
function rename(state,id,name){const i=ensure(state),p=i.profiles.find(p=>p.id===id);if(!p)throw Error('Guardian profile not found');p.name=cleanName(name,p.classType);}
function configure(state,{id,name,element}){
 const i=ensure(state),p=i.profiles.find(p=>p.id===id);if(!p)throw Error('Guardian profile not found');validElement(element);
 if(p.element!==element)p.activeBuildId=null;p.name=cleanName(name,p.classType);p.element=element;p.preferences={...p.preferences,element};return p;
}
function remove(state,id){const i=ensure(state);if(i.profiles.length===1)throw Error('Keep at least one Guardian profile');if(!i.profiles.some(p=>p.id===id))throw Error('Guardian profile not found');i.profiles=i.profiles.filter(p=>p.id!==id);if(i.activeId===id)select(state,i.profiles[0].id);}
function activeBuild(state){const p=current(state);return state.builds.find(b=>b.id===p.activeBuildId&&b.classType===p.classType)||null;}
function nextAction(state){
 const b=activeBuild(state);if(!b)return {kind:'build',label:'Find a build',description:'Choose how you want to play, then save a build to work toward.',done:0,total:4};
 const checks=state.settings.buildChecks?.[b.id]||{},steps=[['exotic',b.workshop&&!b.workshop.anchorHashes?.length?'Review your core equipment':'Equip the core Exotic'],['abilities','Match your subclass and abilities'],['armor','Check your armor set bonuses'],['practice','Practice the play loop']],done=steps.filter(([key])=>checks[key]).length,missing=steps.find(([key])=>!checks[key]);
 if(missing)return {kind:'setup',label:missing[1],description:'Continue your equip-and-practice checklist for '+b.name+'.',buildId:b.id,done,total:4};
 const hashes=new Set(b.equipment.map(e=>e.hash)),owned=new Set(state.inventory.map(i=>i.hash)),target=state.wishlist.find(w=>hashes.has(w.hash)&&!w.acquired&&!owned.has(w.hash));
 if(target)return {kind:'farm',label:'Work on your next gear target',description:'Open the farming plan for this loadout.',buildId:b.id,targetHash:target.hash,done,total:4};
 return {kind:'ready',label:'Review your active build',description:'Your setup checklist is complete. Try the loop in an activity you are comfortable with.',buildId:b.id,done,total:4};
}
const api={classes,elements,experience,elementHelp,ensure,current,create,select,finish,setExperience,savePreferences,elementForBuild,activate,rename,configure,remove,activeBuild,nextAction};
if(typeof module!=='undefined')module.exports=api;else root.Guardian=api;
})(globalThis);
