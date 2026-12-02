(function(root){
'use strict';
const caches=new WeakMap();
function index(catalog){
 if(caches.has(catalog))return caches.get(catalog);
 const inventory=catalog.items.filter(i=>i.kind==='Weapon'&&['Legendary','Exotic'].includes(i.tier)||i.kind==='Armor'&&i.tier==='Exotic'),text=new Map();
 for(const i of inventory)text.set(i.hash,[i.name,i.type,i.damage,i.description,...new Set(root.Intelligence.entries(i).flatMap(s=>s.options.map(p=>p.name)))].join(' ').toLowerCase());
 const value={inventory,text};caches.set(catalog,value);return value;
}
function render(container,ctx){
 const tab=ctx.ui.equipmentTab||'armor',tabs=ctx.el('div',null,'equipment-tabs');tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Equipment sections');
 for(const [id,label]of [['armor','Armor sets'],['exotics','Exotic armor'],['weapons','Weapons'],['artifacts','Artifacts']]){const b=ctx.button(label,()=>{ctx.ui.equipmentTab=id;ctx.render();},tab===id?'selected':'ghost');b.setAttribute('role','tab');b.setAttribute('aria-selected',String(tab===id));b.setAttribute('aria-controls','equipment-results');tabs.append(b);}container.append(tabs);
 const body=ctx.el('div');body.id='equipment-results';body.setAttribute('role','tabpanel');container.append(body);
 if(tab==='artifacts'){root.ArtifactView.browser(body,ctx);return;}
 if(tab==='armor'){root.ArmorView.render(body,ctx);return;}
 const settings={classType:root.Guardian.current(ctx.state).classType,query:'',type:'',damage:'',tier:'',owned:false,...(ctx.state.settings.equipmentFilters?.[tab]||{})},cache=index(ctx.catalog),owned=new Set(ctx.state.inventory.map(i=>i.hash)),filters=ctx.el('div',null,'equipment-filters'),results=ctx.el('div');let count=24;
 const change=(key,value)=>{settings[key]=value;ctx.state.settings.equipmentFilters||={};ctx.state.settings.equipmentFilters[tab]={...settings};ctx.persist();count=24;redraw();};
 const pool=cache.inventory.filter(i=>tab==='weapons'?i.kind==='Weapon':i.kind==='Armor');
 if(tab==='exotics')filters.append(ctx.field('Equipment class',ctx.select(root.Guardian.classes.map(c=>[c.id,c.name]),settings.classType,v=>change('classType',Number(v)))));
 else{
 filters.append(ctx.field('Weapon type',ctx.select([['','All types'],...[...new Set(pool.map(i=>i.type))].sort().map(s=>[s,s])],settings.type,v=>change('type',v))),ctx.field('Weapon element',ctx.select([['','All elements'],...[...new Set(pool.map(i=>i.damage).filter(Boolean))].sort().map(s=>[s,s])],settings.damage,v=>change('damage',v))),ctx.field('Weapon rarity',ctx.select([['','Legendary & Exotic'],['Legendary','Legendary'],['Exotic','Exotic']],settings.tier,v=>change('tier',v))));
 }
 const search=ctx.el('input');search.type='search';search.value=settings.query;search.placeholder=tab==='weapons'?'Name, type, element or perk':'Name or Exotic perk';search.oninput=()=>change('query',search.value);filters.append(ctx.field(tab==='weapons'?'Search weapons':'Search Exotic armor',search));body.append(filters,ctx.check('Only recorded inventory',settings.owned,v=>change('owned',v)),results);
 function redraw(){
 results.replaceChildren();if(settings.owned&&!ctx.state.inventory.length)results.append(ctx.notice('No inventory is recorded. Import or connect it in Settings, or turn off this filter to browse.'));
 const query=settings.query.trim().toLowerCase(),seen=new Set(),rows=pool.filter(i=>(tab!=='exotics'||i.classType===Number(settings.classType)||i.classType===3)&&(!settings.type||i.type===settings.type)&&(!settings.damage||i.damage===settings.damage)&&(!settings.tier||i.tier===settings.tier)&&(!settings.owned||owned.has(i.hash))&&(!query||cache.text.get(i.hash).includes(query))).sort((a,b)=>Number(owned.has(b.hash))-Number(owned.has(a.hash))||a.name.localeCompare(b.name)||a.hash-b.hash).filter(i=>{const key=[i.name,i.type,i.damage,i.bucketHash].join(':');if(seen.has(key))return false;seen.add(key);return true;});
 results.append(ctx.el('p',rows.length+' '+(tab==='weapons'?'weapons':'Exotic armor pieces')+' · inspect an item for its effects, perk columns and acquisition guidance.','muted'));
 if(!rows.length){results.append(ctx.empty('No equipment matches. Try another name or filter.'));return;}
 const grid=ctx.el('div',null,'discovery-grid');
 for(const item of rows.slice(0,count)){
 const card=ctx.el('section',null,'panel discovery-card');
 card.append(ctx.append(ctx.el('div',null,'direction-title'),ctx.image(item,'detail-icon'),ctx.append(ctx.el('div'),ctx.el('h3',item.name),ctx.el('small',[item.type,item.damage,item.tier].filter(Boolean).join(' · ')))));
 if(tab==='exotics')card.append(ctx.el('p',ctx.D.intrinsic(item)||item.description||'Inspect the current Exotic effect.','gear-description'));
 else if(item.description)card.append(ctx.el('p',item.description,'gear-description'));
 card.append(ctx.el('small',owned.has(item.hash)?'Recorded in your inventory':ctx.state.inventory.length?'Not in recorded inventory':'Ownership not checked'),ctx.append(ctx.el('div',null,'row'),item.tier==='Exotic'?ctx.button('Build around this',()=>ctx.buildAround(item),'primary'):null,ctx.button('Inspect & source',()=>ctx.inspect(item)),ctx.button('Track item',()=>ctx.track(item),'ghost')));grid.append(card);
 }
 results.append(grid);if(rows.length>count)results.append(ctx.button('Show more equipment',()=>{count+=24;redraw();}));
 }
 redraw();
}
root.EquipmentView={render};
})(globalThis);
