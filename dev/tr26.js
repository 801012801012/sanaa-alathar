const cdp=require("/tmp/sanaa-alathar/dev/cdp2.js");
cdp(async b=>{
  await b.send("Page.enable");
  const U=process.env.U,out={};
  const seed=(done)=>b.ev("(()=>{const f=(window.FIELDS||[])[0].id;localStorage.clear();localStorage.setItem('sanaa_db_v1',JSON.stringify({users:{m1:{name:'محمد احمد علي',attempts:["+done+"?[{field:f,exam:1,mcq:6,graded:null,time:300,cheats:0,ts:Date.now(),qs:[],ans:[]}]:[],medals:[]}},content:{sections:[]},qedit:{},settings:{announce:'',published:false},keys:{},keymap:{}}));localStorage.setItem('sanaa_session_v1',JSON.stringify({id:'m1',hash:window.CODE_HASHES[0]}));return f})()");
  await b.go(U);await b.wait(900);
  await seed(true);
  await b.go(U);await b.wait(2200);
  await b.ev("(()=>{const b=[...document.querySelectorAll('#nav button')].find(x=>x.textContent.trim()==='الاختبارات');b.click()})()");
  await b.wait(800);
  out.fieldClick=await b.ev("(()=>{const f=document.querySelector('.fld');if(!f)return 'none';f.click();return 'clicked'})()");
  await b.wait(700);
  out.modalShown=await b.ev("(()=>{const m=document.getElementById('modal');return{hidden:m.classList.contains('hidden'),text:m.innerText.slice(0,40).replace(/\\n+/g,' ')}})()");
  await b.shot("/downloads/shots/qa23-finished-modal.png");
  await b.ev("(()=>{const b=[...document.querySelectorAll('#nav button')].find(x=>x.textContent.trim()==='المتصدرين');b.click()})()");
  await b.wait(800);
  out.modalAfterNav=await b.ev("(()=>{const m=document.getElementById('modal');return{hidden:m.classList.contains('hidden'),nav:document.body.innerText.includes('المتصدرين')}})()");
  // essay step alignment at 390
  await seed(false);
  await b.go(U);await b.wait(2200);
  await b.ev("(()=>{[...document.querySelectorAll('#nav button')].find(x=>x.textContent.trim()==='الاختبارات').click()})()");
  await b.wait(700);
  await b.ev("document.querySelector('.fld').click()");await b.wait(900);
  await b.ev("document.querySelector('#st').click()");await b.wait(1000);
  for(let i=0;i<10;i++){await b.ev("(()=>{const o=document.querySelector('.opt');if(o)o.click()})()");await b.wait(200)}
  await b.wait(600);
  out.essayStep=await b.ev("(()=>{const p=document.querySelector('#pv'),n=document.querySelector('#nx');if(!n)return{essay:false};const r=e=>{const q=e.getBoundingClientRect();return[Math.round(q.width),Math.round(q.height),Math.round(q.top)]};return{pv:r(p),nx:r(n)}})()");
  await b.shot("/downloads/shots/qa23-essay2.png");
  console.log(JSON.stringify(out,null,1));
}).catch(e=>{console.error("ERR",e.message);process.exit(1)});
