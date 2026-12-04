const cdp=require("./cdp.js");const U="http://localhost:8123/index.html";
cdp(async b=>{
 await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
 console.log("header:",(await b.ev("document.querySelector('header').innerText")).replace(/\n/g," | "));
 console.log("footer:",await b.ev("document.querySelector('footer').innerText"));
 await b.shot("/downloads/shots/90-login-newname.png");
 // simulate a device that saved the old name in content
 await b.ev(`localStorage.setItem('sanaa_db_v1',JSON.stringify({users:{},content:{sections:[{id:'about',title:'عن المبادرة',items:[{t:'مبادرة صناع الأثر',b:'رئيس المبادرة: محمد ربيع عبد الخالق.'}]}]}}))`);
 await b.go(U);await b.wait(400);
 const s=await b.ev(`JSON.parse(localStorage.getItem('sanaa_db_v1')).content.sections[0].items[0].b`);
 console.log("migrated-content:",s);
 await b.ev(`document.querySelector('#code').value='2MZGYA';document.querySelector('#go').click()`);await b.wait(500);
 await b.ev(`if(document.querySelector('#nm')){document.querySelector('#nm').value='نور الدين مصطفى';document.querySelector('#sv').click()}`);await b.wait(300);
 await b.shot("/downloads/shots/91-menu-newname.png");
 await b.ev(`document.querySelector('[data-sec=about]').click()`);await b.wait(300);
 console.log("about:",(await b.ev("document.querySelector('#app').innerText")).replace(/\n/g," | ").slice(0,90));
 await b.ev(`[...document.querySelectorAll('nav button')].find(x=>x.innerText.includes('الإعدادات')).click()`);await b.wait(300);
 console.log("settings:",(await b.ev("document.querySelector('#app').innerText")).replace(/\n/g," | ").slice(0,160));
});
