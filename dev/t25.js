const P="/tmp/sanaa-alathar/dev/cdp2.js";
const fs=require("fs");
const U=process.env.SITE;
async function withB(port,fn){process.env.PORT=String(port);delete require.cache[require.resolve(P)];const cdp=require(P);await cdp(fn)}
(async()=>{
 await withB(9333,async b=>{
  await b.go(U);await b.wait(500);
  const out=await b.ev(`(async()=>{
    const msgs=await window.__sanaa.pull();
    const res=[];
    for(const m of msgs){
      if((m.message||"").length<100)continue;
      let p=null;try{p=await window.__sanaa.dec(m.message)}catch(e){}
      if(!p)continue;
      res.push({mid:m.id,time:m.time,p});
    }
    return JSON.stringify(res);
  })()`);
  fs.writeFileSync("/tmp/relay-raw.json",out||"[]");
  console.log("count:",JSON.parse(out||"[]").length);
  console.log("names:",JSON.parse(out||"[]").map(r=>r.p.n+" | "+r.p.f+" | exam "+(r.p.x+1)+" | parts "+(r.p.pn||1)).join(" ;; "));
 });
 process.exit(0);
})();
