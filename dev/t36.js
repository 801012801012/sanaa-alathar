const P="/tmp/sanaa-alathar/dev/cdp2.js";
const U=process.env.SITE;
async function withB(port,fn){process.env.PORT=String(port);delete require.cache[require.resolve(P)];const cdp=require(P);await cdp(fn)}
const take=async(b,f)=>{await b.ev(`document.querySelector('[data-f=${f}]').click()`);await b.wait(250);await b.ev(`document.querySelector('#st').click()`);await b.wait(400);
 for(let i=0;i<10;i++){await b.ev(`document.querySelectorAll('.opt')[${i%4}].click()`);await b.wait(30)}
 for(let i=0;i<5;i++){await b.ev(`document.querySelector('#es').value='الزراعة والبيئة أساس الحياة وأهم مصدر للغذاء والهواء النظيف في مصر.';document.querySelector('#nx').click()`);await b.wait(45)}};
(async()=>{
 await withB(9333,async b=>{
  await b.send("Page.enable");
  await b.send("Page.addScriptToEvaluateOnNewDocument",{source:`window.__off=(localStorage.getItem('__off')==='1');const of_=window.fetch;window.fetch=function(u,o){if(window.__off&&o&&o.method==='POST')return Promise.reject(new Error('offline'));return of_.apply(this,arguments)};`});
  await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
  await b.ev(`document.querySelector('#code').value='2MZGYA';document.querySelector('#go').click()`);await b.wait(700);
  await b.ev(`if(document.querySelector('#nm')){document.querySelector('#nm').value='منة الله رأفت حسن';document.querySelector('#sv').click()}`);await b.wait(300);
  await b.ev(`localStorage.setItem('__off','1')`);await b.go(U);await b.wait(800);
  await b.ev(`document.querySelector('[data-go=home]').click()`);await b.wait(250);
  await take(b,'agri');
  await b.wait(5000);
  console.log("OFF-snt:",String(await b.ev("(document.getElementById('snt')||{}).textContent||'NONE'")));
  console.log("OFF-state:",String(await b.ev("JSON.stringify(Object.values(window.__sanaa.db().users)[0].attempts.map(a=>[!!a.sent,(a.qs||[]).length]))")));
  await b.shot("/downloads/shots/s2-offline-submit.png");
  await b.ev(`localStorage.setItem('__off','0')`);await b.go(U);await b.wait(5000);
  console.log("BACK-state:",String(await b.ev("JSON.stringify(Object.values(window.__sanaa.db().users)[0].attempts.map(a=>[!!a.sent,(a.qs||[]).length]))")));
  console.log("BACK-toast:",String(await b.ev("(document.getElementById('toast')||{}).textContent||'NONE'")));
 });
 process.exit(0);
})();
