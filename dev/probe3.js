const cdp=require("/tmp/sanaa-alathar/dev/cdp2.js");
cdp(async b=>{
  await b.send("Page.enable");
  await b.send("Page.addScriptToEvaluateOnNewDocument",{source:"window.__toast=[];setInterval(()=>{const t=document.getElementById('toast');if(t&&t.textContent&&t.style.opacity==='1'&&window.__toast[window.__toast.length-1]!==t.textContent)window.__toast.push(t.textContent)},120);"});
  const U=process.env.U, out={};
  await b.go(U);await b.wait(1800);
  await b.ev("localStorage.clear();localStorage.setItem('sanaa_prefs',JSON.stringify({theme:'light'}))");
  await b.go(U);await b.wait(1400);
  await b.ev("(()=>{const i=document.querySelector('#code');i.value='QA-0000-0001';i.dispatchEvent(new Event('input'));document.querySelector('#go').click()})()");
  await b.wait(2200);
  await b.ev("(()=>{const i=document.querySelector('#nm');if(!i)return;i.value='طالب تجربة الاختبار';i.dispatchEvent(new Event('input'));document.querySelector('#sv').click()})()");
  await b.wait(1800);
  await b.ev("(()=>{const x=[...document.querySelectorAll('#nav button')].find(y=>y.textContent.trim()==='الاختبارات');if(x)x.click()})()");
  await b.wait(1200);
  await b.ev("(()=>{const f=document.querySelector('#app .fld');if(f)f.click()})()");
  await b.wait(900);
  out.modalText=await b.ev("(()=>{const m=document.querySelector('#modal');return m?m.innerText.slice(0,200):'none'})()");
  await b.shot("/downloads/pass-09-confirm.png");
  out.modalBtns=await b.ev("(()=>[...document.querySelectorAll('#modal button')].map(x=>x.textContent.trim()))()");
  out.startClick=await b.ev("(()=>{const bs=[...document.querySelectorAll('#modal button')];const b=bs.find(x=>x.textContent.includes('ابدأ الآن'));if(!b)return 'none';b.click();return b.textContent.trim()})()");
  await b.wait(2000);
  out.q1=await b.ev("document.querySelector('#app').innerText.slice(0,220)");
  await b.shot("/downloads/pass-10-q1.png");
  for(let i=0;i<14;i++){
    const r=await b.ev("(()=>{const o=[...document.querySelectorAll('#app .opt')];if(o.length){o[0].click();return 'opt'}const n=document.querySelector('#nx');if(n){n.click();return 'nx'}return 'none'})()");
    await b.wait(500);
    if(r==='none')break;
  }
  out.essayScreen=await b.ev("(()=>{const t=document.querySelector('#es');return {hasEssayBox:!!t,text:document.querySelector('#app').innerText.slice(0,200)}})()");
  await b.shot("/downloads/pass-11-essay.png");
  for(let i=0;i<6;i++){
    const r=await b.ev("(()=>{const t=document.querySelector('#es');if(t){t.value='المبادرة ساعدتني أتعلم مهارات جديدة، وشاركت في أنشطة مفيدة مع الفريق.';t.dispatchEvent(new Event('input'))}const n=document.querySelector('#nx');if(!n)return 'no next';n.click();return 'next'})()");
    await b.wait(700);
    if(r==='no next')break;
    const done=await b.ev("(()=>{const h=document.querySelector('#app h2');return h?h.textContent:''})()");
    if(/تم تسليم/.test(done))break;
  }
  await b.wait(1500);
  out.afterSubmit=await b.ev("document.querySelector('#app').innerText.slice(0,240)");
  await b.shot("/downloads/pass-12-result.png");
  out.toasts=await b.ev("window.__toast.slice(-5)");
  console.log(JSON.stringify(out,null,1));
}).catch(e=>{console.error("ERR",e.message);process.exit(1)});
