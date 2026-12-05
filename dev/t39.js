const P="/tmp/sanaa-alathar/dev/cdp2.js";
const U=process.env.SITE;
const NAME="منة الله رأفت حسن";
async function withB(port,fn){process.env.PORT=String(port);delete require.cache[require.resolve(P)];const cdp=require(P);await cdp(fn)}
(async()=>{
  await withB(9333,async b=>{
    await b.send("Page.enable");
    await b.send("Page.addScriptToEvaluateOnNewDocument",{source:"window.__SANAA_LOG_URL='http://127.0.0.1:8123/dev/log.jsonl';"});
    await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
    await b.ev(`document.querySelector('#code').value='2MZGYA';document.querySelector('#go').click()`);await b.wait(900);
    await b.ev(`if(document.querySelector('#nm')){document.querySelector('#nm').value=${JSON.stringify(NAME)};document.querySelector('#sv').click()}`);await b.wait(2500);
    console.log("la-after-save:",String(await b.ev("window.__sanaa.la()")));
    console.log("seen-after-save:",String(await b.ev("Object.keys(window.__sanaa.db().relaySeen||{}).length")));
    console.log("arch-manual:",String(await b.ev("(async()=>{try{const r=await window.__sanaa.arch();return JSON.stringify(r)}catch(e){return 'ERR '+e.message}})()")).slice(0,300));
    console.log("seen-after-arch:",String(await b.ev("Object.keys(window.__sanaa.db().relaySeen||{}).length")));
    console.log("users:",String(await b.ev("JSON.stringify(Object.entries(window.__sanaa.db().users).map(([k,u])=>[k.slice(0,10),u.name,(u.attempts||[]).length]))")).slice(0,400));
  });
})();
