(function(){
const $=s=>document.querySelector(s), app=$("#app"), nav=$("#nav");
const EXAMS=28, QN=15, MCQN=10, ESSN=5, ESS_PTS=2, EXAM_SECONDS=25*60, TOTAL=MCQN+ESSN*ESS_PTS;
const SETTINGS_DEFAULT={announce:"يوم الأحد 6 ديسمبر",published:false};
const F=id=>FIELDS.find(f=>f.id===id);
async function sha(s){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("sanaa:"+s.toUpperCase()));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}
// ---------- storage (local; cloud adapter plugs in here) ----------
const KEY="sanaa_db_v1", SKEY="sanaa_session_v1", AKEY="sanaa_active_v1";
const DB={
  load(){try{return JSON.parse(localStorage.getItem(KEY))||{users:{}}}catch(e){return {users:{}}}},
  save(d){localStorage.setItem(KEY,JSON.stringify(d))}
};
let db=DB.load(), me=null;db.settings=Object.assign({},SETTINGS_DEFAULT,db.settings||{}); // me={id,hash,president}
function user(){return db.users[me.id]}
// ---------- question bank ----------
function bankFor(fid){
  const raw=(window.BANK_RAW&&BANK_RAW[fid])||"";const mcq=[],essay=[];
  raw.split("\n").map(l=>l.trim()).filter(Boolean).forEach(l=>{const p=l.split("|");
    if(p[0]==="E"){if(p[1])essay.push({q:p[1],essay:true})}
    else{const x={q:p[0],o:p.slice(1,5),a:+p[5]};if(x.o.length==4&&x.a>=0&&x.a<4)mcq.push(x)}});
  return{mcq,essay,ready:mcq.length>=MCQN&&essay.length>=ESSN};
}
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function pick(pool,n,no,salt){
  const L=pool.length;if(L>=EXAMS*n){return pool.slice(no*n,no*n+n)}
  const r=mulberry(no*7919+salt+L);const all=[...Array(L).keys()];for(let i=L-1;i>0;i--){const j=Math.floor(r()*(i+1));[all[i],all[j]]=[all[j],all[i]]}return all.slice(0,n).map(i=>pool[i]);
}
function examQuestions(fid,no){const b=bankFor(fid);if(!b.ready)return[];return pick(b.mcq,MCQN,no,fid.length*131).concat(pick(b.essay,ESSN,no,fid.length*17+5))}
function shuffleOpts(q,seed){if(q.essay)return q;const r=mulberry(seed);const o=q.o.map((t,i)=>({t,c:i===q.a}));for(let i=3;i>0;i--){const j=Math.floor(r()*(i+1));[o[i],o[j]]=[o[j],o[i]]}return{q:q.q,o:o.map(x=>x.t),a:o.findIndex(x=>x.c)}}
// ---------- helpers ----------
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fmt=s=>Math.floor(s/60)+":"+String(s%60).padStart(2,"0");
function modal(html){const m=$("#modal");m.innerHTML='<div class="box">'+html+"</div>";m.classList.remove("hidden")}
function closeModal(){$("#modal").classList.add("hidden")}
window.closeModal=closeModal;
function setNav(cur){
  nav.innerHTML="";
  if(!me)return;
  const items=me.president?[["dash","لوحة الرئيس"],["board","المتصدرين"]]:[["home","الاختبارات"],["profile","حسابي"],["board","المتصدرين"]];
  items.forEach(([k,t])=>{const b=document.createElement("button");b.textContent=t;if(k===cur)b.className="on";b.onclick=()=>go(k);nav.appendChild(b)});
  const o=document.createElement("button");o.textContent="خروج";o.onclick=logout;nav.appendChild(o);
}
function go(p,arg){if(active&&p!=="exam"){return}
  setNav(p);({login,home,profile,board,dash,exam,result})[p](arg)}
function logout(){if(active)return;localStorage.removeItem(SKEY);me=null;go("login")}
// ---------- login ----------
function login(){
  setNav();
  app.innerHTML=`<div class="card hero"><div class="big">✦</div><h1>أهلاً بك في صناع الأثر</h1><p class="muted">اكتب الكود الخاص بك للدخول</p>
  <input id="code" dir="ltr" maxlength="12" placeholder="الكود" autocomplete="off"><div class="err" id="err"></div>
  <button class="btn" id="go">دخول</button></div>
  <div class="card"><h3>مجالات المبادرة</h3><div>${FIELDS.map(f=>`<span class="pill">${f.icon} ${f.name}</span>`).join("")}</div></div>`;
  $("#go").onclick=async()=>{
    const c=$("#code").value.trim();if(!c)return;
    const h=await sha(c);
    if(h===PRESIDENT_HASH){me={id:"president",hash:h,president:true}}
    else if(CODE_HASHES.includes(h)){me={id:h.slice(0,16),hash:h,president:false}}
    else{$("#err").textContent="الكود غير صحيح";return}
    localStorage.setItem(SKEY,JSON.stringify(me));
    if(!me.president&&!db.users[me.id])db.users[me.id]={name:"",attempts:[],medals:[],joined:Date.now()};
    DB.save(db);afterLogin();
  };
}
function afterLogin(){
  if(me.president)return go("dash");
  if(!user().name)return askName();
  go("home");
}
function askName(){
  setNav();
  app.innerHTML=`<div class="card hero"><h2>اكتب اسمك الثلاثي الحقيقي</h2><p class="muted">اكتب اسمك الثلاثي الحقيقي، هيظهر في المتصدرين وعلى الأوسمة</p><input id="nm" placeholder="الاسم الثلاثي الحقيقي"><div class="err" id="nerr"></div><button class="btn" id="sv">حفظ</button></div>`;
  $("#sv").onclick=()=>{const v=$("#nm").value.trim();if(v.split(/\s+/).filter(Boolean).length<3){$("#nerr").textContent="اكتب الاسم الثلاثي الحقيقي (3 أسماء على الأقل)";return}user().name=v;DB.save(db);go("home")};
}
// ---------- home ----------
function home(){
  const u=user();
  app.innerHTML=`<div class="card"><h2>أهلاً ${esc(u.name)} 👋</h2><p class="muted">اختار مجالك وابدأ الاختبار. كل مجال له ${EXAMS} امتحان، وهتاخد امتحان واحد منهم (${MCQN} اختيار من متعدد + ${ESSN} مقالي). الخروج من الصفحة أثناء الاختبار يُعتبر غش.</p></div>
  <div class="grid">${FIELDS.map(f=>{const done=u.attempts.find(a=>a.field===f.id);const ok=bankFor(f.id).ready;
   return `<button class="fld ${done?"done":""}" style="background:${f.color}" data-f="${f.id}"><span class="i">${f.icon}</span>${f.name}<small>${done?"تم التسليم":ok?"ابدأ":"قريباً"}</small></button>`}).join("")}</div>`;
  app.querySelectorAll(".fld").forEach(b=>b.onclick=()=>startField(b.dataset.f));
}
function startField(fid){
  const u=user();
  if(u.attempts.find(a=>a.field===fid))return modal(`<h3>خلصت اختبار ${F(fid).name}</h3><p>مسموح بامتحان واحد في كل مجال.</p><button class="btn" onclick="closeModal()">تمام</button>`);
  if(!bankFor(fid).ready)return modal(`<h3>قريباً</h3><p>أسئلة ${F(fid).name} لسه بتتجهز.</p><button class="btn" onclick="closeModal()">تمام</button>`);
  const used=[];const no=pickExam(fid,used);
  modal(`<h3>${F(fid).icon} ${F(fid).name}</h3><p>هتاخد امتحان واحد من ${EXAMS} امتحان.<br>${MCQN} اختيار من متعدد + ${ESSN} أسئلة مقالية · ${EXAM_SECONDS/60} دقيقة.<br><b>تنبيه:</b> لو خرجت من الصفحة أو من المتصفح هيتحسب غش وهيتغير لك الامتحان.</p><button class="btn" id="st">ابدأ الآن</button><button class="btn sec" onclick="closeModal()">رجوع</button>`);
  $("#st").onclick=()=>{closeModal();beginExam(fid,no,[no],0)};
}
function pickExam(fid,used){let n;do{n=Math.floor(Math.random()*EXAMS)}while(used.includes(n)&&used.length<EXAMS);return n}
// ---------- exam ----------
let active=null,timerId=null;
function beginExam(fid,no,usedList,cheats){
  const seed=Math.floor(Math.random()*1e9);
  const qs=examQuestions(fid,no).map((q,i)=>shuffleOpts(q,seed+i));
  active={fid,no,used:usedList,cheats,qs,ans:[],i:0,left:EXAM_SECONDS,started:Date.now()};
  persistActive();setNav("exam");exam();
}
function persistActive(){localStorage.setItem(AKEY,JSON.stringify({me:me.id,active}))}
function exam(){
  const a=active,q=a.qs[a.i];
  app.innerHTML=`<div class="card"><div class="row"><b>${F(a.fid).icon} ${F(a.fid).name}</b><span class="timer" id="tm">${fmt(a.left)}</span></div>
  <div class="bar" style="margin:10px 0"><i style="width:${a.i/QN*100}%"></i></div><div class="muted">سؤال ${a.i+1} من ${QN}${q.essay?" · مقالي":""} · امتحان رقم ${a.no+1}</div></div>
  <div class="card"><div class="q">${esc(q.q)}</div>${q.essay?`<textarea id="es" rows="7" placeholder="اكتب إجابتك هنا بالتفصيل..."></textarea><div class="muted">اكتب على الأقل جملتين</div><button class="btn" id="nx">${a.i==QN-1?"تسليم الامتحان":"التالي"}</button>`:q.o.map((t,i)=>`<button class="opt" data-i="${i}">${esc(t)}</button>`).join("")}</div>`;
  const next=v=>{a.ans[a.i]=v;a.i++;persistActive();if(a.i>=QN)finish();else exam()};
  app.querySelectorAll(".opt").forEach(b=>b.onclick=()=>next(+b.dataset.i));
  const nx=$("#nx");if(nx)nx.onclick=()=>{const v=$("#es").value.trim();if(v.length<10){alert("اكتب إجابة أطول");return}next(v)};
  clearInterval(timerId);timerId=setInterval(()=>{a.left--;const t=$("#tm");if(t)t.textContent=fmt(Math.max(a.left,0));if(a.left%5==0)persistActive();if(a.left<=0)finish()},1000);
}
function finish(){
  clearInterval(timerId);const a=active;let mcq=0;a.qs.forEach((q,i)=>{if(!q.essay&&a.ans[i]===q.a)mcq++});
  const rec={field:a.fid,exam:a.no+1,mcq,graded:null,time:Math.round((Date.now()-a.started)/1000),cheats:a.cheats,ts:Date.now(),qs:a.qs,ans:a.qs.map((q,i)=>a.ans[i]===undefined?null:a.ans[i])};
  user().attempts.push(rec);DB.save(db);
  active=null;localStorage.removeItem(AKEY);setNav("result");result(rec);
}
function totalOf(a){return a.graded?a.mcq+a.graded.reduce((x,y)=>x+y,0):null}
function released(){return !!db.settings.published}
function result(rec){
  app.innerHTML=`<div class="card hero"><div class="big">⏳</div><h2>تم تسليم الامتحان</h2><p>${F(rec.field).name}</p><p><b>في انتظار التصحيح، النتائج هتنزل ${esc(db.settings.announce)}</b></p><button class="btn" id="hm">رجوع للرئيسية</button></div>`;
  $("#hm").onclick=()=>go("home");
}
// anti-cheat
function cheated(){
  if(!active||active._warn)return;active._warn=true;clearInterval(timerId);persistActive();
}
document.addEventListener("visibilitychange",()=>{if(document.hidden)cheated();else comeBack()});
window.addEventListener("pagehide",cheated);
function comeBack(){
  if(!active||!active._warn)return;
  const a=active;const rest=EXAMS-a.used.length;const no=pickExam(a.fid,a.used);
  const used=a.used.length>=EXAMS?[no]:[...a.used,no];
  modal(`<div class="warn"><h2>⚠️ تحذير: خروج من الاختبار</h2><p>خروجك من الصفحة أثناء الاختبار بيدل إنك بتحاول تغش. تم تغيير امتحانك لامتحان مختلف تماماً بأسئلة جديدة.</p><button class="btn red" id="ok">فهمت، ابدأ الامتحان الجديد</button></div>`);
  $("#ok").onclick=()=>{closeModal();beginExam(a.fid,no,used,a.cheats+1)};
}
function resumeIfAny(){
  try{const s=JSON.parse(localStorage.getItem(AKEY));if(!s||!me||s.me!==me.id)return false;
    active=s.active;active._warn=true;comeBack();return true}catch(e){return false}
}
// ---------- profile ----------
function medalSvgUse(m){return MEDALS.find(x=>x.id===m)||MEDALS[3]}
function medalsHtml(u,canDl){
  if(!u.medals.length)return '<p class="muted">لسه ما فيش أوسمة. اجتهد وهتاخد وسام من رئيس المبادرة 🏅</p>';
  return u.medals.map((m,i)=>{const d=medalSvgUse(m.type);return `<div class="medal"><div class="m" style="background:radial-gradient(${d.c2},${d.color})">🏅</div><b>${d.name}</b><span class="muted">${m.field?F(m.field).name:"عام"}</span>${canDl?`<button class="btn sm" data-dl="${i}">تحميل JPG</button>`:""}</div>`}).join("");
}
function profile(){
  const u=user();
  app.innerHTML=`<div class="card"><h2>👤 ${esc(u.name)}</h2><p class="muted">الاختبارات المنجزة: ${u.attempts.length} من ${FIELDS.length}</p></div>
  <div class="card"><h3>درجاتي</h3>${u.attempts.length?`<table><tr><th>المجال</th><th>الدرجة</th><th>الوقت</th></tr>${u.attempts.map(a=>`<tr><td>${F(a.field).name}</td><td>${released()&&a.graded?totalOf(a)+"/"+TOTAL:"في انتظار التصحيح"}</td><td>${fmt(a.time)}</td></tr>`).join("")}</table>`:'<p class="muted">لسه ما بدأتش أي اختبار</p>'}</div>
  <div class="card"><h3>أوسمتي 🏅</h3>${medalsHtml(u,true)}</div>`;
  app.querySelectorAll("[data-dl]").forEach(b=>b.onclick=()=>downloadMedal(u,u.medals[+b.dataset.dl]));
}
// ---------- leaderboard ----------
function boardRows(fid){
  const rows=[];Object.values(db.users).forEach(u=>{if(!u.name)return;const a=u.attempts.find(x=>x.field===fid);if(a&&a.graded&&released())rows.push({name:u.name,s:totalOf(a),t:a.time,m:u.medals.length})});
  return rows.sort((x,y)=>y.s-x.s||x.t-y.t);
}
function board(fid){
  fid=typeof fid==="string"?fid:"general";
  const rows=boardRows(fid);
  app.innerHTML=`<div class="card"><h2>🏆 المتصدرين</h2><select id="bf">${FIELDS.map(f=>`<option value="${f.id}" ${f.id===fid?"selected":""}>${f.name}</option>`).join("")}</select>
  ${rows.length?`<table><tr><th>#</th><th>الاسم</th><th>الدرجة</th><th>الوقت</th><th>🏅</th></tr>${rows.map((r,i)=>`<tr class="${i==0?"rank1":""}"><td>${i==0?"🥇":i==1?"🥈":i==2?"🥉":i+1}</td><td>${esc(r.name)}</td><td>${r.s}/${TOTAL}</td><td>${fmt(r.t)}</td><td>${r.m}</td></tr>`).join("")}</table>`:'<p class="muted">لسه ما فيش نتائج في المجال ده</p>'}</div>`;
  $("#bf").onchange=e=>board(e.target.value);
}
// ---------- president ----------
function dash(){
  const users=Object.entries(db.users).filter(([k,u])=>u.name);
  const all=[];users.forEach(([k,u])=>u.attempts.forEach((a,ix)=>all.push({k,ix,name:u.name,...a})));
  const pend=all.filter(a=>!a.graded);
  app.innerHTML=`<div class="card"><h2>👑 لوحة رئيس المبادرة</h2><p class="muted">الأعضاء المسجلين: ${users.length} / 28 · الاختبارات المسلّمة: ${all.length} · في انتظار التصحيح: ${pend.length}</p></div>
  <div class="card"><h3>📢 إعلان النتائج</h3><input id="an" value="${esc(db.settings.announce)}" style="text-align:right"><div class="muted">النص اللي بيظهر للطالب: "النتائج هتنزل ..."</div>
  <label class="row" style="margin-top:8px"><span>نشر النتائج للأعضاء</span><input type="checkbox" id="pb" style="width:28px;height:28px" ${db.settings.published?"checked":""}></label><button class="btn" id="svs">حفظ</button></div>
  <div class="card"><h3>✍️ تصحيح المقالي (${pend.length})</h3>${pend.length?pend.map(a=>`<div class="card" style="background:#fff8f0"><b>${esc(a.name)}</b> · ${F(a.field).name} · اختيار من متعدد: ${a.mcq}/${MCQN}
   ${a.qs.map((q,i)=>q.essay?`<div class="q" style="font-size:15px;margin-top:8px">${esc(q.q)}</div><div class="opt" style="white-space:pre-wrap">${esc(a.ans[i]||"(لا إجابة)")}</div><select data-g="${a.k}|${a.ix}">${[0,1,2].map(n=>`<option>${n}</option>`).join("")}</select>`:"").join("")}
   <button class="btn sm" data-sv="${a.k}|${a.ix}">حفظ الدرجات</button></div>`).join(""):'<p class="muted">لا يوجد شيء للتصحيح</p>'}</div>
  <div class="card"><h3>الأفضل في كل مجال</h3><table><tr><th>المجال</th><th>الأول</th><th>الدرجة</th></tr>${FIELDS.map(f=>{const r=boardRows(f.id)[0];return `<tr><td>${f.icon} ${f.name}</td><td>${r?esc(r.name):"-"}</td><td>${r?r.s+"/"+TOTAL:"-"}</td></tr>`}).join("")}</table><p class="muted">تظهر بعد التصحيح ونشر النتائج</p></div>
  <div class="card"><h3>كل النتائج</h3>${all.length?`<table><tr><th>العضو</th><th>المجال</th><th>الدرجة</th><th>الوقت</th><th>خروج</th></tr>${all.sort((a,b)=>b.ts-a.ts).map(a=>`<tr><td>${esc(a.name)}</td><td>${F(a.field).name}</td><td>${a.graded?totalOf(a)+"/"+TOTAL:a.mcq+"/"+MCQN+" +؟"}</td><td>${fmt(a.time)}</td><td>${a.cheats||0}</td></tr>`).join("")}</table>`:'<p class="muted">لا توجد نتائج بعد</p>'}</div>
  <div class="card"><h3>🏅 منح وسام</h3>${users.length?`<select id="mu">${users.map(([k,u])=>`<option value="${k}">${esc(u.name)}</option>`).join("")}</select>
  <select id="mt">${MEDALS.map(m=>`<option value="${m.id}">${m.name}</option>`).join("")}</select>
  <select id="mf">${FIELDS.map(f=>`<option value="${f.id}">${f.name}</option>`).join("")}</select>
  <button class="btn" id="aw">منح الوسام</button><div class="muted" id="awm"></div>`:'<p class="muted">لا يوجد أعضاء بعد</p>'}</div>`;
  $("#svs").onclick=()=>{db.settings.announce=$("#an").value.trim()||SETTINGS_DEFAULT.announce;db.settings.published=$("#pb").checked;DB.save(db);dash()};
  app.querySelectorAll("[data-sv]").forEach(b=>b.onclick=()=>{const [k,ix]=b.dataset.sv.split("|");const sel=[...app.querySelectorAll(`[data-g="${k}|${ix}"]`)].map(x=>+x.value);db.users[k].attempts[+ix].graded=sel;DB.save(db);dash()});
  if(users.length)$("#aw").onclick=()=>{const k=$("#mu").value;db.users[k].medals.push({type:$("#mt").value,field:$("#mf").value,ts:Date.now()});DB.save(db);$("#awm").textContent="تم منح الوسام ✅";}
}
// ---------- medal JPG ----------
function downloadMedal(u,m){
  const d=medalSvgUse(m.type),c=document.createElement("canvas");c.width=1080;c.height=1350;const x=c.getContext("2d");
  const g=x.createLinearGradient(0,0,1080,1350);g.addColorStop(0,"#fff8f0");g.addColorStop(1,"#ffe0bd");x.fillStyle=g;x.fillRect(0,0,1080,1350);
  x.strokeStyle=d.color;x.lineWidth=14;x.strokeRect(40,40,1000,1270);x.lineWidth=3;x.strokeRect(65,65,950,1220);
  x.textAlign="center";x.direction="rtl";x.fillStyle="#2a1a0a";
  x.font="bold 84px Cairo,Tahoma,Arial";x.fillText("صناع الأثر",540,190);
  x.font="38px Cairo,Tahoma,Arial";x.fillStyle="#8a6a4a";x.fillText("شهادة منح وسام",540,260);
  const rg=x.createRadialGradient(540,560,20,540,560,260);rg.addColorStop(0,d.c2);rg.addColorStop(1,d.color);
  x.fillStyle="#0003";x.beginPath();x.arc(548,572,250,0,7);x.fill();x.fillStyle=rg;x.beginPath();x.arc(540,560,250,0,7);x.fill();
  x.lineWidth=12;x.strokeStyle="#fff";x.stroke();x.font="230px Arial";x.fillStyle="#fff";x.fillText("★",540,650);
  x.fillStyle=d.color;x.font="bold 76px Cairo,Tahoma,Arial";x.fillText(d.name,540,930);
  x.fillStyle="#2a1a0a";x.font="bold 66px Cairo,Tahoma,Arial";x.fillText(u.name,540,1040);
  x.font="38px Cairo,Tahoma,Arial";x.fillStyle="#8a6a4a";x.fillText("في مجال: "+(m.field?F(m.field).name:"عام"),540,1110);
  x.fillStyle="#2a1a0a";x.font="bold 36px Cairo,Tahoma,Arial";x.fillText("رئيس المبادرة: محمد ربيع عبد الخالق",540,1220);
  x.font="28px Cairo,Tahoma,Arial";x.fillStyle="#8a6a4a";x.fillText(new Date(m.ts).toLocaleDateString("ar-EG"),540,1270);
  c.toBlob(b=>{const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="وسام-صناع-الأثر.jpg";a.click()},"image/jpeg",.93);
}
window.__sanaa={db:()=>db};
// ---------- boot ----------
try{const s=JSON.parse(localStorage.getItem(SKEY));if(s&&(s.president||CODE_HASHES.includes(s.hash))){me=s;if(!me.president&&!db.users[me.id])db.users[me.id]={name:"",attempts:[],medals:[]}}}catch(e){}
if(!me)login();else if(!resumeIfAny())afterLogin();
})();
