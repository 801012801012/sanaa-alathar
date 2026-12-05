const cdp=require("/tmp/sanaa-alathar/dev/cdp2.js");
cdp(async b=>{
  await b.send("Page.enable");
  await b.go(process.env.U);
  await b.wait(3000);
  console.log("MAINT el:", await b.ev("!!document.getElementById('maint')"));
  console.log("MAINT val:", String(await b.ev("(typeof MAINT!=='undefined')?MAINT.slice(0,20):'undefined'")).slice(0,40));
  console.log("BODY:",String(await b.ev("document.body.innerText")).slice(0,120).replace(/\n+/g," | "));
  console.log("SCRIPTS:", await b.ev("[...document.scripts].map(s=>s.src||'inline').join(' , ')"));
  console.log("ERRS:", await b.ev("window.__err||''"));
  await b.shot(process.env.SHOT+"-dbg.png");
}).catch(e=>{console.error("ERR",e.message);process.exit(1)});
