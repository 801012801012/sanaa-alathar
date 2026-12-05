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
  await b.go(U);await b.wait(4000);
  console.log("A-sent:",String(await b.ev("JSON.stringify(Object.values(window.__sanaa.db().users)[0].attempts.map(a=>[!!a.sent]))")));
 });
 await withB(9334,async b=>{
  await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
  await b.ev(`document.querySelector('#code').value='801012';document.querySelector('#go').click()`);await b.wait(900);
  await b.ev(`document.querySelector('[data-go=dash]').click()`);await b.wait(4500);
  console.log("B-pull:",String(await b.ev("document.querySelector('#rmsg').innerText")));
  await b.ev(`document.querySelector('[data-t=set]').click()`);await b.wait(700);
  await b.ev(`document.querySelector('#mt').value='gold';document.querySelector('#aw').click()`);await b.wait(2500);
  console.log("B-aw1:",String(await b.ev("document.querySelector('#awm').innerText")));
  await b.ev(`document.querySelector('#mt').value='effort';document.querySelector('#aw').click()`);await b.wait(2500);
  console.log("B-aw2:",String(await b.ev("document.querySelector('#awm').innerText")));
  console.log("B-medals:",String(await b.ev("JSON.stringify(Object.values(window.__sanaa.db().users).map(u=>[u.name,u.medals.map(m=>[m.type,!!m.sent])]))")));
  await b.ev(`document.querySelector('[data-t=rel]').click()`);await b.wait(400);
  await b.ev(`document.querySelector('#rpull').click()`);await b.wait(3500);
  console.log("B-inbox:",String(await b.ev("document.querySelector('#rmsg').innerText")));
 });
 await withB(9333,async b=>{
  await b.go(U);await b.wait(5000);
  console.log("A-toast:",String(await b.ev("(document.getElementById('toast')||{}).textContent||'NONE'")));
  console.log("A-medals:",String(await b.ev("JSON.stringify(Object.values(window.__sanaa.db().users)[0].medals.map(m=>[m.type,m.field,!!m.relayId]))")));
  await b.ev(`[...document.querySelectorAll('nav button')].find(x=>x.innerText.includes('ملفي')).click()`);await b.wait(700);
  await b.shot("/downloads/shots/m1-member-medals.png");
  // second open: no duplicates
  await b.go(U);await b.wait(5000);
  console.log("A-medals2:",String(await b.ev("JSON.stringify(Object.values(window.__sanaa.db().users)[0].medals.map(m=>m.type))")));
 });
 process.exit(0);
})();
