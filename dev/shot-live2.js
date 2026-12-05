const cdp=require("./cdp2.js");
cdp(async a=>{
  await a.send("Page.enable");
  await a.go("https://801012801012.github.io/sanaa-alathar/index.html?x="+Date.now());
  await a.wait(5000);
  console.log("maint:",String(await a.ev("!!document.getElementById('maint')")));
  console.log("rect:",String(await a.ev("(r=>JSON.stringify({w:r.width,h:r.height,vw:innerWidth,vh:innerHeight}))(document.getElementById('maint').getBoundingClientRect())")));
  console.log("text:",String(await a.ev("document.getElementById('maint').textContent")));
  console.log("topmost:",String(await a.ev("(e=>e?e.id||e.tagName:'none')(document.elementFromPoint(innerWidth/2,innerHeight/2))")));
  await a.shot("/downloads/shots/maint-live-overlay.png");
  console.log("shot-ok");
}).then(()=>process.exit(0)).catch(e=>{console.error("ERR",e.message);process.exit(1)});
