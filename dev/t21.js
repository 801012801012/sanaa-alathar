const P="/tmp/sanaa-alathar/dev/cdp2.js";
const U=process.env.SITE;
async function withB(port,fn){process.env.PORT=String(port);delete require.cache[require.resolve(P)];const cdp=require(P);await cdp(fn)}
const take=async(b,f)=>{await b.ev(`document.querySelector('[data-f=${f}]').click()`);await b.wait(250);await b.ev(`document.querySelector('#st').click()`);await b.wait(400);
 for(let i=0;i<10;i++){await b.ev(`document.querySelectorAll('.opt')[${i%4}].click()`);await b.wait(30)}
 for(let i=0;i<5;i++){await b.ev(`document.querySelector('#es').value='الزراعة والبيئة أساس الحياة وأهم مصدر للغذاء والهواء النظيف في مصر.';document.querySelector('#nx').click()`);await b.wait(45)}
 await b.ev(`document.querySelector('#hm').click()`);await b.wait(200)};
(async()=>{
 await withB(9333,async b=>{
  await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
  await b.ev(`document.querySelector('#code').value='2MZGYA';document.querySelector('#go').click()`);await b.wait(700);
  await b.ev(`if(document.querySelector('#nm')){document.querySelector('#nm').value='منة الله رأفت حسن';document.querySelector('#sv').click()}`);await b.wait(300);
  await b.ev(`document.querySelector('[data-go=home]').click()`);await b.wait(250);
  await take(b,'agri');
  await b.go(U);await b.wait(3500);
  console.log("A-sent:",String(await b.ev("JSON.stringify(Object.values(window.__sanaa.db().users)[0].attempts.map(a=>[!!a.sent,(a.qs||[]).length]))")));
 });
 await withB(9334,async b=>{
  await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
  await b.ev(`document.querySelector('#code').value='801012';document.querySelector('#go').click()`);await b.wait(900);
  await b.ev(`document.querySelector('[data-go=dash]').click()`);await b.wait(4000);
  console.log("B-pull:",String(await b.ev("document.querySelector('#rmsg').innerText")));
  await b.ev(`document.querySelector('[data-t=res]').click()`);await b.wait(600);
  console.log("opts:",String(await b.ev("JSON.stringify([...document.querySelectorAll('[data-g]')[0].options].map(o=>o.value))")));
  console.log("essay-selects:",await b.ev("document.querySelectorAll('[data-g]').length"));
  await b.ev(`document.querySelectorAll('[data-g]').forEach((s,i)=>{s.value=['0.5','1.5','2','0.5','0'][i]})`);
  await b.ev(`document.querySelector('[data-sv]').click()`);await b.wait(800);
  console.log("saved-graded:",String(await b.ev("JSON.stringify(Object.values(window.__sanaa.db().users).map(u=>u.attempts.map(a=>a.graded)))")));
  console.log("header:",(await b.ev("document.querySelector('#dbody').innerText")).replace(/\n/g," | ").slice(0,140));
  // re-render and check preselection survives
  await b.ev(`document.querySelector('[data-t=res]').click()`);await b.wait(600);
  console.log("persisted:",String(await b.ev("JSON.stringify([...document.querySelectorAll('[data-g]')].map(s=>s.value))")));
  await b.ev(`document.querySelector('[data-t=set]').click()`);await b.wait(400);
  await b.ev(`document.querySelector('#pb').checked=true;document.querySelector('#svs').click()`);await b.wait(900);
  await b.ev(`[...document.querySelectorAll('nav button')].find(x=>x.innerText.includes('المتصدرين')).click()`);await b.wait(900);
  console.log("board-general:",(await b.ev("document.body.innerText")).replace(/\n/g," | ").slice(0,160));
  await b.ev(`(()=>{const s=document.querySelector('#bf');s.value='agri';s.dispatchEvent(new Event('change'))})()`);await b.wait(900);
  console.log("board-agri:",(await b.ev("document.body.innerText")).replace(/\n/g," | ").slice(0,140));
  await b.shot("/downloads/shots/h1-half-grading.png");
  await b.ev(`document.querySelector('[data-go=dash]').click()`);await b.wait(600);
  await b.ev(`document.querySelector('[data-t=res]').click()`);await b.wait(600);
  await b.ev(`document.querySelectorAll('details').forEach(d=>d.open=true)`);await b.wait(300);
  await b.shot("/downloads/shots/h2-half-select.png");
 });
 process.exit(0);
})();
