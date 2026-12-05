const cdp=require("/tmp/sanaa-alathar/dev/cdp2.js");
const U=process.env.U;
const step=process.env.STEP;
cdp(async b=>{
  await b.send("Page.enable");
  await b.go(U);await b.ev("localStorage.clear()");await b.wait(400);
  await b.go(U);await b.wait(1500);
  await b.ev("document.querySelector('#code').value="+JSON.stringify(process.env.PRESCODE)+";document.querySelector('#go').click()");
  await b.wait(12000);
  if(step==="A"){
    // grade one recovered exam on device A and sync
    console.log("graded:",String(await b.ev("(()=>{const u=Object.values(window.__sanaa.db().users).find(u=>u.name.indexOf('طه')===0);const a=u.attempts[0];a.graded=[2,2,1,0.5,2];a.mcq=a.mcq||0;a.gAt=Date.now();return JSON.stringify(a.graded)})()")));
    console.log("posted:",String(await b.ev("window.__sanaa.pps()")));
  } else {
    await b.ev("document.querySelectorAll('#nav button')[1].click()");await b.wait(1500);
    await b.ev("window.__sanaa.dsh()");await b.wait(3000);
    console.log("RES:",String(await b.ev("document.querySelector('#dbody').innerText")).slice(0,260).replace(/\n+/g," | "));
    console.log("graded:",String(await b.ev("JSON.stringify(Object.values(window.__sanaa.db().users).map(u=>[u.name,u.attempts.map(a=>a.graded)]))")));
    await b.shot(process.env.SHOT);
  }
}).catch(e=>{console.error("ERR",e.message);process.exit(1)});
