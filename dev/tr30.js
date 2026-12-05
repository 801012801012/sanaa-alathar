const cdp=require("/tmp/sanaa-alathar/dev/cdp2.js");
cdp(async b=>{
  await b.send("Page.enable");
  await b.send("Page.addScriptToEvaluateOnNewDocument",{source:"window.__net=[];window.__err=[];window.addEventListener('error',e=>window.__err.push(String(e.message)));(function(){const of=window.fetch;window.fetch=function(u,o){try{window.__net.push(String(u&&u.url||u))}catch(e){};return of.apply(this,arguments)}})();"});
  const U=process.env.U,out={};
  await b.go(U);await b.wait(900);await b.ev("localStorage.clear()");
  await b.go(U);await b.wait(2200);
  await b.ev("(()=>{const i=document.querySelector('#code');i.value='test-member-0003';i.dispatchEvent(new Event('input'));document.querySelector('#go').click()})()");
  await b.wait(4000);
  await b.ev("(()=>{const x=[...document.querySelectorAll('#nav button')].find(y=>y.textContent.trim()==='الاختبارات');if(x)x.click()})()");await b.wait(900);
  out.gate=await b.ev("!!document.querySelector('#nm')");
  if(out.gate){await b.ev("(()=>{document.querySelector('#nm').value='عضو تجربة الثاني';document.querySelector('#sv').click()})()");await b.wait(2500)}
  await b.ev("(()=>{const x=[...document.querySelectorAll('#nav button')].find(y=>y.textContent.trim()==='الاختبارات');if(x)x.click()})()");await b.wait(900);
  out.flds=await b.ev("document.querySelectorAll('.fld').length");
  await b.ev("document.querySelector('.fld').click()");await b.wait(900);
  await b.ev("(()=>{const s=document.querySelector('#st');if(s)s.click()})()");await b.wait(1200);
  for(let i=0;i<10;i++){await b.ev("(()=>{const o=document.querySelector('.opt');if(o)o.click()})()");await b.wait(200)}
  for(let i=0;i<5;i++){await b.ev("(()=>{const t=document.querySelector('#es');if(t){t.value='جملة أولى للتجربة. جملة ثانية للتجربة.';document.querySelector('#nx').click()}})()");await b.wait(400)}
  await b.wait(6000);
  out.after=String(await b.ev("document.body.innerText")).slice(0,80).replace(/\n+/g,' | ');
  out.stored=await b.ev("(()=>{const db=JSON.parse(localStorage.getItem('sanaa_db_v1')||'{}');const u=Object.values(db.users||{})[0]||{};return{name:u.name||'',attempts:(u.attempts||[]).length,cloud:(u.attempts||[]).map(a=>!!a.cloud)}})()");
  out.supa=(await b.ev("window.__net")).filter(u=>/supabase\.co/.test(u));
  out.err=await b.ev("window.__err||[]");
  console.log(JSON.stringify(out,null,1));
}).catch(e=>{console.error("ERR",e.message);process.exit(1)});
