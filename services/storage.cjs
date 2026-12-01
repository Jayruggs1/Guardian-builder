const fs=require('node:fs'),path=require('node:path');
const empty=()=>({schema:2,builds:[],wishlist:[],inventory:[],protection:[],settings:{},characters:[]});
function validateState(s){if(s?.schema>2)throw Error('Workspace was created by a newer Lightforge version');if(!s||typeof s!=='object'||!Array.isArray(s.builds)||!Array.isArray(s.wishlist)||!Array.isArray(s.inventory))throw Error('Invalid workspace data');if(s.builds.length>1000||s.inventory.length>100000)throw Error('Workspace exceeds supported size');return {...empty(),...s,schema:2};}
class Store{
 constructor(directory){fs.mkdirSync(directory,{recursive:true});this.directory=directory;
 const {DatabaseSync}=require('node:sqlite');this.db=new DatabaseSync(path.join(directory,'lightforge.sqlite'));const version=this.db.prepare('PRAGMA user_version').get().user_version;if(version>2){this.db.close();throw Error('This database requires a newer Lightforge version');}this.db.exec('PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS metadata(key TEXT PRIMARY KEY,value TEXT NOT NULL); CREATE TABLE IF NOT EXISTS records(kind TEXT NOT NULL,id TEXT NOT NULL,data TEXT NOT NULL,PRIMARY KEY(kind,id)); PRAGMA user_version=2;');
 }
 read(){const row=this.db.prepare('SELECT value FROM metadata WHERE key=?').get('workspace');if(row)return validateState(JSON.parse(row.value));
 const legacy=path.join(this.directory,'workspace.json');if(fs.existsSync(legacy)){const s=validateState(JSON.parse(fs.readFileSync(legacy,'utf8')));this.save(s);return s;}return empty();}
 save(value){const s=validateState(value),data=JSON.stringify(s);if(Buffer.byteLength(data)>32*1024*1024)throw Error('Workspace is too large');
 this.db.exec('BEGIN IMMEDIATE');try{this.db.prepare('INSERT OR REPLACE INTO metadata VALUES(?,?)').run('workspace',data);this.db.exec('DELETE FROM records');const stmt=this.db.prepare('INSERT INTO records VALUES(?,?,?)');for(const kind of ['builds','wishlist','inventory'])for(const [index,r] of s[kind].entries())stmt.run(kind,String(r.id||r.instanceId||index),JSON.stringify(r));this.db.exec('COMMIT');}catch(e){this.db.exec('ROLLBACK');throw e;}return s;
 }
 close(){this.db.close();}
}
module.exports={Store,empty,validateState};