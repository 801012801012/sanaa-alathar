const P="/tmp/sanaa-alathar/dev/cdp2.js";
const U=process.env.SITE;
const NAME="منة الله رأفت حسن";
const CODE="2MZGYA";
async function withB(port,fn){process.env.PORT=String(port);delete require.cache[require.resolve(P)];const cdp=require(P);await cdp(fn)}
const take=async(b,f)=>{await b.ev(`document.querySelector('[data-f=${f}]').click()`);await b.wait(300);await b.ev(`document.querySelector('#st').click()`);await b.wait(600);
 for(let i=0;i<10;i++){await b.ev(`document.querySelectorAll('.opt')[${i%4}].click()`);await b.wait(30)}
 for(let i=0;i<5;i++){await b.ev(`document.querySelector('#es').value='الزراعة والبيئة أساس الحياة وأهم مصدر للغذاء والهواء النظيف في مصر.';document.querySelector('#nx').click()`);await b.wait(60)}};
(async()=>{
  await withB(9333,async b=>{
    await b.send("Page.enable");
    await b.go(U);await b.ev("localStorage.clear()");await b.go(U);await b.wait(800);
    await b.ev("document.querySelector('#code').value="+JSON.stringify(CODE)+";document.querySelector('#go').click()");
    await b.wait(4000);
    await b.ev("if(document.querySelector('#nm')){document.querySelector('#nm').value="+JSON.stringify(NAME)+";document.querySelector('#sv').click()}");
    await b.wait(3000);
    await b.ev("document.querySelector('[data-go=home]').click()");await b.wait(500);
    await take(b,'agri');
    await b.wait(4000);
    console.log("A-sent:",String(await b.ev("JSON.stringify(Object.values(window.__sanaa.db().users).map(u=>[u.name,(u.attempts||[]).length]))")));
  });
  await withB(9334,async b=>{
    await b.send("Page.enable");
    await b.go(U);await b.ev("localStorage.clear()");await b.go(U);await b.wait(800);
    await b.ev("document.querySelector('#code').value="+JSON.stringify(CODE)+";document.querySelector('#go').click()");
    await b.wait(9000);
    console.log("C-asked-name:",String(await b.ev("!!document.querySelector('#nm')")));
    console.log("C-state:",String(await b.ev("JSON.stringify(Object.values(window.__sanaa.db().users).map(u=>[u.name,(u.attempts||[]).length]))")));
    console.log("C-page:",String(await b.ev("document.getElementById('app').innerText.slice(0,50).replace(/\\n/g,' | ')")));
    await b.shot("/downloads/shots/fix-newphone.png");
  });
})().catch(e=>{console.error("ERR",e.message);process.exit(1)});
