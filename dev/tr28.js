const cdp=require("/tmp/sanaa-alathar/dev/cdp2.js");
cdp(async b=>{
  await b.send("Page.enable");
  await b.send("Page.addScriptToEvaluateOnNewDocument",{source:"window.__err=[];window.addEventListener('error',e=>window.__err.push(String(e.message)));"});
  const U=process.env.U,out={};
  await b.go(U);await b.wait(900);
  await b.ev("(()=>{localStorage.clear();localStorage.setItem('sanaa_db_v1',JSON.stringify({users:{m1:{name:'محمد احمد علي',attempts:[],medals:[]}},content:{sections:[]},qedit:{},settings:{announce:'',published:false},keys:{},keymap:{}}));localStorage.setItem('sanaa_session_v1',JSON.stringify({id:'m1',hash:window.CODE_HASHES[0]}));})()");
  await b.go(U);await b.wait(2500);
  // modal must close when the page changes
  await b.ev("document.getElementById('modal').classList.remove('hidden');document.getElementById('modal').innerHTML='<div class=box><h3>تمام</h3></div>'");
  out.before={hidden:await b.ev("document.getElementById('modal').classList.contains('hidden')")};
  await b.ev("(()=>{[...document.querySelectorAll('#nav button')].find(x=>x.textContent.trim()==='المتصدرين').click()})()");
  await b.wait(800);
  out.after={hidden:await b.ev("document.getElementById('modal').classList.contains('hidden')"),page:await b.ev("document.querySelector('#app').innerText.slice(0,20)")};
  // essay step row at 390
  await b.ev("(()=>{[...document.querySelectorAll('#nav button')].find(x=>x.textContent.trim()==='الاختبارات').click()})()");
  await b.wait(800);
  out.flds=await b.ev("document.querySelectorAll('.fld').length");
  await b.ev("document.querySelector('.fld').click()");await b.wait(900);
  out.startBtn=await b.ev("!!document.querySelector('#st')");
  await b.ev("(()=>{const s=document.querySelector('#st');if(s)s.click()})()");await b.wait(1200);
  out.opt=await b.ev("document.querySelectorAll('.opt').length");
  for(let i=0;i<10;i++){await b.ev("(()=>{const o=document.querySelector('.opt');if(o)o.click()})()");await b.wait(230)}
  await b.wait(700);
  out.essayStep=await b.ev("(()=>{const p=document.querySelector('#pv'),n=document.querySelector('#nx');if(!n)return{essay:false,body:document.querySelector('#app').innerText.slice(0,40)};const r=e=>{const q=e.getBoundingClientRect();return[Math.round(q.width),Math.round(q.height),Math.round(q.top)]};return{pv:r(p),nx:r(n)}})()");
  await b.shot("/downloads/shots/qa23-essay2.png");
  out.err=await b.ev("window.__err||[]");
  console.log(JSON.stringify(out,null,1));
}).catch(e=>{console.error("ERR",e.message);process.exit(1)});
