const cdp=require("./cdp.js");const U="http://localhost:8123/index.html";
const log=(...a)=>console.log(...a);
cdp(async b=>{
 await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
 await b.ev("window.__errs=[];window.addEventListener('error',e=>__errs.push(e.message))");
 await b.shot("/downloads/shots/40-login.png");
 log("header:",(await b.ev("document.querySelector('header').innerText")).replace(/\n/g," | "));
 log("footer:",await b.ev("document.querySelector('footer').innerText"));
 const login=async c=>{await b.ev(`document.querySelector('#code').value='${c}';document.querySelector('#go').click()`);await b.wait(600)};
 await login('2MZGYA');
 await b.ev(`document.querySelector('#nm').value='أحمد محمد علي';document.querySelector('#sv').click()`);await b.wait(300);
 await b.shot("/downloads/shots/41-menu.png");
 await b.ev(`document.querySelector('[data-go=home]').click()`);await b.wait(300);
 log("fields:",(await b.ev("[...document.querySelectorAll('.fld')].map(x=>x.innerText.replace(/\\n/g,'/')).join(' ; ')")));
 await b.shot("/downloads/shots/42-fields.png");
 // agri exam
 await b.ev(`document.querySelector('[data-f=agri]').click()`);await b.wait(300);
 await b.shot("/downloads/shots/43-agri-start.png");
 await b.ev(`document.querySelector('#st').click()`);await b.wait(500);
 log("exam1:",(await b.ev("document.querySelector('#app').innerText")).replace(/\n/g," | ").slice(0,150));
 await b.shot("/downloads/shots/44-exam.png");
 // anti-cheat simulation
 await b.ev(`Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))`);await b.wait(400);
 log("cheat-modal:",(await b.ev("document.querySelector('#modal').innerText")).replace(/\n/g," | ").slice(0,120));
 await b.shot("/downloads/shots/45-cheat.png");
 await b.ev(`Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'))`);await b.wait(200);
 await b.ev(`document.querySelector('#ok').click()`);await b.wait(400);
 log("exam-after-cheat:",(await b.ev("document.querySelector('#app').innerText")).replace(/\n/g," | ").slice(0,120));
 for(let i=0;i<10;i++){await b.ev(`document.querySelectorAll('.opt')[0].click()`);await b.wait(30)}
 for(let i=0;i<5;i++){await b.ev(`document.querySelector('#es').value='الزراعة مهمة جداً في مصر لأنها توفر الغذاء وتشغل أيدي عاملة كثيرة.';document.querySelector('#nx').click()`);await b.wait(50)}
 log("result:",(await b.ev("document.querySelector('#app').innerText")).replace(/\n/g," | ").slice(0,140));
 await b.shot("/downloads/shots/46-result.png");
 // president
 await b.ev("localStorage.removeItem('sanaa_session_v1')");await b.go(U);
 await login('801012');
 await b.shot("/downloads/shots/47-president-menu.png");
 await b.ev(`document.querySelector('[data-go=dash]').click()`);await b.wait(300);
 log("dash:",(await b.ev("document.querySelector('#dbody').innerText")).replace(/\n/g," | ").slice(0,120));
 await b.shot("/downloads/shots/48-dash.png");
 await b.ev(`document.querySelector('[data-t=res]').click()`);await b.wait(300);
 await b.ev(`document.querySelector('[data-sv]').click()`);await b.wait(300);
 await b.ev(`document.querySelector('[data-t=set]').click()`);await b.wait(300);
 await b.ev(`document.querySelector('#pb').checked=true;document.querySelector('#svs').click()`);await b.wait(200);
 await b.ev(`document.querySelector('#mu').selectedIndex=0;document.querySelector('#mt').value='gold';document.querySelector('#mf').value='agri';document.querySelector('#aw').click()`);await b.wait(200);
 log("award:",await b.ev("document.querySelector('#awm').innerText"));
 await b.shot("/downloads/shots/49-award.png");
 // member again: profile + medal + board
 await b.ev("localStorage.removeItem('sanaa_session_v1')");await b.go(U);
 await login('2MZGYA');await b.wait(200);
 await b.ev(`document.querySelector('[data-go=profile]').click()`);await b.wait(300);
 log("profile:",(await b.ev("document.querySelector('#app').innerText")).replace(/\n/g," | ").slice(0,220));
 await b.shot("/downloads/shots/50-profile.png");
 const jpg=await b.ev(`new Promise(r=>{const o=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){r(this.download)};document.querySelector('[data-dl]').click();setTimeout(()=>{HTMLAnchorElement.prototype.click=o;r('none')},1500)})`);
 log("medal-download-filename:",jpg);
 await b.ev(`[...document.querySelectorAll('nav button')].find(x=>x.innerText.includes('المتصدرين')).click()`);await b.wait(300);
 log("board:",(await b.ev("document.querySelector('#app').innerText")).replace(/\n/g," | ").slice(0,200));
 await b.shot("/downloads/shots/51-board.png");
 log("errors:",JSON.stringify(await b.ev("__errs")));
});
