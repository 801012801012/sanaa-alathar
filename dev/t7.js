const cdp=require("./cdp.js");const U="http://localhost:8123/index.html";
const F=["general","recycle","tech","agri","clean","writers","quran","recite","poets","arts"];
cdp(async b=>{
 const login=async()=>{await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
  await b.ev(`document.querySelector('#code').value='2MZGYA';document.querySelector('#go').click()`);await b.wait(500);
  await b.ev(`if(document.querySelector('#nm')){document.querySelector('#nm').value='هبة سامي فؤاد';document.querySelector('#sv').click()}`);await b.wait(300);
  await b.ev(`document.querySelector('[data-go=home]').click()`);await b.wait(250)};
 await login();
 console.log("ready-flags:",(await b.ev("[...document.querySelectorAll('.fld small')].map(x=>x.innerText).join(',')")));
 await b.shot("/downloads/shots/80-all-fields.png");
 for(const f of F){
  await b.ev("localStorage.removeItem('sanaa_active_v1')");
  await b.ev(`document.querySelector('[data-f=${f}]').click()`);await b.wait(200);
  const m=await b.ev("document.querySelector('#modal').innerText");
  if(!m||!m.includes("ابدأ الآن")){console.log(f,"NO-START",String(m).slice(0,40));continue}
  await b.ev(`document.querySelector('#st').click()`);await b.wait(350);
  const t=await b.ev("document.querySelector('#app').innerText");
  const ok=/سؤال 1 من 15/.test(t)||/سؤال 1 من 15/.test(String(t));
  console.log(f, ok?"ok":"BAD", String(t).replace(/\n/g," | ").slice(0,90));
  if(f==="poets"||f==="arts") await b.shot(`/downloads/shots/81-${f}-exam.png`);
  await b.ev("localStorage.removeItem('sanaa_active_v1')");
  await b.ev(`document.querySelector('#app').innerHTML=''`);
  await login();
 }
});
