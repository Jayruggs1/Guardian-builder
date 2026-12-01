const {app,BrowserWindow,ipcMain}=require('electron');
const fs=require('node:fs/promises'), path=require('node:path');
const {normalize}=require('./catalog.cjs');
const base='https://www.bungie.net';
const cache=()=>path.join(app.getPath('userData'),'catalog.json');
ipcMain.handle('catalog:read',async()=>{try{return JSON.parse(await fs.readFile(cache(),'utf8'))}catch{return null}});
ipcMain.handle('catalog:sync',async()=>{
 const headers=process.env.BUNGIE_API_KEY?{'X-API-Key':process.env.BUNGIE_API_KEY}:{};
 const req=async(url)=>{const res=await fetch(url,{headers,signal:AbortSignal.timeout(180000)});if(!res.ok)throw Error('Bungie HTTP '+res.status);return res.json()};
 const m=await req(base+'/Platform/Destiny2/Manifest/');
 const manifest=m.Response;if(!manifest)throw Error(m.Message||'Manifest unavailable');
 const paths=manifest.jsonWorldComponentContentPaths.en;
 const names=['DestinyInventoryItemDefinition','DestinyCollectibleDefinition','DestinyItemCategoryDefinition','DestinyPlugSetDefinition','DestinyStatDefinition','DestinyDamageTypeDefinition'];
 const [items,collectibles,categories,plugSets,stats,damageTypes]=await Promise.all(names.map(n=>req(new URL(paths[n],base).href)));
 const catalog={version:manifest.version,updated:new Date().toISOString(),items:normalize(items,collectibles,categories,plugSets,stats,damageTypes)};
 await fs.writeFile(cache()+'.tmp',JSON.stringify(catalog));await fs.rename(cache()+'.tmp',cache());return catalog;
});
app.whenReady().then(()=>{const win=new BrowserWindow({width:1440,height:950,minWidth:900,minHeight:650,backgroundColor:'#10121a',webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true}});win.webContents.setWindowOpenHandler(()=>({action:'deny'}));win.webContents.on('will-navigate',e=>e.preventDefault());win.loadFile('index.html')});
app.on('window-all-closed',()=>app.quit());