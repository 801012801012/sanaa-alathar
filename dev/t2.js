const cdp=require("./cdp.js");const U="http://localhost:8123/index.html";
cdp(async b=>{
 await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
 await b.ev("window.__errs=[];window.addEventListener('error',e=>__errs.push(e.message))");
 const login=async c=>{await b.ev(`document.querySelector('#code').value='${c}';document.querySelector('#go').click()`);await b.wait(700)};
 await login('2MZGYA');
 await b.ev(`document.querySelector('#nm').value='أحمد محمد علي';document.querySelector('#sv').click()`);await b.wait(300);
 console.log("menu:",(await b.ev("document.querySelector('#app').innerText")).slice(0,80).replace(/\n/g," "));
 await b.ev(`document.querySelector('[data-go=home]').click()`);await b.wait(200);
 await b.ev(`document.querySelector('[data-f=general]').click()`);await b.wait(300);await b.ev(`document.querySelector('#st').click()`);await b.wait(400);
 for(let i=0;i<10;i++){await b.ev(`document.querySelectorAll('.opt')[0].click()`);await b.wait(40)}
 for(let i=0;i<5;i++){await b.ev(`document.querySelector('#es').value='إجابة تجريبية طويلة بما يكفي';document.querySelector('#nx').click()`);await b.wait(60)}
 console.log("result:",(await b.ev("document.querySelector('#app').innerText")).slice(0,90).replace(/\n/g," "));
 await b.ev(`document.querySelector('#hm').click();[...document.querySelectorAll('nav button')].pop().click()`);await b.wait(300);
 await login('801012');
 for(const t of ['res','mem','q','cnt','set']){await b.ev(`document.querySelector('[data-go=dash]').click();document.querySelector('[data-t=${t}]').click()`);await b.wait(250);console.log(t,1)}
 await b.ev(`document.querySelector('[data-t=res]').click()`);await b.wait(200);
 await b.ev(`document.querySelector('[data-sv]').click()`);await b.wait(200);
 console.log("graded:",(await b.ev("document.querySelector('#dbody').innerText")).slice(0,120).replace(/\n/g," "));
 await b.ev(`document.querySelector('[data-t=q]').click()`);await b.wait(200);await b.ev(`document.querySelector('[data-qe]').click()`);await b.wait(200);await b.ev(`document.querySelector('#esv').click()`);await b.wait(200);
 await b.ev(`document.querySelector('[data-t=mem]').click()`);await b.wait(200);
 console.log("errs",JSON.stringify(await b.ev("__errs")));
 await b.shot("/downloads/shots/20-dash.png");
});
