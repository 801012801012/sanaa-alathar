const cdp=require("/tmp/sanaa-alathar/dev/cdp2.js");
cdp(async b=>{
  await b.send("Page.enable");
  await b.send("Runtime.enable");
  await b.go(process.env.U);
  await b.wait(2000);
  console.log("BODY:",String(await b.ev("document.body.innerText")).slice(0,160).replace(/\n+/g," | "));
  console.log("HAS LOGIN:",await b.ev("!!document.querySelector('#code')"));
  console.log("NAVKIDS:",await b.ev("document.querySelector('#nav')?document.querySelector('#nav').children.length:-1"));
  console.log("SESS:",await b.ev("localStorage.getItem('sanaa_session_v1')"));
}).catch(e=>{console.error("ERR",e.message);process.exit(1)});
