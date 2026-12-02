(function(root){
'use strict';
const statHelp={
 Health:'Survival and recovery; defensive effects still have their own conditions.',
 Grenade:'Grenade-focused setups; follow the listed recharge conditions.',
 Melee:'Powered melee setups; a normal punch may not count.',
 Class:'Recharge of your Rift, dodge, barricade or other class tool.',
 Super:'Super-focused setups, alongside orbs and the listed Exotic refunds.',
 Weapons:'Weapon-focused setups; match the weapon type, perks and element.'
};
const terms={
 Scorch:'A Solar damage-over-time effect. Solar damage alone does not always apply Scorch.',
 Ignition:'A Solar explosion, often caused by building enough Scorch or by an ability that explicitly triggers it.',
 Restoration:'Healing over time. Check the build’s activation condition to keep it running.',
 Cure:'An immediate heal, rather than a lasting healing effect.',
 Radiant:'A Solar weapon-damage buff. It is different from Restoration.',
 Jolt:'An Arc debuff that can produce chain lightning when the affected enemy takes more damage.',
 'Bolt Charge':'An Arc stacking effect. Gain stacks from a listed source, build with weapon damage, and discharge at full stacks through ability damage.',
 Amplified:'An Arc buff that supports movement and certain Arc interactions.',
 Devour:'A Void sustain effect with healing and grenade-energy benefits from qualifying defeats. First activate it through the source listed in this build.',
 Volatile:'A Void effect that creates explosions through the affected targets. Void damage alone does not automatically make enemies Volatile.',
 'Void Overshield':'An extra defensive shield granted by a specific Void effect.',
 Freeze:'A Stasis effect that stops eligible enemies and allows Shatter. Bosses and other resistant enemies behave differently.',
 Shatter:'Damage from breaking a Stasis crystal or a frozen target.',
 'Frost Armor':'A Stasis defensive effect. You need a source that actually grants it.',
 Suspend:'A Strand control effect that lifts eligible enemies and restricts their actions. Some enemies resist it.',
 Threadling:'A Strand creature that seeks a target and attacks it.',
 Unravel:'A Strand debuff that helps spread damage. It is not applied by every Strand attack.',
 'Woven Mail':'A Strand defensive buff. Check the selected ability, fragment or Exotic that grants it.',
 Transcendence:'Prismatic’s separate powered state. Build both Light and Darkness energy, then activate it when both sides are ready.',
 'Armor Charge':'A temporary armor-mod resource. A set that mentions it needs a compatible way to gain, spend or lose charges.',
 'Orb of Power':'A collectible that grants Super energy and can activate equipped mods, fragments and set effects.',
 'Final blow':'The hit that defeats a target. An assist or damage alone does not satisfy a final-blow requirement.',
 Finisher:'The special execution you can use on a weakened eligible combatant. It is different from a melee final blow.'
};
const roles={
 'Solar Grenade':'The specific grenade used by Sunbracers. Other Solar grenade choices do not substitute for it.',
 'Heat Rises':'Supports the Solar air-play and melee-energy side of the build. Read its activation instructions before using it.',
 'Touch of Flame':'Changes the supported Solar grenades. Use the grenade selected by this build.',
 'Feed the Void':'The chosen Devour source; use qualifying ability defeats to activate it.',
 'Chaos Accelerant':'Enables charged Void grenades. Hold the grenade input, then release at a useful target.',
 'Bleak Watcher':'Converts a held grenade into a Stasis turret that controls nearby targets.',
 'Iceflare Bolts':'Extends the Stasis control plan when frozen targets are shattered.',
 'Penumbral Blast':'Your freezing powered melee; use it on eligible targets for the build’s Stasis interaction.',
 'Incinerator Snap':'Your powered Solar melee. Aim to connect its projectiles and meet the Exotic’s hit or defeat condition.',
 'Storm Grenade':'The equipped Arc grenade. Getaway Artist requires an Arc grenade for conversion.',
 'Arcane Needle':'Your Strand powered melee. Connect it with the target needed for the listed Exotic interaction.',
 'Shackle Grenade':'Your direct Suspend tool. Use it on eligible groups rather than expecting Threadling Grenade to suspend.',
 'Threadling Grenade':'Creates Threadlings. Use a separate source if the build also needs Suspend.',
 'Combination Blow':'A powered Arc melee built around qualifying close-range final blows.',
 "Gambler's Dodge":'Dodge close enough to an enemy for its melee-energy interaction.',
 'Consecration':'A slide-triggered melee sequence. Follow through with its second slam when the loop calls for Ignitions.',
 'Throwing Hammer':'A thrown Solar melee. Retrieve the hammer safely and respect its recovery delay.',
 'Spark of Shock':'Makes the supported Arc grenade apply Jolt; this is a concrete Jolt source.',
 'Echo of Starvation':'An equipped pickup-based Devour source. Collect the required orb or Void Breach.',
 'Ember of Searing':'Supports melee recovery through defeats against Scorched targets.',
 'Ember of Ashes':'Supports the Scorch side of the selected Solar abilities.',
 'Ember of Benevolence':'Rewards qualifying buffs and healing applied to allies; solo play cannot replace the ally condition.',
 'Facet of Purpose':'An Orb of Power pickup grants a buff determined by your equipped Super.',
 'Whisper of Rime':'Supports the Frost Armor portion of your selected Stasis setup.'
};
function kind(i){if(root.Intelligence.isAspect(i))return 'Aspect';if(root.Intelligence.isFragment(i))return 'Fragment';if(/super/i.test(i.category||i.type||''))return 'Super';if(/grenade/i.test(i.category||i.type||''))return 'Grenade';if(/melee/i.test(i.category||i.type||''))return 'Powered melee';return 'Class ability';}
function explain(i,recipe){
 if(recipe&&((i.name==='Solar Grenade'&&recipe.exotic!=='Sunbracers')||(i.name==='Storm Grenade'&&recipe.exotic!=='Getaway Artist')))return i.description||'Use this grenade for its listed effect in the selected loop. Match its element and the equipped Aspects.';
 return roles[i.name]||i.description||({Aspect:'An Aspect changes how your subclass works. Equip it in an Aspect slot.',Fragment:'A Fragment adds a smaller subclass effect. The selected Aspects limit how many you can use.',Super:'Your major ability. Save it for an appropriate group or damage window.',Grenade:'Your equipped grenade. Use the exact type required by the build.','Powered melee':'Your equipped powered melee. Meet any hit or final-blow requirement in the play loop.','Class ability':'Your selected class tool. Use it at the point described in the play loop.'})[kind(i)];
}
function abilityTiles(items,ctx,compact=false){
 const grid=ctx.el('div',null,compact?'ability-list compact':'ability-list');
 for(const i of items){const b=ctx.button('',()=>ctx.inspect(i),'ability-tile');b.title=explain(i);b.append(ctx.image(i),ctx.append(ctx.el('span'),ctx.el('small',kind(i)),ctx.el('strong',i.name)));grid.append(b);}return grid;
}
function help(ctx,recipe){
 const level=ctx.state.settings.identity?.experience||'returning',box=ctx.el('details',null,'learning-help');box.open=!!ctx.ui.learningOpen;box.ontoggle=()=>ctx.ui.learningOpen=box.open;
 box.append(ctx.el('summary',level==='new'?'Learn this build, step by step':level==='experienced'?'Mechanics reference':'Build essentials'));
 const steps=ctx.el('ol');
 for(const text of (level==='experienced'?[]:['Choose a class and a focus. Your subclass is the ability kit and element used by that class.','Equip the recommended Exotic armor first. Its special effect is the core of this build. You can wear one Exotic armor piece and one Exotic weapon.','Match the abilities and fragments shown here. Aspects change abilities; fragments add smaller effects and use the slots your Aspects provide.','Add the recommended set pieces. Two matching pieces activate the first bonus; four activate the second too. Armor appearance alone does not give the bonus.','Practice the play loop in easier content. Farm better rolls and higher-priority stats after the loop works.']))steps.append(ctx.el('li',text));
 if(level!=='experienced')box.append(steps,ctx.el('p','If an ability is locked, follow its in-game unlock prompt. While farming the Exotic, practice the available subclass abilities; its special Exotic loop starts after you equip it.','muted'),ctx.el('p','Saving a build creates a plan in Lightforge. Equip the items and abilities yourself in Destiny.','muted'));
 const relevant=[recipe?.summary,recipe?.why,...(recipe?.steps||[])].join(' ').toLowerCase();
 for(const [name,text]of Object.entries(terms))if(relevant.includes(name.toLowerCase()))box.append(ctx.append(ctx.el('p'),ctx.el('strong',name+': '),document.createTextNode(text)));
 return box;
}
function statNotes(priorities,ctx){
 const wrap=ctx.el('div',null,'stat-notes');
 for(const [index,stat]of priorities.entries())wrap.append(ctx.append(ctx.el('div'),ctx.el('span',String(index+1),'step-number'),ctx.append(ctx.el('span'),ctx.el('strong',stat),ctx.el('small',statHelp[stat]||'Prioritize this stat when choosing armor rolls.'))));return wrap;
}
function checklist(build,ctx){
 const saved=ctx.state.settings.buildChecks||{},checks=saved[build.id]||{},box=ctx.panel('Equip and practice'),items=[['exotic',(()=>{const items=(build.equipment||[]).map(e=>ctx.catalog.items.find(i=>i.hash===e.hash)),core=items.find(i=>i?.kind==='Armor'&&i.tier==='Exotic')||items.find(i=>i?.tier==='Exotic');return core?'Equip '+core.name:'Review your core equipment';})()],['abilities','Match the subclass, abilities and fragments below'],['armor','Equip the set pieces and look for the active set bonuses'],['practice','Practice the play loop in an easier activity']];
 box.classList.add('build-checklist');box.append(ctx.el('p','This checklist records your progress. It does not equip gear in the game.','muted'));
 for(const [key,label]of items)box.append(ctx.check(label,checks[key],value=>{const all=ctx.state.settings.buildChecks||={};all[build.id]||={};all[build.id][key]=value;ctx.persist();}));
 return box;
}
root.Learning={terms,statHelp,kind,explain,abilityTiles,help,statNotes,checklist};
})(globalThis);
