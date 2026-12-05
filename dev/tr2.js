const cdp=require("/tmp/sanaa-alathar/dev/cdp2.js");
const U=process.env.U, SHOT=process.env.SHOT||"/tmp/shots/mem";
const CODE=process.env.TCODE||"TESTMEMBER1";
const NAME=process.env.TNAME||"عضو تجريبي تجريبي";
const ID=process.env.TID||"af23984e9503ab5b";
const PRELUDE=`window.__h=async function(){
  const enc=new TextEncoder();
  const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");
  const sha=async c=>hex(await crypto.subtle.digest("SHA-256",enc.encode("sanaa:"+c.toUpperCase())));
  return {hex,sha};
}`;
cdp(async b=>{
  await b.send("Page.enable");
  await b.go(U);
  await b.ev(PRELUDE);
  const hash=await b.ev(`(async()=>{const h=await window.__h();return await h.sha(${JSON.stringify(CODE)})})()`);
  const id=hash.slice(0,16);
  console.log("MEMBER ID:",id,"expected",ID);
  // seed the member's phone state: one old submitted attempt in agri, exam 7
  await b.ev(`(()=>{localStorage.clear();const now=Date.now();
    const db={users:{${JSON.stringify(id)}:{name:${JSON.stringify(NAME)},attempts:[{field:"agri",exam:7,mcq:5,graded:[2,2,1,1,2],gAt:now-3000000,time:600,cheats:0,ts:now-3600000,qs:[{q:"س1",o:["أ","ب"],a:0}],ans:[0],sent:true,gsent:true}],medals:[],joined:1}},
      content:{sections:[]},qedit:{},settings:{announce:"",published:false},keys:{},keymap:{}};
    localStorage.setItem("sanaa_db_v1",JSON.stringify(db))})()`);
  await b.go(U);await b.wait(800);
  await b.ev(`CODE_HASHES.push(${JSON.stringify(hash)})`);
  await b.ev(`document.querySelector('#code').value=${JSON.stringify(CODE)};document.querySelector('#go').click()`);
  await b.wait(12000);
  const modal1=String(await b.ev("(document.querySelector('#modal')||{}).innerText||''"));
  console.log("MODAL1:",modal1.replace(/\n+/g," | "));
  await b.shot(SHOT+"-notice.png");
  const st=await b.ev(`(()=>{const d=JSON.parse(localStorage.getItem("sanaa_db_v1"));const u=d.users[${JSON.stringify(id)}]||{};return JSON.stringify({attempts:(u.attempts||[]).length,rst:d.rst||null})})()`);
  console.log("STATE:",st);
  // close notice, open exams
  await b.ev("const k=document.querySelector('#rkn');if(k)k.click();else closeModal()");
  await b.wait(400);
  await b.ev("document.querySelector('[data-go=\"home\"]').click()");
  await b.wait(900);
  const home=String(await b.ev("document.querySelector('#app').innerText"));
  console.log("HOME:",home.slice(0,300).replace(/\n+/g," | "));
  await b.shot(SHOT+"-home.png");
  await b.ev("document.querySelector('[data-f=\"agri\"]').click()");
  await b.wait(900);
  const modalCls=String(await b.ev("(document.querySelector('#modal')||{}).className"));
  const modal2=String(await b.ev("(document.querySelector('#modal')||{}).innerText||''"));
  console.log("MODAL CLASS:",modalCls,"| MODAL2:",modal2.replace(/\n+/g," | "));
  await b.shot(SHOT+"-start.png");
  await b.ev("document.querySelector('#st').click()");
  await b.wait(1500);
  const examInfo=String(await b.ev("document.querySelector('#app').innerText"));
  console.log("EXAM:",examInfo.slice(0,260).replace(/\n+/g," | "));
  await b.shot(SHOT+"-exam.png");
  const num=examInfo.match(/امتحان رقم (\d+)/);
  console.log("EXAM NUMBER:",num?num[1]:"?");
}).catch(e=>{console.error("ERR",e.message);process.exit(1)});
