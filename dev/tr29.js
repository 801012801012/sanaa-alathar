const cdp=require("/tmp/sanaa-alathar/dev/cdp2.js");
cdp(async b=>{
  await b.send("Page.enable");
  await b.send("Page.addScriptToEvaluateOnNewDocument",{source:"window.__net=[];window.__err=[];window.addEventListener('error',e=>window.__err.push(String(e.message)));(function(){const of=window.fetch;window.fetch=function(u,o){try{window.__net.push(String(u&&u.url||u))}catch(e){};return of.apply(this,arguments)};const X=window.XMLHttpRequest.prototype.open;window.XMLHttpRequest.prototype.open=function(m,u){try{window.__net.push(String(u))}catch(e){};return X.apply(this,arguments)}})();"});
  const U=process.env.U,out={};
  await b.go(U);await b.wait(900);
  await b.ev("localStorage.clear()");
  await b.go(U);await b.wait(2000);
  await b.ev("(()=>{const i=document.querySelector('#code');i.value='QA-0000-0001';i.dispatchEvent(new Event('input'))})()");
  await b.ev("document.querySelector('#go').click()");
  await b.wait(2500);
  out.afterLogin={body:String(await b.ev("document.body.innerText")).slice(0,60).replace(/\n+/g,' | '),toast:await b.ev("(()=>{const t=document.getElementById('toast');return t?t.textContent:''})()"),nav:await b.ev("document.querySelectorAll('#nav button').length")};
  // go to exams -> name gate appears
  await b.ev("(()=>{const x=[...document.querySelectorAll('#nav button')].find(y=>y.textContent.trim()==='الاختبارات');if(x)x.click()})()");await b.wait(900);
  const hasName=await b.ev("!!document.querySelector('#nm')");
  out.gateShown=hasName;
  if(hasName){await b.ev("(()=>{document.querySelector('#nm').value='تجربة الجودة الأولى';document.querySelector('#sv').click()})()");await b.wait(1500)}
  out.afterName=String(await b.ev("document.body.innerText")).slice(0,50).replace(/\n+/g,' | ');
  // start an exam and finish it
  await b.ev("(()=>{const x=[...document.querySelectorAll('#nav button')].find(y=>y.textContent.trim()==='الاختبارات');if(x)x.click()})()");await b.wait(900);
  out.flds=await b.ev("document.querySelectorAll('.fld').length");
  await b.ev("document.querySelector('.fld').click()");await b.wait(900);
  await b.ev("(()=>{const s=document.querySelector('#st');if(s)s.click()})()");await b.wait(1200);
  for(let i=0;i<10;i++){await b.ev("(()=>{const o=document.querySelector('.opt');if(o)o.click()})()");await b.wait(200)}
  for(let i=0;i<5;i++){await b.ev("(()=>{const t=document.querySelector('#es');if(t){t.value='جملة أولى للتجربة. جملة ثانية للتجربة.';document.querySelector('#nx').click()}})()");await b.wait(400)}
  await b.wait(1500);
  out.afterSubmit=String(await b.ev("document.body.innerText")).slice(0,80).replace(/\n+/g,' | ');
  out.stored=await b.ev("(()=>{const db=JSON.parse(localStorage.getItem('sanaa_db_v1')||'{}');const u=(db.users||{})['qa-demo'];return{user:!!u,name:u?u.name:'',attempts:u?u.attempts.length:0,keys:Object.keys(localStorage)}})()");
  out.net=await b.ev("window.__net.filter(u=>/supabase\\.co|ntfy\\.sh/.test(u))");
  out.netAll=(await b.ev("window.__net")).slice(0,8);
  out.err=await b.ev("window.__err||[]");
  // version label
  await b.ev("(()=>{const x=[...document.querySelectorAll('#nav button')].find(y=>y.textContent.trim()==='الإعدادات');if(x)x.click()})()");await b.wait(900);
  out.ver=await b.ev("(()=>{const t=document.body.innerText.match(/الإصدار[^\\n]*/);return t?t[0]:''})()");
  console.log(JSON.stringify(out,null,1));
}).catch(e=>{console.error("ERR",e.message);process.exit(1)});
