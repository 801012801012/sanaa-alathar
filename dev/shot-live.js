const cdp=require("./cdp2.js");
cdp(async a=>{
  await a.go("https://801012801012.github.io/sanaa-alathar/index.html?x="+Date.now());
  await a.wait(4000);
  const t=await a.ev("(document.getElementById(String.fromCharCode(109,97,105,110,116))||{}).innerText||String.fromCharCode(78,79,78,69)");
  console.log("live-banner:",JSON.stringify(t));
  await a.shot("/downloads/shots/maint-live.png");
  console.log("shot-ok");
}).then(()=>process.exit(0)).catch(e=>{console.error("ERR",e.message);process.exit(1)});
