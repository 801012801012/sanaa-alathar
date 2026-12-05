const cdp=require("/tmp/sanaa-alathar/dev/cdp2.js");
cdp(async b=>{
  await b.send("Page.enable");
  await b.go(process.env.U);
  await b.wait(1500);
  console.log(await b.ev("JSON.stringify({exportRows:typeof exportRows,gradesRows:typeof gradesRows,gradesTitle:typeof gradesTitle,dExport:typeof dExport,feed:typeof feed,dash:typeof dash,scripts:[...document.scripts].map(s=>s.src||'inline')})"));
}).catch(e=>{console.error("ERR",e.message);process.exit(1)});
