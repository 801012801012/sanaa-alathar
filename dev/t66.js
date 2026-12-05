const P="/tmp/sanaa-alathar/dev/cdp2.js";process.env.PORT="9333";const cdp=require(P);
const U="https://801012801012.github.io/sanaa-alathar/";
const seed=`(()=>{try{
 const db={users:{
  "aaaaaaaaaaaaaaaa":{name:"عبدالرحمن احمد عوض",attempts:[{field:"agri",exam:18,mcq:6,graded:[2,1.5,2,0.5,1],time:600,cheats:0,ts:1000,qs:[{q:"س1"},{q:"س2"}],ans:[1,0]}],medals:[],joined:1},
  "imp_1a2b":{name:"عبدالرحمن أحمد عوض",attempts:[{field:"agri",exam:18,mcq:6,graded:null,time:600,cheats:0,ts:1000,qs:[{q:"س1"},{q:"س2"}],ans:[1,0],imported:true}],medals:[],joined:2}}};
 db.content={sections:[]};db.qedit={};db.settings={announce:"",published:false};db.keys={};
 localStorage.setItem("sanaa_db_v1",JSON.stringify(db));return "ok";
}catch(e){return "ERR:"+e.message}})()`;
cdp(async b=>{
  await b.send("Page.enable");
  await b.go(U);await b.ev("localStorage.clear()");await b.wait(300);
  console.log("seed:",String(await b.ev(seed)));
  await b.go(U);await b.wait(1500);
  await b.ev("document.querySelector('#code').value="+JSON.stringify(process.env.PRESCODE)+";document.querySelector('#go').click()");
  await b.wait(7000);
  await b.ev("const nb=[...document.querySelectorAll('#nav button')].find(x=>x.textContent.indexOf('لوحة')>=0);if(nb)nb.click()");
  await b.wait(2500);
  await b.ev("const t=document.querySelector('[data-t=\"res\"]');if(t)t.click()");
  await b.wait(2500);
  const txt=String(await b.ev("(document.querySelector('#dbody')||{}).innerText||''"));
  console.log("RES:",txt.slice(0,300).replace(/\n+/g," | "));
  await b.shot("/downloads/shots/old-grades-live.png");
  console.log("ok");
}).catch(e=>{console.error("ERR",e.message);process.exit(1)});
