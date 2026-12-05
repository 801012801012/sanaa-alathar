const cdp=require("/tmp/sanaa-alathar/dev/cdp2.js");
cdp(async b=>{
  await b.send("Page.enable");
  await b.go(process.env.U);
  await b.wait(2500);
  console.log("TEXT:",String(await b.ev("document.body.innerText")).slice(0,200).replace(/\n+/g," | "));
  await b.shot(process.env.SHOT+".png");
}).catch(e=>{console.error("ERR",e.message);process.exit(1)});
