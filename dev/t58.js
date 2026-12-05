const cdp=require("./cdp2.js");
const U="https://801012801012.github.io/sanaa-alathar/index.html";
const TAB = '[data-t="res"]';
cdp(async a=>{
  await a.send("Page.enable");
  await a.go(U+"?x="+Date.now());await a.ev("localStorage.clear()");await a.go(U+"?x="+Date.now());
  await a.wait(1200);
  await a.ev("document.querySelector('#code').value="+JSON.stringify(process.env.PRESCODE)+";document.querySelector('#go').click()");
  await a.wait(15000);
  await a.ev("const d=document.querySelector('[data-go=dash]');if(d)d.click()");
  await a.wait(2000);
  await a.ev("const t=document.querySelector('" + TAB + "');if(t)t.click()");
  await a.wait(2000);
  console.log("res:",String(await a.ev("(document.querySelector('#dbody')||{}).innerText||'NONE'")).slice(0,300).replace(/\n/g," | "));
  await a.shot("/downloads/shots/pres-recovered-live.png");
}).then(()=>process.exit(0)).catch(e=>{console.error("ERR",e.message);process.exit(1)});
