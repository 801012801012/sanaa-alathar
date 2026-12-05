const P="/tmp/sanaa-alathar/dev/cdp2.js";process.env.PORT="9338";const cdp=require(P);
const U="https://801012801012.github.io/sanaa-alathar/";
cdp(async b=>{
  await b.send("Page.enable");
  await b.go(U);await b.ev("localStorage.clear()");await b.wait(500);
  await b.go(U);await b.wait(1500);
  console.log("src:",String(await b.ev("document.querySelector('script[src*=\"app.js\"]').src")));
  await b.ev("document.querySelector('#code').value="+JSON.stringify(process.env.PRESCODE)+";document.querySelector('#go').click()");
  await b.wait(12000);
  console.log("users:",String(await b.ev("JSON.stringify(Object.values(window.__sanaa.db().users).map(u=>[u.name,(u.attempts||[]).length]))")));
  console.log("sync:",String(await b.ev("(async()=>{try{return JSON.stringify(await window.__sanaa.sync())}catch(e){return 'ERR:'+e.message}})()")));
  console.log("users2:",String(await b.ev("JSON.stringify(Object.values(window.__sanaa.db().users).map(u=>[u.name,(u.attempts||[]).length]))")));
  await b.ev("window.__sanaa.dsh()");await b.wait(1500);
  await b.ev("(()=>{try{[...document.querySelectorAll('#app button')].filter(x=>x.dataset&&x.dataset.t==='res')[0].click();return 1}catch(e){return 0}})()");
  await b.wait(1500);
  console.log("RES:",String(await b.ev("(document.querySelector('#dbody')||{}).innerText||''")).slice(0,300).replace(/\n+/g," | "));
  await b.shot("/downloads/shots/fresh-president-live.png");
}).catch(e=>{console.error("ERR",e.message);process.exit(1)});
