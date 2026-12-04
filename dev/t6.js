const cdp=require("./cdp.js");const U="http://localhost:8123/index.html";
cdp(async b=>{
 await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
 await b.ev(`document.querySelector('#code').value='2MZGYA';document.querySelector('#go').click()`);await b.wait(600);
 await b.ev(`document.querySelector('#nm').value='منى حسن عبد الله';document.querySelector('#sv').click()`);await b.wait(300);
 await b.ev(`document.querySelector('[data-go=home]').click()`);await b.wait(300);
 console.log("ready:",(await b.ev("[...document.querySelectorAll('.fld')].map(x=>x.innerText.replace(/\\n/g,' ')).join(' | ')")));
 await b.shot("/downloads/shots/70-fields-final.png");
 await b.ev(`document.querySelector('[data-f=writers]').click()`);await b.wait(300);await b.ev(`document.querySelector('#st').click()`);await b.wait(400);
 await b.shot("/downloads/shots/71-writers-exam.png");
 await b.ev(`document.querySelectorAll('.opt')[0].click()`);await b.wait(200);
 await b.shot("/downloads/shots/72-writers-q2.png");
});
