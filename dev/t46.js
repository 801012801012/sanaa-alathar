const P="/tmp/sanaa-alathar/dev/cdp2.js";
const U=process.env.SITE;
const NAME="منة الله رأفت حسن";
const CODE="2MZGYA";
async function withB(port,fn){process.env.PORT=String(port);delete require.cache[require.resolve(P)];const cdp=require(P);await cdp(fn)}
const tally=`(async()=>{const ms=await window.__sanaa.pull();const c={};for(const m of ms){let p=null;try{p=(m.message||"").length<100?null:await window.__sanaa.dec(m.message)}catch(e){};const k=p?(p.k||("v"+p.v)):"undec";c[k]=(c[k]||0)+1}return JSON.stringify({n:ms.length,c})})()`;
const state="JSON.stringify({mkey:window.__sanaa.mk(),pres:window.__sanaa.pr(),presPub:!!(window.__sanaa.db().presPub&&window.__sanaa.db().presPub.n),presPubKid:window.__sanaa.db().presPubKid||null,inboxKid:window.__sanaa.db().inboxKid||null,seen:Object.keys(window.__sanaa.db().relaySeen||{}).length})";
(async()=>{
  await withB(9333,async b=>{
    await b.send("Page.enable");
    await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
    await b.ev("document.querySelector('#code').value="+JSON.stringify(process.env.PRESCODE)+";document.querySelector('#go').click()");
    await b.wait(8000);
    console.log("PRES-state:",String(await b.ev(state)));
    console.log("PRES-feed:",String(await b.ev(tally)));
  });
  await withB(9334,async b=>{
    await b.send("Page.enable");
    await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
    await b.ev("document.querySelector('#code').value="+JSON.stringify(CODE)+";document.querySelector('#go').click()");
    await b.wait(3000);
    await b.ev("if(document.querySelector('#nm')){document.querySelector('#nm').value="+JSON.stringify(NAME)+";document.querySelector('#sv').click()}");
    await b.wait(7000);
    console.log("MEM-state:",String(await b.ev(state)));
    console.log("MEM-feed:",String(await b.ev(tally)));
    console.log("MEM-sync:",String(await b.ev("(async()=>{try{return JSON.stringify(await window.__sanaa.sync())}catch(e){return 'ERR:'+e.message}})()")));
    console.log("MEM-state2:",String(await b.ev(state)));
    console.log("MEM-pi:",String(await b.ev("(async()=>{try{return 'ret:'+await window.__sanaa.pi()}catch(e){return 'ERR:'+e.message}})()")));
    console.log("MEM-state3:",String(await b.ev(state)));
  });
})().catch(e=>{console.error("ERR",e.message);process.exit(1)});
