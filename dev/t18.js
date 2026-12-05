const P="/tmp/sanaa-alathar/dev/cdp2.js";
const U=process.env.SITE||"http://localhost:8123/index.html";
const TOPIC=process.env.TOPIC||"sanaa-local-test-1";
async function withB(port,fn){process.env.PORT=String(port);delete require.cache[require.resolve(P)];const cdp=require(P);await cdp(fn)}
const nav=t=>`[...document.querySelectorAll('nav button')].find(x=>x.innerText.includes('${t}')).click()`;
const take=async(b,f)=>{await b.ev(`document.querySelector('[data-f=${f}]').click()`);await b.wait(250);await b.ev(`document.querySelector('#st').click()`);await b.wait(400);
 for(let i=0;i<10;i++){await b.ev(`document.querySelectorAll('.opt')[${i%4}].click()`);await b.wait(30)}
 for(let i=0;i<5;i++){await b.ev(`document.querySelector('#es').value='الزراعة والبيئة أساس الحياة وأهم مصدر للغذاء والهواء النظيف في مصر.';document.querySelector('#nx').click()`);await b.wait(45)}
 await b.ev(`document.querySelector('#hm').click()`);await b.wait(200)};
(async()=>{
 await withB(9333,async b=>{
  await b.send("Page.addScriptToEvaluateOnNewDocument",{source:`window.__SANAA_RELAY_TOPIC=${JSON.stringify(TOPIC)}`});
  await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
  await b.ev(`document.querySelector('#code').value='2MZGYA';document.querySelector('#go').click()`);await b.wait(700);
  await b.ev(`if(document.querySelector('#nm')){document.querySelector('#nm').value='منة الله رأفت حسن';document.querySelector('#sv').click()}`);await b.wait(300);
  await b.ev(`document.querySelector('[data-go=home]').click()`);await b.wait(250);
  await take(b,'agri');
  await b.ev(`(()=>{const d=window.__sanaa.db();Object.values(d.users)[0].attempts.forEach(a=>(a.qs||[]).forEach(q=>{delete q.id}));localStorage.setItem('sanaa_db_v1',JSON.stringify(d))})()`);
  await take(b,'clean');
  console.log("A-records:",String(await b.ev("JSON.stringify(Object.values(window.__sanaa.db().users)[0].attempts.map(a=>[a.field,a.mcq,a.qs[0].id===undefined?'noid':'hasid']))")));
  await b.ev(nav('ملفي'));await b.wait(400);
  await b.shot("/downloads/shots/s1-member-profile.png");
  await b.ev(`document.querySelector('#sendres').click()`);await b.wait(3500);
  console.log("A-send:",String(await b.ev("document.querySelector('#modal').innerText")).replace(/\n/g," | ").slice(0,110));
  await b.shot("/downloads/shots/s2-member-sent.png");
 });
 await withB(9334,async b=>{
  await b.send("Page.addScriptToEvaluateOnNewDocument",{source:`window.__SANAA_RELAY_TOPIC=${JSON.stringify(TOPIC)}`});
  await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
  await b.ev(`document.querySelector('#code').value='801012';document.querySelector('#go').click()`);await b.wait(900);
  await b.ev(`document.querySelector('[data-go=dash]').click()`);await b.wait(3500);
  console.log("B-pull:",String(await b.ev("document.querySelector('#rmsg').innerText")));
  console.log("DIAG:",String(await b.ev(`(async()=>{const t=window.__sanaa.topic;const raw=await fetch('https://ntfy.sh/'+t+'/json?poll=1&since=all').then(r=>r.text());const ls=raw.trim().split('\\n').filter(Boolean).map(l=>JSON.parse(l)).filter(d=>d.event==='message');const out=[];for(const m of ls){let ok=false;try{ok=!!(await window.__sanaa.dec(m.message))}catch(e){}out.push([m.id,m.message.length,ok])}return t+' :: '+JSON.stringify(out)})()`)));
  await b.shot("/downloads/shots/s3-president-inbox.png");
  await b.ev(`document.querySelector('[data-t=res]').click()`);await b.wait(500);
  console.log("B-res:",(await b.ev("document.querySelector('#dbody').innerText")).replace(/\n/g," | ").slice(0,230));
  console.log("B-placeholder:",await b.ev("document.querySelector('#dbody').innerText.includes('غير موجود في البنك')"));
  console.log("B-scores:",String(await b.ev("JSON.stringify(Object.values(window.__sanaa.db().users).map(u=>u.attempts.map(a=>[a.field,a.mcq,(a.mcqOv||[]).filter(Boolean).length])))")));
  await b.ev(`document.querySelectorAll('details').forEach(d=>d.open=true)`);await b.wait(250);
  await b.shot("/downloads/shots/s4-president-answers.png");
  await b.ev(`document.querySelectorAll('[data-sv]').forEach(x=>x.click())`);await b.wait(600);
  console.log("B-graded:",(await b.ev("document.querySelector('#dbody').innerText")).replace(/\n/g," | ").slice(0,140));
  await b.ev(`document.querySelector('[data-t=set]').click()`);await b.wait(300);
  await b.ev(`document.querySelector('#pb').checked=true;document.querySelector('#svs').click()`);await b.wait(300);
  await b.ev(nav('المتصدرين'));await b.wait(400);
  await b.ev(`document.querySelector('#bf').value='agri';document.querySelector('#bf').dispatchEvent(new Event('change'))`);await b.wait(400);
  console.log("B-board:",(await b.ev("document.querySelector('#app').innerText")).replace(/\n/g," | ").slice(0,190));
  await b.shot("/downloads/shots/s5-president-board.png");
 });
})().catch(e=>console.log("FAIL",e.message));
