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
  await b.ev(`document.querySelector('[data-t=set]').click()`);await b.wait(700);
  await b.ev(`document.querySelector('#mt').value='gold';document.querySelector('#aw').click()`);await b.wait(2200);
  await b.ev(`document.querySelector('#mt').value='effort';document.querySelector('#aw').click()`);await b.wait(2200);
  console.log("B-medals:",String(await b.ev("JSON.stringify(Object.values(window.__sanaa.db().users).map(u=>[u.name,u.medals.map(m=>[m.type,!!m.sent])]))")));
  console.log("B-rvrows:",await b.ev("document.querySelectorAll('[data-rv]').length"));
 });
 await withB(9333,async b=>{
  await b.go(U);await b.wait(5000);
  console.log("A1-toast:",String(await b.ev("(document.getElementById('toast')||{}).textContent||'NONE'")));
  console.log("A1-medals:",String(await b.ev("JSON.stringify(Object.values(window.__sanaa.db().users)[0].medals.map(m=>m.type))")));
 });
 await withB(9334,async b=>{
  await b.go(U);await b.wait(1200);
  await b.ev(`document.querySelector('[data-go=dash]').click()`);await b.wait(1500);
  await b.ev(`document.querySelector('[data-t=set]').click()`);await b.wait(800);
  // withdraw the gold medal
  const idx=await b.ev(`(()=>{const u=Object.values(window.__sanaa.db().users).find(u=>u.medals.length);const i=u.medals.findIndex(m=>m.type==='gold');const k=Object.keys(window.__sanaa.db().users).find(k=>window.__sanaa.db().users[k]===u);return k+'|'+i})()`);
  console.log("B-withdraw-target:",idx);
  await b.ev(`document.querySelector('[data-rv="${idx}"]').click()`);await b.wait(3000);
  console.log("B-rvmsg:",String(await b.ev("document.querySelector('#rvm').innerText")));
  console.log("B-after:",String(await b.ev("JSON.stringify(Object.values(window.__sanaa.db().users).map(u=>[u.name,u.medals.map(m=>m.type)]))")));
  await b.shot("/downloads/shots/w1-president-withdraw.png");
 });
 await withB(9333,async b=>{
  await b.go(U);await b.wait(5000);
  console.log("A2-toast:",String(await b.ev("(document.getElementById('toast')||{}).textContent||'NONE'")));
  console.log("A2-medals:",String(await b.ev("JSON.stringify(Object.values(window.__sanaa.db().users)[0].medals.map(m=>m.type))")));
  await b.ev(`[...document.querySelectorAll('nav button')].find(x=>x.innerText.includes('ملفي')).click()`);await b.wait(700);
  await b.shot("/downloads/shots/w2-member-after-withdraw.png");
 });
 process.exit(0);
})();
