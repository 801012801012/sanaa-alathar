const P="/tmp/sanaa-alathar/dev/cdp2.js";process.env.PORT="9333";const cdp=require(P);
const U=process.env.SITE;
const seed=`(()=>{try{
 const db={users:{
  "aaaaaaaaaaaaaaaa":{name:"عبدالرحمن احمد عوض",attempts:[{field:"agri",exam:18,mcq:6,graded:[2,1.5,2,0.5,1],time:600,cheats:0,ts:1000,qs:[{q:"س1"},{q:"س2"}],ans:[1,0]}],medals:[],joined:1},
  "imp_1a2b":{name:"عبدالرحمن أحمد عوض",attempts:[{field:"agri",exam:18,mcq:6,graded:null,time:600,cheats:0,ts:1000,qs:[{q:"س1"},{q:"س2"}],ans:[1,0],imported:true}],medals:[],joined:2}}};
 db.content={sections:[]};db.qedit={};db.settings={announce:"",published:false};db.keys={};
 localStorage.setItem("sanaa_db_v1",JSON.stringify(db));
 return "ok:"+Object.keys(JSON.parse(localStorage.getItem("sanaa_db_v1")).users).length;
}catch(e){return "ERR:"+e.message}})()`;
cdp(async b=>{
  await b.send("Page.enable");
  await b.go(U);await b.ev("localStorage.clear()");await b.wait(300);
  console.log("seed:",String(await b.ev(seed)));
  await b.go(U);await b.wait(1500);
  console.log("pre-login users:",String(await b.ev("JSON.stringify(Object.keys(window.__sanaa.db().users))")));
  await b.ev("document.querySelector('#code').value="+JSON.stringify(process.env.PRESCODE)+";document.querySelector('#go').click()");
  await b.wait(10000);
  console.log("entries:",String(await b.ev("JSON.stringify(Object.entries(window.__sanaa.db().users).map(([k,u])=>[k,u.name,(u.attempts||[]).map(a=>[a.field,a.exam,a.graded])]))")));
  console.log("backups:",String(await b.ev("JSON.stringify(Object.keys(localStorage).filter(k=>k.indexOf('backup')>=0))")));
  console.log("res-text:",String(await b.ev("(document.querySelector('#dbody')||{}).innerText||''")).slice(0,500));
  await b.shot("/downloads/shots/old-grades-merged.png");
}).catch(e=>{console.error("ERR",e.message);process.exit(1)});
