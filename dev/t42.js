const P="/tmp/sanaa-alathar/dev/cdp2.js";
const U=process.env.SITE;
const NAME="منة الله رأفت حسن";
async function withB(port,fn){process.env.PORT=String(port);delete require.cache[require.resolve(P)];const cdp=require(P);await cdp(fn)}
(async()=>{
  await withB(9333,async b=>{
    await b.send("Page.enable");
    await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
    await b.ev(`document.querySelector('#code').value='2MZGYA';document.querySelector('#go').click()`);await b.wait(3000);
    await b.ev(`document.querySelector('#nm').value=${JSON.stringify(NAME)};document.querySelector('#sv').click()`);await b.wait(9000);
    console.log("presPub:",String(await b.ev("JSON.stringify(window.__sanaa.db().presPub?Object.keys(window.__sanaa.db().presPub):null)")));
    console.log("presPubKid:",String(await b.ev("window.__sanaa.db().presPubKid||'NONE'")));
    console.log("inboxKid:",String(await b.ev("window.__sanaa.db().inboxKid||'NONE'")));
    console.log("seenN:",String(await b.ev("Object.keys(window.__sanaa.db().relaySeen||{}).length")));
    console.log("syncErr:",String(await b.ev("(async()=>{try{const r=await window.__sanaa.sync();return JSON.stringify(r)}catch(e){return 'ERR '+e.message}})()")).slice(0,300));
    console.log("presPub2:",String(await b.ev("!!window.__sanaa.db().presPub")));
  });
})();
