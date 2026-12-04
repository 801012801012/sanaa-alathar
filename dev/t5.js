const cdp=require("./cdp.js");const U="http://localhost:8123/index.html";
cdp(async b=>{
 await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
 const login=async c=>{await b.ev(`document.querySelector('#code').value='${c}';document.querySelector('#go').click()`);await b.wait(600)};
 await login('2MZGYA');
 await b.ev(`document.querySelector('#nm').value='سارة أحمد محمود';document.querySelector('#sv').click()`);await b.wait(300);
 await b.ev(`document.querySelector('[data-go=home]').click()`);await b.wait(300);
 console.log("fields:",(await b.ev("[...document.querySelectorAll('.fld small')].map(x=>x.innerText).join(',')")));
 await b.shot("/downloads/shots/60-fields2.png");
 await b.ev(`document.querySelector('[data-f=clean]').click()`);await b.wait(300);
 await b.ev(`document.querySelector('#st').click()`);await b.wait(400);
 await b.shot("/downloads/shots/61-clean-exam.png");
 for(let i=0;i<10;i++){await b.ev(`document.querySelectorAll('.opt')[0].click()`);await b.wait(25)}
 for(let i=0;i<5;i++){await b.ev(`document.querySelector('#es').value='النظافة والسلامة مهمة جداً في حياتنا اليومية ويجب أن نلتزم بها دائماً.';document.querySelector('#nx').click()`);await b.wait(40)}
 console.log("res:",(await b.ev("document.querySelector('#app').innerText")).replace(/\n/g," | ").slice(0,80));
 // exam-question sanity: dump 3 exams of clean via app internals
 const q=await b.ev(`(()=>{const out=[];for(let n=0;n<3;n++){const b=bankFor('clean');const med=pick(b.med,5,n,'clean'.length*131);out.push(med.map(x=>x.q).join(' / '))}return out.join(' || ')})()`);
 console.log("sample exams:",String(q).slice(0,400));
});
