const cdp=require("./cdp2.js");
const U=process.env.SITE;
const CODE="2MZGYA";
cdp(async a=>{
  await a.send("Page.enable");
  await a.go(U+"?x="+Date.now());await a.ev("localStorage.clear()");await a.go(U+"?x="+Date.now());
  await a.wait(1200);
  await a.ev("document.querySelector('#code').value="+JSON.stringify(CODE)+";document.querySelector('#go').click()");
  await a.wait(12000);
  console.log("asked-name:",String(await a.ev("!!document.querySelector('#nm')")));
  console.log("attempts:",String(await a.ev("JSON.stringify(Object.values(window.__sanaa.db().users).map(u=>[u.name,(u.attempts||[]).map(x=>[x.exam,x.field,!!x.v1])]))")));
  await a.ev("window.__sanaa.sync()");
  await a.wait(4000);
  console.log("after-sync:",String(await a.ev("JSON.stringify(Object.values(window.__sanaa.db().users).map(u=>[u.name,(u.attempts||[]).map(x=>[x.exam,x.field,!!x.v1])]))")));
}).then(()=>process.exit(0)).catch(e=>{console.error("ERR",e.message);process.exit(1)});
