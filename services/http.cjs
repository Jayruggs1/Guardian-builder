const BASE='https://www.bungie.net';
function bungieURL(value){const u=new URL(value,BASE);if(u.origin!==BASE||!['/Platform/','/platform/','/common/'].some(p=>u.pathname.startsWith(p)))throw Error('Untrusted Bungie URL');return u.href;}
async function request(url,{apiKey='',token='',fetcher=fetch,method='GET',body,retries=2}={}){
 url=bungieURL(url);
 for(let attempt=0;;attempt++){
 const headers={};if(apiKey)headers['X-API-Key']=apiKey;if(token)headers.Authorization='Bearer '+token;if(body)headers['Content-Type']='application/x-www-form-urlencoded';
 const r=await fetcher(url,{method,body,headers,signal:AbortSignal.timeout(180000),redirect:'error'});
 if((r.status===429||r.status>=500)&&attempt<retries){const delay=Math.min(30,Math.max(1,Number(r.headers.get('retry-after'))||2**attempt));await new Promise(resolve=>setTimeout(resolve,delay*1000));continue;}
 if(!r.ok)throw Error(r.status===401?'Bungie authorization expired. Sign in again.':'Bungie HTTP '+r.status);
 const d=await r.json();if(d.ErrorCode&&d.ErrorCode!==1)throw Error(d.Message||'Bungie service error '+d.ErrorCode);return d;
 }
}
module.exports={BASE,bungieURL,request};