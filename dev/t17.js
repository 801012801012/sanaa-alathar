const P="/tmp/sanaa-alathar/dev/cdp2.js";
const U=process.env.SITE||"http://localhost:8123/index.html";
async function withB(port,fn){process.env.PORT=String(port);delete require.cache[require.resolve(P)];const cdp=require(P);await cdp(fn)}
const nav=t=>`[...document.querySelectorAll('nav button')].find(x=>x.innerText.includes('${t}')).click()`;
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
  // simulate a phone that took the exam BEFORE ids were stored
  await b.ev(`(()=>{const d=window.__sanaa.db();const u=Object.values(d.users)[0];u.attempts.forEach(a=>(a.qs||[]).forEach(q=>{delete q.id}));localStorage.setItem('sanaa_db_v1',JSON.stringify(d))})()`);
  await take(b,'clean');
  console.log("A-mcq:",String(await b.ev("JSON.stringify(Object.values(window.__sanaa.db().users)[0].attempts.map(a=>[a.field,a.mcq,a.qs.length,a.qs[0].id===undefined?'noid':'hasid']))")));
  await b.ev(nav('ملفي'));await b.wait(400);
  await b.shot("/downloads/shots/s1-member-profile.png");
  await b.ev(`document.querySelector('#sendres').click()`);await b.wait(3500);
  console.log("A-send:",String(await b.ev("document.querySelector('#modal').innerText")).replace(/\n/g," | ").slice(0,110));
  await b.shot("/downloads/shots/s2-member-sent.png");
  console.log("A-after:",String(await b.ev("JSON.stringify(Object.values(window.__sanaa.db().users)[0].attempts)")).slice(0,180));
 });
 await withB(9334,async b=>{
  await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
  await b.ev(`document.querySelector('#code').value='801012';document.querySelector('#go').click()`);await b.wait(900);
  await b.ev(`document.querySelector('[data-go=dash]').click()`);await b.wait(3500);
  console.log("B-pull:",String(await b.ev("document.querySelector('#rmsg').innerText")));
  await b.shot("/downloads/shots/s3-president-inbox.png");
  await b.ev(`document.querySelector('[data-t=res]').click()`);await b.wait(500);
  console.log("B-res:",(await b.ev("document.querySelector('#dbody').innerText")).replace(/\n/g," | ").slice(0,240));
  await b.ev(`document.querySelectorAll('details').forEach(d=>d.open=true)`);await b.wait(250);
  await b.shot("/downloads/shots/s4-president-answers.png");
  console.log("B-any-placeholder:",await b.ev("document.querySelector('#dbody').innerText.includes('غير موجود في البنك')"));
  console.log("B-mcqov:",String(await b.ev("JSON.stringify(Object.values(window.__sanaa.db().users).map(u=>u.attempts.map(a=>[a.field,a.mcq,(a.mcqOv||[]).filter(Boolean).length])))")));
  await b.ev(`document.querySelectorAll('[data-sv]').forEach(x=>x.click())`);await b.wait(600);
  await b.ev(`document.querySelector('[data-t=set]').click()`);await b.wait(300);
  await b.ev(`document.querySelector('#pb').checked=true;document.querySelector('#svs').click()`);await b.wait(300);
  await b.ev(nav('المتصدرين'));await b.wait(400);
  await b.ev(`document.querySelector('#bf').value='agri';document.querySelector('#bf').dispatchEvent(new Event('change'))`);await b.wait(400);
  console.log("B-board-agri:",(await b.ev("document.querySelector('#app').innerText")).replace(/\n/g," | ").slice(0,200));
  await b.shot("/downloads/shots/s5-president-board.png");
 });
})().catch(e=>console.log("FAIL",e.message));
