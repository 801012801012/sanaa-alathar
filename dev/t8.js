const cdp=require("./cdp.js");const U="http://localhost:8123/index.html";
cdp(async b=>{
 await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
 await b.ev("window.__errs=[];window.addEventListener('error',e=>__errs.push(e.message))");
 await b.ev(`document.querySelector('#code').value='2MZGYA';document.querySelector('#go').click()`);await b.wait(500);
 await b.ev(`if(document.querySelector('#nm')){document.querySelector('#nm').value='كريم عادل فتحي';document.querySelector('#sv').click()}`);await b.wait(300);
 await b.ev(`document.querySelector('[data-go=home]').click()`);await b.wait(250);
 for(const f of ["arts","recite","clean"]){
  await b.ev(`document.querySelector('[data-f=${f}]').click()`);await b.wait(200);
  await b.ev(`document.querySelector('#st').click()`);await b.wait(300);
  const t=await b.ev("document.querySelector('#app').innerText");
  console.log(f,/سؤال 1 من 15/.test(String(t))?"ok":"BAD");
  await b.ev("localStorage.removeItem('sanaa_active_v1')");await b.ev("location.reload()");await b.wait(600);
  await b.ev(`document.querySelector('[data-go=home]').click()`);await b.wait(250);
 }
 console.log("errors:",JSON.stringify(await b.ev("__errs")));
});
