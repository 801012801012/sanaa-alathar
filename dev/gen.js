// gen.js <field> : builds dev/<field>.txt from dev/bank-<field>.json
const fs=require("fs");
const field=process.argv[2];
const d=JSON.parse(fs.readFileSync(`dev/bank-${field}.json`,"utf8"));
function mul(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function seed(s){let h=2166136261;for(const c of s){h^=c.codePointAt(0);h=Math.imul(h,16777619)}return h>>>0}
function shuf(arr,r){const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function line(q,opts,ans,hard){
  const u=[...new Set(opts)];if(u.length<4){console.error("SKIP",q);return null};
  if(u.filter(o=>o!==ans).length<3)return null;
  const r=mul(seed(q+"#"+field));
  const rest=shuf(u.filter(o=>o!==ans),r).slice(0,3);
  const all=shuf([ans,...rest],r);
  return (hard?"H|":"")+[q,...all,all.indexOf(ans)].join("|");
}
const med=[],hard=[];
function direct(rel,pool,isHard){
  rel.items.forEach(([v,ans])=>{
    const q=rel.stem.split("{v}").join(v);
    const L=line(q,rel.opts,ans,isHard);if(L)pool.push(L);
  });
}
function reverse(rel,pool){
  if(!rel.rev)return;
  const by={};rel.items.forEach(([v,a])=>{(by[a]=by[a]||[]).push(v)});
  Object.entries(by).forEach(([a,vals])=>{
    vals.forEach(v=>{
      const q=rel.rev.split("{v}").join(a);
      const others=[...new Set(rel.items.map(x=>x[0]).filter(x=>x!==v&&!vals.includes(x)))];
      if(others.length<3)return;
      const L=line(q,others,v,true);if(L)pool.push(L);
    });
  });
}
(d.med||[]).forEach(r=>{direct(r,med,false);reverse(r,hard)});
(d.hard||[]).forEach(r=>{direct(r,hard,true);reverse(r,hard)});
const ess=[];
(d.essay||[]).forEach(t=>t.items.forEach(v=>ess.push("E|"+t.t.split("{v}").join(v))));
const out=[...med,...hard,...ess];
fs.writeFileSync(`dev/${field}.txt`,out.join("\n")+"\n");
console.log(field,"med",med.length,"hard",hard.length,"ess",ess.length,"uniqEss",new Set(ess).size,"total",out.length);
