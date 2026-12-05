const P="/tmp/sanaa-alathar/dev/cdp2.js";process.env.PORT=process.env.PT||"9333";const cdp=require(P);
const U="http://localhost:8123/";
const CODE="3WA4WM";
const seed=`(async()=>{try{
 const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a)));
 const h=[...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode("sanaa:"+${JSON.stringify(CODE)})))].map(x=>x.toString(16).padStart(2,"0")).join("");
 const id=h.slice(0,16);
 const base=await crypto.subtle.importKey("raw",new TextEncoder().encode("sanaa2:"+${JSON.stringify(CODE)}),"PBKDF2",false,["deriveBits"]);
 const raw=await crypto.subtle.deriveBits({name:"PBKDF2",salt:new TextEncoder().encode("sanaa-v2-salt-2026"),iterations:150000,hash:"SHA-256"},base,256);
 const qs=[{q:"س1",o:["أ","ب","ج","د"],a:1},{q:"س2",o:["أ","ب","ج","د"],a:2}];
 const db={users:{
  "aaaaaaaaaaaaaaaa":{name:"عبدالرحمن احمد عوض",attempts:[{field:"agri",exam:18,mcq:6,graded:[2,1.5,2,0.5,1],time:600,cheats:0,ts:1000,qs,ans:[1,0]}],medals:[],joined:1},
  "imp_1a2b":{name:"عبدالرحمن أحمد عوض",attempts:[{field:"agri",exam:18,mcq:6,graded:null,time:600,cheats:0,ts:1000,qs,ans:[1,0],imported:true}],medals:[],joined:2}},
  keys:{}};
 db.keys[id]={raw:b64(raw),name:"مستخدم تجربة الدرجة"};
 db.content={sections:[]};db.qedit={};db.settings={announce:"",published:false};
 localStorage.setItem("sanaa_db_v1",JSON.stringify(db));
 return "ok id="+id;
}catch(e){return "ERR:"+e.message}})()`;
cdp(async b=>{
  await b.send("Page.enable");
  await b.go(U);await b.ev("localStorage.clear()");await b.wait(400);
  console.log("seed:",String(await b.ev(seed)));
  await b.go(U);await b.wait(1500);
  await b.ev("document.querySelector('#code').value="+JSON.stringify(process.env.PRESCODE)+";document.querySelector('#go').click()");
  await b.wait(6000);
  await b.ev("window.__sanaa.dsh()");
  await b.wait(3000);
  await b.ev("(()=>{try{[...document.querySelectorAll('#app button')].filter(x=>x.dataset&&x.dataset.t==='res')[0].click();return 1}catch(e){return 0}})()");
  await b.wait(1500);
  const txt=String(await b.ev("(document.querySelector('#dbody')||{}).innerText||''"));
  console.log("RES:",txt.slice(0,200).replace(/\n+/g," | "));
  console.log("nmPosted:",String(await b.ev("JSON.stringify(window.__sanaa.db().nmPosted||{})")));
  await b.shot("/downloads/shots/old-grades-live.png");
}).catch(e=>{console.error("ERR",e.message);process.exit(1)});
