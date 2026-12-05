const P="/tmp/sanaa-alathar/dev/cdp2.js";process.env.PORT="9337";const cdp=require(P);
const U=process.env.SITEU||"http://localhost:8123/";
cdp(async b=>{
  await b.send("Page.enable");
  await b.go(U);await b.ev("localStorage.clear()");await b.wait(500);
  await b.go(U);await b.wait(1500);
  await b.ev("document.querySelector('#code').value="+JSON.stringify(process.env.PRESCODE)+";document.querySelector('#go').click()");
  await b.wait(7000);
  await b.ev("const nb=[...document.querySelectorAll('#nav button')].find(x=>x.textContent.indexOf('الإعدادات')>=0);if(nb)nb.click()");
  await b.wait(2000);
  console.log("verNow:",String(await b.ev("(document.querySelector('#verNow')||{}).textContent||''")));
  await b.ev("const c=document.querySelector('#verChk');if(c)c.click()");
  await b.wait(2500);
  console.log("verMsg:",String(await b.ev("(document.querySelector('#verMsg')||{}).textContent||''")));
  await b.shot(process.env.SHOT||"/downloads/shots/version-card-local.png");
}).catch(e=>{console.error("ERR",e.message);process.exit(1)});
