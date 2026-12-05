const cdp=require("/tmp/sanaa-alathar/dev/cdp2.js");
cdp(async b=>{
  await b.send("Page.enable");
  await b.send("Page.addScriptToEvaluateOnNewDocument",{source:"window.__err=[];window.addEventListener('error',e=>window.__err.push(String(e.message)));window.__toast=[];setInterval(()=>{const t=document.getElementById('toast');if(t&&t.textContent&&t.style.opacity==='1'&&window.__toast[window.__toast.length-1]!==t.textContent)window.__toast.push(t.textContent)},120);"});
  const U=process.env.U, out={steps:[]};
  const snap=async(name,file)=>{
    const info=await b.ev("(()=>{const t=document.body.innerText.replace(/\\n+/g,' | ').slice(0,260);const btns=[...document.querySelectorAll('#app button')].map(x=>x.textContent.trim()).slice(0,14);return {text:t,buttons:btns}})()");
    out.steps.push({name,file,info});
    if(file) await b.shot(file);
  };
  await b.go(U);await b.wait(2500);
  await b.ev("localStorage.clear();localStorage.setItem('sanaa_prefs',JSON.stringify({theme:'light'}))");
  await b.go(U);await b.wait(2000);
  await snap("login","/downloads/pass-01-login.png");
  await b.ev("(()=>{const i=document.querySelector('#code');i.value='ZZZZ-0000';i.dispatchEvent(new Event('input'));document.querySelector('#go').click()})()");
  await b.wait(2200);
  await snap("wrong code","/downloads/pass-02-wrongcode.png");
  await b.ev("(()=>{const i=document.querySelector('#code');i.value='QA-0000-0001';i.dispatchEvent(new Event('input'));document.querySelector('#go').click()})()");
  await b.wait(3000);
  await snap("name step","/downloads/pass-03-name.png");
  await b.ev("(()=>{const i=document.querySelector('#nm');if(!i)return;i.value='طالب تجربة الاختبار';i.dispatchEvent(new Event('input'));document.querySelector('#sv').click()})()");
  await b.wait(2500);
  await snap("menu","/downloads/pass-04-menu.png");
  for(const [label,file] of [["الاختبارات","/downloads/pass-05-fields.png"],["ملفي","/downloads/pass-06-profile.png"],["الإعدادات","/downloads/pass-07-settings.png"],["الحائط","/downloads/pass-08-feed.png"]]){
    await b.ev("(()=>{const x=[...document.querySelectorAll('#nav button')].find(y=>y.textContent.trim()==='"+label+"');if(x)x.click()})()");
    await b.wait(1800);
    await snap(label,file);
  }
  await b.ev("(()=>{const x=[...document.querySelectorAll('#nav button')].find(y=>y.textContent.trim()==='الاختبارات');if(x)x.click()})()");
  await b.wait(1500);
  out.startExam=await b.ev("(()=>{const f=document.querySelector('#app .fld');if(!f)return 'no field tile';f.click();return 'clicked field'})()");
  await b.wait(1800);
  await snap("after field tap","/downloads/pass-09-fieldtap.png");
  out.startBtn=await b.ev("(()=>{const b=[...document.querySelectorAll('#app button')].find(x=>/ابدأ|ابدأ الامتحان|تمام/.test(x.textContent));if(!b)return 'no start button';b.click();return b.textContent.trim()})()");
  await b.wait(2000);
  await snap("q1","/downloads/pass-10-q1.png");
  for(let i=0;i<12;i++){
    const r=await b.ev("(()=>{const o=[...document.querySelectorAll('#app .opt, #app button.opt')];if(o.length){o[0].click();return 'opt'}const n=document.querySelector('#nx');if(n){n.click();return 'nx'}return 'none'})()");
    await b.wait(700);
    if(r==="none")break;
  }
  await snap("essay","/downloads/pass-11-essay.png");
  out.essayShort=await b.ev("(()=>{const t=document.querySelector('#es');if(!t)return 'no essay box';t.value='قصير';const n=document.querySelector('#nx');if(n)n.click();return 'clicked next with a one-word answer'})()");
  await b.wait(1200);
  out.toasts=await b.ev("window.__toast.slice(-4)");
  out.err=await b.ev("window.__err||[]");
  console.log(JSON.stringify(out,null,1));
}).catch(e=>{console.error("ERR",e.message);process.exit(1)});
