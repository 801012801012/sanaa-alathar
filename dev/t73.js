const P="/tmp/sanaa-alathar/dev/cdp2.js";process.env.PORT="9336";const cdp=require(P);
const U="https://801012801012.github.io/sanaa-alathar/";
cdp(async b=>{
  await b.send("Page.enable");
  await b.go(U);await b.ev("localStorage.clear()");await b.wait(500);
  await b.go(U);await b.wait(2000);
  await b.ev("document.querySelector('#code').value="+JSON.stringify(process.env.MCODE)+";document.querySelector('#go').click()");
  await b.wait(11000);
  console.log("prompt:",String(await b.ev("!!document.querySelector('#nm')")));
  console.log("names:",String(await b.ev("JSON.stringify(Object.values(window.__sanaa.db().users).map(u=>u.name))")));
  console.log("page:",String(await b.ev("(document.querySelector('#app')||{}).innerText||''")).slice(0,160).replace(/\n+/g," | "));
  await b.shot("/downloads/shots/code-only-live.png");
}).catch(e=>{console.error("ERR",e.message);process.exit(1)});
