const CDP=require('./cdp2.js');
(async()=>{
  const b=new CDP('http://127.0.0.1:9333');
  await b.connect();
  const url=process.env.SITE||'http://127.0.0.1:8123/index.html';
  await b.goto(url);
  await new Promise(r=>setTimeout(r,1500));
  const out=await b.eval(`(async()=>{
    const t='tpc-br-'+Math.random().toString(36).slice(2,8);
    const p=await fetch('https://ntfy.sh/'+t,{method:'POST',body:'x'.repeat(1500)});
    const r1=await fetch('https://ntfy.sh/'+t+'/json?poll=1&since=all').then(r=>r.text());
    await new Promise(r=>setTimeout(r,300));
    const r2=await fetch('https://ntfy.sh/'+t+'/json?poll=1&since=all').then(r=>r.text());
    return {t,post:p.status,r1len:r1.length,r1:r1.slice(0,120),r2len:r2.length};
  })()`);
  console.log(JSON.stringify(out,null,1));
  b.close();process.exit(0);
})();
