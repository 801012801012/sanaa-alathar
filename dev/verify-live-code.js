const cdp=require("./cdp2.js");
const NEW=process.env.PRESCODE;
cdp(async a=>{
  await a.send("Page.enable");
  await a.go("https://801012801012.github.io/sanaa-alathar/index.html?x="+Date.now());
  await a.wait(4000);
  console.log("codes-file:",String(await a.ev("(window.PRESIDENT_HASH||'NONE').slice(0,10)")));
  await a.ev("document.getElementById('code').value='801012';document.getElementById('go').click()");
  await a.wait(1200);
  console.log("old-code:",String(await a.ev("(document.getElementById('err')||{}).textContent||'OPENED'")));
  await a.ev("document.getElementById('code').value="+JSON.stringify(NEW.toLowerCase())+";document.getElementById('go').click()");
  await a.wait(6000);
  console.log("lowercase-new-opened:",String(await a.ev("!document.getElementById('code')")));
}).then(()=>process.exit(0)).catch(e=>{console.error("ERR",e.message);process.exit(1)});
