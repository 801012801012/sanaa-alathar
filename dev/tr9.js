const cdp=require("/tmp/sanaa-alathar/dev/cdp2.js");
const U=process.env.U, W=+(process.env.W||360), ROLE=process.env.ROLE||"member", SHOT=process.env.SHOT||"";
const CODE=process.env.TCODE||"TESTMEMBER1";
cdp(async b=>{
  await b.send("Page.enable");
  await b.go(U);
  await b.ev(`window.__h=async function(){const enc=new TextEncoder();const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");const sha=async c=>hex(await crypto.subtle.digest("SHA-256",enc.encode("sanaa:"+c.toUpperCase())));return {hex,sha}}`);
  if(ROLE==="president"){
    await b.ev(`(()=>{localStorage.clear();localStorage.setItem('sanaa_session_v1',JSON.stringify({id:'president',hash:'t',president:true}));localStorage.setItem('sanaa_db_v1',JSON.stringify({users:{},content:{sections:[]},qedit:{},settings:{announce:'',published:false},keys:{},keymap:{}}))})()`);
    await b.go(U);await b.wait(2200);
  } else {
    const hash=await b.ev(`(async()=>{const h=await window.__h();return await h.sha(${JSON.stringify(CODE)})})()`);
    const id=hash.slice(0,16);
    await b.ev(`(()=>{localStorage.clear();const db={users:{${JSON.stringify(id)}:{name:"عضو تجريبي تجريبي",attempts:[],medals:[],joined:1}},content:{sections:[]},qedit:{},settings:{announce:"",published:false},keys:{},keymap:{}};localStorage.setItem("sanaa_db_v1",JSON.stringify(db))})()`);
    await b.go(U);await b.wait(700);
    await b.ev(`CODE_HASHES.push(${JSON.stringify(hash)})`);
    await b.ev(`document.querySelector('#code').value=${JSON.stringify(CODE)};document.querySelector('#go').click()`);
    await b.wait(8000);
    await b.ev("const k=document.querySelector('#rkn');if(k)k.click();else{const c=document.querySelector('.modal .btn');if(c)c.click()}");
    await b.wait(500);
    await b.ev("go('menu')");
    await b.wait(700);
  }
  console.log(ROLE,W,"NAV:",await b.ev(`(()=>{const n=document.querySelector('#nav');const h=document.querySelector('header').getBoundingClientRect();const nr=n.getBoundingClientRect();
    const btns=[...n.querySelectorAll('button')].map(x=>{const r=x.getBoundingClientRect();return {t:x.textContent,w:Math.round(r.width),full:r.left>=nr.left-1&&r.right<=nr.right+1}});
    return JSON.stringify({navH:Math.round(nr.height),headH:Math.round(h.height),scroll:n.scrollWidth,client:n.clientWidth,btns})})()`));
  if(SHOT)await b.shot(SHOT);
}).catch(e=>{console.error("ERR",e.message);process.exit(1)});
