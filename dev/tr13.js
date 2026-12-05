const cdp=require("/tmp/sanaa-alathar/dev/cdp2.js");
cdp(async b=>{
  await b.send("Page.enable");
  await b.go(process.env.U);
  await b.wait(1200);
  console.log(await b.ev(`(async()=>{const r=await fetch('/app.js');const t=await r.text();
    return JSON.stringify({status:r.status,len:t.length,hasDash:t.includes('function dash'),hasFeed:t.includes('function feed'),
      dash:typeof dash,winDash:typeof window.dash,feed:typeof feed,winFeed:typeof window.feed})})()`));
}).catch(e=>{console.error("ERR",e.message);process.exit(1)});
