const P="/tmp/sanaa-alathar/dev/cdp2.js";
const U=process.env.SITE;
async function withB(port,fn){process.env.PORT=String(port);delete require.cache[require.resolve(P)];const cdp=require(P);await cdp(fn)}
(async()=>{
 await withB(9333,async b=>{
  await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
  await b.ev(`document.querySelector('#code').value='801012';document.querySelector('#go').click()`);await b.wait(900);
  await b.ev(`(()=>{const d=JSON.parse(localStorage.getItem('sanaa_db_v1'));
    d.settings.published=true;
    const qs=[],ans=[],ov=[];
    for(let i=0;i<10;i++){qs.push({q:'سؤال اختياري رقم '+(i+1)+' عن الزراعة والبيئة في مصر؟',o:['إجابة أولى','إجابة تانية'],a:1,id:'seed'+i});ans.push(0);ov.push(i<7)}
    for(let i=0;i<5;i++){qs.push({q:'اكتب فقرة عن أهمية الزراعة في الاقتصاد المصري ('+(i+1)+').',essay:true,id:'seade'+i});ans.push('الزراعة عمود أساسي في الاقتصاد المصري وتوفر فرص عمل كثيرة.')}
    d.users['imp_seed']={name:'منة الله رأفت حسن',attempts:[{field:'agri',exam:3,mcq:7,mcqOv:ov,graded:[0.5,1.5,2,0.5,0],time:74,cheats:0,ts:Date.now()-60000,qs,ans,imported:true,relayId:'seed'}],medals:[],joined:Date.now()};
    localStorage.setItem('sanaa_db_v1',JSON.stringify(d))})()`);
  await b.go(U);await b.wait(800);
  await b.ev(`document.querySelector('[data-go=dash]').click()`);await b.wait(900);
  await b.ev(`document.querySelector('[data-t=res]').click()`);await b.wait(700);
  await b.ev(`document.querySelectorAll('details').forEach(d=>d.open=true)`);await b.wait(400);
  console.log("header:",(await b.ev("document.querySelector('#dbody').innerText")).replace(/\n/g," | ").slice(0,120));
  console.log("selects:",String(await b.ev("JSON.stringify([...document.querySelectorAll('[data-g]')].map(s=>s.value))")));
  await b.shot("/downloads/shots/h3-grading-half.png");
 });
 process.exit(0);
})();
