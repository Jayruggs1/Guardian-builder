const {contextBridge,ipcRenderer}=require('electron');
const invoke=(channel)=>(...args)=>ipcRenderer.invoke(channel,...args);
contextBridge.exposeInMainWorld('lightforge',{
 bootstrap:invoke('bootstrap'),sync:invoke('catalog:sync'),save:invoke('state:save'),configure:invoke('config:save'),generate:invoke('build:generate'),direction:invoke('build:direction'),forge:invoke('build:forge'),export:invoke('json:export'),import:invoke('json:import'),
 signIn:invoke('auth:begin'),finishSignIn:invoke('auth:finish'),signOut:invoke('auth:logout'),memberships:invoke('account:memberships'),profile:invoke('account:profile'),open:invoke('external:open'),
 checkUpdate:invoke('update:check'),downloadUpdate:invoke('update:download'),installUpdate:invoke('update:install'),
 onProgress:fn=>{const listener=(_,value)=>fn(value);ipcRenderer.on('progress',listener);return()=>ipcRenderer.removeListener('progress',listener);},
 onUpdate:fn=>{const listener=(_,value)=>fn(value);ipcRenderer.on('update',listener);return()=>ipcRenderer.removeListener('update',listener);}
});
