const P="/tmp/sanaa-alathar/dev/cdp2.js";
const U=process.env.SITE||"http://localhost:8123/index.html";
async function withB(port,fn){process.env.PORT=String(port);delete require.cache[require.resolve(P)];const cdp=require(P);await cdp(fn)}
const nav=t=>`[...document.querySelectorAll('nav button')].find(x=>x.innerText.includes('${t}')).click()`;
(async()=>{
 await withB(9334,async b=>{
  await b.go(U);await b.wait(500);
  console.log("page:",(await b.ev("document.querySelector('#app').innerText")).replace(/\n/g," | ").slice(0,60));
  await b.ev(`document.querySelector('[data-go=dash]')?document.querySelector('[data-go=dash]').click():0`);await b.wait(400);
  await b.ev(`document.querySelector('[data-t=res]')?document.querySelector('[data-t=res]').click():0`);await b.wait(500);
  console.log("res-after-grade:",(await b.ev("document.querySelector('#dbody').innerText")).replace(/\n/g," | ").slice(0,180));
  await b.ev(nav('المتصدرين'));await b.wait(400);
  await b.ev(`document.querySelector('#bf').value='agri';document.querySelector('#bf').dispatchEvent(new Event('change'))`);await b.wait(400);
  console.log("board-agri:",(await b.ev("document.querySelector('#app').innerText")).replace(/\n/g," | ").slice(0,220));
  await b.shot("/downloads/shots/r6-president-board.png");
 });
})().catch(e=>console.log("FAIL",e.message));
