const config=require('../app-config.js');
function externalURL(value){
 const u=new URL(value),allowed=new Set(['www.bungie.net','bungie.net','help.bungie.net','github.com','glassrookdigital.com','www.glassrookdigital.com']);
 const funding=config.financialSupport;
 if(u.protocol!=='https:'||u.username||u.password||u.port)throw Error('Unsupported external link');
 if(allowed.has(u.hostname))return u.href;
 if(funding.enabled&&funding.paymentLink&&u.hostname==='buy.stripe.com'&&u.href===funding.paymentLink)return u.href;
 throw Error('Unsupported external link');
}
module.exports={externalURL};
