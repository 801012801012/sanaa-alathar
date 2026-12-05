const P="/tmp/sanaa-alathar/dev/cdp2.js";
const U=process.env.SITE;
const NAME="منة الله رأفت حسن";
async function withB(port,fn){process.env.PORT=String(port);delete require.cache[require.resolve(P)];const cdp=require(P);await cdp(fn)}
(async()=>{
  await withB(9333,async b=>{
    await b.send("Page.enable");
    await b.send("Page.addScriptToEvaluateOnNewDocument",{source:"window.__SANAA_LOG_URL='http://127.0.0.1:8123/dev/log.jsonl';window.__errs=[];window.addEventListener('error',e=>window.__errs.push(String(e.message)));window.addEventListener('unhandledrejection',e=>window.__errs.push('REJ '+String(e.reason&&e.reason.message||e.reason)));"});
    await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
    await b.ev(`document.querySelector('#code').value='2MZGYA';document.querySelector('#go').click()`);await b.wait(900);
    await b.ev(`document.querySelector('#nm').value=${JSON.stringify(NAME)};document.querySelector('#sv').click()`);
    await b.wait(2500);
    console.log("errs:",String(await b.ev("JSON.stringify(window.__errs||[])")));
    console.log("page:",String(await b.ev("document.querySelector('#app').innerText.slice(0,120).replace(/\\n/g,' | ')")));
  });
})();
