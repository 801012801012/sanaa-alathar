const P="/tmp/sanaa-alathar/dev/cdp2.js";process.env.PORT="9335";const cdp=require(P);
const U=process.env.SITE,NAME="مستخدم تجربة الدرجة",CODE="3WA4WM";
cdp(async b=>{
  await b.send("Page.enable");
  await b.go(U);await b.ev("localStorage.clear()");await b.go(U);await b.wait(1200);
  await b.ev("document.querySelector('#code').value="+JSON.stringify(CODE)+";document.querySelector('#go').click()");
  await b.wait(3500);
  await b.ev("if(document.querySelector('#nm')){document.querySelector('#nm').value="+JSON.stringify(NAME)+";document.querySelector('#sv').click()}");
  await b.wait(4000);
  await b.ev("const u=Object.values(window.__sanaa.db().users)[0];u.attempts=[{field:'agri',exam:1,ts:1,qs:[],ans:[],sent:true,v2sent:true}]");
  console.log("member-ready:",String(await b.ev("JSON.stringify(Object.values(window.__sanaa.db().users).map(u=>[u.name,(u.attempts||[]).map(a=>[a.field,a.graded])]))")));
  await b.wait(26000);
  console.log("member-sync:",String(await b.ev("(async()=>{try{return JSON.stringify(await window.__sanaa.sync())}catch(e){return 'ERR:'+e.message}})()")));
  console.log("member-state:",String(await b.ev("JSON.stringify(Object.values(window.__sanaa.db().users).map(u=>[u.name,(u.attempts||[]).map(a=>[a.field,a.graded,a.mcq])]))")));
  await b.wait(300);
  await b.shot("/downloads/shots/grade-name-path.png");
}).catch(e=>{console.error("ERR",e.message);process.exit(1)});
