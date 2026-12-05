const P="/tmp/sanaa-alathar/dev/cdp2.js";
const U=process.env.SITE;
const NAME="منة الله رأفت حسن";
const CODE="2MZGYA";
async function withB(port,fn){process.env.PORT=String(port);delete require.cache[require.resolve(P)];const cdp=require(P);await cdp(fn)}
const take=async(b,f)=>{await b.ev(`document.querySelector('[data-f=${f}]').click()`);await b.wait(250);await b.ev(`document.querySelector('#st').click()`);await b.wait(400);
 for(let i=0;i<10;i++){await b.ev(`document.querySelectorAll('.opt')[${i%4}].click()`);await b.wait(30)}
 for(let i=0;i<5;i++){await b.ev(`document.querySelector('#es').value='الزراعة والبيئة أساس الحياة وأهم مصدر للغذاء والهواء النظيف في مصر.';document.querySelector('#nx').click()`);await b.wait(45)}};
(async()=>{
  // 1) president first: generate keys + publish public key
  await withB(9333,async b=>{
    await b.send("Page.enable");
    await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
    await b.ev("document.querySelector('#code').value='801012';document.querySelector('#go').click()");await b.wait(600);
    console.log('OLD-code-rejected:',String(await b.ev("(document.querySelector('#err')||{}).textContent||'NONE'")));
    await b.ev("document.querySelector('#code').value='"+process.env.PRESCODE+"';document.querySelector('#go').click()");await b.wait(7000);
    console.log("PRES-page:",String(await b.ev("document.querySelector('#app').innerText.slice(0,40).replace(/\\n/g,' ')")));
    console.log("PRES-pubkid:",String(await b.ev("window.__sanaa.db().presPubKid||'NONE'")));
    await b.shot("/downloads/shots/v2-pres.png");
  });
  // 2) member: login, name, submit
  await withB(9334,async b=>{
    await b.send("Page.enable");
    await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
    await b.ev(`document.querySelector('#code').value='${CODE}';document.querySelector('#go').click()`);await b.wait(3000);
    await b.ev(`if(document.querySelector('#nm')){document.querySelector('#nm').value=${JSON.stringify(NAME)};document.querySelector('#sv').click()}`);await b.wait(9000);
    console.log("MEM-key:",String(await b.ev("!!localStorage.getItem('sanaa_key_v2')")));
    console.log("MEM-inboxkid:",String(await b.ev("window.__sanaa.db().inboxKid||'NONE'")));
    await b.ev(`document.querySelector('[data-go=home]').click()`);await b.wait(300);
    await take(b,'agri');
    await b.wait(4000);
    console.log("MEM-snt:",String(await b.ev("(document.getElementById('snt')||{}).textContent||'NONE'")));
  });
  // 3) president: pull and read
  await withB(9333,async b=>{
    await b.send("Page.enable");
    await b.go(U);await b.wait(1500);
    await b.ev(`document.querySelector('[data-go=dash]').click()`);await b.wait(500);
    await b.ev(`document.querySelector('[data-t=rel]').click()`);await b.wait(14000);
    console.log("PRES-keys:",String(await b.ev("JSON.stringify(Object.entries(window.__sanaa.db().keys||{}).map(([k,v])=>[k.slice(0,8),v.name]))")));
    console.log("PRES-users:",String(await b.ev("JSON.stringify(Object.entries(window.__sanaa.db().users).map(([k,u])=>[k.slice(0,10),u.name,(u.attempts||[]).map(a=>a.field)]))")).slice(0,500));
    console.log("PRES-rmsg:",String(await b.ev("(document.getElementById('rmsg')||{}).textContent||'NONE'")));
    await b.shot("/downloads/shots/v2-pres-inbox.png");
  });
  // 4) member on a brand new phone
  await withB(9334,async b=>{
    await b.send("Page.enable");
    await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
    await b.ev(`document.querySelector('#code').value='${CODE}';document.querySelector('#go').click()`);await b.wait(3000);
    await b.ev(`if(document.querySelector('#nm')){document.querySelector('#nm').value=${JSON.stringify(NAME)};document.querySelector('#sv').click()}`);await b.wait(12000);
    await b.ev(`document.querySelector('[data-go=home]').click()`);await b.wait(500);
    console.log("NEW-done-agri:",String(await b.ev("!!document.querySelector('[data-f=agri].done')")));
    await b.ev(`document.querySelector('[data-go=profile]').click()`);await b.wait(500);
    console.log("NEW-stats:",String(await b.ev("(document.querySelector('.stats')||{}).innerText||'NONE'")).replace(/\n/g," "));
    await b.shot("/downloads/shots/v2-newphone.png");
  });
})();
