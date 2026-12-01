(function(root){
'use strict';
// Versioned qualitative rules. A rule activates only when its selected official
// description passes the text guard. Unknown numeric fields stay null.
const rules=[
['Demolitionist',/grenade.*energy/i,'Weapon defeat','Grenade energy','Defeat enemies with this weapon'],
['Demolitionist',/reload/i,'Grenade use','Weapon reload','Grenade ability must be used; perk cooldown applies'],
['Pugilist',/melee.*energy/i,'Weapon defeat','Melee energy','Defeat enemies with this weapon'],
['Wellspring',/ability.*energy/i,'Weapon defeat','Ability energy','Distribution depends on which abilities are uncharged'],
['Strategist',/class.*energy/i,'Weapon defeat','Class ability energy','Defeat enemies with this weapon'],
['Thresh',/super.*energy/i,'Weapon defeat','Super energy','Defeat enemies with this weapon'],
['Grave Robber',/melee.*reload|reload.*melee/i,'Melee defeat','Weapon reload','Score the melee defeat required by the description'],
['Heal Clip',/cure/i,'Weapon defeat then reload','Cure','Reload within the perk activation window'],
['Incandescent',/scorch/i,'Weapon defeat','Scorch','Nearby targets must be in effect radius'],
['Voltshot',/jolt/i,'Reload after defeat then hit','Jolt','Follow the reload and next-hit requirements'],
['Destabilizing Rounds',/volatile/i,'Weapon defeat','Volatile','Nearby targets must be in effect radius'],
['Headstone',/stasis crystal/i,'Precision defeat','Stasis crystal','A precision final blow is required'],
['Hatchling',/threadling/i,'Qualifying weapon defeat','Threadling','Precision or rapid nonprecision defeats as described'],
['Repulsor Brace',/overshield/i,'Void-debuffed target defeat','Overshield','Target must have the required Void debuff'],
['Unrelenting',/health|regeneration/i,'Rapid weapon defeats','Health regeneration','Defeat-count threshold depends on enemy rank'],
['Firepower',/orb/i,'Grenade final blow','Orb of Power','Orb generation cooldown and valid grenade defeat apply'],
['Heavy Handed',/orb/i,'Powered melee final blow','Orb of Power','Orb generation cooldown and powered melee conditions apply'],
['Ashes to Assets',/super.*energy/i,'Grenade final blow','Super energy','Defeat an enemy with a qualifying grenade'],
['Hands-On',/super.*energy/i,'Melee final blow','Super energy','Defeat an enemy with a qualifying melee'],
['Impact Induction',/grenade.*cooldown|grenade.*energy/i,'Melee damage','Grenade energy','Deal qualifying melee damage; internal cooldown applies'],
['Momentum Transfer',/melee.*cooldown|melee.*energy/i,'Grenade damage','Melee energy','Deal qualifying grenade damage; internal cooldown applies'],
['Bomber',/grenade.*cooldown|grenade.*energy/i,'Class ability use','Grenade energy','Use class ability under the stated conditions'],
['Outreach',/melee.*cooldown|melee.*energy/i,'Class ability use','Melee energy','Use class ability under the stated conditions'],
['Ember of Searing',/scorch.*melee|melee.*scorch/i,'Scorched target defeat','Melee energy','Defeat a target affected by Scorch'],
['Ember of Blistering',/ignition.*grenade|grenade.*ignition/i,'Ignition defeat','Grenade energy','The ignition must defeat targets'],
['Ember of Benevolence',/allies|allied/i,'Apply qualifying Solar effect to ally','Ability regeneration','Qualifying ally effect and duration from the description'],
['Feed the Void',/devour/i,'Qualifying ability defeat','Devour','Use the Void ability described by the current manifest']
];
function derive(sources,provenance={}){
 const output=[];
 for(const source of sources){const name=String(source.name||'').replace(/^Enhanced\s+/i,'').trim();for(const [required,guard,trigger,effect,condition]of rules){if(name!==required||!guard.test(source.text||''))continue;output.push({id:source.hash+':'+trigger,trigger,effect,conditions:[condition,source.text],duration:null,cooldown:null,internalCooldown:null,magnitude:null,stacking:'Unknown; not assumed additive',dependencies:[source.hash],provenance:{source:'Selected official Bungie description',version:provenance.version||'Unknown',verified:provenance.updated||null,evidence:'Qualitative text-guarded rule',confidence:'Effect association only'},source:source.name});}}
 return output;
}
const api={version:'0.3.1',rules,derive};if(typeof module!=='undefined')module.exports=api;else root.Mechanics=api;
})(globalThis);