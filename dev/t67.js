const P="/tmp/sanaa-alathar/dev/cdp2.js";process.env.PORT="9333";const cdp=require(P);
const U="https://801012801012.github.io/sanaa-alathar/";
cdp(async b=>{
  await b.send("Page.enable");
  await b.go(U);await b.ev("localStorage.clear()");await b.wait(400);
  await b.ev("document.querySelector('#code').value="+JSON.stringify(process.env.PRESCODE)+";document.querySelector('#go').click()");
  await b.wait(6000);
  console.log("nav:",String(await b.ev("JSON.stringify([...document.querySelectorAll('#nav button')].map(x=>x.textContent))")));
  console.log("err:",String(await b.ev("(document.querySelector('#err')||{}).textContent||''")));
  console.log("app:",String(await b.ev("(document.querySelector('#app')||{}).innerText||''")).slice(0,200).replace(/\n+/g," | "));
}).catch(e=>{console.error("ERR",e.message);process.exit(1)});
