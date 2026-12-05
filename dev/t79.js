const cdp=require("/tmp/sanaa-alathar/dev/cdp2.js");
const U=process.env.U, old=process.env.OLD==="1";
const seed='(()=>{const db={users:{"aaaaaaaaaaaaaaaa":{name:"عبدالرحمن احمد عوض",attempts:[{field:"agri",exam:25,mcq:6,graded:[2,1.5,2,0.5,1],time:600,cheats:0,ts:1000,qs:[{q:"س1"}],ans:[1]}],medals:[],joined:1}},content:{sections:[]},qedit:{},settings:{announce:"",published:false},keys:{}};localStorage.setItem("sanaa_db_v1",JSON.stringify(db))})()';
cdp(async b=>{
  await b.send("Page.enable");
  await b.go(U);await b.ev("localStorage.clear()");await b.wait(400);
  if(old)await b.ev(seed);
  await b.go(U);await b.wait(1500);
  await b.ev("document.querySelector('#code').value="+JSON.stringify(process.env.PRESCODE)+";document.querySelector('#go').click()");
  await b.wait(8000);
  await b.ev("document.querySelectorAll('#nav button')[1].click()");await b.wait(6000);
  console.log("RES:",String(await b.ev("document.querySelector('#dbody').innerText")).slice(0,200).replace(/\n+/g," | "));
  await b.shot(process.env.SHOT+"-res.png");
  await b.ev("[...document.querySelectorAll('#nav button')].find(x=>x.textContent==='المتصدرين').click()");await b.wait(1500);
  console.log("BOARD:",String(await b.ev("document.querySelector('#app').innerText")).slice(0,250).replace(/\n+/g," | "));
  await b.shot(process.env.SHOT+"-board.png");
}).catch(e=>{console.error("ERR",e.message);process.exit(1)});
