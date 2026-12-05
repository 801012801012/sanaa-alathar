const cdp=require("/tmp/sanaa-alathar/dev/cdp2.js");
const U=process.env.U, SHOT=process.env.SHOT||"/tmp/shots/pres";
const CODE=process.env.TCODE||"TESTMEMBER1";
const NAME=process.env.TNAME||"عضو تجريبي تجريبي";
const PRELUDE=`window.__h=async function(){
  const enc=new TextEncoder();
  const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");
  const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b)));
  const sha=async c=>hex(await crypto.subtle.digest("SHA-256",enc.encode("sanaa:"+c.toUpperCase())));
  const rawKey=async c=>{
    const base=await crypto.subtle.importKey("raw",enc.encode("sanaa2:"+c.toUpperCase()),"PBKDF2",false,["deriveBits"]);
    return await crypto.subtle.deriveBits({name:"PBKDF2",salt:enc.encode("sanaa-v2-salt-2026"),iterations:150000,hash:"SHA-256"},base,256);
  };
  return {hex,b64,sha,rawKey};
}`;
cdp(async b=>{
  await b.send("Page.enable");
  await b.go(U);
  await b.ev(PRELUDE);
  const info=JSON.parse(await b.ev(`(async()=>{const h=await window.__h();const code=${JSON.stringify(CODE)};const id=(await h.sha(code)).slice(0,16);const rk=await h.rawKey(code);return JSON.stringify({id,raw:h.b64(rk)})})()`));
  console.log("TEST MEMBER ID:",info.id);
  const seed=`(()=>{localStorage.clear();
    const id=${JSON.stringify(info.id)},raw=${JSON.stringify(info.raw)},nm=${JSON.stringify(NAME)};
    const now=Date.now();
    const db={users:{"tk1":{name:nm,attempts:[{field:"agri",exam:7,mcq:5,graded:[2,2,1,1,2],gAt:now-3000000,time:600,cheats:0,ts:now-3600000,qs:[{q:"س1",o:["أ","ب"],a:0}],ans:[0],sent:true,gsent:true}],medals:[],joined:1}},
      content:{sections:[]},qedit:{},settings:{announce:"",published:false},
      keys:{},keymap:{}};
    if(!${JSON.stringify(process.env.NOKEY||"")}){db.keys[id]={raw:raw,name:nm};db.keymap[id]="tk1";}
    localStorage.setItem("sanaa_db_v1",JSON.stringify(db));
    localStorage.setItem("sanaa_session_v1",JSON.stringify({id:"president",hash:"test",president:true}));
    window.confirm=()=>true;
  })()`;
  await b.ev(seed);
  await b.go(U);await b.wait(2500);
  await b.ev("window.confirm=()=>true");
  console.log("PAGE:",String(await b.ev("document.querySelector('#app').innerText")).slice(0,120).replace(/\n+/g," | "));
  // open dashboard -> الأعضاء tab
  await b.ev("[...document.querySelectorAll('button')].find(x=>x.textContent.includes('لوحة'))?.click()");
  await b.wait(1200);
  await b.ev("[...document.querySelectorAll('[data-t]')].find(x=>x.textContent==='الأعضاء').click()");
  await b.wait(1200);
  const before=await b.ev("document.querySelector('#dbody').innerText");
  console.log("MEMBERS TAB:",String(before).slice(0,200).replace(/\n+/g," | "));
  await b.shot(SHOT+"-before.png");
  await b.ev("const btn=document.querySelector('[data-rs]');window.__c=0;window.confirm=()=>true;btn.click()");
  await b.wait(2500);
  const st=await b.ev(`(()=>{const d=JSON.parse(localStorage.getItem("sanaa_db_v1"));return JSON.stringify({attempts:(d.users.tk1.attempts||[]).length,resets:(d.resets||[]).map(r=>({field:r.field,exam:r.exam,sent:!!r.sent,at:r.at})),toast:(document.getElementById("toast")||{}).textContent||""})})()`);
  console.log("AFTER PRESS:",st);
  await b.shot(SHOT+"-after.png");
  // simulate the archive replaying the old submission back into the president's copy
  await b.ev(`(()=>{const d=JSON.parse(localStorage.getItem("sanaa_db_v1"));d.users.tk1.attempts=[{field:"agri",exam:7,mcq:5,graded:[2,2,1,1,2],gAt:Date.now()-3000000,time:600,cheats:0,ts:Date.now()-3600000,qs:[{q:"س1",o:["أ","ب"],a:0}],ans:[0],sent:true,gsent:true}];localStorage.setItem("sanaa_db_v1",JSON.stringify(d))})()`);
  await b.go(U);await b.wait(2500);
  await b.ev("[...document.querySelectorAll('button')].find(x=>x.textContent.includes('لوحة'))?.click()");
  await b.wait(1200);
  await b.ev("[...document.querySelectorAll('[data-t]')].find(x=>x.textContent==='الأعضاء').click()");
  await b.wait(1200);
  console.log("AFTER REPLAY:",String(await b.ev("document.querySelector('#dbody').innerText")).slice(0,200).replace(/\n+/g," | "));
  await b.ev("[...document.querySelectorAll('[data-t]')].find(x=>x.textContent==='النتائج والتصحيح').click()");
  await b.wait(1200);
  console.log("RESULTS TAB:",String(await b.ev("document.querySelector('#dbody').innerText")).slice(0,200).replace(/\n+/g," | "));
  await b.shot(SHOT+"-replay.png");
}).catch(e=>{console.error("ERR",e.message);process.exit(1)});
