const P="/tmp/sanaa-alathar/dev/cdp2.js";
const U=process.env.SITE;
const NAME="منة الله رأفت حسن";
const CODE="2MZGYA";
async function withB(port,fn){process.env.PORT=String(port);delete require.cache[require.resolve(P)];const cdp=require(P);await cdp(fn)}
const take=async(b,f)=>{await b.ev(`document.querySelector('[data-f=${f}]').click()`);await b.wait(250);await b.ev(`document.querySelector('#st').click()`);await b.wait(500);
 for(let i=0;i<10;i++){await b.ev(`document.querySelectorAll('.opt')[${i%4}].click()`);await b.wait(30)}
 for(let i=0;i<5;i++){await b.ev(`document.querySelector('#es').value='الزراعة والبيئة أساس الحياة وأهم مصدر للغذاء والهواء النظيف في مصر.';document.querySelector('#nx').click()`);await b.wait(60)}};
(async()=>{
  // member submits
  await withB(9334,async b=>{
    await b.send("Page.enable");
    await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
    await b.ev("document.querySelector('#code').value="+JSON.stringify(CODE)+";document.querySelector('#go').click()");
    await b.wait(2500);
    await b.ev("if(document.querySelector('#nm')){document.querySelector('#nm').value="+JSON.stringify(NAME)+";document.querySelector('#sv').click()}");
    await b.wait(2500);
    await b.ev("document.querySelector('[data-go=home]').click()");await b.wait(400);
    await take(b,'agri');
    await b.wait(3500);
    console.log("MEM-state:",String(await b.ev("JSON.stringify(Object.entries(window.__sanaa.db().users).map(([k,u])=>[u.name,(u.attempts||[]).map(a=>[a.field,!!a.sent,a.ts])]))")));
  });
  // president imports codes and pulls
  await withB(9333,async b=>{
    await b.send("Page.enable");
    await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
    await b.ev("document.querySelector('#code').value="+JSON.stringify(process.env.PRESCODE)+";document.querySelector('#go').click()");
    await b.wait(4000);
    await b.ev("document.querySelector('[data-go=dash]').click()");await b.wait(800);
    await b.ev("document.querySelector('[data-t=rel]').click()");await b.wait(2500);
    await b.ev("document.querySelector('#mkc').value="+JSON.stringify(CODE)+";document.querySelector('#mkb').click()");
    await b.wait(18000);
    console.log("PRES-msg:",String(await b.ev("(document.querySelector('#mkm')||{}).textContent||'NONE'")));
    console.log("PRES-keys:",String(await b.ev("JSON.stringify(Object.entries(window.__sanaa.db().keys||{}).map(([k,v])=>[k.slice(0,6),v.name]))")));
    console.log("PRES-users:",String(await b.ev("JSON.stringify(Object.entries(window.__sanaa.db().users).map(([k,u])=>[u.name,(u.attempts||[]).map(a=>a.field)]))")));
    await b.shot("/downloads/shots/v2-codes-import.png");
    await b.ev("document.querySelector('[data-t=res]').click()");await b.wait(1200);
    console.log("PRES-res-tab:",String(await b.ev("(document.querySelector('#dbody')||{}).innerText.slice(0,180).replace(/\\n/g,' | ')||'NONE')")));
    await b.shot("/downloads/shots/v2-res-tab.png");
  });
})().catch(e=>{console.error("ERR",e.message);process.exit(1)});
