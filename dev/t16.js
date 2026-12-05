const P="/tmp/sanaa-alathar/dev/cdp2.js";
const U=process.env.SITE||"http://localhost:8123/index.html";
async function withB(port,fn){process.env.PORT=String(port);delete require.cache[require.resolve(P)];const cdp=require(P);await cdp(fn)}
(async()=>{
 await withB(9334,async b=>{
  await b.go(U);await b.wait(400);
  await b.ev(`document.querySelector('[data-go=dash]').click()`);await b.wait(500);
  await b.ev(`document.querySelector('[data-t=res]').click()`);await b.wait(500);
  console.log("btns:",await b.ev("document.querySelectorAll('[data-sv]').length"));
  console.log("essaySelects:",await b.ev("document.querySelectorAll('[data-g]').length"),"mcq:",await b.ev("document.querySelectorAll('[data-m]').length"));
  const before=await b.ev("JSON.stringify(Object.entries(window.__sanaa.db().users).map(([k,u])=>[k,u.name,u.attempts.map(a=>({g:a.graded,m:a.mcq}))]))");
  console.log("before:",String(before).slice(0,200));
  await b.ev(`document.querySelector('[data-sv]').click()`);await b.wait(600);
  const after=await b.ev("JSON.stringify(Object.entries(window.__sanaa.db().users).map(([k,u])=>[k,u.name,u.attempts.map(a=>({g:a.graded,m:a.mcq,ov:a.mcqOv&&a.mcqOv.length}))]))");
  console.log("after:",String(after).slice(0,260));
  console.log("res-text:",(await b.ev("document.querySelector('#dbody').innerText")).replace(/\n/g," | ").slice(0,120));
 });
})().catch(e=>console.log("FAIL",e.message));
