const cdp=require("/tmp/sanaa-alathar/dev/cdp2.js");
cdp(async b=>{
  await b.send("Page.enable");
  await b.send("Runtime.enable");
  await b.send("Page.addScriptToEvaluateOnNewDocument",{source:"window.__err=[];window.addEventListener('error',e=>window.__err.push(String(e.message)));"});
  const U=process.env.U;
  await b.go(U);await b.wait(1500);
  console.log("A hashes:",await b.ev("JSON.stringify({n:(window.CODE_HASHES||[]).length,p:window.PRESIDENT_HASH,app:(document.querySelector('#app')||{}).innerHTML?document.querySelector('#app').innerHTML.length:0})"));
  await b.ev("localStorage.clear();localStorage.setItem('sanaa_session_v1',JSON.stringify({id:'president',hash:window.PRESIDENT_HASH,president:true}))");
  await b.go(U);await b.wait(2500);
  console.log("B pres:",await b.ev("JSON.stringify({err:window.__err,nav:document.querySelector('#nav').children.length,app:document.querySelector('#app').innerHTML.length,body:document.body.innerText.slice(0,120).replace(/\\n+/g,' | ')})"));
  await b.ev("localStorage.clear();localStorage.setItem('sanaa_session_v1',JSON.stringify({id:'m1',hash:window.CODE_HASHES[0]}))");
  await b.go(U);await b.wait(2500);
  console.log("C mem:",await b.ev("JSON.stringify({err:window.__err,nav:document.querySelector('#nav').children.length,app:document.querySelector('#app').innerHTML.length,body:document.body.innerText.slice(0,160).replace(/\\n+/g,' | ')})"));
}).catch(e=>{console.error("ERR",e.message);process.exit(1)});
