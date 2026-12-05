const cdp=require("/tmp/sanaa-alathar/dev/cdp2.js");
const U=process.env.U;
cdp(async b=>{
  await b.send("Page.enable");
  await b.go(U);await b.wait(500);
  await b.ev(`(()=>{localStorage.clear();
    const db={users:{u1:{name:"عبدالرحمن احمد عوض",attempts:[{field:FIELDS[3].id,exam:5,mcq:6,mcqOv:[1,1,1,1,1,1,0,0,0,0],graded:[3,2,1,2,2],time:900,gAt:Date.now(),qs:[],ans:[]}],medals:[],joined:1}},
      content:{sections:[]},qedit:{},settings:{announce:"",published:true,school:""},keys:{},keymap:{}};
    localStorage.setItem("sanaa_db_v1",JSON.stringify(db));
    localStorage.setItem("sanaa_session_v1",JSON.stringify({id:"president",hash:"t",president:true}));})()`);
  await b.go(U);await b.wait(2200);
  console.log("ATTEMPT:",await b.ev(`(()=>{const u=window.__sanaa.db().users.u1;const a=u.attempts[0];return JSON.stringify({graded:a.graded,mcq:a.mcq,mcqOv:a.mcqOv})})()`));
  console.log("ROWS:",await b.ev("JSON.stringify(window.__sanaa.grades()?window.__sanaa.db()&&null:null)"));
  console.log("EXPORT:",await b.ev(`(()=>{const d=window.__sanaa.db();const u=d.users.u1;const a=u.attempts[0];
    return JSON.stringify({gradedNow:a.graded,mcqNow:a.mcq,mcqOvNow:a.mcqOv})})()`));
}).catch(e=>{console.error("ERR",e.message);process.exit(1)});
