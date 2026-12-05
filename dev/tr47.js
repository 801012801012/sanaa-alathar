const cdp=require("./cdp2.js");
const U=process.env.SITE||"http://127.0.0.1:8833/index.html";
const USERS={
 "a1":{name:"كريم تامر محمد",attempts:[{field:"general",exam:2,mcq:10,graded:[2,2,2,2,2],time:1202,ts:1}],medals:[{type:"gold",ts:1}]},
 "a2":{name:"عبدالرحمن أحمد عوض",attempts:[{field:"general",exam:4,mcq:10,graded:[2,2,2,2,2],time:1284,ts:2,old:1}],medals:[{type:"gold",ts:2}]},
 "a3":{name:"طه شريف سليمان",attempts:[{field:"general",exam:1,mcq:8,graded:[2,2,2,1.5,1],time:900,ts:3}],medals:[]},
 "a4":{name:"عمر عبد الله عبد النبي السيد",attempts:[{field:"general",exam:5,mcq:8,graded:[2,2,2,1,1],time:800,ts:4}],medals:[]},
 "a5":{name:"ادم احمد بدوي",attempts:[{field:"general",exam:6,mcq:5,graded:[1,1,1,0.5,0.5],time:700,ts:5}],medals:[]},
 "a6":{name:"عمر محمد احمد",attempts:[{field:"general",exam:7,mcq:0,graded:[0,0,0.5,0,0],time:600,ts:6}],medals:[]},
 "j1":{name:"هذا بوت ليس درجة شخص حقيقي",attempts:[{field:"arts",exam:7,mcq:4,graded:[0,0,0,0,0],time:100,ts:7}],medals:[]},
 "j2":{name:"منة الله رأفت حسن",attempts:[{field:"tech",exam:8,mcq:1,graded:[0,0,0,0,0],time:90,ts:8}],medals:[]}
};
const show=(b,id,title,rows,foot)=>b.ev(`(()=>{const old=document.getElementById('${id}');if(old)old.remove();const el=document.createElement('pre');el.id='${id}';el.dir='rtl';el.style.cssText='position:fixed;inset:0;z-index:999999;background:#fff;color:#111;font:15px/1.9 system-ui;padding:14px;white-space:pre-wrap;overflow:auto';el.textContent=${JSON.stringify(title)}+'\\n\\n'+${JSON.stringify(rows.join("\n"))}+'\\n\\n'+${JSON.stringify(foot)};document.body.appendChild(el);return el.innerText.length})()`);
cdp(async b=>{
  await b.send("Page.enable");await b.send("Network.enable");
  await b.send("Network.setBlockedURLs",{urls:["*ntfy.sh*","*supabase.co*"]});
  await b.go(U);await b.wait(1800);
  const seed=JSON.stringify({users:USERS,settings:{published:false,announce:""},content:{sections:[]}});
  await b.ev(`localStorage.setItem('sanaa_db_v1',${JSON.stringify(seed)});localStorage.removeItem('sanaa_session_v1');localStorage.removeItem('sanaa_active_v1')`);
  await b.go(U+"?x="+Date.now());await b.wait(2600);
  const forced=await b.ev(`JSON.stringify((()=>{const d=window.__sanaa.db();const o=[];Object.entries(d.users).forEach(([k,u])=>{if(!u.name)return;(u.attempts||[]).forEach(a=>{if(a.graded)o.push(u.name+'  =  '+(a.mcq+(a.graded||[]).reduce((x,y)=>x+Number(y||0),0))+(a.old?'   (من نسخة قديمة)':''))})});return o})())`);
  const pub=await b.ev(`JSON.stringify((window.__sanaa.pub()||[]).map(r=>r.n+'  =  '+r.s))`);
  const F=JSON.parse(forced), P=JSON.parse(pub);
  await show(b,'dry1','كل الدرجات الموجودة على التليفون (بدون أي استثناء)',F,'المجموع: '+F.length+' صف — دي اللي كانت هتتنشر لو مفيش استثناءات');
  await b.wait(300);await b.shot("/downloads/shots/dryrun-forced.png");
  await b.ev("document.getElementById('dry1').remove()");
  await show(b,'dry2','قائمة النشر الفعلية دلوقتي',P,'المجموع: '+P.length+' صف — الناقص بس: بوت الاختبار ومنة الله');
  await b.wait(300);await b.shot("/downloads/shots/dryrun-publish.png");
  console.log("FORCED("+F.length+"):\n"+F.join("\n"));
  console.log("PUBLISH("+P.length+"):\n"+P.join("\n"));
}).then(()=>process.exit(0)).catch(e=>{console.error("ERR",e.message);process.exit(1)});
