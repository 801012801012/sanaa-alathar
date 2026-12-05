const P="/tmp/sanaa-alathar/dev/cdp2.js";
const U=process.env.SITE||"http://localhost:8123/index.html";
async function withB(port,fn){process.env.PORT=String(port);delete require.cache[require.resolve(P)];const cdp=require(P);await cdp(fn)}
const nav=t=>`[...document.querySelectorAll('nav button')].find(x=>x.innerText.includes('${t}')).click()`;
(async()=>{
 await withB(9333,async b=>{
  const login=async c=>{await b.ev(`document.querySelector('#code').value='${c}';document.querySelector('#go').click()`);await b.wait(700)};
  await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
  await login('2MZGYA');
  await b.ev(`if(document.querySelector('#nm')){document.querySelector('#nm').value='منة الله رأفت حسن';document.querySelector('#sv').click()}`);await b.wait(300);
  await b.ev(`document.querySelector('[data-go=home]').click()`);await b.wait(250);
  await b.ev(`document.querySelector('[data-f=agri]').click()`);await b.wait(250);await b.ev(`document.querySelector('#st').click()`);await b.wait(400);
  for(let i=0;i<10;i++){await b.ev(`document.querySelectorAll('.opt')[0].click()`);await b.wait(30)}
  for(let i=0;i<5;i++){await b.ev(`document.querySelector('#es').value='الزراعة هي أساس الاقتصاد وأهم مصدر للغذاء في مصر ولازم نهتم بها.';document.querySelector('#nx').click()`);await b.wait(45)}
  await b.ev(`document.querySelector('#hm').click()`);await b.wait(200);
  await b.ev(nav('ملفي'));await b.wait(400);
  await b.shot("/downloads/shots/r1-member-profile.png");
  await b.ev(`document.querySelector('#sendres').click()`);await b.wait(3000);
  console.log("A-send:",String(await b.ev("document.querySelector('#modal').innerText")).replace(/\n/g," | ").slice(0,130));
  await b.shot("/downloads/shots/r2-member-sent.png");
  console.log("A-left-local:",String(await b.ev("JSON.stringify(window.__sanaa.db())")).slice(0,260));
 });
 await withB(9334,async b=>{
  await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
  await b.ev(`document.querySelector('#code').value='801012';document.querySelector('#go').click()`);await b.wait(900);
  await b.ev(`document.querySelector('[data-go=dash]').click()`);await b.wait(3000);
  console.log("B-pull:",String(await b.ev("document.querySelector('#rmsg')&&document.querySelector('#rmsg').innerText")));
  console.log("B-list:",String(await b.ev("document.querySelector('#rlist')&&document.querySelector('#rlist').innerText")).slice(0,150));
  await b.shot("/downloads/shots/r3-president-inbox.png");
  await b.ev(`document.querySelector('[data-t=res]').click()`);await b.wait(500);
  console.log("B-res:",(await b.ev("document.querySelector('#dbody').innerText")).replace(/\n/g," | ").slice(0,170));
  await b.shot("/downloads/shots/r4-president-grading.png");
  await b.ev(`document.querySelector('details').open=true`);await b.wait(250);
  await b.shot("/downloads/shots/r5-president-answers.png");
  await b.ev(`document.querySelector('[data-sv]').click()`);await b.wait(500);
  await b.ev(`document.querySelector('[data-t=set]').click()`);await b.wait(300);
  await b.ev(`document.querySelector('#pb').checked=true;document.querySelector('#svs').click()`);await b.wait(300);
  await b.ev(nav('المتصدرين'));await b.wait(400);
  console.log("B-board:",(await b.ev("document.querySelector('#app').innerText")).replace(/\n/g," | ").slice(0,200));
  await b.shot("/downloads/shots/r6-president-board.png");
 });
})().catch(e=>console.log("FAIL",e.message));
