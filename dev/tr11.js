const cdp=require("/tmp/sanaa-alathar/dev/cdp2.js");
const U=process.env.U;
cdp(async b=>{
  await b.send("Page.enable");
  await b.send("Runtime.enable");
  await b.go(U);
  await b.wait(1500);
  console.log("PROBE1:",await b.ev("JSON.stringify({gc:typeof gradesCanvas,gp:typeof gradesPrint,f:typeof feed,me:!!window.me,err:window.__err||null,body:document.body.innerText.slice(0,120)})"));
}).catch(e=>{console.error("ERR",e.message);process.exit(1)});
