const P="/tmp/sanaa-alathar/dev/cdp2.js";
const fs=require("fs");
const U=process.env.SITE;
async function withB(port,fn){process.env.PORT=String(port);delete require.cache[require.resolve(P)];const cdp=require(P);await cdp(fn)}
(async()=>{
 await withB(9333,async b=>{
  await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
  await b.ev(`document.querySelector('#code').value='801012';document.querySelector('#go').click()`);await b.wait(900);
  await b.ev(`(()=>{const d=JSON.parse(localStorage.getItem('sanaa_db_v1'));d.settings.published=true;
    const mk=(name,fields)=>({name,attempts:fields.map(([f,s,t])=>({field:f,exam:3,mcq:7,mcqOv:Array(10).fill(true).map((v,i)=>i<7),graded:[s,1.5,2,0.5,0],time:t,cheats:0,ts:Date.now(),qs:Array(15).fill({q:'س',o:['أ','ب'],a:1}),ans:[],imported:true})),medals:[{type:'gold',field:'general',ts:Date.now()}],joined:Date.now()});
    d.users={a:mk('عبدالرحمن احمد عوض',[['agri','1.5',412],['recite','2',900]]),b:mk('عمر محمد احمد',[['agri','2',1250]]),c:mk('طه شريف سليمان',[['quran','1',2400],['agri','0.5',380]])};
    localStorage.setItem('sanaa_db_v1',JSON.stringify(d))})()`);
  await b.go(U);await b.wait(900);
  await b.ev(`document.querySelector('[data-go=dash]').click()`);await b.wait(1200);
  await b.ev(`document.querySelector('[data-t=exp]').click()`);await b.wait(800);
  await b.ev(`document.querySelector('#sc').value='مدرسة الشهيد الإعدادية الثانوية بنين';document.querySelector('#sc').dispatchEvent(new Event('input'))`);
  await b.wait(400);
  const url=await b.ev("(window.__sanaa.grades()||{}).toDataURL?window.__sanaa.grades().toDataURL('image/jpeg',0.95):''");
  if(url){fs.writeFileSync("/downloads/shots/g1-grades-table.jpg",Buffer.from(String(url).split(",")[1],"base64"));console.log("saved",String(url).length)}
  console.log("title:",String(await b.ev("window.__sanaa.db().settings.school")));
  await b.shot("/downloads/shots/g2-export-tab.png");
 });
 process.exit(0);
})();
