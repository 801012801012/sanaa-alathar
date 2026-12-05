const cdp=require("/tmp/sanaa-alathar/dev/cdp2.js");
const U=process.env.U, SHOT=process.env.SHOT||"/tmp/shots/norm";
const mcqIds=[120,121,122,123,124,270,271,272,273,274];
const essIds=[413,414];
function att(missingMcq){
  const qs=[],ans=[],ov=[];
  mcqIds.forEach((id,i)=>{ if(missingMcq&&id===124)return;
    qs.push({q:"سؤال "+(i+1),o:["إجابة الطالب "+(i+1),"الإجابة الصحيحة "+(i+1)],a:1,id});
    ans.push(1);ov.push(true); });
  essIds.forEach((id,i)=>{ qs.push({q:"مقال "+(i+1),essay:true,id}); ans.push("نص إجابة الطالب "+(i+1)); });
  return {field:"agri",exam:25,mcq:ov.filter(Boolean).length,mcqOv:ov,graded:[2,2],gAt:Date.now()-100000,time:1284,cheats:0,ts:1796408973039,qs,ans,imported:true,sent:true,gsent:true};
}
const db={
  users:{
    u_abd:{name:"عبدالرحمن احمد عوض",attempts:[att(false)],medals:[],joined:1},
    u_mis:{name:"عضو ناقص التجريبي",attempts:[att(true)],medals:[],joined:1}
  },
  content:{sections:[]},qedit:{},settings:{announce:"",published:false},keys:{},keymap:{}
};
cdp(async b=>{
  await b.send("Page.enable");
  await b.go(U);await b.wait(600);
  await b.ev("localStorage.clear();localStorage.setItem('sanaa_db_v1',"+JSON.stringify(JSON.stringify(db))+");localStorage.setItem('sanaa_session_v1',JSON.stringify({id:'president',hash:'t',president:true}))");
  await b.go(U);await b.wait(2500);
  await b.ev("[...document.querySelectorAll('button')].find(x=>x.textContent.includes('لوحة'))?.click()");
  await b.wait(1200);
  await b.ev("[...document.querySelectorAll('[data-t]')].find(x=>x.textContent==='النتائج والتصحيح').click()");
  await b.wait(1800);
  const txt=String(await b.ev("document.querySelector('#dbody').textContent"));
  console.log("QUESTIONS:",await b.ev("document.querySelectorAll('#dbody .q').length"));
  console.log("NOANSWER COUNT:",(txt.match(/لا يوجد إجابة/g)||[]).length);
  console.log("ESSAY SELECTS:",JSON.stringify(await b.ev("[...document.querySelectorAll('#dbody select[data-g]')].map(s=>s.value)")));
  console.log("MCQ SELECTS:",await b.ev("document.querySelectorAll('#dbody select[data-m]').length"));
  const tail=txt.slice(-700).replace(/\s+/g," ");
  console.log("TAIL:",tail);
  await b.ev("[...document.querySelectorAll('#dbody details')].forEach(d=>d.open=true)");
  await b.wait(600);
  await b.shot(SHOT+"-top.png");
  await b.ev("document.querySelectorAll('#dbody details')[0].scrollIntoView({block:'end'})");
  await b.wait(500);
  await b.shot(SHOT+"-bottom.png");
}).catch(e=>{console.error("ERR",e.message);process.exit(1)});
