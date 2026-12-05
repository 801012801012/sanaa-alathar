const cdp=require("/tmp/sanaa-alathar/dev/cdp2.js");
const fs=require("fs");
cdp(async b=>{
  await b.send("Page.enable");await b.send("Page.addScriptToEvaluateOnNewDocument",{source:"window.__err=[];window.addEventListener('error',e=>window.__err.push(String(e.message)));"});
  const U=process.env.U, out={};
  const seed=async(o)=>b.ev("(()=>{localStorage.clear();const db={users:{m1:{name:'"+o.name+"',attempts:[],medals:[]}},content:{sections:[]},qedit:{},settings:{announce:'',published:false},keys:{},keymap:{}};localStorage.setItem('sanaa_db_v1',JSON.stringify(db));localStorage.setItem('sanaa_session_v1',JSON.stringify("+o.sess+"));})()");
  // 1 valid president session still restores
  await b.go(U);await b.wait(500);
  await seed({name:'',sess:"{id:'president',hash:window.PRESIDENT_HASH,president:true}"});
  await b.go(U);await b.wait(2200);
  out.presidentRestore={err:await b.ev("window.__err||[]"),nav:(await b.ev("document.querySelector('#nav').children.length")),dash:(await b.ev("!!document.querySelector('[data-t]')")),body:String(await b.ev("document.body.innerText")).slice(0,40).replace(/\n+/g,' ')};
  // 2 empty name -> name gate
  await seed({name:'',sess:"{id:'m1',hash:window.CODE_HASHES[0]}"});
  await b.go(U);await b.wait(2000);
  out.nameGate={err:await b.ev("window.__err||[]"),body:String(await b.ev("document.body.innerText")).slice(0,50).replace(/\n+/g,' ')};
  // 3 settings switches
  await seed({name:'محمد احمد علي',sess:"{id:'m1',hash:window.CODE_HASHES[0]}"});
  await b.go(U);await b.wait(2200);
  await b.ev("document.querySelectorAll('#nav button')[4].click()");await b.wait(900);
  out.settingsErr=await b.ev("window.__err||[]");out.settings=await b.ev("(()=>{const s=[...document.querySelectorAll('.sw')];return{switches:s.length,trk:s.map(x=>{const t=x.querySelector('.tr').getBoundingClientRect();return[Math.round(t.width),Math.round(t.height)]}),native:[...document.querySelectorAll('input[type=checkbox]')].filter(i=>!i.closest('.sw')).length}})()");
  await b.shot("/downloads/shots/qa23-settings.png");
  // 4 exam: reach essay question, measure step row, empty-next toast
  await b.ev("document.querySelectorAll('#nav button')[1].click()");await b.wait(900);
  out.fieldClick=await b.ev("(()=>{const f=document.querySelector('.fld')||document.querySelector('[data-f]');if(!f)return 'no field';f.click();return 'ok'})()");
  await b.wait(1200);
  out.examStart=await b.ev("(()=>{const s=document.querySelector('#st');if(s){s.click();return 'started'}return 'no start btn'})()");
  await b.wait(1200);
  for(let i=0;i<10;i++){const r=await b.ev("(()=>{const o=document.querySelector('.opt');if(!o)return 'noopt';o.click();return 'ok'})()");if(r!=='ok'){out.mcqErr=r;break}await b.wait(220)}
  await b.wait(600);
  out.essayStep=await b.ev("(()=>{const p=document.querySelector('#pv'),n=document.querySelector('#nx'),t=document.querySelector('#es');if(!t)return {essay:false};const r=e=>{const q=e.getBoundingClientRect();return [Math.round(q.width),Math.round(q.height),Math.round(q.top)]};return {essay:true,pv:r(p),nx:r(n),lines:p?Math.round(p.getBoundingClientRect().height/22):0}})()");
  await b.shot("/downloads/shots/qa23-essay.png");
  out.toast=await b.ev("(()=>{document.querySelector('#nx').click();const t=document.getElementById('toast');return{shown:!!t,text:t?t.textContent:'',opacity:t?getComputedStyle(t).opacity:''}})()");
  await b.wait(400);
  await b.shot("/downloads/shots/qa23-toast.png");
  console.log(JSON.stringify(out,null,1));
}).catch(e=>{console.error("ERR",e.message);process.exit(1)});
