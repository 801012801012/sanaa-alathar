const P="/tmp/sanaa-alathar/dev/cdp2.js";
const U=process.env.SITE;
async function withB(port,fn){process.env.PORT=String(port);delete require.cache[require.resolve(P)];const cdp=require(P);await cdp(fn)}
(async()=>{
 await withB(9333,async b=>{
  await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
  await b.ev(`document.querySelector('#code').value='801012';document.querySelector('#go').click()`);await b.wait(900);
  await b.ev(`document.querySelector('[data-go=dash]').click()`);await b.wait(4000);
  console.log("topic:",String(await b.ev("window.__sanaa.topic")));
  console.log("rmsg:",String(await b.ev("document.querySelector('#rmsg').innerText")));
  console.log("rlist:",String(await b.ev("document.querySelector('#rlist').innerText")));
 });
 process.exit(0);
})();
