const cdp=require("./cdp2.js");
const CODE=process.env.MCODE;
cdp(async a=>{
  await a.send("Page.enable");
  await a.go("https://801012801012.github.io/sanaa-alathar/index.html?x="+Date.now());
  await a.ev("localStorage.clear()");
  await a.go("https://801012801012.github.io/sanaa-alathar/index.html?x="+Date.now());
  await a.wait(3500);
  console.log("banner:",String(await a.ev("!!document.getElementById('maint')")));
  console.log("login-input:",String(await a.ev("!!document.getElementById('code')")));
  await a.shot("/downloads/shots/live-v2-login.png");
  await a.ev("document.getElementById('code').value="+JSON.stringify(CODE)+";document.getElementById('go').click()");
  await a.wait(3000);
  await a.ev("if(document.querySelector('#nm')){document.querySelector('#nm').value='منة الله رأفت حسن';document.querySelector('#sv').click()}");
  await a.wait(6000);
  console.log("menu:",String(await a.ev("document.getElementById('app').innerText.slice(0,60).replace(/\\n/g,' | ')")));
  console.log("tappable:",String(await a.ev("(e=>e?e.tagName+'#'+(e.id||''):'none')(document.elementFromPoint(innerWidth/2,innerHeight/2))")));
  await a.shot("/downloads/shots/live-v2-menu.png");
}).then(()=>process.exit(0)).catch(e=>{console.error("ERR",e.message);process.exit(1)});
