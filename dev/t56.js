const cdp=require("./cdp2.js");
const U=process.env.SITE;
cdp(async a=>{
  await a.send("Page.enable");
  await a.go(U+"?x="+Date.now());await a.ev("localStorage.clear()");await a.go(U+"?x="+Date.now());
  await a.wait(1200);
  await a.ev("document.querySelector('#code').value="+JSON.stringify(process.env.PRESCODE)+";document.querySelector('#go').click()");
  await a.wait(14000);
  console.log("dbg:",String(await a.ev("JSON.stringify({mp:window.__mp||null,n:window.__mpn||0,ok:window.__mpok||0,bad:window.__mpbad||null,name:window.__mpname||null})")));
  console.log("users:",String(await a.ev("JSON.stringify(Object.values(window.__sanaa.db().users).map(u=>[u.name,(u.attempts||[]).map(x=>[x.exam,(x.qs||[]).length,x.partial?'partial':''])]))")));
  await a.ev("const d=document.querySelector('[data-go=dash]');if(d)d.click()");
  await a.wait(1500);
  console.log("res-tab:",String(await a.ev("(document.querySelector('#dbody')||{}).innerText||'NONE'")).slice(0,220).replace(/\n/g," | "));
  await a.shot("/downloads/shots/pres-migrated.png");
}).then(()=>process.exit(0)).catch(e=>{console.error("ERR",e.message);process.exit(1)});
