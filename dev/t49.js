const P="/tmp/sanaa-alathar/dev/cdp2.js";
const U=process.env.SITE;
const NAME="منة الله رأفت حسن";
const CODE="2MZGYA";
async function withB(port,fn){process.env.PORT=String(port);delete require.cache[require.resolve(P)];const cdp=require(P);await cdp(fn)}
const take=async(b,f)=>{await b.ev(`document.querySelector('[data-f=${f}]').click()`);await b.wait(300);await b.ev(`document.querySelector('#st').click()`);await b.wait(600);
 for(let i=0;i<10;i++){await b.ev(`document.querySelectorAll('.opt')[${i%4}].click()`);await b.wait(30)}
 for(let i=0;i<5;i++){await b.ev(`document.querySelector('#es').value='الزراعة والبيئة أساس الحياة وأهم مصدر للغذاء والهواء النظيف في مصر.';document.querySelector('#nx').click()`);await b.wait(60)}};
(async()=>{
  // A: member takes an exam on the live site
  await withB(9333,async b=>{
    await b.send("Page.enable");
    await b.go(U);await b.ev("localStorage.clear()");await b.go(U);await b.wait(800);
    console.log("A-banner:",String(await b.ev("!!document.getElementById('maint')")));
    await b.ev("document.querySelector('#code').value="+JSON.stringify(CODE)+";document.querySelector('#go').click()");
    await b.wait(3000);
    await b.ev("if(document.querySelector('#nm')){document.querySelector('#nm').value="+JSON.stringify(NAME)+";document.querySelector('#sv').click()}");
    await b.wait(3000);
    await b.ev("document.querySelector('[data-go=home]').click()");await b.wait(500);
    await take(b,'agri');
    await b.wait(4000);
    console.log("A-sent:",String(await b.ev("JSON.stringify(Object.entries(window.__sanaa.db().users).map(([k,u])=>[u.name,(u.attempts||[]).map(a=>[a.field,!!a.sent])]))")));
  });
  // B: president imports codes and pulls
  await withB(9334,async b=>{
    await b.send("Page.enable");
    await b.go(U);await b.ev("localStorage.clear()");await b.go(U);await b.wait(800);
    await b.ev("document.querySelector('#code').value="+JSON.stringify(process.env.PRESCODE)+";document.querySelector('#go').click()");
    await b.wait(4000);
    await b.ev("document.querySelector('[data-go=dash]').click()");await b.wait(900);
    await b.ev("document.querySelector('[data-t=rel]').click()");await b.wait(2500);
    await b.ev("document.querySelector('#mkc').value="+JSON.stringify(CODE)+";document.querySelector('#mkb').click()");
    await b.wait(16000);
    console.log("B-keys:",String(await b.ev("JSON.stringify(Object.values(window.__sanaa.db().keys||{}).map(v=>v.name))")));
    console.log("B-users:",String(await b.ev("JSON.stringify(Object.entries(window.__sanaa.db().users).map(([k,u])=>[u.name,(u.attempts||[]).length]))")));
    await b.shot("/downloads/shots/live-v2-pres.png");
  });
  // C: fresh phone, same member code -> data comes back
  await withB(9335,async b=>{
    await b.send("Page.enable");
    await b.go(U);await b.ev("localStorage.clear()");await b.go(U);await b.wait(800);
    await b.ev("document.querySelector('#code').value="+JSON.stringify(CODE)+";document.querySelector('#go').click()");
    await b.wait(3000);
    await b.ev("if(document.querySelector('#nm')){document.querySelector('#nm').value="+JSON.stringify(NAME)+";document.querySelector('#sv').click()}");
    await b.wait(9000);
    console.log("C-name:",String(await b.ev("JSON.stringify(Object.values(window.__sanaa.db().users).map(u=>u.name))")));
    console.log("C-attempts:",String(await b.ev("JSON.stringify(Object.values(window.__sanaa.db().users).map(u=>(u.attempts||[]).map(a=>[a.field,!!a.done])))")));
    await b.shot("/downloads/shots/live-v2-freshphone.png");
  });
})().catch(e=>{console.error("ERR",e.message);process.exit(1)});
