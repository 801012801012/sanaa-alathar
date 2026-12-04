const cdp=require("./cdp.js");const U="http://localhost:8123/index.html";
cdp(async b=>{
 await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
 await b.shot("/downloads/shots/30-login.png");
 await b.ev(`document.querySelector('#code').value='2MZGYA';document.querySelector('#go').click()`);await b.wait(700);
 await b.ev(`document.querySelector('#nm').value='أحمد محمد علي';document.querySelector('#sv').click()`);await b.wait(300);
 await b.shot("/downloads/shots/31-menu.png");
 await b.ev(`document.querySelector('[data-go=home]').click()`);await b.wait(300);await b.shot("/downloads/shots/32-fields.png");
 await b.ev(`document.querySelector('[data-f=general]').click()`);await b.wait(300);await b.ev(`document.querySelector('#st').click()`);await b.wait(600);
 await b.shot("/downloads/shots/33-exam.png");
});
