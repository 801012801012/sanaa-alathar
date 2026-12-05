const P="/tmp/sanaa-alathar/dev/cdp2.js";
const fs=require("fs");
const U=process.env.SITE;
async function withB(port,fn){process.env.PORT=String(port);delete require.cache[require.resolve(P)];const cdp=require(P);await cdp(fn)}
(async()=>{
 await withB(9333,async b=>{
  await b.go(U);await b.wait(600);
  const out=await b.ev(`(async()=>{
    const msgs=await window.__sanaa.pull();
    const rows=[];
    for(const m of msgs){
      let p=null,ok=false;
      if((m.message||"").length>=100){try{p=await window.__sanaa.dec(m.message);ok=!!p}catch(e){}}
      rows.push({id:m.id,t:m.time,len:(m.message||"").length,ok,n:p&&p.n,f:p&&p.f,x:p&&p.x,ts:p&&p.ts,pi:p&&p.pi,pn:p&&p.pn});
    }
    return JSON.stringify(rows);
  })()`);
  fs.writeFileSync("/tmp/relay-rows.json",out||"[]");
  const rows=JSON.parse(out||"[]");
  console.log("messages:",rows.length,"undecryptable:",rows.filter(r=>!r.ok).length);
  const g={};
  rows.filter(r=>r.ok).forEach(r=>{const k=r.n+"|"+r.f+"|"+r.ts;g[k]=g[k]||{pn:r.pn||1,parts:[],x:r.x};g[k].parts.push(r.pi||0)});
  Object.entries(g).forEach(([k,v])=>{console.log(k,"| exam",v.x+1,"| parts",v.parts.sort().join(","),"of",v.pn,v.parts.length>=v.pn?"COMPLETE":"MISSING")});
 });
 process.exit(0);
})();
