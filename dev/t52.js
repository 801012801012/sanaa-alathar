const cdp=require("./cdp2.js");
const U="https://801012801012.github.io/sanaa-alathar/index.html";
const CODE=process.env.MCODE;
cdp(async a=>{
  await a.send("Page.enable");
  await a.go(U+"?x="+Date.now());await a.ev("localStorage.clear()");await a.go(U+"?x="+Date.now());
  await a.wait(1200);
  await a.ev("document.querySelector('#code').value="+JSON.stringify(CODE)+";document.querySelector('#go').click()");
  await a.wait(9000);
  console.log("asked-name:",String(await a.ev("!!document.querySelector('#nm')")));
  await a.ev("const p=document.querySelector('[data-go=profile]');if(p)p.click()");
  await a.wait(1200);
  console.log("profile:",String(await a.ev("document.getElementById('app').innerText.slice(0,120).replace(/\\n/g,' | ')")));
  await a.shot("/downloads/shots/newphone-profile.png");
}).then(()=>process.exit(0)).catch(e=>{console.error("ERR",e.message);process.exit(1)});
