const cdp=require("./cdp2.js");
const U=process.env.SITE||"http://127.0.0.1:8833/index.html";
const USERS={
 "a1":{name:"كريم تامر محمد",attempts:[{field:"general",exam:2,mcq:20,graded:20,time:1202,ts:1}],medals:[{type:"gold",ts:1}]},
 "a2":{name:"عبدالرحمن أحمد عوض",attempts:[{field:"general",exam:4,mcq:20,graded:20,time:1284,ts:2,old:1}],medals:[{type:"gold",ts:2}]},
 "a3":{name:"طه شريف سليمان",attempts:[{field:"general",exam:1,mcq:17,graded:16.5,time:900,ts:3}],medals:[]},
 "a4":{name:"عمر عبد الله عبد النبي السيد",attempts:[{field:"general",exam:5,mcq:16,graded:16,time:800,ts:4}],medals:[]},
 "a5":{name:"ادم احمد بدوي",attempts:[{field:"general",exam:6,mcq:9,graded:9,time:700,ts:5}],medals:[]},
 "a6":{name:"عمر محمد احمد",attempts:[{field:"general",exam:7,mcq:1,graded:0.5,time:600,ts:6}],medals:[]},
 "j1":{name:"هذا بوت ليس درجة شخص حقيقي",attempts:[{field:"arts",exam:7,mcq:4,graded:4,time:100,ts:7}],medals:[]},
 "j2":{name:"منة الله رأفت حسن",attempts:[{field:"tech",exam:8,mcq:1,graded:1,time:90,ts:8}],medals:[]}
};
cdp(async b=>{
  await b.send("Page.enable");
  await b.send("Network.enable");
  await b.send("Network.setBlockedURLs",{urls:["*ntfy.sh*","*supabase.co*"]});
  await b.go(U);await b.wait(2000);
  const seed=JSON.stringify({users:USERS,settings:{published:false,announce:""},content:{sections:[]}});
  await b.ev(`localStorage.setItem('sanaa_db_v1',${JSON.stringify(seed)});localStorage.removeItem('sanaa_session_v1');localStorage.removeItem('sanaa_active_v1')`);
  await b.go(U+"?x="+Date.now());await b.wait(2500);
  await b.ev("document.getElementById('code').value='801012';document.getElementById('go').click()");
  await b.wait(5000);
  console.log("screen:",String(await b.ev("document.body.innerText")).replace(/\s+/g," ").slice(0,80));
  const all=await b.ev(`JSON.stringify((()=>{const d=window.__sanaa.db();const o=[];Object.entries(d.users).forEach(([k,u])=>{if(!u.name)return;(u.attempts||[]).forEach(a=>{if(a.graded)o.push(u.name+" = "+a.graded+(a.old?"  [من نسخة قديمة]":""))})});return o})())`);
  const pub=await b.ev("JSON.stringify(window.__sanaa.pub())");
  console.log("ALL_GRADED:",all);
  console.log("PUBLISH_NOW:",pub);
  await b.ev(`(()=>{const d=window.__sanaa.db();const rows=[];Object.entries(d.users).forEach(([k,u])=>{if(!u.name)return;(u.attempts||[]).forEach(a=>{if(a.graded)rows.push({n:u.name,s:a.graded})})});const el=document.createElement('pre');el.id='dry';el.style.cssText='position:fixed;inset:0;z-index:999999;background:#fff;color:#111;font-size:13px;padding:10px;white-space:pre-wrap;overflow:auto';el.textContent='الاسم | الدرجة\\n'+rows.map(r=>r.n+' | '+r.s).join('\\n')+'\\n\\n— بدون استثناءات: '+rows.length+' صف';document.body.appendChild(el)})()`);
  await b.wait(400);
  await b.shot("/downloads/shots/dryrun-forced.png");
  await b.ev("document.getElementById('dry').remove()");
  await b.ev(`(()=>{const rows=window.__sanaa.pub();const el=document.createElement('pre');el.id='dry2';el.style.cssText='position:fixed;inset:0;z-index:999999;background:#fff;color:#111;font-size:13px;padding:10px;white-space:pre-wrap;overflow:auto';el.textContent='الاسم | الدرجة | المجال\\n'+rows.map(r=>r.n+' | '+r.s+' | '+r.f).join('\\n')+'\\n\\n— قائمة النشر الحالية: '+rows.length+' صف';document.body.appendChild(el)})()`);
  await b.wait(400);
  await b.shot("/downloads/shots/dryrun-publish.png");
}).then(()=>process.exit(0)).catch(e=>{console.error("ERR",e.message);process.exit(1)});
