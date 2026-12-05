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
cdp(async b=>{
  await b.send("Page.enable");await b.send("Network.enable");
  await b.send("Network.setBlockedURLs",{urls:["*ntfy.sh*","*supabase.co*"]});
  await b.go(U);await b.wait(2000);
  const seed=JSON.stringify({users:USERS,settings:{published:false,announce:""},content:{sections:[]}});
  await b.ev(`localStorage.setItem('sanaa_db_v1',${JSON.stringify(seed)});localStorage.removeItem('sanaa_session_v1');localStorage.removeItem('sanaa_active_v1')`);
  await b.go(U+"?x="+Date.now());await b.wait(3000);
  console.log("PH:",String(await b.ev("(window.PRESIDENT_HASH||'none').slice(0,12)")));
  console.log("pub-type:",String(await b.ev("typeof (window.__sanaa&&window.__sanaa.pub)")));
  console.log("pub-err:",String(await b.ev("(()=>{try{return JSON.stringify(window.__sanaa.pub())}catch(e){return 'ERR: '+e.message}})()")));
  await b.ev("document.getElementById('code').value='801012';document.getElementById('go').click()");
  await b.wait(5000);
  console.log("err-box:",String(await b.ev("(document.getElementById('err')||{}).textContent||'gone'")));
  console.log("screen:",String(await b.ev("document.body.innerText")).replace(/\s+/g," ").slice(0,90));
  console.log("pub-after:",String(await b.ev("(()=>{try{return JSON.stringify(window.__sanaa.pub())}catch(e){return 'ERR: '+e.message}})()")));
}).then(()=>process.exit(0)).catch(e=>{console.error("ERR",e.message);process.exit(1)});
