const fs=require("fs");
const cdp=require("/tmp/sanaa-alathar/dev/cdp2.js");
const U=process.env.U, W=+(process.env.W||390), H=+(process.env.H||844);
cdp(async b=>{
  await b.send("Page.enable");
  await b.send("Emulation.setDeviceMetricsOverride",{width:W,height:H,deviceScaleFactor:2,mobile:true});
  await b.go(U);await b.wait(500);
  await b.ev(`(()=>{localStorage.clear();
    const names=["عبدالرحمن احمد عوض","مريم سيد حسن","يوسف خالد ابراهيم","سلمى محمد علي","احمد سمير فتحي","نور الدين مصطفى"];
    const users={};
    names.forEach((n,i)=>{
      const f=FIELDS[i%FIELDS.length].id;
      const qs=[],ans=[];for(let k=0;k<10;k++){qs.push({q:"س"+(k+1),o:["أ","ب","ج","د"],a:0});ans.push(0)}for(let k=0;k<5;k++){qs.push({q:"مقالي "+(k+1),essay:true});ans.push("إجابة")}
      users["u"+i]={name:n,attempts:[{field:f,exam:3,mcq:6,mcqOv:[1,1,1,1,1,1,0,0,0,0],graded:[3,2,1,2,2].map(x=>Math.max(0,x-(i%3))),time:720,gAt:Date.now(),qs,ans}],medals:[],joined:1};
    });
    const db={users,content:{sections:[]},qedit:{},settings:{announce:"يوم الأحد",published:true,school:"مدرسة المقطم"},keys:{},keymap:{}};
    localStorage.setItem("sanaa_db_v1",JSON.stringify(db));
    localStorage.setItem("sanaa_session_v1",JSON.stringify({id:"president",hash:"t",president:true}));
  })()`);
  await b.go(U);await b.wait(2200);
  await b.ev("window.__blobs=[];const __o=URL.createObjectURL;URL.createObjectURL=x=>{window.__blobs.push(x);return __o(x)}");
  await b.ev("window.__sanaa.dsh()");await b.wait(900);
  const clicked=await b.ev("(()=>{const t=[...document.querySelectorAll('[data-t]')].find(x=>x.dataset.t==='exp');if(!t)return 'no-tab';t.click();return 'ok'})()");
  console.log("TABCLICK:",clicked);
  await b.wait(800);
  console.log("SCREEN:",String(await b.ev("(document.querySelector('#dbody')||{}).innerText||''")).slice(0,140).replace(/\n+/g," | "));
  await b.shot("/tmp/shots/export-screen.png");
  const dl=await b.ev("(()=>{const b=document.querySelector('#dlimg');if(!b)return 'no-btn';b.click();return 'clicked'})()");
  console.log("JPG:",dl);
  await b.wait(1500);
  console.log("BLOBINFO:",await b.ev("JSON.stringify({n:window.__blobs.length,size:window.__blobs[0]?window.__blobs[0].size:0,type:window.__blobs[0]?window.__blobs[0].type:''})"));
  const data=await b.ev(`(async()=>{const bl=window.__blobs[0];if(!bl)return "";return await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(bl)})})()`);
  if(data&&data.startsWith("data:image"))fs.writeFileSync("/tmp/shots/export-out.jpg",Buffer.from(data.split(",")[1],"base64"));
  console.log("SAVED:",data?data.length:0);
  console.log("MSG:",await b.ev("String((document.querySelector('#exm')||{}).textContent||'')"));
  const pr=await b.ev(`(()=>{window.__html="";const o=window.open;window.open=()=>{const d={document:{write:h=>{window.__html+=h}},close:()=>{},print:()=>{}};return d};
    try{document.querySelector('#dlpr').click()}catch(e){return "ERR "+e.message}finally{window.open=o}
    return JSON.stringify({len:window.__html.length,hasName:window.__html.includes("عبدالرحمن احمد عوض"),hasTitle:window.__html.includes("مبادرة صناع الأثر"),rows:(window.__html.match(/class="r"/g)||[]).length})})()`);
  console.log("PRINT:",pr);
}).catch(e=>{console.error("ERR",e.message);process.exit(1)});
