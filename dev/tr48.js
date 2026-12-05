const cdp=require("./cdp2.js");
const U="https://801012801012.github.io/sanaa-alathar/index.html?x=";
const CODE="ZQ7TEST4K";
cdp(async b=>{
  await b.send("Page.enable");
  const txt=async()=>String(await b.ev("document.body.innerText")).replace(/\s+/g," ").slice(0,130);
  await b.go(U+Date.now());await b.wait(4000);
  await b.ev(`document.getElementById('code').value=${JSON.stringify(CODE)};document.getElementById('go').click()`);
  await b.wait(7000);
  console.log("1 after-login:",await txt());
  await b.shot("/downloads/shots/touch-1-login.png");
  if(await b.ev("!!document.getElementById('nm')")){
    await b.ev("document.getElementById('nm').value='طالب اختبار ثلاثة';document.getElementById('sv').click()");
    await b.wait(6000);
    console.log("2 after-name:",await txt());
    await b.shot("/downloads/shots/touch-2-menu.png");
  }
  console.log("exams-btn:",await b.ev(`(()=>{const el=[...document.querySelectorAll('#app button')].find(x=>x.innerText.includes('الاختبارات'));if(el){el.click();return 'ok'}return 'none'})()`));
  await b.wait(2500);
  console.log("3 fields:",await txt());
  await b.shot("/downloads/shots/touch-3-fields.png");
  console.log("field:",await b.ev(`(()=>{const f=document.querySelectorAll('.fld')[(+process.env.FIDX||1)]||document.querySelector('.fld');if(f){f.click();return f.dataset.f||'clicked'}return 'none'})()`));
  await b.wait(2000);
  console.log("4 modal:",await txt());
  await b.shot("/downloads/shots/touch-4-examstart.png");
  console.log("start:",await b.ev(`(()=>{const s=document.getElementById('st');if(s){s.click();return 'started'}return 'no-st'})()`));
  await b.wait(3000);
  console.log("5 q1:",await txt());
  for(let i=0;i<17;i++){
    const st=await b.ev(`(()=>{const es=document.getElementById('es');if(es){es.value='هذا جواب تجريبي للسؤال المقالي. وهو مكتوب بجملتين واضحتين.';document.getElementById('nx').click();return 'essay'}const o=document.querySelector('.opt');if(o){o.click();const nx2=document.getElementById('nx2');if(nx2)setTimeout(()=>{try{nx2.click()}catch(e){}},200);return 'mcq'}return 'none'})()`);
    await b.wait(800);
    if(st==='none')break;
  }
  await b.wait(3500);
  console.log("6 result:",await txt());
  await b.shot("/downloads/shots/touch-5-result.png");
  await b.go(U+Date.now());await b.wait(6000);
  console.log("7 after-reload:",await txt());
  await b.shot("/downloads/shots/touch-6-reload.png");
}).then(()=>process.exit(0)).catch(e=>{console.error("ERR",e.message);process.exit(1)});
