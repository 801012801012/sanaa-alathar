const cdp=require("./cdp2.js");
const U="https://801012801012.github.io/sanaa-alathar/index.html";
cdp(async a=>{
  await a.send("Page.enable");
  await a.go(U+"?x="+Date.now());await a.ev("localStorage.clear()");await a.go(U+"?x="+Date.now());
  await a.wait(1200);
  await a.ev("document.querySelector('#code').value="+JSON.stringify(process.env.PRESCODE)+";document.querySelector('#go').click()");
  await a.wait(15000);
  console.log("users:",String(await a.ev("JSON.stringify(Object.values(window.__sanaa.db().users).map(u=>[u.name,(u.attempts||[]).map(x=>[x.exam,(x.qs||[]).length])]))")));
  await a.ev("const d=document.querySelector('[data-go=dash]');if(d)d.click()");
  await a.wait(1500);
  await a.ev("const rr=document.querySelector(String.fromCharCode(91)+String.fromCharCode(100)+String.fromCharCode(97)+String.fromCharCode(116)+String.fromCharCode(97)+String.fromCharCode(45)+String.fromCharCode(116)+String.fromCharCode(61)+String.fromCharCode(114)+String.fromCharCode(101)+String.fromCharCode(115)+String.fromCharCode(93));if(rr)rr.click()");
  await a.wait(1500);
  console.log("res:",String(await a.ev("(document.querySelector('#dbody')||{}).innerText||'NONE'")).slice(0,260).replace(/\n/g," | "));
  await a.shot("/downloads/shots/pres-recovered-live.png");
}).then(()=>process.exit(0)).catch(e=>{console.error("ERR",e.message);process.exit(1)});
