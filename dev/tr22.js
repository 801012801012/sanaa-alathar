const cdp=require("/tmp/sanaa-alathar/dev/cdp2.js");
cdp(async b=>{
  await b.send("Page.enable");
  await b.go(process.env.U);await b.wait(600);
  await b.ev("localStorage.clear();localStorage.setItem('sanaa_session_v1',JSON.stringify({id:'president',hash:'t',president:true}));localStorage.setItem('sanaa_db_v1',JSON.stringify({users:{},content:{sections:[]},qedit:{},settings:{announce:'',published:false},keys:{},keymap:{}}))");
  await b.go(process.env.U);await b.wait(2500);
  const t=String(await b.ev("document.body.innerText")).slice(0,120).replace(/\n+/g," | ");
  const nav=await b.ev("document.querySelector('#nav').children.length");
  const dash=await b.ev("!!document.querySelector('[data-t]')");
  console.log(JSON.stringify({body:t,navKids:nav,dashboardVisible:dash}));
}).catch(e=>{console.error("ERR",e.message);process.exit(1)});
