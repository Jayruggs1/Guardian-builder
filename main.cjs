const {app,BrowserWindow,ipcMain,dialog,shell,safeStorage}=require('electron');
const fs=require('node:fs/promises'),path=require('node:path'),{Worker}=require('node:worker_threads');
const {Store}=require('./services/storage.cjs'),manifest=require('./services/manifest.cjs'),{Account,inventoryFromProfile}=require('./services/account.cjs');
const {externalURL}=require('./services/links.cjs');
const smoke=process.argv.includes('--smoke-test');if(smoke)app.setPath('userData',path.join(app.getPath('temp'),'lightforge-smoke-'+process.pid));
let win,store,account,configuration={},catalog,activeSync,updater,updateStatus={state:'idle'};
const directory=()=>app.getPath('userData');
const send=(name,data)=>{if(win&&!win.isDestroyed())win.webContents.send(name,data);};
function task(data){return new Promise((resolve,reject)=>{const w=new Worker(path.join(__dirname,'services/worker.cjs'),{workerData:data});let settled=false;w.on('message',m=>{if(m.progress)send('progress',m.progress);else if(m.error){settled=true;reject(Error(m.error));}else{settled=true;resolve(m.result);}});w.on('error',reject);w.on('exit',code=>{if(!settled)reject(Error('Background worker exited ('+code+')'));});});}
function handle(channel,fn){ipcMain.handle(channel,async(event,...args)=>{if(event.sender!==win?.webContents||event.senderFrame!==win.webContents.mainFrame)throw Error('Untrusted IPC sender');return fn(...args);});}
async function loadConfig(){try{configuration=JSON.parse(safeStorage.decryptString(await fs.readFile(path.join(directory(),'configuration.bin'))));}catch{configuration={};}}
async function configSave(value){if(!safeStorage.isEncryptionAvailable())throw Error('Secure credential storage unavailable');if(typeof value!=='object')throw Error('Invalid configuration');const c={apiKey:String(value.apiKey||configuration.apiKey||'').trim(),clientId:String(value.clientId||'').trim(),redirectUri:String(value.redirectUri||'').trim()};if(c.clientId&&!/^\d+$/.test(c.clientId))throw Error('Client ID must contain digits only');if(c.redirectUri&&new URL(c.redirectUri).protocol!=='https:')throw Error('Bungie requires an HTTPS registered redirect URL');await fs.writeFile(path.join(directory(),'configuration.bin'),safeStorage.encryptString(JSON.stringify(c)));configuration=c;return {configured:!!c.apiKey,clientId:c.clientId,redirectUri:c.redirectUri};}
async function exportJSON({kind,data}){if(!['build','workspace'].includes(kind))throw Error('Invalid export');const text=JSON.stringify(data,null,2);if(Buffer.byteLength(text)>32*1024*1024)throw Error('Export is too large');const {filePath,canceled}=await dialog.showSaveDialog(win,{defaultPath:'Lightforge-'+kind+'.json',filters:[{name:'JSON',extensions:['json']}]});if(canceled)return false;await fs.writeFile(filePath,text);return true;}
async function importJSON(){const r=await dialog.showOpenDialog(win,{properties:['openFile'],filters:[{name:'JSON',extensions:['json']}]});if(r.canceled)return null;const p=r.filePaths[0],s=await fs.stat(p);if(s.size>32*1024*1024)throw Error('Import exceeds 32 MB');return JSON.parse(await fs.readFile(p,'utf8'));}
app.whenReady().then(async()=>{
 try{
 store=new Store(directory());await loadConfig();
 catalog=manifest.choose(await manifest.read(directory()),await manifest.read(path.join(__dirname,'data')));
 account=new Account({directory:directory(),secure:safeStorage,shell,settings:()=>configuration});
 win=new BrowserWindow({width:1530,height:1000,minWidth:900,minHeight:700,backgroundColor:'#0b1019',show:!smoke,icon:path.join(__dirname,'assets/icon.ico'),webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true}});
 win.webContents.setWindowOpenHandler(()=>({action:'deny'}));win.webContents.on('will-navigate',e=>e.preventDefault());win.webContents.session.setPermissionRequestHandler((_,__,callback)=>callback(false));
 handle('bootstrap',()=>({catalog,state:store.read(),version:app.getVersion(),config:{configured:!!configuration.apiKey,clientId:configuration.clientId||'',redirectUri:configuration.redirectUri||''}}));
 handle('catalog:sync',()=>{if(!activeSync)activeSync=task({task:'sync',options:{directory:directory(),apiKey:configuration.apiKey||process.env.BUNGIE_API_KEY||''}}).then(c=>{catalog=c;return c;}).finally(()=>{activeSync=null;});return activeSync;});
 handle('state:save',s=>store.save(s));
 handle('config:save',configSave);
 handle('build:forge',request=>task({task:'forge',catalog,request,inventory:store.read().inventory}));
 handle('build:generate',(build,options)=>task({task:'generate',catalog,build,options}));
 handle('build:direction',(recipeId,options)=>task({task:'direction',catalog,recipeId,options,inventory:store.read().inventory}));
 handle('json:export',exportJSON);handle('json:import',importJSON);
 handle('auth:begin',()=>account.begin());handle('auth:finish',value=>account.finish(value));handle('auth:logout',()=>account.logout());
 handle('account:memberships',()=>account.memberships());
 handle('account:profile',async selection=>{const profile=await account.profile(selection);return {inventory:inventoryFromProfile(profile),characters:Object.entries(profile.characters?.data||{}).map(([id,c])=>({id,...c})),collections:profile.profileCollectibles?.data||null};});
 handle('external:open',value=>shell.openExternal(externalURL(value)));
 try{updater=require('electron-updater').autoUpdater;updater.allowPrerelease=true;updater.autoDownload=false;updater.autoInstallOnAppQuit=false;updater.on('error',e=>{updateStatus={state:'error',message:e.message};send('update',updateStatus);});for(const name of ['checking-for-update','update-available','update-not-available','update-downloaded'])updater.on(name,info=>{updateStatus={state:name,version:info?.version};send('update',updateStatus);});updater.on('download-progress',p=>send('update',{state:'downloading',percent:Math.round(p.percent)}));}catch{}
 handle('update:check',async()=>{if(!app.isPackaged||!updater)return {state:'unavailable',message:'Updates are available in installed release builds.'};await updater.checkForUpdates();return updateStatus;});
 handle('update:download',async()=>{if(!updater||updateStatus.state!=='update-available')throw Error('Check for an update first');await updater.downloadUpdate();return updateStatus;});
 handle('update:install',()=>{if(updateStatus.state!=='update-downloaded')throw Error('No update downloaded');updater.quitAndInstall();});
 await win.loadFile('index.html');
 if(smoke){
  try{await win.webContents.executeJavaScript(`new Promise((resolve,reject)=>{let n=0;const t=setInterval(()=>{if(window.__lightforgeReady){clearInterval(t);resolve(true);}else if(++n>100){clearInterval(t);reject(Error('Application did not initialize'));}},100);})`);
   const result=await win.webContents.executeJavaScript(`window.LightforgeSmoke()`);
   const capture=await win.webContents.capturePage();await fs.writeFile(path.join(process.cwd(),'smoke.png'),capture.toPNG());
   console.log('LIGHTFORGE_SMOKE_OK '+JSON.stringify(result));app.exit(0);
  }catch(e){console.error('LIGHTFORGE_SMOKE_FAILED',e);app.exit(1);}
 }else if(app.isPackaged&&store.read().settings.autoUpdate)updater?.checkForUpdates().catch(()=>{});
 }catch(e){if(smoke){console.error(e);app.exit(1);}else{dialog.showErrorBox('Lightforge could not start',e.message);app.quit();}}
});
app.on('window-all-closed',()=>app.quit());
app.on('before-quit',()=>store?.close());
