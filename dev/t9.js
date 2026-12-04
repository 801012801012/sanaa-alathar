const cdp=require("./cdp.js");const U="http://localhost:8123/index.html";
cdp(async b=>{
 await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
 await b.ev(`document.querySelector('#code').value='2MZGYA';document.querySelector('#go').click()`);await b.wait(500);
 await b.ev(`if(document.querySelector('#nm')){document.querySelector('#nm').value='كريم عادل فتحي';document.querySelector('#sv').click()}`);await b.wait(300);
 await b.ev(`document.querySelector('[data-go=home]').click()`);await b.wait(250);
 await b.ev(`document.querySelector('[data-f=recite]').click()`);await b.wait(250);
 console.log("modal:",String(await b.ev("document.querySelector('#modal').innerText")).replace(/\n/g," | ").slice(0,80));
 await b.ev(`document.querySelector('#st').click()`);await b.wait(350);
 const t=String(await b.ev("document.querySelector('#app').innerText")).replace(/\n/g," | ");
 console.log("recite:",t.slice(0,130));
 await b.shot("/downloads/shots/82-recite-exam.png");
});
