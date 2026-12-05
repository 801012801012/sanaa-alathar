const cdp=require("/tmp/sanaa-alathar/dev/cdp2.js");
const U=process.env.U;
// simulate stale state: relaySeen full, no users
cdp(async b=>{
  await b.send("Page.enable");
  await b.go(U);await b.ev("localStorage.clear()");await b.wait(400);
  await b.ev("localStorage.setItem('sanaa_db_v1',JSON.stringify({users:{},relaySeen:{a:1},seenRst:'v2m8'}))");
  await b.go(U);await b.wait(1500);
  await b.ev("document.querySelector('#code').value="+JSON.stringify(process.env.PRESCODE)+";document.querySelector('#go').click()");
  await b.wait(4000);
  await b.ev("document.querySelectorAll('#nav button')[1].click()");
  await b.ev("[...document.querySelectorAll('#app button')].filter(x=>x.dataset&&x.dataset.t==='res')[0].click()");await b.wait(14000);
  console.log("RES:",String(await b.ev("document.querySelector('#app').innerText")).slice(0,250).replace(/\n+/g," | "));
  await b.shot(process.env.SHOT);
}).catch(e=>{console.error("ERR",e.message);process.exit(1)});
