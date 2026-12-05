const P = "/tmp/sanaa-alathar/dev/cdp2.js";
const U = process.env.SITE;
const NAME = "مستخدم تجربة الدرجة";
const CODE = "3WA4WM";
async function withB(port, fn) { process.env.PORT = String(port); delete require.cache[require.resolve(P)]; const cdp = require(P); await cdp(fn); }
const syncExpr = "(async()=>{try{return JSON.stringify(await window.__sanaa.sync())}catch(e){return 'ERR:'+e.message}})()";
const stateExpr = "JSON.stringify(Object.values(window.__sanaa.db().users).map(u=>[u.name,(u.attempts||[]).map(a=>[a.field,a.graded,a.mcq])]))";
const pgExpr = "(async()=>{try{return String(await window.__sanaa.pg({name:" + JSON.stringify(NAME) + "},{field:'agri',graded:[2,2,2,2,2],mcqOv:null,mcq:5}))}catch(e){return 'ERR:'+e.message}})()";
(async () => {
  // 1. member sets up (name entered, one attempt present) BEFORE the grade is posted
  await withB(9335, async b => {
    await b.send("Page.enable");
    await b.go(U); await b.ev("localStorage.clear()"); await b.go(U); await b.wait(1200);
    await b.ev("document.querySelector('#code').value=" + JSON.stringify(CODE) + ";document.querySelector('#go').click()");
    await b.wait(3500);
    await b.ev("if(document.querySelector('#nm')){document.querySelector('#nm').value=" + JSON.stringify(NAME) + ";document.querySelector('#sv').click()}");
    await b.wait(4000);
    await b.ev("const u=Object.values(window.__sanaa.db().users)[0];u.attempts=[{field:'agri',exam:1,ts:1,qs:[],ans:[],sent:true,v2sent:true}]");
    console.log("member-ready:", String(await b.ev(stateExpr)));
  });
  // 2. president grades the recovered member
  await withB(9333, async b => {
    await b.send("Page.enable");
    await b.go(U); await b.ev("localStorage.clear()"); await b.go(U); await b.wait(1200);
    await b.ev("document.querySelector('#code').value=" + JSON.stringify(process.env.PRESCODE) + ";document.querySelector('#go').click()");
    await b.wait(14000);
    console.log("pres-posted:", String(await b.ev(pgExpr)));
  });
  // 3. member syncs again (no reload: same tab, seeded attempt still in memory)
  await withB(9335, async b => {
    await b.send("Page.enable");
    console.log("member-sync:", String(await b.ev(syncExpr)));
    console.log("member-state:", String(await b.ev(stateExpr)));
    await b.wait(500);
    await b.shot("/downloads/shots/grade-name-path.png");
  });
})().catch(e => { console.error("ERR", e.message); process.exit(1); });
