const P="/tmp/sanaa-alathar/dev/cdp2.js";
const U=process.env.SITE;
async function withB(port,fn){process.env.PORT=String(port);delete require.cache[require.resolve(P)];const cdp=require(P);await cdp(fn)}
(async()=>{
 await withB(9333,async b=>{
  await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
  await b.ev(`document.querySelector('#code').value='801012';document.querySelector('#go').click()`);await b.wait(900);
  await b.ev(`document.querySelector('[data-go=dash]').click()`);await b.wait(6000);
  console.log("msg:",String(await b.ev("document.querySelector('#rmsg').innerText")));
  console.log("list:",String(await b.ev("document.querySelector('#rlist').innerText")).replace(/\n/g," // "));
  console.log("db:",String(await b.ev("JSON.stringify(Object.values(window.__sanaa.db().users).map(u=>[u.name,u.attempts.map(a=>[a.field,a.qs.length,(a.missing||[]).length,!!a.partial])]))")));
  await b.ev(`document.querySelector('[data-t=res]').click()`);await b.wait(800);
  console.log("res:",(await b.ev("document.querySelector('#dbody').innerText")).replace(/\n/g," | ").slice(0,300));
  await b.ev(`document.querySelectorAll('details').forEach(d=>d.open=true)`);await b.wait(400);
  await b.shot("/downloads/shots/p2-live-partial.png");
 });
 process.exit(0);
})();
