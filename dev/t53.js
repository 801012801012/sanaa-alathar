const P="/tmp/sanaa-alathar/dev/cdp2.js";
const U=process.env.SITE;
const CODE="2MZGYA";
async function withB(port,fn){process.env.PORT=String(port);delete require.cache[require.resolve(P)];const cdp=require(P);await cdp(fn)}
(async()=>{
  let name="";
  await withB(9333,async b=>{
    await b.send("Page.enable");
    await b.go(U);await b.ev("localStorage.clear()");await b.go(U);await b.wait(800);
    await b.ev("document.querySelector('#code').value="+JSON.stringify(CODE)+";document.querySelector('#go').click()");
    await b.wait(9000);
    name=String(await b.ev("(Object.values(window.__sanaa.db().users)[0]||{}).name||''"));
    console.log("P1-name:",name);
    const posted=await b.ev(`(async()=>{
      const u=Object.values(window.__sanaa.db().users)[0];
      const a=(u.attempts||[])[0];
      if(!a)return 'no-attempt';
      const payload={v:1,n:u.name,f:a.field,x:9,t:600,c:0,ts:Date.now()-100000,a:a.qs.map((q,i)=>({id:q.id,v:q.essay?a.ans[i]:(a.ans[i]===1?q.o[1]:q.o[0])}))};
      await window.__sanaa.post(payload);
      return 'posted:'+payload.a.length;
    })()`);
    console.log("P1-v1:",posted);
  });
  await withB(9334,async b=>{
    await b.send("Page.enable");
    await b.go(U);await b.ev("localStorage.clear()");await b.go(U);await b.wait(800);
    await b.ev("document.querySelector('#code').value="+JSON.stringify(CODE)+";document.querySelector('#go').click()");
    await b.wait(10000);
    await b.ev("window.__sanaa.sync()");
    await b.wait(3000);
    console.log("P2-asked-name:",String(await b.ev("!!document.querySelector('#nm')")));
    console.log("P2-state:",String(await b.ev("JSON.stringify(Object.values(window.__sanaa.db().users).map(u=>[u.name,(u.attempts||[]).map(a=>[a.exam,a.field,!!a.v1,!!a.v2sent])]))")));
    await b.ev("const p=document.querySelector('[data-go=profile]');if(p)p.click()");
    await b.wait(1200);
    console.log("P2-profile:",String(await b.ev("document.getElementById('app').innerText.slice(0,100).replace(/\\n/g,' | ')")));
    await b.shot("/downloads/shots/v1-migrate-newphone.png");
  });
})().catch(e=>{console.error("ERR",e.message);process.exit(1)});
