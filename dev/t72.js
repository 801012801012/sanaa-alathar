const P="/tmp/sanaa-alathar/dev/cdp2.js";process.env.PORT="9334";const cdp=require(P);
const U="http://localhost:8123/";
cdp(async b=>{
  await b.send("Page.enable");
  await b.go(U);await b.ev("localStorage.clear()");await b.wait(400);
  await b.go(U);await b.wait(1200);
  await b.ev("document.querySelector('#code').value="+JSON.stringify(process.env.MCODE)+";document.querySelector('#go').click()");
  await b.wait(9000);
  console.log("prompt:",String(await b.ev("!!document.querySelector('#nm')")));
  console.log("names:",String(await b.ev("JSON.stringify(Object.values(window.__sanaa.db().users).map(u=>u.name))")));
  console.log("page:",String(await b.ev("(document.querySelector('#app')||{}).innerText||''")).slice(0,120).replace(/\n+/g," | "));
  await b.shot("/downloads/shots/code-only-restore.png");
}).catch(e=>{console.error("ERR",e.message);process.exit(1)});
