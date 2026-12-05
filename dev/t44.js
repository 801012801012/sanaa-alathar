const P="/tmp/sanaa-alathar/dev/cdp2.js";
const U=process.env.SITE;
const NAME="منة الله رأفت حسن";
const CODE="2MZGYA";
async function withB(port,fn){process.env.PORT=String(port);delete require.cache[require.resolve(P)];const cdp=require(P);await cdp(fn)}
const st="JSON.stringify({mkey:window.__sanaa.mk(),pres:window.__sanaa.pr(),presPub:!!(window.__sanaa.db().presPub&&window.__sanaa.db().presPub.n),presPubKid:window.__sanaa.db().presPubKid||null,inboxKid:window.__sanaa.db().inboxKid||null,keys:Object.keys(window.__sanaa.db().keys||{}).length})";
(async()=>{
  await withB(9333,async b=>{
    await b.send("Page.enable");
    await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
    await b.ev("document.querySelector('#code').value="+JSON.stringify(process.env.PRESCODE)+";document.querySelector('#go').click()");
    await b.wait(8000);
    console.log("PRES:",String(await b.ev(st)));
  });
  await withB(9334,async b=>{
    await b.send("Page.enable");
    await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
    await b.ev("document.querySelector('#code').value="+JSON.stringify(CODE)+";document.querySelector('#go').click()");
    await b.wait(3000);
    console.log("MEM-before-name:",String(await b.ev(st)));
    await b.ev("if(document.querySelector('#nm')){document.querySelector('#nm').value="+JSON.stringify(NAME)+";document.querySelector('#sv').click()}");
    await b.wait(6000);
    console.log("MEM-after-name:",String(await b.ev(st)));
    console.log("MEM-manual-pi:",String(await b.ev("(async()=>{try{return 'ret:'+await window.__sanaa.pi()}catch(e){return 'ERR:'+e.message}})()")));
    await b.wait(1500);
    console.log("MEM-after-pi:",String(await b.ev(st)));
  });
  await withB(9333,async b=>{
    await b.send("Page.enable");
    await b.go(U);await b.wait(2000);
    console.log("PRES-sync:",String(await b.ev("(async()=>{try{return JSON.stringify(await window.__sanaa.sync())}catch(e){return 'ERR:'+e.message}})()")));
    console.log("PRES-state:",String(await b.ev(st)));
    console.log("PRES-names:",String(await b.ev("JSON.stringify(Object.values(window.__sanaa.db().keys||{}).map(v=>v.name))")));
  });
})().catch(e=>{console.error("ERR",e.message);process.exit(1)});
