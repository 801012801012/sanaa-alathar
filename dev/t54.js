const cdp=require("./cdp2.js");
const U=process.env.SITE;
const CODE="2MZGYA";
cdp(async a=>{
  await a.send("Page.enable");
  await a.go(U+"?x="+Date.now());await a.ev("localStorage.clear()");await a.go(U+"?x="+Date.now());
  await a.wait(1200);
  await a.ev("document.querySelector('#code').value="+JSON.stringify(CODE)+";document.querySelector('#go').click()");
  await a.wait(10000);
  const out=await a.ev(`(async()=>{
    const ms=await window.__sanaa.pull();
    const v1=[];
    for(const m of ms){let p=null;try{p=await window.__sanaa.dec(m.message)}catch(e){}
      if(p&&p.v===1)v1.push({n:p.n,f:p.f,x:p.x,aLen:(p.a||[]).length,firstId:(p.a&&p.a[0]||{}).id,conv:!!window.__sanaa.v1(p),seen:(window.__sanaa.db().relaySeen||{})[m.id]||0});}
    const u=Object.values(window.__sanaa.db().users)[0]||{};
    return JSON.stringify({total:ms.length,v1count:v1.length,v1:v1.slice(-2),uname:u.name,unorm:window.__sanaa.nm(u.name||''),match:v1.length?window.__sanaa.nm(v1[v1.length-1].n)===window.__sanaa.nm(u.name||''):null});
  })()`);
  console.log(String(out));
}).then(()=>process.exit(0)).catch(e=>{console.error("ERR",e.message);process.exit(1)});
