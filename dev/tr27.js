const cdp=require("/tmp/sanaa-alathar/dev/cdp2.js");
cdp(async b=>{
  await b.send("Page.enable");
  await b.send("Page.addScriptToEvaluateOnNewDocument",{source:"window.__err=[];window.addEventListener('error',e=>window.__err.push(String(e.message)));"});
  const U=process.env.U,out={};
  await b.go(U);await b.wait(900);
  await b.ev("(()=>{const f=(window.FIELDS||[])[0].id;localStorage.clear();localStorage.setItem('sanaa_db_v1',JSON.stringify({users:{m1:{name:'محمد احمد علي',attempts:[],medals:[]}},content:{sections:[]},qedit:{},settings:{announce:'',published:false},keys:{},keymap:{}}));localStorage.setItem('sanaa_session_v1',JSON.stringify({id:'m1',hash:window.CODE_HASHES[0]}));})()");
  await b.go(U);await b.wait(2500);
  out.step1=await b.ev("JSON.stringify({nav:[...document.querySelectorAll('#nav button')].map(x=>x.textContent),body:document.body.innerText.slice(0,80).replace(/\\n+/g,' | ')})");
  out.click=await b.ev("(()=>{const x=[...document.querySelectorAll('#nav button')].find(y=>y.textContent.trim()==='الاختبارات');if(!x)return 'no nav btn';x.click();return 'clicked'})()");
  await b.wait(1000);
  out.step2=await b.ev("JSON.stringify({fld:document.querySelectorAll('.fld').length,app:document.querySelector('#app').innerHTML.length,body:document.body.innerText.slice(0,120).replace(/\\n+/g,' | ')})");
  out.err=await b.ev("window.__err||[]");
  console.log(JSON.stringify(out,null,1));
}).catch(e=>{console.error("ERR",e.message);process.exit(1)});
