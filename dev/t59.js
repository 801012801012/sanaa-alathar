const P = "/tmp/sanaa-alathar/dev/cdp2.js";
const U = process.env.SITE;
const NAME = "مستخدم تجربة الدرجة";
const CODE = "3WA4WM";
async function withB(port, fn) { process.env.PORT = String(port); delete require.cache[require.resolve(P)]; const cdp = require(P); await cdp(fn); }
const syncExpr = "(async()=>{try{return JSON.stringify(await window.__sanaa.sync())}catch(e){return 'ERR:'+e.message}})()";
const stateExpr = "JSON.stringify(Object.values(window.__sanaa.db().users).map(u=>[u.name,(u.attempts||[]).map(a=>a.graded)]))";
(async () => {
  await withB(9333, async b => {
    await b.send("Page.enable");
    await b.go(U); await b.ev("localStorage.clear()"); await b.go(U); await b.wait(1200);
    await b.ev("document.querySelector('#code').value=" + JSON.stringify(process.env.PRESCODE) + ";document.querySelector('#go').click()");
    await b.wait(14000);
    const pgExpr = "(async()=>{try{return String(await window.__sanaa.pg({name:" + JSON.stringify(NAME) + "},{field:'agri',graded:[2,2,2,2,2],mcqOv:null,mcq:5}))}catch(e){return 'ERR:'+e.message}})()";
    console.log("pres-posted:", String(await b.ev(pgExpr)));
  });
  await withB(9334, async b => {
    await b.send("Page.enable");
    await b.go(U); await b.ev("localStorage.clear()"); await b.go(U); await b.wait(1200);
    await b.ev("document.querySelector('#code').value=" + JSON.stringify(CODE) + ";document.querySelector('#go').click()");
    await b.wait(4000);
    await b.ev("if(document.querySelector('#nm')){document.querySelector('#nm').value=" + JSON.stringify(NAME) + ";document.querySelector('#sv').click()}");
    await b.wait(3000);
    await b.ev("const u=Object.values(window.__sanaa.db().users)[0];u.attempts=[{field:'agri',exam:1,ts:1,qs:[],ans:[],sent:true,v2sent:true}]");
    console.log("mem-sync:", String(await b.ev(syncExpr)));
    console.log("mem-graded:", String(await b.ev(stateExpr)));
  });
})().catch(e => { console.error("ERR", e.message); process.exit(1); });
