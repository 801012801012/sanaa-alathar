const P="/tmp/sanaa-alathar/dev/cdp2.js";process.env.PORT="9333";const cdp=require(P);
const U=process.env.SITE,NAME="مستخدم تجربة الدرجة";
cdp(async b=>{
  await b.send("Page.enable");
  await b.go(U);await b.ev("localStorage.clear()");await b.go(U);await b.wait(1200);
  await b.ev("document.querySelector('#code').value="+JSON.stringify(process.env.PRESCODE)+";document.querySelector('#go').click()");
  await b.wait(16000);
  console.log("pres-posted:",String(await b.ev("(async()=>{try{return String(await window.__sanaa.pg({name:"+JSON.stringify(NAME)+"},{field:'agri',graded:[2,2,2,2,2],mcqOv:null,mcq:5}))}catch(e){return 'ERR:'+e.message}})()")));
}).catch(e=>{console.error("ERR",e.message);process.exit(1)});
