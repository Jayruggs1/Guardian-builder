(function(root){
'use strict';
// Enable only after the owner has resolved the applicable content/API and payment requirements.
// Never put Stripe secret keys in this file or in the desktop bundle.
const config=Object.freeze({creator:Object.freeze({name:'Glass Rook Digital',url:'https://glassrookdigital.com'}),financialSupport:Object.freeze({enabled:false,paymentLink:''})});
if(typeof module!=='undefined')module.exports=config;else root.AppConfig=config;
})(globalThis);
