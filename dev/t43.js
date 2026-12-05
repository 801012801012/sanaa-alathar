const P="/tmp/sanaa-alathar/dev/cdp2.js";
const U=process.env.SITE;
async function withB(port,fn){process.env.PORT=String(port);delete require.cache[require.resolve(P)];const cdp=require(P);await cdp(fn)}
(async()=>{
  await withB(9333,async b=>{
    await b.send("Page.enable");
    await b.go(U);await b.ev("localStorage.clear()");await b.go(U);await b.wait(600);
    console.log("banner:",String(await b.ev("(document.getElementById('maint')||{}).textContent||'NONE'")));
    await b.shot("/downloads/shots/maint-login.png");
    await b.ev(`document.querySelector('#code').value='2MZGYA';document.querySelector('#go').click()`);await b.wait(1200);
    console.log("after-login-page:",String(await b.ev("document.querySelector('#app').innerText.slice(0,50).replace(/\\n/g,' | ')")));
    console.log("banner-still:",String(await b.ev("!!document.getElementById('maint')")));
    await b.shot("/downloads/shots/maint-menu.png");
  });
})();
