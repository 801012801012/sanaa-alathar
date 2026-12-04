const cdp=require("./cdp.js");const fs=require("fs");const U="http://localhost:8123/index.html";
cdp(async b=>{
 await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
 const login=async c=>{await b.ev(`document.querySelector('#code').value='${c}';document.querySelector('#go').click()`);await b.wait(600)};
 await login('2MZGYA');
 await b.ev(`if(document.querySelector('#nm')){document.querySelector('#nm').value='نور الدين مصطفى علي';document.querySelector('#sv').click()}`);await b.wait(300);
 await b.ev(`document.querySelector('[data-go=home]').click()`);await b.wait(250);
 await b.ev(`document.querySelector('[data-f=general]').click()`);await b.wait(250);await b.ev(`document.querySelector('#st').click()`);await b.wait(350);
 for(let i=0;i<10;i++){await b.ev(`document.querySelectorAll('.opt')[0].click()`);await b.wait(25)}
 for(let i=0;i<5;i++){await b.ev(`document.querySelector('#es').value='إجابة تجريبية طويلة بما يكفي للاختبار.';document.querySelector('#nx').click()`);await b.wait(40)}
 await b.ev("localStorage.removeItem('sanaa_session_v1')");await b.go(U);
 await login('801012');await b.wait(200);
 await b.ev(`document.querySelector('[data-go=dash]').click()`);await b.wait(250);
 await b.ev(`document.querySelector('[data-t=set]').click()`);await b.wait(250);
 await b.ev(`document.querySelector('#mt').value='gold';document.querySelector('#mf').value='general';document.querySelector('#aw').click()`);await b.wait(200);
 await b.ev("localStorage.removeItem('sanaa_session_v1')");await b.go(U);
 await login('2MZGYA');await b.wait(200);
 await b.ev(`document.querySelector('[data-go=profile]').click()`);await b.wait(300);
 const data=await b.ev(`new Promise(r=>{const orig=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=async function(){const u=this.href;try{const blob=await (await fetch(u)).blob();const fr=new FileReader();fr.onload=()=>{HTMLAnchorElement.prototype.click=orig;r(fr.result)};fr.readAsDataURL(blob)}catch(e){r("ERR"+e)}};document.querySelector('[data-dl]').click()})`);
 if(String(data).startsWith("data:image")){fs.writeFileSync("/downloads/shots/92-medal.jpg",Buffer.from(String(data).split(",")[1],"base64"));console.log("medal saved",fs.statSync("/downloads/shots/92-medal.jpg").size)}else console.log("medal capture failed",String(data).slice(0,80));
});
