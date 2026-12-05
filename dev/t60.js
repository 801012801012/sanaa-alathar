const P = "/tmp/sanaa-alathar/dev/cdp2.js";
const U = process.env.SITE;
const NAME = "مستخدم تجربة الدرجة";
const CODE = "3WA4WM";
process.env.PORT = "9335";
const cdp = require(P);
const dbg = `(async()=>{
  const ms=await window.__sanaa.pull();
  const ks={};let gn=[];
  for(const m of ms){try{const p=await window.__sanaa.dec(m.message);if(!p)continue;ks[p.k]=(ks[p.k]||0)+1;if(p.k==='gname'||p.k==='mname'||p.k==='grade')gn.push(JSON.stringify(p).slice(0,160))}catch(e){}}
  const u=Object.values(window.__sanaa.db().users)[0];
  return JSON.stringify({total:ms.length,ks:ks,name:u&&u.name,norm:window.__sanaa.nm(u&&u.name),recs:gn},null,1);
})()`;
cdp(async b => {
  await b.send("Page.enable");
  await b.go(U); await b.ev("localStorage.clear()"); await b.go(U); await b.wait(1200);
  await b.ev("document.querySelector('#code').value=" + JSON.stringify(CODE) + ";document.querySelector('#go').click()");
  await b.wait(4000);
  await b.ev("if(document.querySelector('#nm')){document.querySelector('#nm').value=" + JSON.stringify(NAME) + ";document.querySelector('#sv').click()}");
  await b.wait(2500);
  console.log(String(await b.ev(dbg)));
  const nd = `(async()=>{const u=Object.values(window.__sanaa.db().users)[0];
    const raw=await window.__sanaa.nameRawKeyDummy;return 'x'})()`;
  const nameDec = `(async()=>{
    const u=Object.values(window.__sanaa.db().users)[0];
    const ms=await window.__sanaa.pull();
    let out=[];
    for(const m of ms){const p=await window.__sanaa.dec(m.message);if(!p||p.k!=='gname')continue;
      try{const nk=await crypto.subtle.importKey('raw',await (async()=>{const base=await crypto.subtle.importKey('raw',new TextEncoder().encode('sanaa-name:'+window.__sanaa.nm(u.name)),'PBKDF2',false,['deriveBits']);return await crypto.subtle.deriveBits({name:'PBKDF2',salt:new TextEncoder().encode('sanaa-name-salt-2026'),iterations:150000,hash:'SHA-256'},base,256)})(),{name:'AES-GCM'},false,['decrypt']);
        const kk=await crypto.subtle.decrypt({name:'AES-GCM',iv:Uint8Array.from(atob(p.iv),c=>c.charCodeAt(0))},nk,Uint8Array.from(atob(p.ct),c=>c.charCodeAt(0)));
        out.push(new TextDecoder().decode(kk));
      }catch(e){out.push('DECFAIL:'+e.message)}
    }
    return JSON.stringify(out);
  })()`;
  console.log("namedec:", String(await b.ev(nameDec)));
}).catch(e => { console.error("ERR", e.message); process.exit(1); });
