const cdp=require("./cdp.js");const U="http://localhost:8123/index.html";
cdp(async b=>{
 const login=async c=>{await b.ev(`document.querySelector('#code').value='${c}';document.querySelector('#go').click()`);await b.wait(600)};
 await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
 await b.ev("window.__errs=[];window.addEventListener('error',e=>__errs.push(e.message))");
 await login('2MZGYA');
 await b.ev(`if(document.querySelector('#nm')){document.querySelector('#nm').value='سلمى خالد إبراهيم';document.querySelector('#sv').click()}`);await b.wait(300);
 await b.ev(`document.querySelector('[data-go=home]').click()`);await b.wait(250);
 await b.ev(`document.querySelector('[data-f=general]').click()`);await b.wait(250);await b.ev(`document.querySelector('#st').click()`);await b.wait(350);
 for(let i=0;i<10;i++){await b.ev(`document.querySelectorAll('.opt')[0].click()`);await b.wait(25)}
 for(let i=0;i<5;i++){await b.ev(`document.querySelector('#es').value='القراءة مهمة جدا لأنها توسع الفكر وتزيد المعرفة عند الإنسان في كل المجالات.';document.querySelector('#nx').click()`);await b.wait(40)}
 await b.ev(`document.querySelector('#hm').click()`);await b.wait(200);
 await b.ev(`document.querySelector('[data-go=profile]').click()`);await b.wait(300);
 console.log("has-btn:",await b.ev("!!document.querySelector('#sendres')"));
 console.log("errs:",JSON.stringify(await b.ev("__errs")));
 await b.ev(`document.querySelector('#sendres').click()`);await b.wait(500);
 console.log("modal-class:",await b.ev("document.querySelector('#modal').className"));
 console.log("modal-html:",String(await b.ev("document.querySelector('#modal').innerHTML")).slice(0,180));
 console.log("rcode:",String(await b.ev("document.querySelector('#rcode')&&document.querySelector('#rcode').value")).slice(0,40));
 console.log("errs2:",JSON.stringify(await b.ev("__errs")));
});
