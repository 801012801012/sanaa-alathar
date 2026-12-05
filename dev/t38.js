const {execSync}=require("child_process");
const P="/tmp/sanaa-alathar/dev/cdp2.js";
const U=process.env.SITE;
const NAME="منة الله رأفت حسن";
async function withB(port,fn){process.env.PORT=String(port);delete require.cache[require.resolve(P)];const cdp=require(P);await cdp(fn)}
const take=async(b,f)=>{await b.ev(`document.querySelector('[data-f=${f}]').click()`);await b.wait(250);await b.ev(`document.querySelector('#st').click()`);await b.wait(400);
 for(let i=0;i<10;i++){await b.ev(`document.querySelectorAll('.opt')[${i%4}].click()`);await b.wait(30)}
 for(let i=0;i<5;i++){await b.ev(`document.querySelector('#es').value='الزراعة والبيئة أساس الحياة وأهم مصدر للغذاء والهواء النظيف في مصر.';document.querySelector('#nx').click()`);await b.wait(45)}};
(async()=>{
  // phone 1: member submits
  await withB(9333,async b=>{
    await b.send("Page.enable");
    await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
    await b.ev(`document.querySelector('#code').value='2MZGYA';document.querySelector('#go').click()`);await b.wait(800);
    await b.ev(`if(document.querySelector('#nm')){document.querySelector('#nm').value=${JSON.stringify(NAME)};document.querySelector('#sv').click()}`);await b.wait(400);
    await b.ev(`document.querySelector('[data-go=home]').click()`);await b.wait(250);
    await take(b,'agri');
    await b.wait(4000);
    console.log("P1-snt:",String(await b.ev("(document.getElementById('snt')||{}).textContent||'NONE'")));
  });
  // build the archive from the live relay feed
  const out=execSync("cd /tmp/sanaa-alathar/dev && LOG_PATH=/tmp/sanaa-alathar/dev/log.jsonl HB_PATH=/tmp/sanaa-alathar/dev/hb.txt python3 /tmp/sanaa-alathar/dev/archive.py",{encoding:"utf8"});
  console.log("ARCHIVE:",out.trim().split("\n").join(" | "));
  const lines=require("fs").readFileSync("/tmp/sanaa-alathar/dev/log.jsonl","utf8").trim().split("\n").length;
  console.log("ARCHIVE-lines:",lines);
  // phone 2: fresh profile, same code, reads the archive
  await withB(9334,async b=>{
    await b.send("Page.enable");
    await b.send("Page.addScriptToEvaluateOnNewDocument",{source:"window.__SANAA_LOG_URL='http://127.0.0.1:8123/dev/log.jsonl';"});
    await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
    await b.ev(`document.querySelector('#code').value='2MZGYA';document.querySelector('#go').click()`);await b.wait(1200);
    console.log("P2-askname:",String(await b.ev("!!document.querySelector('#nm')")));
    console.log("P2-logurl:",String(await b.ev("window.__SANAA_LOG_URL||'NONE'")));
    await b.ev(`if(document.querySelector('#nm')){document.querySelector('#nm').value=${JSON.stringify(NAME)};document.querySelector('#sv').click()}`);await b.wait(5000);
    console.log("P2-seen:",String(await b.ev("Object.keys(window.__sanaa.db().relaySeen||{}).length")));
    console.log("P2-users:",String(await b.ev("JSON.stringify(Object.entries(window.__sanaa.db().users).map(([k,u])=>[k.slice(0,10),u.name,(u.attempts||[]).length]))")).slice(0,400));
    await b.ev(`document.querySelector('[data-go=home]').click()`);await b.wait(400);
    console.log("P2-done-agri:",String(await b.ev("!!document.querySelector('[data-f=agri].done')")));
    await b.ev(`document.querySelector('[data-go=profile]').click()`);await b.wait(500);
    console.log("P2-stats:",String(await b.ev("(document.querySelector('.stats')||{}).innerText||'NONE'")).replace(/\n/g," "));
    console.log("P2-db:",String(await b.ev("JSON.stringify(Object.entries(window.__sanaa.db().users).map(([k,u])=>[k.slice(0,10),u.name,(u.attempts||[]).map(a=>a.field)]))")));
    await b.shot("/downloads/shots/a1-archive-history.png");
  });
})();
