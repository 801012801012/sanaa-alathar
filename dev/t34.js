const P="/tmp/sanaa-alathar/dev/cdp2.js";
const fs=require("fs");
const U=process.env.SITE;
async function withB(port,fn){process.env.PORT=String(port);delete require.cache[require.resolve(P)];const cdp=require(P);await cdp(fn)}
(async()=>{
 await withB(9333,async b=>{
  await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
  await b.ev(`document.querySelector('#code').value='801012';document.querySelector('#go').click()`);await b.wait(900);
  await b.ev(`document.querySelector('[data-go=dash]').click()`);await b.wait(6000);
  console.log("pull:",String(await b.ev("document.querySelector('#rmsg').innerText")));
  await b.ev(`document.querySelector('[data-t=exp]').click()`);await b.wait(900);
  await b.ev(`document.querySelector('#sc').value='مدرسة ... الإعدادية الثانوية بنين';document.querySelector('#sc').dispatchEvent(new Event('input'))`);await b.wait(400);
  console.log("members:",String(await b.ev("JSON.stringify(Object.values(window.__sanaa.db().users).filter(u=>u.name).map(u=>u.name))")));
  const url=await b.ev("(window.__sanaa.grades()||{}).toDataURL?window.__sanaa.grades().toDataURL('image/jpeg',0.95):''");
  if(url){fs.writeFileSync("/downloads/shots/g3-live-grades.jpg",Buffer.from(String(url).split(",")[1],"base64"));console.log("saved",String(url).length)}
  await b.shot("/downloads/shots/g4-live-export-tab.png");
 });
 process.exit(0);
})();
