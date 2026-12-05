const P="/tmp/sanaa-alathar/dev/cdp2.js";
const U=process.env.SITE;
async function withB(port,fn){process.env.PORT=String(port);delete require.cache[require.resolve(P)];const cdp=require(P);await cdp(fn)}
const take=async(b,f)=>{await b.ev(`document.querySelector('[data-f=${f}]').click()`);await b.wait(250);await b.ev(`document.querySelector('#st').click()`);await b.wait(400);
 for(let i=0;i<10;i++){await b.ev(`document.querySelectorAll('.opt')[${i%4}].click()`);await b.wait(30)}
 for(let i=0;i<5;i++){await b.ev(`document.querySelector('#es').value='الزراعة والبيئة أساس الحياة وأهم مصدر للغذاء والهواء النظيف في مصر.';document.querySelector('#nx').click()`);await b.wait(45)}
 await b.ev(`document.querySelector('#hm').click()`);await b.wait(200)};
const INJECT=`window.__drop=(localStorage.getItem('__nodrop')==='1')?0:1;window.__posts=0;
    const of_=window.fetch;
    window.fetch=function(u,o){
      if(window.__drop&&o&&o.method==='POST'){window.__posts++;if(window.__posts>=4)return Promise.resolve(new Response('x',{status:500}))}
      return of_.apply(this,arguments)};`;
(async()=>{
 await withB(9333,async b=>{
  await b.send("Page.enable");await b.send("Page.addScriptToEvaluateOnNewDocument",{source:INJECT});
  await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
  await b.ev(`document.querySelector('#code').value='2MZGYA';document.querySelector('#go').click()`);await b.wait(700);
  await b.ev(`if(document.querySelector('#nm')){document.querySelector('#nm').value='منة الله رأفت حسن';document.querySelector('#sv').click()}`);await b.wait(300);
  await b.ev(`document.querySelector('[data-go=home]').click()`);await b.wait(250);
  await take(b,'agri');
  await b.ev(`(()=>{const d=window.__sanaa.db();Object.values(d.users)[0].attempts.forEach(a=>(a.qs||[]).forEach(q=>{delete q.id}));localStorage.setItem('sanaa_db_v1',JSON.stringify(d))})()`);
  await b.go(U);await b.wait(6000);
  console.log("A-posts:",await b.ev("window.__posts"));
  console.log("A-state:",String(await b.ev("JSON.stringify(Object.values(window.__sanaa.db().users)[0].attempts.map(a=>[!!a.sent,(a.qs||[]).length]))")));
 });
 await withB(9334,async b=>{
  await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
  await b.ev(`document.querySelector('#code').value='801012';document.querySelector('#go').click()`);await b.wait(900);
  await b.ev(`document.querySelector('[data-go=dash]').click()`);await b.wait(4500);
  console.log("B1-msg:",String(await b.ev("document.querySelector('#rmsg').innerText")));
  console.log("B1-list:",String(await b.ev("document.querySelector('#rlist').innerText")).replace(/\n/g," // "));
  await b.ev(`document.querySelector('[data-t=res]').click()`);await b.wait(700);
  console.log("B1-res:",(await b.ev("document.querySelector('#dbody').innerText")).replace(/\n/g," | ").slice(0,230));
  console.log("B1-q:",String(await b.ev("JSON.stringify(Object.values(window.__sanaa.db().users).map(u=>u.attempts.map(a=>[a.qs.length,(a.missing||[]).length,!!a.partial])))")));
  await b.ev(`document.querySelectorAll('details').forEach(d=>d.open=true)`);await b.wait(400);
  await b.shot("/downloads/shots/p1-partial-grading.png");
 });
 await withB(9333,async b=>{
  await b.send("Page.enable");await b.send("Page.addScriptToEvaluateOnNewDocument",{source:INJECT});
  await b.go(U);await b.wait(600);
  await b.ev(`localStorage.setItem('__nodrop','1')`);
  await b.go(U);await b.wait(7000);
  console.log("A2-posts:",await b.ev("window.__posts"));
  console.log("A2-state:",String(await b.ev("JSON.stringify(Object.values(window.__sanaa.db().users)[0].attempts.map(a=>[!!a.sent,(a.qs||[]).length]))")));
 });
 await withB(9334,async b=>{
  await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
  await b.ev(`document.querySelector('#code').value='801012';document.querySelector('#go').click()`);await b.wait(900);
  await b.ev(`document.querySelector('[data-go=dash]').click()`);await b.wait(5000);
  console.log("B2-msg:",String(await b.ev("document.querySelector('#rmsg').innerText")));
  console.log("B2-q:",String(await b.ev("JSON.stringify(Object.values(window.__sanaa.db().users).map(u=>u.attempts.map(a=>[a.qs.length,(a.missing||[]).length,!!a.partial])))")));
  console.log("B2-attempts:",String(await b.ev("JSON.stringify(Object.values(window.__sanaa.db().users).map(u=>u.attempts.length))")));
  await b.ev(`document.querySelector('[data-t=res]').click()`);await b.wait(700);
  console.log("B2-res:",(await b.ev("document.querySelector('#dbody').innerText")).replace(/\n/g," | ").slice(0,180));
 });
 process.exit(0);
})();
