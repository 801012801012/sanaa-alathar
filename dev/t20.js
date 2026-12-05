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
  console.log("A-before-reload:",String(await b.ev("JSON.stringify(Object.values(window.__sanaa.db().users)[0].attempts.map(a=>[a.field,!!a.sent,(a.qs||[]).length]))")));
  await b.go(U);await b.wait(4000);
  console.log("A-toast:",String(await b.ev("(document.getElementById('toast')||{}).textContent||'NONE'")));
  console.log("A-after-reload:",String(await b.ev("JSON.stringify(Object.values(window.__sanaa.db().users)[0].attempts.map(a=>[a.field,!!a.sent,(a.qs||[]).length]))")));
  await b.shot("/downloads/shots/r1-auto-sent.png");
 });
 await withB(9334,async b=>{
  await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
  await b.ev(`document.querySelector('#code').value='801012';document.querySelector('#go').click()`);await b.wait(900);
  await b.ev(`document.querySelector('[data-go=dash]').click()`);await b.wait(4500);
  console.log("B-pull:",String(await b.ev("document.querySelector('#rmsg').innerText")));
  console.log("B-list:",String(await b.ev("document.querySelector('#rlist').innerText")));
  await b.shot("/downloads/shots/r2-president-inbox.png");
  await b.ev(`document.querySelector('[data-t=res]').click()`);await b.wait(600);
  console.log("B-res:",(await b.ev("document.querySelector('#dbody').innerText")).replace(/\n/g," | ").slice(0,180));
  console.log("B-ph:",await b.ev("document.querySelector('#dbody').innerText.includes('غير موجود في البنك')"));
  await b.ev(`document.querySelectorAll('[data-sv]').forEach(x=>x.click())`);await b.wait(800);
  await b.ev(`document.querySelector('[data-t=set]').click()`);await b.wait(400);
  await b.ev(`[...document.querySelectorAll('#dbody button')].filter(x=>x.innerText.includes('نشر')).forEach(x=>x.click())`);await b.wait(700);
  await b.ev(`document.querySelector('[data-go=board]').click()`);await b.wait(800);
  console.log("B-board:",(await b.ev("document.body.innerText")).replace(/\n/g," | ").slice(0,190));
  await b.shot("/downloads/shots/r3-board.png");
 });
 process.exit(0);
})();
