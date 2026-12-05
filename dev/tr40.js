const cdp=require("/tmp/sanaa-alathar/dev/cdp2.js");
cdp(async b=>{
  await b.send("Page.enable");
  await b.send("Page.addScriptToEvaluateOnNewDocument",{source:"window.__err=[];window.addEventListener('error',e=>window.__err.push(String(e.message)));window.__toast=[];setInterval(()=>{const t=document.getElementById('toast');if(t&&t.textContent&&t.style.opacity==='1'&&window.__toast[window.__toast.length-1]!==t.textContent)window.__toast.push(t.textContent)},120);"});
  const U=process.env.U, out={};
  await b.go(U);await b.wait(1200);
  await b.ev("localStorage.clear();localStorage.setItem('sanaa_prefs',JSON.stringify({theme:'light'}))");
  await b.go(U);await b.wait(1600);
  await b.ev("(()=>{const i=document.querySelector('#code');i.value='SYNTH-PRES-4';i.dispatchEvent(new Event('input'));document.querySelector('#go').click()})()");
  await b.wait(6000);
  out.toasts=await b.ev("window.__toast.slice(-5)");
  out.nav=await b.ev("(()=>[...document.querySelectorAll('#nav button')].map(x=>x.textContent.trim()))()");
  await b.shot("/downloads/claim-feedback.png");
  out.err=await b.ev("window.__err||[]");
  console.log(JSON.stringify(out,null,1));
}).catch(e=>{console.error("ERR",e.message);process.exit(1)});
