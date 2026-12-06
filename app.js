(function(){
const $=s=>document.querySelector(s), app=$("#app"), nav=$("#nav");
const MAINT="";
function ownerPass(){try{const q=new URLSearchParams(location.search);
  if(q.get("owner")==="1"){localStorage.setItem("sanaa_owner_pass","1");return true}
  if(q.get("owner")==="0"){localStorage.removeItem("sanaa_owner_pass");return false}
  return localStorage.getItem("sanaa_owner_pass")==="1"}catch(e){return false}}
function maintBanner(){if(!MAINT||ownerPass())return;const d=document.createElement("div");d.id="maint";d.style.cssText="position:fixed;inset:0;z-index:2147483000;background:#facc15;color:#111;display:flex;align-items:center;justify-content:center;padding:26px;text-align:center;font-size:22px;font-weight:800;line-height:1.9;overflow:auto;box-shadow:inset 0 0 0 8px #eab308;white-space:pre-line";d.textContent=MAINT;["click","touchstart","touchend","mousedown","touchmove","wheel","keydown","contextmenu"].forEach(t=>d.addEventListener(t,e=>{e.stopPropagation();e.preventDefault()},{capture:true,passive:false}));document.body.appendChild(d);document.documentElement.style.overflow="hidden";document.body.style.overflow="hidden";const stop=e=>{e.stopPropagation();e.preventDefault()};["keydown","keypress","wheel","touchmove","scroll"].forEach(t=>document.addEventListener(t,stop,{capture:true,passive:false}));if(document.activeElement&&document.activeElement.blur)document.activeElement.blur()}
const EXAMS=28, QN=15, MCQN=10, ESSN=5, ESS_PTS=2, EXAM_SECONDS=25*60, TOTAL=MCQN+ESSN*ESS_PTS;
const SETTINGS_DEFAULT={announce:"يوم الأحد 6 ديسمبر",published:false};
const F=id=>FIELDS.find(f=>f.id===id);
async function sha(s){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("sanaa:"+s.toUpperCase()));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}
// ---------- storage (local; cloud adapter plugs in here) ----------
const KEY="sanaa_db_v1", SKEY="sanaa_session_v1", AKEY="sanaa_active_v1";
// entries we created ourselves while building and testing. Only these are ever kept out of a send or a publish.
const JUNK_NAMES=["هذا بوت ليس درجة شخص حقيقي","منة الله رأفت حسن","عضو تجربة الثاني","تجربة الموقع الأولى","طالب تجريبي للاختبار","طالب اختبار ثلاثة"];
const JUNK_KEYS=["8412ae6d0958bab7b775d7dfc0d162f016f4944478b24c883426d7318fd1ca55"];
function isJunk(k,u){const n=normName((u&&u.name)||"");if(n&&JUNK_NAMES.some(j=>normName(j)===n))return true;const kk=String(k||"").toLowerCase();return !!kk&&JUNK_KEYS.some(j=>j.indexOf(kk)===0)}
const APPVER=(()=>{try{const s=(document.currentScript&&document.currentScript.src)||"";const m=s.match(/[?&]v=([A-Za-z0-9._-]+)/);return m?m[1]:""}catch(e){return ""}})();
const QA_HASH="3eec17f803ea6a6bfe33b4d80712347500829de9e9703a50d00d80136947286a";
function verCard(){return `<div class="card"><h3>إصدار الموقع</h3><div class="muted">الإصدار اللي شغال عندك دلوقتي: <b id="verNow">${esc(APPVER||"غير معروف")}</b></div><button class="btn sm sec" id="verChk">تحقق من آخر إصدار</button><div class="muted" id="verMsg"></div></div>`}
function wireVer(){const b=$("#verChk");if(!b)return;b.onclick=async()=>{const m=$("#verMsg");if(m)m.textContent="جاري التحقق...";try{const r=await fetch("index.html?x="+Date.now(),{cache:"no-store"});const t=await r.text();const mm=t.match(/app\.js\?v=([A-Za-z0-9._-]+)/);const latest=mm?mm[1]:"";if(!m)return;if(!latest){m.textContent="مش قادر أقرأ آخر إصدار";return}m.textContent=(latest===APPVER)?("عندك آخر إصدار ("+latest+")"):("فيه إصدار أحدث: "+latest+" — اقفل الصفحة وافتحها تاني عشان يتحمّل")}catch(e){if(m)m.textContent="مفيش نت دلوقتي، جرّب تاني"}}}

const DB={
  load(){try{return JSON.parse(localStorage.getItem(KEY))||{users:{}}}catch(e){return {users:{}}}},
  save(d){localStorage.setItem(KEY,JSON.stringify(d))}
};
let db=DB.load(), me=null, MCODE=null;db.content=db.content||{sections:[{id:"rules",title:"لوائح المبادرة",items:[{t:"لائحة الاختبارات",b:"لكل عضو امتحان واحد في كل مجال. الخروج من صفحة الاختبار يُعد محاولة غش ويُستبدل الامتحان. تُصحَّح الأسئلة المقالية بمعرفة رئيس المبادرة."}]},{id:"news",title:"الأخبار",items:[{t:"إطلاق موقع الاختبارات",b:"تم إطلاق موقع مبادرة صناع الأثر للاختبارات الإلكترونية."}]},{id:"about",title:"عن المبادرة",items:[{t:"مبادرة صناع الأثر",b:"رئيس المبادرة: محمد إبراهيم عبدالخالق."}]}]};// migrate stored content that still carries the previous president name
(function(){try{const P="محمد إبراهيم عبدالخالق",OLD="محمد ربيع عبد الخالق";let ch=false;(db.content.sections||[]).forEach(x=>(x.items||[]).forEach(i=>{["t","b"].forEach(k=>{if(typeof i[k]==="string"&&i[k].indexOf(OLD)>=0){i[k]=i[k].split(OLD).join(P);ch=true}})}));if(ch)DB.save(db)}catch(e){}})();
const TOP_ROWS=[
 {n:"كريم تامر محمد",f:"التكنولوجيا والبرمجيات",s:"20/20"},
 {n:"أحمد بهاء الدين",f:"التكنولوجيا والبرمجيات",s:"20/20"},
 {n:"عبدالرحمن أحمد عوض",f:"الزراعة",s:"20/20"},
 {n:"طه شريف سليمان",f:"القرآن الكريم",s:"16.5/20"},
 {n:"عمر عبد الله عبد النبي السيد",f:"القراءة والإلقاء",s:"16/20"}
];
(function(){try{const S=db.content.sections=db.content.sections||[];if(!S.some(x=>x.id==="top")){S.push({id:"top",title:"الأوائل على كل مهارة",items:TOP_ROWS.map(r=>({t:r.n+" — "+r.f+" — "+r.s,b:""}))});DB.save(db)}}catch(e){}})();
db.qedit=db.qedit||{};db.settings=Object.assign({},SETTINGS_DEFAULT,db.settings||{}); // me={id,hash,president}
function user(){return db.users[me.id]}
// ---------- question bank ----------
function bankFor(fid){
  const raw=(window.BANK_RAW&&BANK_RAW[fid])||"";const med=[],hard=[],essay=[];
  const ed=db.qedit[fid]||{};let n=0;
  raw.split("\n").map(l=>l.trim()).filter(Boolean).forEach(l=>{let p=l.split("|");const id=n++;const o=ed[id];if(o&&o.del)return;
    if(p[0]==="E"){const q=o?o.q:p[1];if(q)essay.push({q,essay:true,id});return}
    let h=false;if(p[0]==="H"){h=true;p=p.slice(1)}
    const x=o&&o.o?{q:o.q,o:o.o,a:o.a,id}:{q:p[0],o:p.slice(1,5),a:+p[5],id};if(x.o.length==4&&x.a>=0&&x.a<4){x.hard=h;(h?hard:med).push(x)}});
  return{med,hard,essay,ready:med.length>=5&&hard.length>=5&&essay.length>=ESSN};
}
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function pick(pool,n,no,salt){
  const L=pool.length;if(L>=EXAMS*n){return pool.slice(no*n,no*n+n)}
  const r=mulberry(no*7919+salt+L);const all=[...Array(L).keys()];for(let i=L-1;i>0;i--){const j=Math.floor(r()*(i+1));[all[i],all[j]]=[all[j],all[i]]}return all.slice(0,n).map(i=>pool[i]);
}
function examQuestions(fid,no){const b=bankFor(fid);if(!b.ready)return[];return pick(b.med,5,no,fid.length*131).concat(pick(b.hard,5,no,fid.length*71+3),pick(b.essay,ESSN,no,fid.length*17+5))}
function shuffleOpts(q,seed){if(q.essay)return q;const r=mulberry(seed);const o=q.o.map((t,i)=>({t,c:i===q.a}));for(let i=3;i>0;i--){const j=Math.floor(r()*(i+1));[o[i],o[j]]=[o[j],o[i]]}return{q:q.q,o:o.map(x=>x.t),a:o.findIndex(x=>x.c),id:q.id}}
// ---------- helpers ----------
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fmt=s=>Math.floor(s/60)+":"+String(s%60).padStart(2,"0");
function modal(html){const m=$("#modal");m.innerHTML='<div class="box">'+html+"</div>";m.classList.remove("hidden")}
function closeModal(){$("#modal").classList.add("hidden")}
function uiConfirm(msg){return new Promise(res=>{modal('<h3 style="margin:0 0 6px">'+esc(msg)+'</h3><div class="row" style="gap:10px;margin-top:8px"><button class="btn sec sm" id="uicn" style="flex:1">إلغاء</button><button class="btn sm" id="uicy" style="flex:1">تمام</button></div>');$("#uicn").onclick=()=>{closeModal();res(false)};$("#uicy").onclick=()=>{closeModal();res(true)}})}
function toast(msg){
  let t=document.getElementById("toast");if(!t){t=document.createElement("div");t.id="toast";
    t.style.cssText="position:fixed;left:12px;right:12px;bottom:18px;z-index:99;background:#111;border:1px solid #ffffff2b;color:#fff;padding:12px 16px;border-radius:12px;font-size:15px;text-align:center;box-shadow:0 6px 20px #0003;opacity:0;transition:opacity .25s";document.body.appendChild(t)}
  t.textContent=msg;t.style.opacity="1";clearTimeout(window.__tt);window.__tt=setTimeout(()=>t.style.opacity="0",4500);
}
window.closeModal=closeModal;
let curPage="login";
function setNav(cur){
  curPage=cur||"login";
  nav.innerHTML="";
  if(!me||cur==="exam")return;
  const items=me.president?[["menu","الرئيسية"],["dash",me.admin?"الإدارة":"لوحة الرئيس"],["board","المتصدرين"],["settings","الإعدادات"]]:[["menu","الرئيسية"],["home","الاختبارات"],["profile","ملفي"],["settings","الإعدادات"]];
  if(sbReady())items.splice(items.length-1,0,["feed","الحائط"]);
  items.forEach(([k,t])=>{const b=document.createElement("button");b.textContent=t;if(k===cur)b.className="on";b.onclick=()=>go(k);nav.appendChild(b)});
}
function go(p,arg){if(active&&p!=="exam"){return}
  if(me&&!me.president&&p!=="login"){const uu=user();if(!uu||!uu.name||!String(uu.name).trim()){askName();return}}
  closeModal();setNav(p);try{window.scrollTo(0,0)}catch(e){}({login,home,profile,board,dash,exam,result,menu,section,settings,feed})[p](arg)}
function logout(){if(active)return;localStorage.removeItem(SKEY);me=null;go("login");try{window.scrollTo(0,0)}catch(e){}}
// ---------- login ----------
function login(){
  setNav();
  app.innerHTML=`<div class="card hero"><h1>صناع الأثر</h1><p class="muted">تسجيل الدخول إلى منصة الاختبارات<br>أدخل الكود الخاص بك</p><p class="muted" style="margin-top:-2px">الكود هو نفسه اللي استلمته من رئيس المبادرة.<br>مفيش تسجيل جديد ومفيش إيميل — اكتب الكود وادخل.</p>
  <label class="muted" for="code" style="display:block;margin-top:8px">الكود الخاص بك</label>
  <input id="code" dir="ltr" maxlength="12" placeholder="الكود" autocomplete="off" aria-label="الكود الخاص بك"><div class="err" id="err"></div>
  <button class="btn" id="go">تسجيل الدخول</button></div>
  <div class="card"><h3>مجالات المبادرة</h3><div>${FIELDS.map(f=>`<span class="pill">${f.name}</span>`).join("")}</div></div>
  <div class="card"><h3>الأوائل على كل مهارة</h3><p class="muted" style="margin-top:-2px">مدرسة المقطم الإعدادية الثانوية · 6 ديسمبر 2026</p>${TOP_ROWS.map(r=>`<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line)"><span>${esc(r.n)} · ${esc(r.f)}</span><span style="font-weight:700">${esc(r.s)}</span></div>`).join("")}<p class="muted" style="margin-top:8px">كل واحد منهم مركز أول في مهارته</p></div>`;
  $("#go").onclick=async()=>{
    const c=$("#code").value.trim();if(!c)return;
    const h=await sha(c);
    if(h===PRESIDENT_HASH){me={id:"president",hash:h,president:true};PRES_CODE=c;claimPresCode(c);openPresSession(c)}
    else if(h===ADMIN_HASH){me={id:"admin",hash:h,president:true,admin:true};PRES_CODE=c;claimPresCode(c);openPresSession(c)}
    else if(h===QA_HASH){me={id:"qa-demo",hash:h,president:false,qa:true}}
    else if(CODE_HASHES.includes(h)){me={id:h.slice(0,16),hash:h,president:false};MCODE=c}
    else{$("#err").textContent="الكود غير صحيح";return}
    try{if(me.president){await initPresKeys();try{MRAW=await codeRawKey(c);MKEY=await aesKey(MRAW);localStorage.setItem(KEYSTORE,b64e(MRAW))}catch(e){}}else if(!me.qa){await initMemberKey(c)}}catch(e){}
    localStorage.setItem(SKEY,JSON.stringify(me));
    if(!me.president&&!db.users[me.id])db.users[me.id]={name:"",attempts:[],medals:[],joined:Date.now()};
    DB.save(db);
    if(!me.president&&!me.qa){try{touchMember(c)}catch(e){}}
    if(me.qa)toast("حساب تجربة: مفيش أي بيانات بتتحفظ على السيرفر");
    else if(!me.president&&!user().name){$("#err").textContent="جاري تحميل بياناتك...";try{await syncRetry(2)}catch(e){}}
    afterLogin();
  };
}
function askKey(){
  setNav();
  app.innerHTML=`<div class="card hero"><h2>تفعيل المزامنة المشفرة</h2><p class="muted">اكتب الكود بتاعك مرة واحدة بس، عشان بياناتك تتشفر بمفتاحك وتوصلك على أي تليفون.</p><input id="kc" dir="ltr" placeholder="الكود" autocomplete="off"><div class="err" id="ke"></div><button class="btn" id="kg">تفعيل</button></div>`;
  $("#kg").onclick=async()=>{
    const c=$("#kc").value.trim();if(!c)return;
    const h=await sha(c);
    if(h!==me.hash){$("#ke").textContent="الكود مش هو الكود اللي مسجل بيه";return}
    try{await initMemberKey(c)}catch(e){$("#ke").textContent="مش قادر أفعّل المزامنة";return}
    try{await syncAndEscrow()}catch(e){}
    afterLogin();
  };
}
function afterLogin(){
  if(me.president){
    go("menu");
    (async()=>{try{await initPresKeys();await ensurePresPub();if(db.seenRst!=="v2m13"){db.relaySeen={};db.seenRst="v2m13";DB.save(db)}await syncNow()}catch(e){}})();
    return;
  }
  if(!user()||!String(user().name||"").trim())return askName();
  go("menu");retakeNotice();
  (async()=>{try{await syncAndEscrow();const r=await syncNow();if(r&&(r.att||r.grade||r.medal||r.set))go("menu");retakeNotice()}catch(e){}})();
}
function askName(){
  setNav();
  app.innerHTML=`<div class="card hero"><h2>اكتب اسمك الثلاثي الحقيقي</h2><p class="muted">اكتب اسمك الثلاثي الحقيقي، هيظهر في المتصدرين وعلى الأوسمة</p><input id="nm" placeholder="الاسم الثلاثي الحقيقي"><div class="err" id="nerr"></div><button class="btn" id="sv">حفظ</button></div>`;
  $("#sv").onclick=()=>{const v=$("#nm").value.trim();if(v.split(/\s+/).filter(Boolean).length<3){$("#nerr").textContent="اكتب الاسم الثلاثي الحقيقي (3 أسماء على الأقل)";return}user().name=v;DB.save(db);adoptNameEntry(v);cloudPushMember(user());go("menu");db.relaySeen={};DB.save(db);syncAndEscrow().then(r=>{if(r&&(r.att||r.grade||r.medal||r.set))go("menu")}).catch(()=>{})};
}
// ---------- menu ----------
function menu(){
  if(!me.president&&(!user()||!String(user().name||"").trim()))return askName();
  const secs=db.content.sections;
  app.innerHTML=`<div class="card hero"><h1>القائمة الرئيسية</h1><p class="muted">رئيس المبادرة: محمد إبراهيم عبدالخالق</p></div><div class="grid">
  ${me.president?"":'<button class="fld dark" data-go="home"><span class="n">›</span><span class="t">الاختبارات</span></button>'}
  ${secs.map(x=>`<button class="fld" data-sec="${x.id}"><span class="n">›</span><span class="t">${esc(x.title)}</span></button>`).join("")}
  ${me.president?"":'<button class="fld" data-go="profile"><span class="n">›</span><span class="t">ملفي الشخصي</span></button>'}
  ${me.president?'<button class="fld" data-go="board"><span class="n">›</span><span class="t">المتصدرين</span></button>':""}${me.president?'<button class="fld dark" data-go="dash"><span class="n">›</span><span class="t">لوحة التحكم</span></button>':""}</div>`;
  app.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>go(b.dataset.go));
  app.querySelectorAll("[data-sec]").forEach(b=>b.onclick=()=>go("section",b.dataset.sec));
}
function section(id){
  const x=db.content.sections.find(z=>z.id===id);if(!x)return menu();
  app.innerHTML=`<div class="card"><h2>${esc(x.title)}</h2>${x.items.length?x.items.map(i=>`<div class="card"><b>${esc(i.t)}</b><p style="white-space:pre-wrap">${esc(i.b)}</p></div>`).join(""):'<p class="muted">لا يوجد محتوى</p>'}<button class="btn sec" id="bk">رجوع</button></div>`;
  $("#bk").onclick=()=>go("menu");
}
// ---------- home ----------
function home(){
  const u=user();
  app.innerHTML=`<div class="card"><h2>أهلاً ${esc(u.name)} </h2><p class="muted">اختار مجالك وابدأ الاختبار. كل مجال له ${EXAMS} امتحان، وهتاخد امتحان واحد منهم (${MCQN} اختيار من متعدد + ${ESSN} مقالي). الخروج من الصفحة أثناء الاختبار يُعتبر غش.</p></div>
  ${Object.keys(db.rst||{}).filter(f=>db.rst[f]&&!db.rst[f].done).map(f=>`<div class="card" style="border:2px solid #0b6b3a"><h3>تم إعادة الامتحان</h3><p class="muted">امتحان ${esc(F(f)?F(f).name:f)} اتفتح لك من جديد. لو دخلت المجال ده هتاخد امتحان مختلف عن اللي سلمته.</p></div>`).join("")}
  <div class="grid">${FIELDS.map((f,fi)=>{const done=u.attempts.find(a=>a.field===f.id);const ok=bankFor(f.id).ready;
   return `<button class="fld ${done?"done":""}" data-f="${f.id}"><span class="n">${String(fi+1).padStart(2,"0")}</span><span class="t">${f.name}</span><small>${done?"تم التسليم":ok?"ابدأ":"قريباً"}</small></button>`}).join("")}</div>`;
  app.querySelectorAll(".fld").forEach(b=>b.onclick=()=>startField(b.dataset.f));
}
function startField(fid){
  const u=user();
  if(!u.name||!String(u.name).trim()){askName();return}
  if(u.attempts.find(a=>a.field===fid))return modal(`<h3>خلصت اختبار ${F(fid).name}</h3><p>مسموح بامتحان واحد في كل مجال.</p><button class="btn" onclick="closeModal()">تمام</button>`);
  if(!bankFor(fid).ready)return modal(`<h3>قريباً</h3><p>أسئلة ${F(fid).name} لسه بتتجهز.</p><button class="btn" onclick="closeModal()">تمام</button>`);
  const rt=(db.rst&&db.rst[fid])||null;
  const used=(rt&&rt.prev)?[rt.prev-1]:[];const no=pickExam(fid,used);
  modal(`<h3>${F(fid).icon} ${F(fid).name}</h3><p>هتاخد امتحان واحد من ${EXAMS} امتحان.<br>${MCQN} اختيار من متعدد + ${ESSN} أسئلة مقالية · ${EXAM_SECONDS/60} دقيقة.${(rt&&!rt.done)?"<br><b>امتحانك الجديد مختلف عن اللي سلمته قبل كده.</b>":""}<br><b>تنبيه:</b> لو خرجت من الصفحة أو من المتصفح هيتحسب غش وهيتغير لك الامتحان.</p><button class="btn" id="st">ابدأ الآن</button><button class="btn sec" onclick="closeModal()">رجوع</button>`);
  $("#st").onclick=()=>{closeModal();beginExam(fid,no,[...used,no],0)};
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
  app.innerHTML=`<div class="card"><div class="row"><b>${F(a.fid).name}</b><span class="timer" id="tm">${fmt(a.left)}</span></div>
  <div class="bar" style="margin:10px 0"><i style="width:${a.i/QN*100}%"></i></div><div class="muted">سؤال ${a.i+1} من ${QN}${q.essay?" · مقالي":""} · امتحان رقم ${a.no+1}</div></div>
  <div class="card slide"><div class="q">${esc(q.q)}</div>${q.essay
    ?`<textarea id="es" rows="7" placeholder="اكتب إجابتك هنا بالتفصيل...">${esc(a.ans[a.i]||"")}</textarea><div class="muted">اكتب على الأقل جملتين</div>
      <div class="row steprow" style="gap:8px;margin-top:10px">${a.i>0?'<button class="btn sec sm" id="pv">السؤال السابق</button>':""}<button class="btn" id="nx">${a.i==QN-1?"تسليم الامتحان":"التالي"}</button></div>`
    :q.o.map((t,i)=>`<button class="opt ${a.ans[a.i]===i?"sel":""}" data-i="${i}">${esc(t)}</button>`).join("")+
      `<div class="row steprow" style="gap:8px;margin-top:12px">${a.i>0?'<button class="btn sec sm" id="pv">السؤال السابق</button>':""}${a.ans[a.i]!==undefined?`<button class="btn sm" id="nx2">${a.i==QN-1?"تسليم الامتحان":"التالي"}</button>`:""}</div>`}</div>`;
  const next=v=>{a.ans[a.i]=v;a.i++;persistActive();if(a.i>=QN)finish();else exam()};
  app.querySelectorAll(".opt").forEach(b=>b.onclick=()=>next(+b.dataset.i));
  const nx=$("#nx");if(nx)nx.onclick=()=>{const v=$("#es").value.trim();if(v.length<10||v.split(/[.!?؟\n]+/).filter(x=>x.trim()).length<2){toast("اكتب جملتين على الأقل");return}next(v)};
  const nx2=$("#nx2");if(nx2)nx2.onclick=()=>next(a.ans[a.i]);
  const pv=$("#pv");if(pv)pv.onclick=()=>{if(a.i<=0)return;if(q.essay)a.ans[a.i]=$("#es").value;a.i--;persistActive();exam()};
  clearInterval(timerId);timerId=setInterval(()=>{a.left--;const t=$("#tm");if(t)t.textContent=fmt(Math.max(a.left,0));if(a.left%5==0)persistActive();if(a.left<=0)finish()},1000);
}
function finish(){
  clearInterval(timerId);const a=active;let mcq=0;a.qs.forEach((q,i)=>{if(!q.essay&&a.ans[i]===q.a)mcq++});
  const rec={field:a.fid,exam:a.no+1,mcq,graded:null,time:Math.round((Date.now()-a.started)/1000),cheats:a.cheats,ts:Date.now(),qs:a.qs,ans:a.qs.map((q,i)=>a.ans[i]===undefined?null:a.ans[i])};
  user().attempts.push(rec);
  if(db.rst&&db.rst[rec.field]){db.rst[rec.field].done=true;db.rst[rec.field].notice=false}
  DB.save(db);
  active=null;localStorage.removeItem(AKEY);setNav("result");result(rec);
  (async()=>{let ok=0;
    try{if(me&&!me.president&&!me.qa){const up=await cloudPushAttempt(rec,user());if(up)ok=1}}catch(e){}
    try{const ok2=await autoSend(user());if(ok2)ok=ok2}catch(e){}
    const el=document.getElementById("snt");
    if(el)el.textContent=ok?"تم إرسال نتيجتك للرئيس":"النتيجة محفوظة على تليفونك، وهتتبعت لوحدها أول ما تفتح الموقع (النت مش متاح دلوقتي)";
  })();
}
function mcqOf(a){return a.mcqOv?a.mcqOv.filter(Boolean).length:a.mcq}
function sfmt(n){n=Math.round(Number(n)*10)/10;return Number.isInteger(n)?String(n):n.toFixed(1)}
function totalOf(a){return a.graded?mcqOf(a)+a.graded.reduce((x,y)=>x+Number(y||0),0):null}
function released(){return !!db.settings.published}
function result(rec){
  app.innerHTML=`<div class="card hero"><h2>تم تسليم الامتحان</h2><p>${F(rec.field).name}</p><p><b>في انتظار التصحيح، النتائج هتنزل ${esc(db.settings.announce)}</b></p><div class="muted" id="snt">جاري إرسال نتيجتك للرئيس...</div><button class="btn" id="hm">رجوع للرئيسية</button></div>`;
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
  app.innerHTML="";
  modal(`<div class="warn"><h2>تحذير: خروج من الاختبار</h2><p>خروجك من الصفحة أثناء الاختبار بيدل إنك بتحاول تغش. تم تغيير امتحانك لامتحان مختلف تماماً بأسئلة جديدة.</p><button class="btn red" id="ok">فهمت، ابدأ الامتحان الجديد</button></div>`);
  $("#ok").onclick=()=>{closeModal();beginExam(a.fid,no,used,a.cheats+1)};
}
function resumeIfAny(){
  try{const s=JSON.parse(localStorage.getItem(AKEY));if(!s||!me||s.me!==me.id)return false;
    active=s.active;active._warn=true;comeBack();return true}catch(e){return false}
}
// ---------- profile ----------
function medalSvgUse(m){return MEDALS.find(x=>x.id===m)||MEDALS[3]}
function medalsHtml(u,canDl){
  if(!u.medals.length)return '<p class="muted">لسه ما فيش أوسمة. اجتهد وهتاخد وسام من رئيس المبادرة</p>';
  return u.medals.map((m,i)=>{const d=medalSvgUse(m.type);return `<div class="medal"><div class="m" style="background:radial-gradient(${d.c2},${d.color})">★</div><b>${d.name}</b><span class="muted">${m.field?F(m.field).name:"عام"}</span>${canDl?`<button class="btn sm" data-dl="${i}">تحميل JPG</button>`:""}</div>`}).join("");
}
function profile(){
  const u=user();
  app.innerHTML=`<div class="card hero"><div class="avatar">${esc(u.name.trim()[0]||"؟")}</div><h2>${esc(u.name)}</h2><p class="muted">عضو في مبادرة صناع الأثر</p><div class="stats"><div><b>${u.attempts.length}</b><span>اختبارات</span></div><div><b>${u.medals.length}</b><span>أوسمة</span></div><div><b>${FIELDS.length-u.attempts.length}</b><span>مجالات متبقية</span></div></div></div>
  <div class="card"><h3>درجاتي</h3>${u.attempts.length?`<table><tr><th>المجال</th><th>الدرجة</th><th>الوقت</th></tr>${u.attempts.map(a=>`<tr><td>${F(a.field).name}</td><td>${released()&&a.graded?sfmt(totalOf(a))+"/"+TOTAL:"في انتظار التصحيح"}</td><td>${fmt(a.time)}</td></tr>`).join("")}</table>`:'<p class="muted">لسه ما بدأتش أي اختبار</p>'}</div>
  <div class="card"><h3>أوسمتي</h3>${medalsHtml(u,true)}</div>
  <div class="card"><h3>نتيجتك بتروح للرئيس لوحدها</h3><p class="muted">أول ما تفتح الموقع، أي نتيجة لسه ما اتبعتتش بتتبعت أوتوماتيك لرئيس المبادرة على النت، وتتشال نسخة الإجابات من تليفونك. لو حابب تتأكد، اضغط الزر.</p><button class="btn sec" id="sendres">تأكيد إرسال النتيجة</button></div>`;
  app.querySelectorAll("[data-dl]").forEach(b=>b.onclick=()=>downloadMedal(u,u.medals[+b.dataset.dl]));
  const sb=$("#sendres");if(sb)sb.onclick=()=>sendResults(u);
}
// ---------- settings ----------
function themeNow(){const p=JSON.parse(localStorage.getItem("sanaa_prefs")||"{}");if(p.theme==="dark"||p.theme==="light")return p.theme;try{return matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}catch(e){return "light"}}
function applyPrefs(){const p=JSON.parse(localStorage.getItem("sanaa_prefs")||"{}");document.documentElement.style.fontSize=p.big?"18px":"16px";try{document.documentElement.setAttribute("data-theme",themeNow())}catch(e){}}
function settings(){
  const p=JSON.parse(localStorage.getItem("sanaa_prefs")||"{}");
  const nm=me.president?(me.admin?"مدير الموقع":"رئيس المبادرة: محمد إبراهيم عبدالخالق"):user().name;
  app.innerHTML=`<div class="card"><h2>الإعدادات</h2><div class="row"><div><b>${esc(nm)}</b><div class="muted">${me.president?"حساب إداري":"حساب عضو"}</div></div></div></div>
  ${me.president?"":`<div class="card"><h3>الاسم الثلاثي</h3><input id="sn" value="${esc(user().name)}" style="text-align:right"><div class="err" id="se"></div><button class="btn sm" id="ssn">حفظ الاسم</button></div>`}
  <div class="card"><h3>العرض</h3><label class="row"><span>الوضع الليلي</span><span class="sw"><input type="checkbox" id="th" ${themeNow()==="dark"?"checked":""}><span class="tr"></span></span></label><label class="row" style="margin-top:10px"><span>تكبير الخط</span><span class="sw"><input type="checkbox" id="bg" ${p.big?"checked":""}><span class="tr"></span></span></label></div>
  <div class="card"><h3>عن الموقع</h3><p class="muted">مبادرة صناع الأثر · منصة الاختبارات الإلكترونية<br>رئيس المبادرة: محمد إبراهيم عبدالخالق<br>الإصدار ${esc(APPVER||"1.0")}</p></div>
  ${verCard()}
  <button class="btn" id="lo">تسجيل الخروج</button>`;
  $("#bg").onchange=e=>{const q=JSON.parse(localStorage.getItem("sanaa_prefs")||"{}");q.big=e.target.checked;localStorage.setItem("sanaa_prefs",JSON.stringify(q));applyPrefs()};
  $("#th").onchange=e=>{const q=JSON.parse(localStorage.getItem("sanaa_prefs")||"{}");q.theme=e.target.checked?"dark":"light";localStorage.setItem("sanaa_prefs",JSON.stringify(q));applyPrefs()};
  const sv=$("#ssn");if(sv)sv.onclick=async()=>{const v=$("#sn").value.trim();if(v.split(/\s+/).filter(Boolean).length<3){$("#se").textContent="اكتب الاسم الثلاثي الحقيقي";return}user().name=v;DB.save(db);adoptNameEntry(v);const ok=await cloudPushMember(user());$("#se").textContent=ok?"تم الحفظ":"اتحفظ على التليفون، وهيترفع للسحابة أول ما النت يرجع"};
  $("#lo").onclick=async()=>{if(await uiConfirm("تسجيل الخروج؟"))logout()};
  wireVer();
}
// ---------- leaderboard ----------
function boardRows(fid){
  if(!released()&&!(me&&me.president))return [];
  if(db.pubres&&db.pubres.length){
    return db.pubres.filter(r=>fid==="general"||r.f===fid).map(r=>({name:r.n,s:r.s,t:r.t,m:r.m||0})).sort((x,y)=>y.s-x.s||x.t-y.t);
  }
  const rows=[];Object.entries(db.users).forEach(([kx,u])=>{if(!u.name||isJunk(kx,u))return;
    const cands=u.attempts.filter(a=>a.graded&&(released()||(me&&me.president))&&(fid==="general"||a.field===fid));
    if(!cands.length)return;
    const a=cands.sort((x,y)=>totalOf(y)-totalOf(x))[0];
    rows.push({name:u.name,s:totalOf(a),t:a.time,m:u.medals.length})});
  return rows.sort((x,y)=>y.s-x.s||x.t-y.t);
}
function board(fid){
  fid=typeof fid==="string"?fid:"general";
  if(!(me&&me.president)&&!released()){
    const u=user()||{attempts:[]},mine=(u.attempts||[]).filter(a=>a.graded);
    app.innerHTML=`<div class="card"><h2>نتايجي</h2>${mine.length?`<table><tr><th>المجال</th><th>الدرجة</th><th>الوقت</th></tr>${mine.map(a=>`<tr><td>${F(a.field).name}</td><td>${sfmt(totalOf(a))}/${TOTAL}</td><td>${fmt(a.time)}</td></tr>`).join("")}</table>`:'<p class="muted">لسه ما فيش نتايج ليك.</p>'}<p class="muted">جدول المتصدرين بيتفتح بعد إعلان النتائج.</p></div>`;
    return;
  }
  const rows=boardRows(fid);
  app.innerHTML=`<div class="card"><h2>المتصدرين</h2><select id="bf">${FIELDS.map(f=>`<option value="${f.id}" ${f.id===fid?"selected":""}>${f.name}</option>`).join("")}</select>
  ${rows.length?`<table><tr><th>#</th><th>الاسم</th><th>الدرجة</th><th>الوقت</th><th>الأوسمة</th></tr>${rows.map((r,i)=>`<tr class="${i==0?"rank1":""}"><td>${i==0?"1":i==1?"2":i==2?"3":i+1}</td><td>${esc(r.name)}</td><td>${sfmt(r.s)}/${TOTAL}</td><td>${fmt(r.t)}</td><td>${r.m}</td></tr>`).join("")}</table>`:'<p class="muted">لسه ما فيش نتائج في المجال ده</p>'}</div>`;
  $("#bf").onchange=e=>board(e.target.value);
}
// ---------- president ----------
let dtab="res";
function dash(){
  if(me&&me.president){try{const mr=mergeOldGrades();if(mr.changed||mr.dups)setTimeout(()=>toast("تم دمج تصحيحاتك القديمة في النتائج"),400)}catch(e){}try{pruneResets()}catch(e){}}
  const tabs=[["res","النتائج والتصحيح"],["rel","النتائج الواردة"],["imp","استيراد يدوي"],["mem","الأعضاء"],["q","الأسئلة"],["cnt","المحتوى"],["exp","تصدير الدرجات"],["set","الإعدادات والأوسمة"]];
  app.innerHTML=`<div class="card"><h2>${me.admin?"لوحة إدارة الموقع":"لوحة رئيس المبادرة"}</h2><div>${tabs.map(([k,t])=>`<button class="btn sm ${k===dtab?"":"sec"}" data-t="${k}">${t}</button>`).join(" ")}</div></div><div id="dbody"></div>`;
  app.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{dtab=b.dataset.t;dash()});
  setTimeout(async()=>{let n=0;for(const [kk,uu] of Object.entries(db.users)){for(const md of (uu.medals||[])){if(md.sent)continue;try{await pushMedal(uu.name,md);n++}catch(e){}}}for(const uu of Object.values(db.users)){for(const at of (uu.attempts||[])){if(!at.graded||at.gsent||isJunk(kk,uu))continue;try{if(await pushGrade(uu,at)){at.gsent=true;n++}}catch(e){}}}if(me&&me.president){try{await publishNames()}catch(e){}try{await pushPresState()}catch(e){}}for(const rv of (db.revoked||[])){if(rv.sent)continue;try{await pushRevoke(rv);n++}catch(e){}}for(const rs of (db.resets||[])){if(rs.sent)continue;try{await pushReset(rs);rs.sent=true;n++}catch(e){}}if(n)DB.save(db)},1200);
  setTimeout(async()=>{if(!cloudOn())return;try{const n=await cloudPull();if(n)({res:dRes,rel:dRelay,imp:dImp,mem:dMem,q:dQ,cnt:dCnt,exp:dExport,set:dSet})[dtab]($("#dbody"))}catch(e){}},700);
  ({res:dRes,rel:dRelay,imp:dImp,mem:dMem,q:dQ,cnt:dCnt,exp:dExport,set:dSet})[dtab]($("#dbody"));
}
function usersList(){return Object.entries(db.users).filter(([k,u])=>u.name)}
async function refreshArchive(el){
  db.relaySeen={};DB.save(db);lastArch=0;
  try{await initPresKeys()}catch(e){}
  let r=null;try{r=await syncNow()}catch(e){}
  return r;
}
function normalizeAttempt(a){
  if(!a||!a.field)return 0;
  const qs0=Array.isArray(a.qs)?a.qs:[];
  if(qs0.length>=QN)return 0;
  const full=examQuestions(a.field,(a.exam||1)-1);
  if(!full||full.length<QN)return 0;
  const ans0=Array.isArray(a.ans)?a.ans:[];
  const ov0=Array.isArray(a.mcqOv)?a.mcqOv:null;
  const gr0=Array.isArray(a.graded)?a.graded:null;
  const pos={};qs0.forEach((q,i)=>{if(q&&q.id!==undefined&&pos[q.id]===undefined)pos[q.id]=i});
  const eIdx={};qs0.filter(q=>q&&q.essay).forEach((q,j)=>{if(q.id!==undefined)eIdx[q.id]=j});
  const qs=[],ans=[],ov=[],graded=[],used={};
  full.forEach(q=>{
    const i=pos[q.id];
    if(i===undefined){
      if(q.essay){qs.push({q:q.q,essay:true,id:q.id,missing:true});ans.push("")}
      else{qs.push({q:q.q,o:q.o.slice(),a:q.a,id:q.id,missing:true});ans.push(null);ov.push(false)}
      return;
    }
    used[q.id]=1;qs.push(qs0[i]);
    ans.push(ans0[i]===undefined?null:ans0[i]);
    if(!q.essay)ov.push(ov0?!!ov0[i]:false);
  });
  qs0.forEach((q,i)=>{if(q&&q.id!==undefined&&!used[q.id]){used[q.id]=1;qs.push(q);ans.push(ans0[i]===undefined?null:ans0[i]);if(!q.essay)ov.push(ov0?!!ov0[i]:false)}});
  if(gr0)qs.forEach(q=>{if(!q.essay)return;const k=(q.id!==undefined&&eIdx[q.id]!==undefined)?gr0[eIdx[q.id]]:0;graded.push(k===undefined||k===null?0:k)});
  a.qs=qs;a.ans=ans;
  if(ov0)a.mcqOv=ov;
  if(gr0)a.graded=graded;
  if(a.mcqOv)a.mcq=a.mcqOv.filter(Boolean).length;
  return 1;
}
function dResServer(el){
  if(!(me&&me.president&&cloudOn()))return;
  {
    const box=document.createElement("div");el.appendChild(box);
    (async()=>{try{
      const papers=await presRpc("admin_papers",{p_code:PRES_CODE});
      let gCard="";
      try{
        const rows=await presRpc("admin_list_users",{p_code:PRES_CODE});
        const gr=[];(rows||[]).forEach(m=>(m.grades||[]).forEach(g=>gr.push({name:m.name,field:g.field,grade:g.grade,status:g.status})));
        if(gr.length)gCard=`<div class="card"><h3>درجات على السيرفر (${gr.length})</h3>${gr.map(g=>`<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)"><span>${esc(g.name||"-")} · ${esc(F(g.field).name)}</span><span class="muted">${g.grade!=null?sfmt(g.grade)+"/"+TOTAL:"—"} · ${esc(g.status)}</span></div>`).join("")}</div>`;
      }catch(e){gCard='<div class="card"><h3>درجات على السيرفر</h3><p class="muted">تعذر التحميل: '+esc(e.message)+'</p></div>'}
      const all=[];usersList().forEach(([k,u])=>(u.attempts||[]).forEach(a=>all.push(Object.assign({k},a))));const have=new Set(all.map(x=>x.k+"|"+x.field));
      const extra=(papers||[]).filter(p=>p.status==="submitted"||!have.has(String(p.member||"").slice(0,16)+"|"+p.field));
      if(!extra.length){box.innerHTML=gCard+'<div class="card"><h3>أوراق السيرفر</h3><p class="muted">كل الأوراق اللي على السيرفر ظاهرة فوق</p></div>';return}
      const when=ms=>{try{return new Date(ms).toLocaleString("ar-EG",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})}catch(e){return ""}};
      box.innerHTML=gCard+`<div class="card"><h3>أوراق على السيرفر (${extra.length})</h3><p class="muted">من قاعدة البيانات — تفتحها وتصححها من أي جهاز</p></div>`+
        extra.map((p,pi)=>{
          const qs=(p.paper&&p.paper.qs)||[],ans=(p.paper&&p.paper.ans)||[],gr=(p.paper&&p.paper.graded)||[];
          const tot=(p.override!=null)?Number(p.override):(Number(p.auto||0)+Number(p.essay||0));
          const label=p.named?esc(p.name):('بدون اسم · كود '+esc(p.code6||String(p.member||"").slice(0,6)));
          const mcq=qs.map((q,i)=>q.essay?null:`<div class="row" style="padding:3px 0;font-size:14px"><span>${esc(q.q)}</span><span class="muted">${ans[i]==null?"ما اختارش":esc(((q.o||[])[ans[i]])||"-")} ${Number(ans[i])===Number(q.a)?"✔":"✘"}</span></div>`).filter(Boolean).join("");
          const ess=qs.map((q,i)=>q.essay?`<div class="q" style="font-size:15px;margin-top:10px">${esc(q.q)}</div><div class="opt" style="white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word">${esc(ans[i]||"لا يوجد إجابة")}</div><label>الدرجة من ${ESS_PTS}</label><select data-sg="${pi}|${i}">${[0,0.5,1,1.5,2].map(n=>`<option value="${n}" ${(p.status==="graded"?Number(gr[i]||0):0)===n?"selected":""}>${n}</option>`).join("")}</select>`:"").join("");
          return `<div class="card"><div class="row"><b>${label}</b><span>${p.status==="graded"?sfmt(tot)+"/"+TOTAL:"لم يُصحح"}</span></div><div class="muted">${esc(F(p.field).name)} · ${esc(when(p.at))} · تلقائي ${sfmt(Number(p.auto||0))}/${TOTAL}${p.named?"":" · الاسم ماوصلش"}</div>${mcq?'<div style="margin-top:8px">'+mcq+'</div>':''}${ess}${ess?'<button class="btn sm" data-ssv="'+pi+'">حفظ التصحيح</button>':''}</div>`}).join("");
      box.querySelectorAll("[data-ssv]").forEach(btn=>btn.onclick=async()=>{
        const pi=+btn.dataset.ssv,p=extra[pi],qs=(p.paper&&p.paper.qs)||[];
        let essay=0;const marks=new Array(qs.length).fill(null);
        box.querySelectorAll(`[data-sg^="${pi}|"]`).forEach(x=>{const i=+x.dataset.sg.split("|")[1];if(qs[i]&&qs[i].essay){const v=Number(x.value||0);marks[i]=v;essay+=v}});
        const hasMarks=!!(p.paper&&p.paper.graded);
        let pm=marks;
        if(p.status==="graded"&&!hasMarks){essay=Number(p.essay||0);pm=null}
        const args={p_code:PRES_CODE,p_member:p.member,p_field:p.field,p_essay:essay};
        if(pm)args.p_marks=pm;
        const ok=await presWrite("التصحيح محصلش","admin_grade_attempt",args);
        if(ok){toast("اتحفظ على السيرفر");dash()}
      });
    }catch(e){box.innerHTML='<div class="card"><h3>أوراق السيرفر</h3><p class="muted">تعذر التحميل: '+esc(e.message)+'</p></div>'}})();
  }
}
function dRes(el){
  try{let ch=0;usersList().forEach(([k,u])=>(u.attempts||[]).forEach(a=>{ch+=normalizeAttempt(a)}));if(ch){backupDB();DB.save(db)}}catch(e){}
  const all0=[];usersList().forEach(([k,u])=>u.attempts.forEach(a=>all0.push(a)));
  if(!all0.length){
    el.innerHTML=`<div class="card"><h3>لسه مفيش نتائج ظاهرة</h3><p class="muted">اضغط الزر وهيجيب كل النتائج من الأرشيف المشفر لوحده. لو فتحت الموقع من واتساب أو متصفح تاني جرّب تفتحه من Chrome أو Safari.</p><button class="btn" id="rfa">تحديث من الأرشيف</button><div class="muted" id="rfm"></div></div>`;
    const run=async()=>{const m=$("#rfm");if(m)m.textContent="جاري التحميل...";await refreshArchive();const n=usersList().reduce((x,[k,u])=>x+u.attempts.length,0);if(n)dash();else if(m)m.textContent="الأرشيف مفيهوش نتائج لسه أو النت ضعيف، جرّب تاني بعد شوية"};
    $("#rfa").onclick=run;
    if(!el.__auto){el.__auto=1;run()}
    dResServer(el);
    return;
  }
  const all=[];usersList().forEach(([k,u])=>u.attempts.forEach((a,ix)=>all.push({k,ix,name:u.name,...a})));
  const pend=all.filter(a=>!a.graded);
  el.innerHTML=`<div class="card"><h3>تصحيح (${pend.length} في الانتظار)</h3>${all.length?all.sort((a,b)=>b.ts-a.ts).map(a=>`<div class="card"><div class="row"><b>${esc(a.name)} · ${F(a.field).name} · امتحان ${a.exam}</b><span>${a.graded?sfmt(totalOf(a))+"/"+TOTAL:"لم يُصحح"}</span></div>${a.partial?`<div class="muted" style="color:#b45309">ناقص: وصل ${QN-(a.missing||[]).length} من ${QN} سؤال — الناقص مسجل (لا إجابة) لحد ما يتبعت</div>`:""}
   <div class="muted">الوقت ${fmt(a.time)} · مرات الخروج ${a.cheats||0}</div>
   <details><summary>مراجعة وتصحيح</summary>${a.qs.map((q,i)=>q.essay?`<div class="q" style="font-size:15px;margin-top:8px">${esc(q.q)}</div><div class="opt" style="white-space:pre-wrap">${esc(a.ans[i]||"لا يوجد إجابة")}</div><label>الدرجة من ${ESS_PTS}</label><select data-g="${a.k}|${a.ix}">${[0,0.5,1,1.5,2].map(n=>`<option value="${n}" ${a.graded&&Number(a.graded[i-MCQN])===n?"selected":""}>${n}</option>`).join("")}</select>`:`<div class="q" style="font-size:15px;margin-top:8px">${i+1}. ${esc(q.q)}</div><div class="muted">إجابة الطالب: ${a.ans[i]===null||a.ans[i]===undefined?"لا يوجد إجابة":esc(q.o[a.ans[i]])} · الصحيحة: ${esc(q.o[q.a])}</div><select data-m="${a.k}|${a.ix}|${i}"><option value="1" ${((a.mcqOv?a.mcqOv[i]:a.ans[i]===q.a))?"selected":""}>صح</option><option value="0" ${((a.mcqOv?a.mcqOv[i]:a.ans[i]===q.a))?"":"selected"}>غلط</option></select>`).join("")}
   <button class="btn sm" data-sv="${a.k}|${a.ix}">حفظ التصحيح</button></details></div>`).join(""):'<p class="muted">لا توجد نتائج بعد</p>'}</div>`;
  dResServer(el);
  el.querySelectorAll("[data-sv]").forEach(b=>b.onclick=()=>{const [k,ix]=b.dataset.sv.split("|");const at=db.users[k].attempts[+ix];
    at.graded=[...el.querySelectorAll(`[data-g="${k}|${ix}"]`)].map(x=>+x.value);
    const ov=[];el.querySelectorAll(`[data-m^="${k}|${ix}|"]`).forEach(x=>{ov[+x.dataset.m.split("|")[2]]=x.value==="1"});at.mcqOv=ov.map(v=>!!v);
    at.gAt=Date.now();
    (async()=>{
      const full=fullCodeOf(memberKeyOf(k));
      const essay=(at.graded||[]).reduce((x,v)=>x+Number(v||0),0);
      const tot=totalOf(at),auto=Number(at.mcq||0);
      const ovr=(Math.abs(tot-(auto+essay))>0.001)?tot:null;
      if(!full){toast("مش لاقي كود العضو على السيرفر، اضغط تحديث الأعضاء الأول");return}
      const ok=await presWrite("التصحيح محصلش",'admin_grade_attempt',{p_code:PRES_CODE,p_member:full,p_field:at.field,p_essay:essay,p_override:ovr});
      if(!ok)return;
      DB.save(db);cloudGrade(memberKeyOf(k),at);pushGrade(db.users[k],at);(async()=>{try{await pushPresState()}catch(e){}})();
      toast("اتحفظ على السيرفر · "+sfmt(tot)+"/"+TOTAL);dash();
    })();});
}
function dMem(el){
  el.innerHTML='<div class="card"><h3>الأعضاء</h3><p class="muted">جاري التحميل من السيرفر...</p></div>';
  (async()=>{
    let rows=[];
    try{rows=await loadPresUsers()}
    catch(e){el.innerHTML='<div class="card"><h3>الأعضاء</h3><p class="muted">تعذر التحميل من السيرفر: '+esc(e.message)+'</p><button class="btn" id="rty">حاول تاني</button></div>';const b=$("#rty");if(b)b.onclick=()=>dMem(el);return}
    const fname=f=>{try{return F(f).name}catch(e){return f||""}};
    el.innerHTML=`<div class="card"><h3>الأعضاء (${rows.length})</h3><p class="muted">القائمة من السيرفر</p></div>`+
      rows.map(m=>`<div class="card"><div class="row"><b>${esc(m.name||"بدون اسم")}</b><span>${esc(m.grade_text||"—")}</span></div>
        <div class="muted">${esc(fname(m.field))}${m.banned?" · محظور":""}${m.name?"":" · الاسم هيتسجل أول ما العضو يدخل"}</div>
        <div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap">
          ${(m.grades||[]).map(g=>`<button class="btn sm red" data-rk="${esc(m.code)}" data-rf="${esc(g.field)}">إعادة ${esc(fname(g.field))}</button>`).join("")}
          <button class="btn sm sec" data-bn="${esc(m.code)}" data-bv="${m.banned?0:1}">${m.banned?"فك الحظر":"حظر"}</button>
        </div></div>`).join("");
    el.querySelectorAll("[data-rk]").forEach(b=>b.onclick=async()=>{
      if(!confirm("إعادة الامتحان للعضو؟"))return;
      const ok=await presWrite("إعادة الامتحان محصلتش",'admin_retake',{p_code:PRES_CODE,p_member:b.dataset.rk,p_field:b.dataset.rf});
      if(ok){toast("تم إعادة الامتحان على السيرفر");dMem(el)}
    });
    el.querySelectorAll("[data-bn]").forEach(b=>b.onclick=async()=>{
      const ban=b.dataset.bv==="1";
      if(!confirm(ban?"حظر العضو؟":"فك الحظر؟"))return;
      const ok=await presWrite(ban?"الحظر محصلش":"فك الحظر محصلش",'admin_set_ban',{p_code:PRES_CODE,p_member:b.dataset.bn,p_banned:ban});
      if(ok){toast(ban?"تم الحظر":"تم فك الحظر");dMem(el)}
    });
  })();
}
let qf="general";
function dQ(el){
  const raw=(BANK_RAW[qf]||"").split("\n").map(l=>l.trim()).filter(Boolean);const ed=db.qedit[qf]||{};
  el.innerHTML=`<div class="card"><h3>تعديل الأسئلة</h3><select id="qfs">${FIELDS.map(f=>`<option value="${f.id}" ${f.id===qf?"selected":""}>${f.name}</option>`).join("")}</select><p class="muted">${raw.length} سؤال في هذا المجال</p>
  ${raw.map((l,i)=>{let p=l.split("|");const o=ed[i];const essay=p[0]==="E";const hard=p[0]==="H";if(hard)p=p.slice(1);if(o&&o.del)return`<div class="muted">#${i+1} محذوف <button class="btn sm sec" data-qr="${i}">استرجاع</button></div>`;const q=o?o.q:essay?p[1]:p[0];const opts=o&&o.o?o.o:p.slice(1,5);const ans=o&&o.o?o.a:+p[5];
   return `<div class="card"><div class="muted">#${i+1} · ${essay?"مقالي":hard?"صعب":"متوسط"}</div><div class="q" style="font-size:15px">${esc(q)}</div>${essay?"":opts.map((t,j)=>`<div class="opt ${j===ans?"ok":""}">${esc(t)}</div>`).join("")}<button class="btn sm" data-qe="${i}">تعديل</button> <button class="btn sm red" data-qd="${i}">حذف</button></div>`}).join("")}</div>`;
  $("#qfs").onchange=e=>{qf=e.target.value;dash()};
  el.querySelectorAll("[data-qd]").forEach(b=>b.onclick=()=>{db.qedit[qf]=db.qedit[qf]||{};db.qedit[qf][+b.dataset.qd]={del:true};DB.save(db);dash()});
  el.querySelectorAll("[data-qr]").forEach(b=>b.onclick=()=>{delete db.qedit[qf][+b.dataset.qr];DB.save(db);dash()});
  el.querySelectorAll("[data-qe]").forEach(b=>b.onclick=()=>{const i=+b.dataset.qe;let p=raw[i].split("|");const essay=p[0]==="E";if(p[0]==="H")p=p.slice(1);const o=ed[i];
    const q=o?o.q:essay?p[1]:p[0];const opts=o&&o.o?o.o:p.slice(1,5);const ans=o&&o.o?o.a:+p[5];
    modal(`<h3>تعديل السؤال</h3><textarea id="eq" rows="4">${esc(q)}</textarea>${essay?"":opts.map((t,j)=>`<input class="eo" value="${esc(t)}" style="text-align:right">`).join("")+`<label>رقم الإجابة الصحيحة (1-4)</label><input id="ea" type="number" min="1" max="4" value="${ans+1}">`}<button class="btn" id="esv">حفظ</button><button class="btn sec" onclick="closeModal()">إلغاء</button>`);
    $("#esv").onclick=()=>{const nq=$("#eq").value.trim();if(!nq)return;db.qedit[qf]=db.qedit[qf]||{};
      if(essay)db.qedit[qf][i]={q:nq};else{const no=[...document.querySelectorAll(".eo")].map(x=>x.value.trim());const na=(+$("#ea").value)-1;if(no.some(x=>!x)||na<0||na>3)return;db.qedit[qf][i]={q:nq,o:no,a:na}}
      DB.save(db);closeModal();dash()};});
}
function dCnt(el){
  el.innerHTML=`<div class="card"><h3>المحتوى والأقسام</h3>${db.content.sections.map((x,si)=>`<div class="card"><div class="row"><b>${esc(x.title)}</b><span><button class="btn sm sec" data-st="${si}">اسم القسم</button> <button class="btn sm red" data-sd="${si}">حذف القسم</button></span></div>
   ${x.items.map((i,ii)=>`<div class="card"><b>${esc(i.t)}</b><p style="white-space:pre-wrap">${esc(i.b)}</p><button class="btn sm" data-ie="${si}|${ii}">تعديل</button> <button class="btn sm red" data-id="${si}|${ii}">حذف</button></div>`).join("")}
   <button class="btn sm" data-ia="${si}">+ إضافة عنصر</button></div>`).join("")}<button class="btn" id="sa">+ قسم جديد</button></div>`;
  const edit=(si,ii)=>{const it=ii===null?{t:"",b:""}:db.content.sections[si].items[ii];modal(`<h3>${ii===null?"إضافة":"تعديل"}</h3><input id="it" value="${esc(it.t)}" placeholder="العنوان" style="text-align:right"><textarea id="ib" rows="6" placeholder="النص">${esc(it.b)}</textarea><button class="btn" id="isv">حفظ</button><button class="btn sec" onclick="closeModal()">إلغاء</button>`);
    $("#isv").onclick=()=>{const v={t:$("#it").value.trim(),b:$("#ib").value.trim()};if(!v.t)return;if(ii===null)db.content.sections[si].items.unshift(v);else db.content.sections[si].items[ii]=v;DB.save(db);closeModal();dash()}};
  el.querySelectorAll("[data-ie]").forEach(b=>b.onclick=()=>{const [a,c]=b.dataset.ie.split("|");edit(+a,+c)});
  el.querySelectorAll("[data-ia]").forEach(b=>b.onclick=()=>edit(+b.dataset.ia,null));
  el.querySelectorAll("[data-id]").forEach(b=>b.onclick=()=>{if(!confirm("حذف العنصر؟"))return;const [a,c]=b.dataset.id.split("|");db.content.sections[+a].items.splice(+c,1);DB.save(db);dash()});
  el.querySelectorAll("[data-sd]").forEach(b=>b.onclick=()=>{if(!confirm("حذف القسم بالكامل؟"))return;db.content.sections.splice(+b.dataset.sd,1);DB.save(db);dash()});
  el.querySelectorAll("[data-st]").forEach(b=>b.onclick=()=>{const x=db.content.sections[+b.dataset.st];const t=prompt("اسم القسم",x.title);if(t&&t.trim()){x.title=t.trim();DB.save(db);dash()}});
  $("#sa").onclick=()=>{const t=prompt("اسم القسم الجديد");if(t&&t.trim()){db.content.sections.push({id:"s"+Date.now(),title:t.trim(),items:[]});DB.save(db);dash()}};
}
function dSet(el){
  const us=usersList();
  el.innerHTML=`<div class="card"><h3>إعلان النتائج</h3><input id="an" value="${esc(db.settings.announce)}" style="text-align:right"><div class="muted">النص: "النتائج هتنزل ..."</div>
  <label class="row" style="margin-top:8px"><span>نشر النتائج للأعضاء</span><input type="checkbox" id="pb" style="width:28px;height:28px" ${db.settings.published?"checked":""}></label><button class="btn" id="svs">حفظ</button>
  <button class="btn" id="puball">نشر النتائج للجميع الآن</button><div class="muted" id="pubm"></div></div>
  <div class="card"><h3>رفع البيانات للسحابة</h3><p class="muted">لو فيه نتايج أو أوسمة متسجلة على التليفون ده من قبل، الزر ده يرفعها للسحابة مرة واحدة.</p><button class="btn sec" id="upc">رفع البيانات الحالية</button><div class="muted" id="upcm"></div></div>
  <div class="card"><h3>تصحيحات قديمة على التليفون</h3><p class="muted">لو صححت نتايج قبل التحديث، الزر ده يدوّر عليها في ذاكرة المتصفح ويوصلها بالنتايج المسترجعة (اسم العضو + رقم الامتحان) من غير ما يمسح أي حاجة.</p><button class="btn sec" id="mg">دمج التصحيحات القديمة</button><div class="muted" id="mgm"></div></div>
  <div class="card"><h3>الأفضل في كل مجال</h3><table><tr><th>المجال</th><th>الأول</th><th>الدرجة</th></tr>${FIELDS.map(f=>{const r=boardRows(f.id)[0];return `<tr><td>${f.name}</td><td>${r?esc(r.name):"-"}</td><td>${r?sfmt(r.s)+"/"+TOTAL:"-"}</td></tr>`}).join("")}</table><p class="muted">تظهر بعد التصحيح</p></div>
  <div class="card"><h3>منح وسام</h3>${us.length?`<select id="mu">${us.map(([k,u])=>`<option value="${k}">${esc(u.name)}</option>`).join("")}</select><select id="mt">${MEDALS.map(m=>`<option value="${m.id}">${m.name}</option>`).join("")}</select><select id="mf">${FIELDS.map(f=>`<option value="${f.id}">${f.name}</option>`).join("")}</select><button class="btn" id="aw">منح الوسام</button><div class="muted" id="awm"></div>`:'<p class="muted">لا يوجد أعضاء بعد</p>'}</div>
  <div class="card"><h3>سحب وسام</h3>${(()=>{const rr=[];Object.entries(db.users).forEach(([k,u])=>(u.medals||[]).forEach((m,i)=>rr.push({k,u,m,i})));return rr.length?rr.map(r=>`<div class="row"><span>${esc(r.u.name)} · ${esc(medalName(r.m.type))} · ${r.m.field?esc(F(r.m.field).name):"عام"}</span><button class="btn sm red" data-rv="${r.k}|${r.i}">سحب</button></div>`).join(""):'<p class="muted">مفيش أوسمة ممنوحة</p>'})()}<div class="muted" id="rvm"></div></div>${verCard()}`;
  wireVer();
  $("#svs").onclick=()=>{db.settings.announce=$("#an").value.trim()||SETTINGS_DEFAULT.announce;db.settings.published=$("#pb").checked;DB.save(db);publishResults();dash()};
  const pba=$("#puball");if(pba)pba.onclick=async()=>{db.settings.announce=$("#an").value.trim()||SETTINGS_DEFAULT.announce;db.settings.published=true;DB.save(db);
    const n=await publishResults();const m=$("#pubm");if(m)m.textContent=n?("تم النشر — النتايج اتبعتت مشفرة لـ "+n+" عضو"):"مفيش أعضاء مفعّلين لسه — كل عضو يفتح الموقع مرة الأول، وبعدها اضغط نشر تاني";dash()};
  const mgb=$("#mg");if(mgb)mgb.onclick=async()=>{const box=$("#mgm");if(box)box.textContent="جاري الدمج...";let r;try{r=mergeOldGrades()}catch(e){if(box)box.textContent="حصل خطأ: "+e.message;return}let sent=0;for(const [kk2,uu] of Object.entries(db.users)){for(const at of (uu.attempts||[])){if(!at.graded||at.gsent||isJunk(kk2,uu))continue;try{if(await pushGrade(uu,at)){at.gsent=true;sent++}}catch(e){}}}if(sent)DB.save(db);if(box)box.textContent="المحاولات: "+r.entries+" · اتدمج "+r.changed+" · اتشال "+r.dups+" تكرار · محاولات مصححة: "+r.graded+" · اتبعت للعضو: "+sent};
  const upc=$("#upc");if(upc)upc.onclick=async()=>{const m=$("#upcm");if(m)m.textContent="جاري الرفع...";const n=await cloudPushMine();if(m)m.textContent=n?("تم رفع "+n+" عنصر للسحابة"):"مفيش حاجة جديدة تترفع"};
  if(us.length)$("#aw").onclick=async()=>{const k=$("#mu").value;const uu=db.users[k];
    const md={type:$("#mt").value,field:$("#mf").value,ts:Date.now(),sent:false};
    uu.medals.push(md);DB.save(db);
    const box=$("#awm");if(box)box.textContent="جاري إرسال الوسام لصاحب الحساب...";
    let m1="تم منح الوسام واتبعت لصاحب الحساب — هيظهر عنده أول ما يفتح الموقع";
    try{await pushMedal(uu.name,md);DB.save(db)}catch(e){m1="الوسام اتسجل هنا، وهيتسلم للعضو أول ما يفتح الموقع"}
    const mk=memberKeyOf(k);if(mk){const cok=await cloudPushMedal(mk,uu,md);if(cok)m1="تم منح الوسام — هيظهر عنده أول ما يفتح الموقع"}
    (async()=>{try{await pushPresState()}catch(e){}})();
    dSet(el);const b1=$("#awm");if(b1)b1.textContent=m1};
  el.querySelectorAll("[data-rv]").forEach(btn=>btn.onclick=async()=>{
    const [kk,ii]=btn.dataset.rv.split("|");const uu=db.users[kk];const md=uu&&uu.medals?uu.medals[+ii]:null;if(!md)return;
    const rv={name:uu.name,type:md.type,field:md.field||"",ts:md.ts,sent:false};
    uu.medals.splice(+ii,1);db.revoked=db.revoked||[];db.revoked.push(rv);DB.save(db);
    const box=$("#rvm");if(box)box.textContent="جاري سحب الوسام...";
    cloudRevokeMedal(memberKeyOf(kk),md.type,md.ts);
    try{await pushRevoke(rv);DB.save(db);dSet(el);const b2=$("#rvm");if(b2)b2.textContent="تم سحب الوسام — هيتشال من تليفون العضو أول ما يفتح الموقع"}
    catch(e){dSet(el);const b2=$("#rvm");if(b2)b2.textContent="اتسحب هنا، والإرسال هيتم لوحده لما تفتح اللوحة تاني"}});
}
// ---------- send / import results (no backend: manual transfer) ----------
function nameKey(n){let h=5381;for(const c of n)h=((h*33)^c.codePointAt(0))>>>0;return "imp_"+h.toString(16)}
function adoptNameEntry(name){
  if(!me||me.president)return 0;
  const nk=nameKey(name);if(nk===me.id)return 0;
  const src=db.users[nk];if(!src)return 0;
  const dst=db.users[me.id]||(db.users[me.id]={name:"",attempts:[],medals:[],joined:Date.now()});
  dst.attempts=dst.attempts||[];dst.medals=dst.medals||[];
  (src.attempts||[]).forEach(a=>{if(!dst.attempts.some(x=>x.field===a.field))dst.attempts.push(a)});
  (src.medals||[]).forEach(m=>{if(!dst.medals.some(x=>x.ts===m.ts&&x.type===m.type))dst.medals.push(m)});
  dst.name=name;delete db.users[nk];DB.save(db);return 1;
}
function packResults(u){
  const payload={v:1,name:u.name,at:u.attempts.map(a=>({f:a.field,n:a.exam,t:a.time,c:a.cheats||0,ts:a.ts,
    a:a.qs.map((q,i)=>({id:q.id,v:(a.ans[i]===undefined||a.ans[i]===null)?null:(q.essay?a.ans[i]:q.o[a.ans[i]])}))}))};
  return "SANAARES1:"+btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
}
const RELAY_TOPIC=window.__SANAA_RELAY_TOPIC||new URLSearchParams(location.search).get("t")||"sanaa-9hhs8tfzgqr8hqkuqj9ree";
const RELAY_PASS="sanaa-relay-v1:"+RELAY_TOPIC+":2026";
function b64e(buf){const b=new Uint8Array(buf);let s="";for(let i=0;i<b.length;i++)s+=String.fromCharCode(b[i]);return btoa(s)}
function b64d(str){const s=atob(str);const b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return b}
let relayKeyCache=null;
async function relayKey(){
  if(relayKeyCache)return relayKeyCache;
  const base=await crypto.subtle.importKey("raw",new TextEncoder().encode(RELAY_PASS),"PBKDF2",false,["deriveKey"]);
  relayKeyCache=await crypto.subtle.deriveKey({name:"PBKDF2",salt:new TextEncoder().encode("sanaa-alathar-salt"),iterations:100000,hash:"SHA-256"},base,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
  return relayKeyCache;
}
async function relayEncrypt(obj){
  const key=await relayKey();const iv=crypto.getRandomValues(new Uint8Array(12));
  const ct=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,new TextEncoder().encode(JSON.stringify(obj)));
  return "S1:"+b64e(iv)+"."+b64e(ct);
}
async function relayDecrypt(str){
  if(!str||str.indexOf("S1:")!==0)return null;
  const parts=str.slice(3).split(".");if(parts.length!==2)return null;
  try{const key=await relayKey();
    const pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:b64d(parts[0])},key,b64d(parts[1]));
    return JSON.parse(new TextDecoder().decode(pt));
  }catch(e){return null}
}
async function relayPost(text){
  let last;
  for(let i=0;i<3;i++){
    try{return await relayPost1(text)}catch(e){last=e;await new Promise(r=>setTimeout(r,600*(i+1)))}
  }
  throw last;
}
async function relayPost1(text){
  if(me&&me.qa)return {};
  const r=await fetch("https://ntfy.sh/"+RELAY_TOPIC,{method:"POST",body:text});
  if(!r.ok)throw new Error("relay "+r.status);
  return r.json();
}
async function relayPull(){
  if(me&&me.qa)return [];
  const r=await fetch("https://ntfy.sh/"+RELAY_TOPIC+"/json?poll=1&since=all");
  if(!r.ok)throw new Error("relay "+r.status);
  const txt=await r.text();
  const out=[];
  txt.split("\n").forEach(l=>{l=l.trim();if(!l)return;try{const m=JSON.parse(l);if(m.event==="message"&&m.message)out.push(m)}catch(e){}});
  return out;
}
function attemptPayload(name,a){
  return {v:1,n:name,f:a.field,x:a.exam,t:a.time||0,c:a.cheats||0,ts:a.ts||Date.now(),
    a:(a.qs||[]).map((q,i)=>{
      const legacy=(q.id===undefined||q.id===null);
      const o={v:(a.ans[i]===undefined||a.ans[i]===null)?null:(q.essay?a.ans[i]:q.o[a.ans[i]])};
      if(legacy){o.q=(q.q||"").slice(0,60);o.c=q.essay?null:(q.o[q.a]||"")}else{o.id=q.id}
      return o})};
}
function chunkPayload(p){
  if(JSON.stringify(p).length<=1200)return [p];
  const out=[];const per=4;
  for(let i=0;i<p.a.length;i+=per)out.push(i/per);
  return out.map((pi)=>({...p,a:p.a.slice(pi*per,pi*per+per),pi,pn:out.length}));
}
// ---------- private sync v2 (encrypted per member) ----------
const SALT_V2=new TextEncoder().encode("sanaa-v2-salt-2026");
const SALT_NAME=new TextEncoder().encode("sanaa-name-salt-2026");
async function nameRawKey(name){
  const base=await crypto.subtle.importKey("raw",new TextEncoder().encode("sanaa-name:"+normName(name)),"PBKDF2",false,["deriveBits"]);
  return await crypto.subtle.deriveBits({name:"PBKDF2",salt:SALT_NAME,iterations:150000,hash:"SHA-256"},base,256);
}
const KEYSTORE="sanaa_key_v2", PRESSTORE="sanaa_pres_key_v2";
let MKEY=null,MRAW=null,PRES=null;
async function codeRawKey(code){
  const base=await crypto.subtle.importKey("raw",new TextEncoder().encode("sanaa2:"+String(code).toUpperCase()),"PBKDF2",false,["deriveBits"]);
  return await crypto.subtle.deriveBits({name:"PBKDF2",salt:SALT_V2,iterations:150000,hash:"SHA-256"},base,256);
}
async function aesKey(raw){return await crypto.subtle.importKey("raw",raw,{name:"AES-GCM"},false,["encrypt","decrypt"])}
async function aesEnc(key,obj){const iv=crypto.getRandomValues(new Uint8Array(12));const ct=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,new TextEncoder().encode(JSON.stringify(obj)));return {iv:b64e(iv),ct:b64e(ct)}}
async function aesDec(key,env){try{const pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:b64d(env.iv)},key,b64d(env.ct));return JSON.parse(new TextDecoder().decode(pt))}catch(e){return null}}
async function initMemberKey(code){
  if(code){MRAW=await codeRawKey(code);localStorage.setItem(KEYSTORE,b64e(MRAW))}
  else{const s=localStorage.getItem(KEYSTORE);if(!s)return null;MRAW=b64d(s)}
  MKEY=await aesKey(MRAW);return MKEY;
}
async function initPresKeys(){
  let j=null;try{j=JSON.parse(localStorage.getItem(PRESSTORE)||"null")}catch(e){}
  if(!j||!j.pub||!j.priv){
    const kp=await crypto.subtle.generateKey({name:"RSA-OAEP",modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:"SHA-256"},true,["encrypt","decrypt"]);
    j={pub:await crypto.subtle.exportKey("jwk",kp.publicKey),priv:await crypto.subtle.exportKey("jwk",kp.privateKey)};
    localStorage.setItem(PRESSTORE,JSON.stringify(j));
  }
  PRES={pub:j.pub,priv:await crypto.subtle.importKey("jwk",j.priv,{name:"RSA-OAEP",hash:"SHA-256"},false,["decrypt"])};
  const own=PRES.pub.n.slice(0,8);
  if(!db.presPub||db.presPub.n!==PRES.pub.n||db.presPubKid!==own){db.presPub=PRES.pub;db.presPubKid=own;DB.save(db)}
  return PRES;
}
async function rsaWrap(jwk,buf){const k=await crypto.subtle.importKey("jwk",jwk,{name:"RSA-OAEP",hash:"SHA-256"},false,["encrypt"]);return b64e(await crypto.subtle.encrypt({name:"RSA-OAEP"},k,buf))}
async function rsaUnwrap(b64){if(!PRES)return null;try{return await crypto.subtle.decrypt({name:"RSA-OAEP"},PRES.priv,b64d(b64))}catch(e){return null}}
async function postRecord(obj){
  const s=await relayEncrypt(obj);
  if(s.length<=2600){await relayPost(s);return}
  const c=Math.random().toString(36).slice(2,10);
  const parts=[];for(let i=0;i<s.length;i+=2400)parts.push(s.slice(i,i+2400));
  for(let i=0;i<parts.length;i++)await relayPost(await relayEncrypt({v:2,k:"chunk",c,pi:i,pn:parts.length,d:parts[i]}));
}
function idOfName(name){db.keys=db.keys||{};const n=normName(name);for(const id in db.keys){if(normName(db.keys[id].name)===n)return id}return null}
async function keyOfId(id){db.keys=db.keys||{};const e=db.keys[id];return e?await aesKey(b64d(e.raw)):null}
const LOG_URL=window.__SANAA_LOG_URL||"https://raw.githubusercontent.com/801012801012/sanaa-alathar/data/log.jsonl";
const LOG_URLS=[LOG_URL,"https://cdn.jsdelivr.net/gh/801012801012/sanaa-alathar@data/log.jsonl"];
let lastArch=0;
async function logPull(){
  if(me&&me.qa)return [];
  const out=[],seen={};
  for(const u of LOG_URLS){
    try{
      const r=await fetch(u+"?x="+Date.now(),{cache:"no-store"});
      if(!r.ok)continue;
      const txt=await r.text();
      txt.split("\n").forEach(l=>{l=l.trim();if(!l)return;try{const m=JSON.parse(l);if(m&&m.id&&m.message&&!seen[m.id]){seen[m.id]=1;out.push(m)}}catch(e){}});
    }catch(e){}
  }
  return out;
}
async function pullAll(){
  let msgs=[];try{msgs=await relayPull()}catch(e){}
  let logMsgs=[];try{logMsgs=await logPull()}catch(e){}
  return {msgs:msgs.concat(logMsgs),logN:logMsgs.length};
}
async function syncNow(){  const {msgs,logN}=await pullAll();
  const seen=db.relaySeen||(db.relaySeen={});
  const recs=[];
  db.chunks=db.chunks||{};
  for(const m of msgs){
    const mid=m.id||("log-"+m.time);
    if(seen[mid])continue;
    seen[mid]=1;
    let p=null;try{p=await relayDecrypt(m.message)}catch(e){}
    if(!p)continue;
    if(p.k==="chunk"){
      const c=db.chunks[p.c]||(db.chunks[p.c]={pn:p.pn,parts:{}});
      c.parts[p.pi]=p.d;continue;
    }
    recs.push(p);
  }
  for(const c in db.chunks){
    const x=db.chunks[c];let s="",full=true;
    for(let i=0;i<x.pn;i++){if(x.parts[i]===undefined){full=false;break}s+=x.parts[i]}
    if(!full)continue;
    delete db.chunks[c];
    try{const p=await relayDecrypt(s);if(p)recs.push(p)}catch(e){}
  }
  let res=await applyRecords(recs);
  if(res.set){db.relaySeen={};DB.save(db);const r2=await applyRecords(recs);["att","medal","grade","inbox"].forEach(k=>{if(r2[k])res[k]=(res[k]||0)+r2[k]})}
  if(me&&me.president){try{pruneResets()}catch(e){}}
  try{const pn=await applyPst(recs);if(pn)res.grade=(res.grade||0)+pn;if(me&&me.president)await pushPresState()}catch(e){}
  res.logN=logN;res.total=msgs.length;
  return res;
}
async function syncRetry(n){
  let last=null;
  for(let i=0;i<(n||3);i++){
    try{const r=await syncNow();if(r&&r.total>0)return r;last=r}catch(e){last=e}
    await new Promise(s=>setTimeout(s,1200*(i+1)));
  }
  return last;
}
async function syncAndEscrow(){
  try{await syncRetry(3);const u=user();if(u&&u.name&&MKEY){try{await autoSend(u)}catch(e){}}return await syncNow()}catch(e){return null}
}
async function archiveSync(){
  if(me&&me.qa)return null;
  window.__archCalls=(window.__archCalls||0)+1;
  if(Date.now()-lastArch<120000)return null;
  lastArch=Date.now();
  try{return await syncNow()}catch(e){return null}
}
function applyOwnAttempt(pay){
  const u=user();if(!u)return;
  if(pay&&pay.name&&!u.name){u.name=pay.name;db.relaySeen={}}
  u.attempts=u.attempts||[];
  const ex=u.attempts.find(a=>a.field===pay.field);
  const rst0=(db.rst||{})[pay.field];if(rst0&&(pay.ts||0)<=(rst0.at||0))return;
  const rec={field:pay.field,exam:pay.exam,mcq:pay.mcq||0,mcqOv:pay.mcqOv||null,graded:pay.graded||null,time:pay.time||0,cheats:pay.cheats||0,ts:pay.ts,qs:pay.qs||null,ans:pay.ans||null,partial:!!pay.partial,missing:pay.missing||null,parts:pay.parts||null,sent:true,cloud:true};
  if(ex){const g=ex.graded||rec.graded;Object.assign(ex,rec);if(g)ex.graded=g}
  else u.attempts.push(rec);
}
function applyGrade(pay){
  const u=user();if(!u||!pay||!pay.field)return;
  if(pay.t){const rstg=(db.rst||{})[pay.field];if(rstg&&(pay.t||0)<=(rstg.at||0))return}
  const at=(u.attempts||[]).find(a=>a.field===pay.field);if(!at)return;
  at.graded=pay.graded||null;if(pay.mcqOv)at.mcqOv=pay.mcqOv;if(typeof pay.mcq==="number")at.mcq=pay.mcq;
  toast("رئيس المبادرة صحح نتيجتك في "+F(pay.field).name);
}
function applyOwnResets(){
  const u=user();if(!u||!u.attempts)return 0;
  const rst=db.rst||{};let n=0;
  Object.keys(rst).forEach(f=>{const r=rst[f]||{};const b=u.attempts.length;u.attempts=u.attempts.filter(a=>!(a.field===f&&(a.ts||0)<=(r.at||0)));n+=b-u.attempts.length});
  if(n)DB.save(db);
  return n;
}
function applyReset(pay){
  if(!pay||!pay.f)return 0;
  const at=pay.at||Date.now(),k=pay.f+"|"+at;
  db.rstSeen=db.rstSeen||{};
  if(db.rstSeen[k])return 0;
  db.rstSeen[k]=1;
  const cur=(db.rst||{})[pay.f];
  if(cur&&(cur.at||0)>=at){DB.save(db);return 0}
  db.rst=db.rst||{};
  db.rst[pay.f]={at:at,prev:pay.x||null,notice:true,done:false};
  DB.save(db);
  return applyOwnResets();
}
function resetBlocks(field,ts){
  const rs=db.resets||[];
  for(const r of rs){if(r&&r.field===field&&(ts||0)<=(r.at||0))return true}
  return false;
}
function pruneResets(){
  let n=0;
  (db.resets||[]).forEach(r=>{
    if(!r||!r.field)return;
    const id=r.id||idOfName(r.name);
    const k=(db.keymap&&id&&db.keymap[id])||keyForName(r.name);
    const U=k?db.users[k]:null;if(!U||!U.attempts)return;
    const b=U.attempts.length;U.attempts=U.attempts.filter(a=>!(a.field===r.field&&(a.ts||0)<=(r.at||0)));n+=b-U.attempts.length;
  });
  if(n)DB.save(db);
  return n;
}
function retakeNotice(){
  if(!me||me.president||active||curPage==="exam")return;
  const rst=db.rst||{};const fs=Object.keys(rst).filter(f=>rst[f]&&rst[f].notice);
  if(!fs.length)return;
  const names=fs.map(f=>(F(f)?F(f).name:f)).join(" و ");
  modal(`<h3>تم إعادة الامتحان</h3><p>امتحان ${esc(names)} اتفتح لك من جديد. لو دخلت المجال ده هتاخد امتحان مختلف عن اللي سلمته.</p><button class="btn" id="rkn">تمام</button>`);
  const b=$("#rkn");if(b)b.onclick=()=>{fs.forEach(f=>{if(db.rst[f])db.rst[f].notice=false});DB.save(db);closeModal()};
}
function applyMedal(pay){
  const u=user();if(!u||!pay)return;
  u.medals=u.medals||[];
  const rid="md-"+pay.ts+"-"+pay.type;
  if(pay.act==="del"){
    const i=u.medals.findIndex(x=>x.relayId===rid||(x.type===pay.type&&x.ts===pay.ts));
    if(i>=0){const nm=medalName(u.medals[i].type);u.medals.splice(i,1);toast("رئيس المبادرة سحب منك "+nm)}
    return;
  }
  if(!u.medals.some(x=>x.relayId===rid)){u.medals.push({type:pay.type,field:pay.field||"",ts:pay.ts,relayId:rid});toast("وصلتك وسام جديد من رئيس المبادرة")}
}
function applyPubRes(pay){
  if(!pay)return;
  if(typeof pay.published==="boolean")db.settings.published=pay.published;
  if(typeof pay.announce==="string"&&pay.announce)db.settings.announce=pay.announce;
  if(pay.published===true){if(Array.isArray(pay.rows))db.pubres=pay.rows}else{db.pubres=[]}
}
function importV2Attempt(id,name,pay){
  if(!pay||!pay.field)return 0;
  if(resetBlocks(pay.field,pay.ts))return 0;
  const k=keyForName(name||("عضو "+String(id).slice(0,4)));
  db.keymap=db.keymap||{};db.keymap[id]=k;
  const U=db.users[k]||(db.users[k]={name:name||"",attempts:[],medals:[],joined:Date.now()});
  if(name)U.name=name;
  U.attempts=U.attempts||[];
  const ex=U.attempts.find(a=>a.field===pay.field&&a.ts===pay.ts);
  const rec={field:pay.field,exam:pay.exam,mcq:pay.mcq||0,mcqOv:pay.mcqOv||null,graded:pay.graded||null,time:pay.time||0,cheats:pay.cheats||0,ts:pay.ts,qs:pay.qs||null,ans:pay.ans||null,partial:!!pay.partial,missing:pay.missing||null,parts:pay.parts||null,imported:true,relayId:"v2-"+pay.ts};
  if(ex)mergeAttempt(ex,rec);else U.attempts.push(rec);
  return 1;
}
function v1ToAttempt(p){
  const b=bankFor(p.f);if(!b||!b.ready)return null;
  const all=[...b.med,...b.hard,...b.essay];
  const qs=[],ans=[];let mcq=0,ok=0;
  (p.a||[]).forEach(x=>{
    let q=x&&x.id?all.find(z=>z.id===x.id):null;
    if(!q&&x&&x.q)q=all.find(z=>z.q===x.q);
    if(!q){
      if(!x||(!x.q&&!x.id))return;
      const ch0=(x.v===null||x.v===undefined)?null:x.v;
      const co0=x.c||null;
      qs.push({q:x.q||"(سؤال قديم)",o:[ch0===null?"(لا إجابة)":ch0,co0||"-"],a:1});
      const r0=co0?ch0===co0:false;
      ans.push(r0?1:0);if(r0)mcq++;
      ok++;
      return;
    }
    ok++;
    if(q.essay){qs.push({q:q.q,essay:true,id:q.id});ans.push(x.v===null||x.v===undefined?"":x.v);return}
    const correct=q.o[q.a],chosen=(x.v===null||x.v===undefined)?null:x.v;
    const right=chosen===correct;
    qs.push({q:q.q,o:[chosen===null?"(لا إجابة)":chosen,correct],a:1,id:q.id});
    ans.push(right?1:0);if(right)mcq++;
  });
  if(!ok)return null;
  return {field:p.f,exam:p.x,mcq,graded:null,time:p.t||0,cheats:p.c||0,ts:p.ts||Date.now(),qs,ans,imported:true,v1:true};
}
// ---------- recover grades made before the update (old data on this phone) ----------
function looseName(x){let s=(x||"").trim().replace(/\s+/g," ").replace(/[\u064B-\u0652\u0640]/g,"");return s.replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/ؤ/g,"و").replace(/ئ/g,"ي").toLowerCase()}
function attSame(a,b){if(!a||!b||a.field!==b.field)return false;if(a.exam&&b.exam)return a.exam===b.exam;return a.ts===b.ts}
function mergeAttempt(ex,rec){
  if(!ex||!rec)return ex;
  const g=ex.graded||null,ov=ex.mcqOv||null;
  Object.keys(rec).forEach(k=>{const v=rec[k];if(v===undefined||v===null)return;if((k==="qs"||k==="ans")&&Array.isArray(ex[k])&&ex[k].length&&(!Array.isArray(v)||!v.length))return;ex[k]=v});
  if(g)ex.graded=g;
  if(ov)ex.mcqOv=ov;
  return ex;
}
function backupDB(){try{localStorage.setItem("sanaa_db_backup_"+Date.now(),JSON.stringify(db))}catch(e){}}
function mergeOldGrades(){
  let changed=0,dups=0;const before=JSON.stringify(db.users||{});
  // 1) any older copy of the data still sitting in this browser's storage
  const extra=[];
  try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k||k===KEY||k===SKEY||k===AKEY||k===KEYSTORE||k===PRESSTORE)continue;if(k.indexOf("sanaa")<0)continue;const o=JSON.parse(localStorage.getItem(k));if(o&&o.users&&typeof o.users==="object")extra.push(o.users)}}catch(e){}
  extra.forEach(us=>{for(const k in us){const u=us[k];if(!u||!u.name)continue;const key=keyForName(u.name);const U=db.users[key]||(db.users[key]={name:u.name,attempts:[],medals:[],joined:Date.now()});if(!U.name)U.name=u.name;U.attempts=U.attempts||[];(u.attempts||[]).forEach(a=>{const ex=U.attempts.find(z=>attSame(z,a));if(ex)mergeAttempt(ex,a);else{a.old=1;U.attempts.push(a);changed++}})}});
  // 2) one member showing up twice under slightly different spellings
  const groups={};
  for(const k in db.users){const u=db.users[k];if(!u||!u.name)continue;const n=looseName(u.name);(groups[n]=groups[n]||[]).push(k)}
  for(const n in groups){
    const ks=groups[n];if(ks.length<2)continue;
    const score=k=>{const u=db.users[k]||{};return (u.attempts||[]).filter(a=>a.graded).length*10000+(u.attempts||[]).length*10+((u.medals||[]).length)};
    ks.sort((a,b)=>score(b)-score(a));
    const pk=ks[0],U=db.users[pk];U.attempts=U.attempts||[];
    for(const k of ks.slice(1)){
      const V=db.users[k];if(!V)continue;
      (V.attempts||[]).forEach(a=>{const ex=U.attempts.find(z=>attSame(z,a));if(ex)mergeAttempt(ex,a);else U.attempts.push(a);changed++});
      (V.medals||[]).forEach(m=>{U.medals=U.medals||[];if(!U.medals.some(x=>x.type===m.type&&x.ts===m.ts))U.medals.push(m)});
      if(db.keymap)for(const mk in db.keymap){if(db.keymap[mk]===k)db.keymap[mk]=pk}
      delete db.users[k];dups++;
    }
  }
  let graded=0;Object.values(db.users).forEach(u=>(u.attempts||[]).forEach(a=>{if(a.graded)graded++}));
  if(JSON.stringify(db.users)!==before){backupDB();DB.save(db);changed=changed||1}
  return {changed,dups,graded,entries:Object.keys(db.users).length};
}
function importAttemptObj(name,a){
  if(!name||!a)return;
  if(resetBlocks(a.field,a.ts))return;
  const k=keyForName(name);
  const U=db.users[k]||(db.users[k]={name,attempts:[],medals:[],joined:Date.now()});
  U.name=name;U.attempts=U.attempts||[];
  const ex=U.attempts.find(z=>z.field===a.field&&z.ts===a.ts);
  if(ex)mergeAttempt(ex,a);else U.attempts.push(a);
}
async function applyRecords(recs){
  const res={att:0,medal:0,grade:0,set:0,inbox:0,skip:0};
  for(const p of recs){
    try{
      if(p.k==="migp"){
        if(!me||!me.president||!MKEY)continue;
        const payp=await aesDec(MKEY,{iv:p.iv,ct:p.ct});if(!payp)continue;
        (payp.att||[]).forEach(x=>{const a1=v1ToAttempt(x);if(a1)importAttemptObj(payp.n,a1)});
        res.att++;continue;
      }
      if(p.k==="mig"){
        if(!me||me.president)continue;
        const um=user();if(!um||!um.name)continue;
        let nk=null;try{nk=await aesKey(await nameRawKey(um.name))}catch(e){nk=null}
        if(!nk)continue;
        const paym=await aesDec(nk,{iv:p.iv,ct:p.ct});if(!paym)continue;
        if(normName(paym.n||"")!==normName(um.name))continue;
        um.attempts=um.attempts||[];
        (paym.att||[]).forEach(x=>{
          const a1=v1ToAttempt(x);if(!a1)return;
          const ex1=um.attempts.find(z=>z.field===a1.field&&z.ts===a1.ts);
          if(ex1)mergeAttempt(ex1,a1);else um.attempts.push(a1);
          res.att++;
        });
        continue;
      }
      if(p&&p.v===1){
        if(!me||me.president||!p.f)continue;
        const un=user();if(!un)continue;
        if(!un.name||normName(p.n||"")!==normName(un.name))continue;
        const a1=v1ToAttempt(p);if(!a1)continue;
        un.attempts=un.attempts||[];
        const ex1=un.attempts.find(x=>x.field===a1.field&&x.ts===a1.ts);
        if(ex1)mergeAttempt(ex1,a1);else un.attempts.push(a1);
        res.att++;continue;
      }
      if(!p||p.v!==2){res.skip++;continue}
      if(p.k==="prespub"){if(!(me&&me.president)&&p.jwk&&p.jwk.n){db.presPub=p.jwk;db.presPubKid=p.jwk.n.slice(0,8)}continue}
      if(p.k==="nm"){
        if(!me||me.president||!MKEY||p.id!==me.id)continue;
        const payn=await aesDec(MKEY,{iv:p.iv,ct:p.ct});if(!payn||!payn.name)continue;
        const unn=user();
        if(unn&&!unn.name){unn.name=payn.name;res.set++}
        continue;
      }
      if(p.k==="inbox"){
        if(!me||!me.president)continue;
        if(!PRES)continue;
        if(db.keys&&db.keys[p.id])continue;
        const raw=await rsaUnwrap(p.env);if(!raw)continue;
        const k=await aesKey(raw);const nm=await aesDec(k,{iv:p.iv,ct:p.ct});
        if(!nm||!nm.name)continue;
        db.keys=db.keys||{};db.keys[p.id]={raw:b64e(raw),name:nm.name};res.inbox++;
        continue;
      }
      if(p.k==="mine"){
        if(me&&!me.president){
          if(p.id!==me.id||!MKEY)continue;
          const pay=await aesDec(MKEY,{iv:p.iv,ct:p.ct});if(!pay)continue;
          applyOwnAttempt(pay);res.att++;continue;
        }
        if(!PRES)continue;
        const k=await keyOfId(p.id);if(!k)continue;
        const pay=await aesDec(k,{iv:p.iv,ct:p.ct});if(!pay)continue;
        if(pay.name&&db.keys[p.id]&&!db.keys[p.id].name)db.keys[p.id].name=pay.name;
        res.att+=importV2Attempt(p.id,pay.name||(db.keys[p.id]||{}).name,pay);continue;
      }
      if(p.k==="gname"||p.k==="mname"){
        if(!me||me.president)continue;
        const un=user();if(!un||!un.name)continue;
        let nk=null;try{nk=await aesKey(await nameRawKey(un.name))}catch(e){nk=null}
        if(!nk)continue;
        const pay=await aesDec(nk,{iv:p.iv,ct:p.ct});if(!pay)continue;
        if(p.k==="gname"){applyGrade(pay);res.grade++}else{applyMedal(pay);res.medal++}
        continue;
      }
      if(p.k==="grade"){
        if(!me||me.president||p.id!==me.id||!MKEY)continue;
        const pay=await aesDec(MKEY,{iv:p.iv,ct:p.ct});if(!pay)continue;
        applyGrade(pay);res.grade++;continue;
      }
      if(p.k==="medal"){
        if(!me||me.president||p.id!==me.id||!MKEY)continue;
        const pay=await aesDec(MKEY,{iv:p.iv,ct:p.ct});if(!pay)continue;
        applyMedal(pay);res.medal++;continue;
      }
      if(p.k==="pubres"){
        if(!me||me.president||p.id!==me.id||!MKEY)continue;
        const kw=await aesDec(MKEY,{iv:p.kiv,ct:p.kct});if(!kw||!kw.k)continue;
        const kb=await aesKey(b64d(kw.k));
        const pay=await aesDec(kb,{iv:p.iv,ct:p.ct});if(!pay)continue;
        applyPubRes(pay);res.set++;continue;
      }
      if(p.k==="reset"){
        if(!me||me.president||p.id!==me.id||!MKEY)continue;
        const pay=await aesDec(MKEY,{iv:p.iv,ct:p.ct});if(!pay)continue;
        applyReset(pay);res.set++;continue;
      }
      if(p.k==="rname"){
        if(!me||me.president)continue;
        const un=user();if(!un||!un.name)continue;
        let nk2=null;try{nk2=await aesKey(await nameRawKey(un.name))}catch(e){nk2=null}
        if(!nk2)continue;
        const pay=await aesDec(nk2,{iv:p.iv,ct:p.ct});if(!pay)continue;
        applyReset(pay);res.set++;continue;
      }
      res.skip++;
    }catch(e){res.skip++}
  }
  if(me&&!me.president){Object.entries(db.users).forEach(([k,u])=>{if(k===me.id)return;(u.attempts||[]).forEach(a=>{delete a.qs;delete a.ans})})}
  if(me&&!me.president)applyOwnResets();
  DB.save(db);
  return res;
}
async function postInbox(){
  return false;
}
async function postInboxLegacy(){
  if(!MKEY||!db.presPub||!db.presPub.n)return false;
  const u=user();if(!u||!u.name)return false;
  const kid=db.presPub.n.slice(0,8);
  if(db.inboxKid===kid&&Date.now()-(db.inboxAt||0)<6*3600*1000)return true;
  const env=await rsaWrap(db.presPub,MRAW);
  const nm=await aesEnc(MKEY,{name:u.name});
  await postRecord({v:2,k:"inbox",id:me.id,env,iv:nm.iv,ct:nm.ct});
  db.inboxKid=kid;db.inboxAt=Date.now();DB.save(db);
  return true;
}
async function ensurePresPub(){
  if(!PRES)return false;
  const kid=PRES.pub.n.slice(0,8);
  if(db.presPubPosted===kid)return true;
  await postRecord({v:2,k:"prespub",jwk:PRES.pub});
  db.presPubPosted=kid;db.presPubKid=kid;db.presPub=PRES.pub;DB.save(db);
  return true;
}
async function postAttempt(a,u){
  if(!MKEY)throw new Error("nokey");
  const pay={v:2,t:"att",name:u.name,field:a.field,exam:a.exam,mcq:mcqOf(a)||0,mcqOv:a.mcqOv||null,graded:a.graded||null,time:a.time||0,cheats:a.cheats||0,ts:a.ts,qs:a.qs||null,ans:a.ans||null,partial:!!a.partial,missing:a.missing||null,parts:a.parts||null};
  const env=await aesEnc(MKEY,pay);
  await postRecord({v:2,k:"mine",id:me.id,iv:env.iv,ct:env.ct});
  a.sent=true;a.v2sent=true;a.cloud=true;a.sentAt=Date.now();
}
async function autoSend(u){
  if(!u||!u.name||!u.attempts)return 0;
  if(!MKEY){try{await initMemberKey()}catch(e){}}
  if(!MKEY)return 0;
  const pend=u.attempts.filter(a=>!a.v2sent&&a.qs&&a.qs.length);
  let ok=0;
  for(const a of pend){try{await postAttempt(a,u);ok++}catch(e){}}
  if(ok){DB.save(db);toast("تم إرسال نتيجتك للرئيس تلقائياً")}
  return ok;
}
function medalName(id){const m=(window.MEDALS||[]).find(x=>x.id===id);return m?m.name:id}
async function pushMedal(name,md){
  {const ent=Object.entries(db.users).find(([kk,u])=>u.name===name);
   const full=ent?fullCodeOf(ent[0]):null;
   if(full){const ok=await presWrite("الوسام محصلش",'admin_grant_medal',{p_code:PRES_CODE,p_member:full,p_type:md.type,p_field:md.field||""});if(!ok)throw new Error("medal not saved")}}
  const id=idOfName(name);
  let k=id?await keyOfId(id):null,nm=false;
  if(!k){try{k=await aesKey(await nameRawKey(name));nm=true}catch(e){k=null}}
  if(!k)throw new Error("nokey");
  const env=await aesEnc(k,{type:md.type,field:md.field||"",ts:md.ts,act:"add"});
  await postRecord({v:2,k:nm?"mname":"medal",id:id||"nm",iv:env.iv,ct:env.ct});
  md.sent=true;
}
async function pushRevoke(rv){
  const id=idOfName(rv.name);if(!id)throw new Error("nokey");
  const k=await keyOfId(id);if(!k)throw new Error("nokey");
  const env=await aesEnc(k,{type:rv.type,field:rv.field||"",ts:rv.ts,act:"del"});
  await postRecord({v:2,k:"medal",id,iv:env.iv,ct:env.ct});
  rv.sent=true;
}
async function pushReset(rv){
  if(!rv||!rv.field)throw new Error("nofield");
  let k=rv.id?await keyOfId(rv.id):null,byName=false;
  if(!k){try{k=await aesKey(await nameRawKey(rv.name||""));byName=true}catch(e){k=null}}
  if(!k)throw new Error("nokey");
  const env=await aesEnc(k,{f:rv.field,x:rv.exam||null,ts:rv.ts||0,at:rv.at||Date.now()});
  await postRecord({v:2,k:byName?"rname":"reset",id:rv.id||idOfName(rv.name||"")||"nm",iv:env.iv,ct:env.ct});
}
function pstPayload(){
  const g=[],md=[];
  Object.entries(db.users).forEach(([kx,u])=>{if(!u.name||isJunk(kx,u))return;(u.attempts||[]).forEach(a=>{if(a.graded)g.push({n:u.name,f:a.field,x:a.exam,ts:a.ts,gr:a.graded,ov:a.mcqOv||null,mq:a.mcq||0,g:a.gAt||0})});(u.medals||[]).forEach(m=>md.push({n:u.name,t:m.type,f:m.field||"",ts:m.ts}))});
  return {v:1,g,md};
}
async function pushPresState(){
  if(!PRES||!MKEY||!me||!me.president)return false;
  const pl=pstPayload();if(!pl.g.length&&!pl.md.length)return false;
  const sig=JSON.stringify(pl);
  if(db.pstPosted===sig)return false;
  const env=await aesEnc(MKEY,pl);
  await postRecord({v:2,k:"pgr",iv:env.iv,ct:env.ct});
  db.pstPosted=sig;DB.save(db);return true;
}
async function applyPst(recs){
  let n=0;
  if(!me||!me.president||!MKEY)return 0;
  for(const p of recs){
    if(!p||p.k!=="pgr")continue;
    const pay=await aesDec(MKEY,{iv:p.iv,ct:p.ct});if(!pay)continue;
    (pay.g||[]).forEach(it=>{
      if(it.g>=1796417880000&&it.g<=1796421812000)return;
      const key=keyForName(it.n);const U=db.users[key];if(!U)return;
      const ex=(U.attempts||[]).find(z=>z.field===it.f&&((it.x&&z.exam)?z.exam===it.x:z.ts===it.ts));if(!ex)return;
      if(!ex.graded||(it.g||0)>(ex.gAt||0)){ex.graded=it.gr;if(it.ov)ex.mcqOv=it.ov;ex.mcq=it.mq;ex.gAt=it.g||0;n++}
    });
    (pay.md||[]).forEach(it=>{
      const key=keyForName(it.n);const U=db.users[key];if(!U)return;
      U.medals=U.medals||[];if(!U.medals.some(m=>m.type===it.t&&m.ts===it.ts)){U.medals.push({type:it.t,field:it.f,ts:it.ts,sent:true});n++}
    });
  }
  if(n)DB.save(db);
  return n;
}
async function publishNames(){
  if(!PRES)return 0;
  db.nmPosted=db.nmPosted||{};let n=0;
  for(const id in (db.keys||{})){
    const e=db.keys[id];if(!e||!e.name||!e.raw)continue;
    if(db.nmPosted[id]===normName(e.name))continue;
    try{const k=await aesKey(b64d(e.raw));const env=await aesEnc(k,{name:e.name});await postRecord({v:2,k:"nm",id,iv:env.iv,ct:env.ct});db.nmPosted[id]=normName(e.name);n++}catch(err){}
  }
  if(n)DB.save(db);
  return n;
}
async function pushGrade(u,a){
  const id=idOfName(u&&u.name);
  let k=id?await keyOfId(id):null,nm=false;
  if(!k&&u&&u.name){try{k=await aesKey(await nameRawKey(u.name));nm=true}catch(e){k=null}}
  if(!k)return false;
  const env=await aesEnc(k,{field:a.field,graded:a.graded||null,mcqOv:a.mcqOv||null,mcq:mcqOf(a)||0,t:a.ts||0});
  await postRecord({v:2,k:nm?"gname":"grade",id:id||"nm",iv:env.iv,ct:env.ct});
  return true;
}
function publishRows(){
  const rows=[];
  Object.entries(db.users).forEach(([k3,u])=>{if(!u.name)return;(u.attempts||[]).forEach(a=>{if(a.graded&&!isJunk(k3,u))rows.push({n:u.name,f:a.field,s:totalOf(a),t:a.time||0,m:(u.medals||[]).length})})});
  return rows;
}
async function publishResults(){
  {const ok=await presWrite("نشر النتائج محصلش",'admin_publish_results',{p_code:PRES_CODE});if(!ok)return}
  const rows=publishRows();
  const K=crypto.getRandomValues(new Uint8Array(32));
  const kb=await aesKey(K);
  const env=await aesEnc(kb,{published:!!db.settings.published,announce:db.settings.announce||"",rows});
  let n=0;
  for(const id in (db.keys||{})){
    try{
      const k=await keyOfId(id);if(!k)continue;
      const kw=await aesEnc(k,{k:b64e(K)});
      await postRecord({v:2,k:"pubres",id,kiv:kw.iv,kct:kw.ct,iv:env.iv,ct:env.ct});
      n++;
    }catch(e){}
  }
  return n;
}
async function pushSettings(){return await publishResults()}
async function autoSync(u){
  if(!u||!u.name)return 0;
  const r=await syncNow();
  return (r.medal||0)+(r.grade||0);
}
async function sendResults(u){
  if(!u.attempts.length)return modal(`<h3>مفيش نتائج</h3><p>لسه ما سلمتش أي امتحان.</p><button class="btn" onclick="closeModal()">تمام</button>`);
  const pend=u.attempts.filter(a=>!a.sent&&a.qs&&a.qs.length);
  if(!pend.length)return modal(`<h3>نتيجتك اتبعتت خلاص</h3><p>كل نتايجك وصلت للرئيس، ومفيش حاجة على تليفونك تتبعت تاني.</p><button class="btn" onclick="closeModal()">تمام</button>`);
  modal(`<h3>جاري إرسال النتيجة...</h3><p class="muted">استنى ثانية، متقفلش الصفحة.</p>`);
  let ok=0,fail=0;
  for(const a of pend){
    try{await postAttempt(a,u);ok++}catch(e){fail++}
  }
  DB.save(db);
  modal(`<h3>${ok?"تم إرسال نتيجتك":"الإرسال ما نجحش"}</h3>
  <p class="muted">${ok?`اتبعتت ${ok} نتيجة للرئيس. اتشالت نسخة الإجابات من تليفونك، ودرجاتك هتظهر هنا بعد ما يصحح.`:"اتأكد من الإنترنت وحاول تاني."}</p>
  ${fail?`<p class="muted">${fail} نتيجة ما اتبعتتش.</p>`:""}
  <button class="btn" onclick="closeModal()">تمام</button>`);
}
function sendResultsManual(u){
  const code=packResults(u);
  modal(`<h3>كود نتيجتك</h3><p class="muted">انسخ الكود ده وابعته لرئيس المبادرة على واتساب. لو الكود طويل، اضغط "نسخ" وبعدين الصقه في رسالة واتساب.</p>
  <textarea id="rcode" rows="6" dir="ltr" style="font-size:11px">${esc(code)}</textarea>
  <button class="btn" id="rcopy">نسخ الكود</button>
  <a class="btn sec" id="rwa" href="https://wa.me/201093136443?text=${encodeURIComponent(code.length<3500?code:"نتيجتي جاهزة، هبعتهالك في رسالة تانية")}" target="_blank" rel="noopener">فتح واتساب الرئيس</a>
  <button class="btn sec" onclick="closeModal()">إغلاق</button>`);
  $("#rcopy").onclick=()=>{const t=$("#rcode");t.select();t.setSelectionRange(0,999999);try{document.execCommand("copy")}catch(e){};if(navigator.clipboard)navigator.clipboard.writeText(code).catch(()=>{});$("#rcopy").textContent="تم النسخ"};
}
function importPayload(p,seenId,arr,partsArr){
  if(!p||!p.n||!p.a)return 0;
  const mine=(me&&!me.president&&user()&&user().name&&normName(user().name)===normName(p.n))?me.id:null;
  const key=mine||keyForName(p.n);
  if(!db.users[key])db.users[key]={name:p.n,attempts:[],medals:[],joined:Date.now()};
  const U=db.users[key];U.name=p.n;
  const stamp=p.ts||Date.now();
  const b=bankFor(p.f);if(!b.ready)return 0;
  const all=[...b.med,...b.hard,...b.essay];
  let full=[];try{full=examQuestions(p.f,(p.x||0)-1)}catch(e){}
  const byIdx={};
  (arr||p.a.map((x,j)=>({abs:(p.pi?p.pi*4:0)+j,x}))).forEach(it=>{if(it&&it.x)byIdx[it.abs]=it.x});
  const qs=[],ans=[],ov=[];const missing=[];let mcq=0;
  for(let i=0;i<QN;i++){
    const x=byIdx[i],base=full[i]||null;
    if(!x){
      missing.push(i);
      if(base&&base.essay){qs.push({q:base.q,essay:true,id:base.id,missing:true});ans.push("")}
      else{qs.push({q:base?base.q:"(السؤال ما وصلش)",o:base?base.o:["-","-"],a:base?base.a:1,id:base?base.id:undefined,missing:true});ans.push(null);ov.push(false)}
      continue;
    }
    let q=(x.id!==undefined&&x.id!==null)?all.find(z=>z.id===x.id):null;
    if(!q&&x.q){const t=z=>z.q===x.q||(z.q&&z.q.indexOf(x.q.slice(0,40))===0);const cand=all.filter(t);q=(x.c&&cand.find(z=>!z.essay&&z.o[z.a]===x.c))||cand[0]}
    if(!q)q=base;
    const isEssay=(x.c===null)||(q&&q.essay)||(base&&base.essay&&!x.c);
    if(isEssay){qs.push({q:(q&&q.q)||(x.q||"(سؤال)"),essay:true,id:q?q.id:(base?base.id:undefined)});ans.push(x.v===null||x.v===undefined?"":x.v);continue}
    const correct=x.c||(q?q.o[q.a]:(base?base.o[base.a]:"-"));
    const chosen=(x.v===null||x.v===undefined)?null:x.v;
    const right=chosen===correct;
    qs.push({q:(q&&q.q)||(base&&base.q)||x.q||"",o:[chosen===null?"(لا إجابة)":chosen,correct],a:1,id:q?q.id:(base?base.id:undefined)});
    ans.push(chosen===null?null:0);ov.push(right);if(right)mcq++;
  }
  const ex=U.attempts.find(a=>a.field===p.f&&a.ts===stamp);
  if(ex){
    const oldP=(ex.parts||[]).join(",");
    if(oldP===partsArr.join(",")&&!missing.length)return 0;
    for(let i=0;i<QN;i++){
      if(!byIdx[i])continue;
      ex.qs[i]=qs[i];ex.ans[i]=ans[i];
      if(!qs[i].essay)ex.mcqOv[i]=ov[i];
    }
    ex.mcq=(ex.mcqOv||[]).filter(Boolean).length;
    ex.partial=missing.length>0;ex.missing=missing;ex.parts=partsArr;
    return 1;
  }
  U.attempts.push({field:p.f,exam:p.x,mcq,mcqOv:ov,graded:null,time:p.t||0,cheats:p.c||0,ts:stamp,qs,ans,imported:true,relayId:seenId||null,partial:missing.length>0,missing,parts:partsArr});
  return 1;
}
async function dRelay(el){
  const seen=db.relaySeen||(db.relaySeen={});
  el.innerHTML=`<div class="card"><h3>النتائج الواردة</h3><p class="muted">اضغط تحديث عشان تسحب النتايج اللي الأعضاء بعتوها من تليفوناتهم. القناة بتحفظ الرسايل 12 ساعة بس، فافتح الصفحة دي في نفس اليوم.</p>
  <button class="btn" id="rpull">تحديث</button><div class="muted" id="rmsg" style="margin-top:8px"></div></div>
  <div class="card"><h3>مفاتيح الأعضاء</h3><p class="muted">الصق أكواد الأعضاء (كود في كل سطر) مرة واحدة على التليفون ده. بعد كده تقدر تقرا نتايجهم وتصحح وتوزع الأوسمة. الأكواد بتتخزن على تليفونك انت بس ومش بتتبعت لحد.</p>
  <textarea id="mkc" rows="5" dir="ltr" style="font-size:12px"></textarea><div class="err" id="mke"></div><button class="btn sm" id="mkb">تجهيز المفاتيح</button><div class="muted" id="mkm" style="margin-top:6px"></div></div>
  <div class="card"><h3>آخر ما وصل</h3><div id="rlist" class="muted">لسه ما سحبتش حاجة</div></div>`;
  const pull=async()=>{
    const msg=$("#rmsg");msg.textContent="جاري السحب...";
    let r=null;try{r=await syncNow()}catch(e){}
    if(!r){msg.textContent="مش قادر أوصل للقناة، اتأكد من الإنترنت";return}
    const got=[];
    Object.values(db.users).forEach(u=>(u.attempts||[]).forEach(a=>{if(a.imported||a.cloud)got.push([a.ts||0,u.name,F(a.field).name])}));
    got.sort((x,y)=>y[0]-x[0]);
    msg.textContent=`وصل ${r.total||0} رسالة (الأرشيف ${r.logN||0}) · جديد ${r.att} · مفتوح ${r.inbox}${r.medal?` · ${r.medal} وسام`:""}${r.grade?` · ${r.grade} تصحيح`:""}`;
    $("#rlist").textContent=(got.length?got.slice(0,8).map(g=>`${g[1]} · ${g[2]}`).join(" · "):"مفيش نتائج واردة");
  };
  $("#rpull").onclick=pull;
  const mkb=$("#mkb");
  if(mkb)mkb.onclick=async()=>{
    const st=$("#mkm"),er=$("#mke");er.textContent="";
    const codes=[...new Set((($("#mkc").value||"").split(/[\s,،;]+/).map(s=>s.trim()).filter(Boolean)))];
    if(!codes.length){er.textContent="مفيش أكواد";return}
    st.textContent="جاري تجهيز المفاتيح... ده بياخد شوية ثواني";
    let n=0,bad=0,i=0;
    for(const c of codes){
      i++;
      if(i%5===0)st.textContent=`جاري التجهيز... ${i} من ${codes.length}`;
      try{
        const id=(await sha(c)).slice(0,16);
        const rk=await codeRawKey(c);
        db.keys=db.keys||{};
        if(!db.keys[id]||db.keys[id].raw!==b64e(rk)){db.keys[id]={raw:b64e(rk),name:(db.keys[id]||{}).name||""};n++}
      }catch(e){bad++}
    }
    DB.save(db);
    st.textContent=`اتجهز ${n} مفتاح من ${codes.length} كود${bad?" · فشل "+bad:""} — بسحب النتايج دلوقتي...`;
    db.relaySeen={};db.chunks={};DB.save(db);
    try{const r=await syncNow();st.textContent=`اتجهز ${n} مفتاح · وصل جديد: ${r.att||0} نتيجة`;if(r.att)setTimeout(()=>dash(),900)}catch(e){st.textContent="اتجهزت المفاتيح، بس السحب فشل — دوس تحديث"}
  };
  await pull();
}
function dImp(el){
  el.innerHTML=`<div class="card"><h3>استيراد نتيجة عضو</h3><p class="muted">الصق كود النتيجة اللي العضو بعتهولك (يبدأ بـ SANAARES1:) ثم اضغط استيراد. النتيجة هتتضاف هنا وتقدر تصححها من تبويب النتائج والتصحيح.</p>
  <textarea id="imp" rows="8" dir="ltr" style="font-size:11px"></textarea><div class="err" id="impe"></div><button class="btn" id="impb">استيراد</button><div class="muted" id="impok"></div></div>`;
  $("#impb").onclick=()=>{
    const raw=$("#imp").value.replace(/\s+/g,"");const err=$("#impe"),ok=$("#impok");
    err.textContent="";ok.textContent="";
    const i=raw.indexOf("SANAARES1:");if(i<0){err.textContent="الكود مش صحيح (لازم يبدأ بـ SANAARES1:)";return}
    let p;try{p=JSON.parse(decodeURIComponent(escape(atob(raw.slice(i+10)))))}catch(e){err.textContent="الكود تالف أو ناقص";return}
    if(!p||!p.name||!Array.isArray(p.at)){err.textContent="الكود مش مفهوم";return}
    const key=nameKey(p.name);
    if(!db.users[key])db.users[key]={name:p.name,attempts:[],medals:[],joined:Date.now()};
    const U=db.users[key];U.name=p.name;
    let added=0,skipped=0;
    p.at.forEach(a=>{
      if(U.attempts.some(x=>x.field===a.f)){skipped++;return}
      const b=bankFor(a.f);if(!b.ready){skipped++;return}
      const all=[...b.med,...b.hard,...b.essay];
      const qs=[],ans=[];let mcq=0;
      a.a.forEach(x=>{
        const q=all.find(z=>z.id===x.id);
        if(!q){qs.push({q:"(سؤال غير موجود في البنك)",o:["-","-"],a:1,id:x.id});ans.push(null);return}
        if(q.essay){qs.push({q:q.q,essay:true,id:q.id});ans.push(x.v===null?"":x.v);return}
        const correct=q.o[q.a],chosen=(x.v===null?null:x.v);
        const right=chosen===correct;
        qs.push({q:q.q,o:[chosen===null?"(لا إجابة)":chosen,correct],a:1,id:q.id});
        ans.push(right?1:0);if(right)mcq++;
      });
      U.attempts.push({field:a.f,exam:a.n,mcq,graded:null,time:a.t||0,cheats:a.c||0,ts:a.ts||Date.now(),qs,ans,imported:true});
      added++;
    });
    DB.save(db);
    ok.textContent=added?`تم استيراد ${added} نتيجة لـ ${p.name}`+(skipped?` (تخطي ${skipped} موجودة بالفعل)`:""):`مفيش جديد (${skipped} محاولة موجودة بالفعل)`;
  };
}
// ---------- medal JPG ----------
function downloadMedal(u,m){
  const d=medalSvgUse(m.type),c=document.createElement("canvas");c.width=1080;c.height=1350;const x=c.getContext("2d");
  const g=x.createLinearGradient(0,0,1080,1350);g.addColorStop(0,"#fff");g.addColorStop(1,"#e8e8e8");x.fillStyle=g;x.fillRect(0,0,1080,1350);
  x.strokeStyle=d.color;x.lineWidth=14;x.strokeRect(40,40,1000,1270);x.lineWidth=3;x.strokeRect(65,65,950,1220);
  x.textAlign="center";x.direction="rtl";x.fillStyle="#000";
  x.font="bold 84px Cairo,Tahoma,Arial";x.fillText("صناع الأثر",540,190);
  x.font="38px Cairo,Tahoma,Arial";x.fillStyle="#444";x.fillText("شهادة منح وسام",540,260);
  const rg=x.createRadialGradient(540,560,20,540,560,260);rg.addColorStop(0,d.c2);rg.addColorStop(1,d.color);
  x.fillStyle="#0003";x.beginPath();x.arc(548,572,250,0,7);x.fill();x.fillStyle=rg;x.beginPath();x.arc(540,560,250,0,7);x.fill();
  x.lineWidth=12;x.strokeStyle="#fff";x.stroke();x.font="230px Arial";x.fillStyle="#fff";x.fillText("★",540,650);
  x.fillStyle=d.color;x.font="bold 76px Cairo,Tahoma,Arial";x.fillText(d.name,540,930);
  x.fillStyle="#000";x.font="bold 66px Cairo,Tahoma,Arial";x.fillText(u.name,540,1040);
  x.font="38px Cairo,Tahoma,Arial";x.fillStyle="#444";x.fillText("في مجال: "+(m.field?F(m.field).name:"عام"),540,1110);
  x.fillStyle="#000";x.font="bold 36px Cairo,Tahoma,Arial";x.fillText("رئيس المبادرة: محمد إبراهيم عبدالخالق",540,1220);
  x.font="28px Cairo,Tahoma,Arial";x.fillStyle="#444";x.fillText(new Date(m.ts).toLocaleDateString("ar-EG"),540,1270);
  c.toBlob(b=>{const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="وسام-صناع-الأثر.jpg";a.click()},"image/jpeg",.93);
}
window.__sanaa={db:()=>db,dec:relayDecrypt,pull:relayPull,topic:RELAY_TOPIC,grades:()=>gradesCanvas(),log:()=>logPull(),apply:m=>applyMsgs(m),arch:()=>archiveSync(),la:()=>lastArch,sync:()=>syncNow(),pi:()=>postInbox(),sre:()=>syncAndEscrow(),mk:()=>!!MKEY,pr:()=>!!PRES,ep:()=>ensurePresPub(),post:o=>postRecord(o),v1:p=>v1ToAttempt(p),nm:x=>normName(x),seen:()=>Object.keys(db.relaySeen||{}).length,pg:(u,a)=>pushGrade(u,a),pps:()=>pushPresState(),mg:()=>mergeOldGrades(),dsh:()=>dash(),pub:()=>publishRows()};
// ---------- grades export ----------
const SHORTF={general:"العام",recycle:"التدوير",tech:"التقنية",agri:"الزراعة",clean:"النظافة",writers:"الكُتاب",quran:"القرآن",recite:"القراءة",poets:"الشعراء",arts:"الفنون"};
function gradesTitle(){return (db.settings.school||"").trim()||"مبادرة صناع الأثر"}
function gradesRows(){
  const rows=[];
  Object.values(db.users).forEach(u=>{if(!u.name)return;
    const cells=FIELDS.map(f=>{const a=(u.attempts||[]).find(x=>x.field===f.id);return a&&a.graded?sfmt(totalOf(a)):(a?"لم يصحح":"")});
    const graded=(u.attempts||[]).filter(a=>a.graded);
    const total=graded.reduce((t,a)=>t+totalOf(a),0);
    const tsec=graded.reduce((t,a)=>t+(a.time||0),0);
    rows.push({name:u.name,cells,med:(u.medals||[]).length,n:graded.length,total:sfmt(total),time:tsec?fmt(tsec):"—"});
  });
  rows.sort((a,b)=>Number(b.total)-Number(a.total)||a.name.localeCompare(b.name,"ar"));
  return rows;
}
function exportRows(){
  const out=[];
  Object.entries(db.users).forEach(([kx,u])=>{if(!u.name||isJunk(kx,u))return;
    (u.attempts||[]).forEach(a=>{if(!a.graded)return;
      const f=F(a.field);
      out.push({name:u.name,field:f?f.name:String(a.field),grade:sfmt(totalOf(a)),fi:FIELDS.findIndex(z=>z.id===a.field)});
    });
  });
  out.sort((a,b)=>(a.fi-b.fi)||(Number(b.grade)-Number(a.grade))||a.name.localeCompare(b.name,"ar"));
  return out;
}
function clipText(x,t,max){
  if(x.measureText(t).width<=max)return t;
  let lo=1,hi=t.length;
  while(lo<hi){const mid=(lo+hi+1)>>1;if(x.measureText(t.slice(0,mid)+"…").width<=max)lo=mid;else hi=mid-1}
  return t.slice(0,lo)+"…";
}
function gradesCanvas(){
  const rows=exportRows();if(!rows.length)return null;
  const W=1000,pad=44,colName=440,colField=330,colGrade=W-2*pad-colName-colField;
  const hh=72,rh=58,top=190;
  const H=top+hh+rh*rows.length+24;
  const c=document.createElement("canvas");c.width=W;c.height=H;
  const x=c.getContext("2d");
  x.fillStyle="#fff";x.fillRect(0,0,W,H);
  x.direction="rtl";
  const school=(db.settings.school||"").trim();
  const headTxt="نتائج مبادرة صناع الأثر"+(school?" — "+school:"");
  x.fillStyle="#111";x.textAlign="center";x.font="bold 40px Cairo,Tahoma,Arial";
  x.fillText(clipText(x,headTxt,W-2*pad),W/2,72);
  x.fillStyle="#444";x.font="28px Cairo,Tahoma,Arial";
  x.fillText(new Date().toLocaleDateString("ar-EG"),W/2,120);
  const x0=pad,x1=W-pad;
  const cName=x1, cField=x1-colName, cGrade=cField-colField;
  // header band
  x.fillStyle="#f2f2f2";x.fillRect(x0,top,x1-x0,hh);
  x.fillStyle="#111";x.font="bold 32px Cairo,Tahoma,Arial";
  x.textAlign="center";
  x.fillText("الاسم",(cName+cField)/2,top+hh/2+11);
  x.fillText("المجال",(cField+cGrade)/2,top+hh/2+11);
  x.fillText("الدرجة",(cGrade+x0)/2,top+hh/2+11);
  // rows
  rows.forEach((r,i)=>{
    const y=top+hh+i*rh;
    x.textAlign="center";
    x.fillStyle="#111";x.font="bold 31px Cairo,Tahoma,Arial";
    x.fillText(clipText(x,r.name,colName-24),(cName+cField)/2,y+rh/2+11);
    x.font="29px Cairo,Tahoma,Arial";x.fillStyle="#222";
    x.fillText(clipText(x,r.field,colField-24),(cField+cGrade)/2,y+rh/2+11);
    x.font="bold 31px Cairo,Tahoma,Arial";x.fillStyle="#111";
    x.fillText(r.grade+"/"+TOTAL,(cGrade+x0)/2,y+rh/2+11);
  });
  // borders
  const yEnd=top+hh+rh*rows.length;
  x.strokeStyle="#111";x.lineWidth=2;
  x.strokeRect(x0,top,x1-x0,yEnd-top);
  x.beginPath();x.moveTo(x0,top+hh);x.lineTo(x1,top+hh);x.stroke();
  [cField,cGrade].forEach(cx=>{x.beginPath();x.moveTo(cx,top);x.lineTo(cx,yEnd);x.stroke()});
  x.lineWidth=1;x.strokeStyle="#999";
  rows.forEach((r,i)=>{const y=top+hh+(i+1)*rh;if(i<rows.length-1){x.beginPath();x.moveTo(x0,y);x.lineTo(x1,y);x.stroke()}});
  return c;
}
function gradesImage(){
  const c=gradesCanvas();if(!c)return toast("مفيش نتائج لتصديرها");
  c.toBlob(b=>{
    const url=URL.createObjectURL(b);
    const a=document.createElement("a");a.href=url;a.download="نتائج-صناع-الأثر.jpg";
    document.body.appendChild(a);a.click();a.remove();
    const m=document.getElementById("exm");
    if(m)m.innerHTML='الملف نزل في التنزيلات — <a href="'+url+'" target="_blank" rel="noopener">لو مش لاقيه اضغط هنا</a>';
  },"image/jpeg",.95);
}
function gradesPrint(){
  const rows=exportRows();if(!rows.length)return toast("مفيش نتائج لتصديرها");
  const w=window.open("","_blank");
  if(!w)return toast("المتصفح منع النافذة — استخدم تحميل الصورة");
  const body=rows.map(r=>'<tr><td>'+esc(r.name)+'</td><td>'+esc(r.field)+'</td><td>'+esc(r.grade)+'/'+TOTAL+'</td></tr>').join("");
  const school=(db.settings.school||"").trim();
  const headTxt="نتائج مبادرة صناع الأثر"+(school?" — "+school:"");
  const h='<html dir="rtl"><head><meta charset="utf-8"><title>'+esc(headTxt)+'</title><style>'+
    'body{font-family:Cairo,Tahoma,Arial;padding:16px;color:#111}'+
    'h1{font-size:19px;text-align:center;margin:0 0 3px}'+
    'h2{font-size:12px;text-align:center;font-weight:400;color:#444;margin:0 0 12px}'+
    'table{width:100%;border-collapse:collapse;font-size:12.5px}'+
    'th,td{border:1px solid #111;padding:6px 8px;text-align:center}'+
    'th{background:#eee;font-weight:700}td:first-child{font-weight:600}'+
    '</style></head><body><h1>'+esc(headTxt)+'</h1><h2>'+new Date().toLocaleDateString("ar-EG")+'</h2>'+
    '<table><thead><tr><th>الاسم</th><th>المجال</th><th>الدرجة</th></tr></thead><tbody>'+body+'</tbody></table></body></html>';
  w.document.write(h);w.document.close();setTimeout(()=>{try{w.print()}catch(e){}},500);
}
function dExport(el){
  el.innerHTML=`<div class="card"><h3>تصدير الدرجات</h3>
  <label>اسم المدرسة (يظهر في عنوان الجدول)</label>
  <input id="sc" value="${esc(db.settings.school||"")}" placeholder="مدرسة ... الإعدادية الثانوية بنين" style="text-align:right">
  <p class="muted">ملخص صغير: سطر لكل عضو — الاسم، المجال، الدرجة.</p>
  <button class="btn" id="dlimg">تحميل الجدول صورة JPG</button>
  <button class="btn sec" id="dlpr">طباعة أو حفظ PDF</button>
  <div class="muted" id="exm"></div></div>`;
  const inp=$("#sc");inp.oninput=()=>{db.settings.school=inp.value;DB.save(db)};inp.onchange=()=>cloudSettings();
  $("#dlimg").onclick=()=>{try{gradesImage();$("#exm").textContent="الملف نزل في التنزيلات"}catch(e){$("#exm").textContent="مش قادر أعمل الملف"}};
  $("#dlpr").onclick=()=>gradesPrint();
}
// ---------- cloud (Supabase shared database) ----------
const SUPA_URL="https://krqhpqbhhmjalzryfhva.supabase.co", SUPA_KEY="sb_publishable_-UVPiMl-iJkPgH-r9JEw8Q_UW6is-vO";
const cloudOn=()=>!(me&&me.qa)&&/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(SUPA_URL)&&SUPA_KEY.length>40;
function sbH(ex){return Object.assign({apikey:SUPA_KEY,Authorization:"Bearer "+SUPA_KEY,"Content-Type":"application/json"},ex||{})}
const PSESS="sanaa_pres_session_v1";
async function openPresSession(c){
  try{
    const r=await fetch(SUPA_URL+"/rest/v1/rpc/admin_open_session",{method:"POST",headers:sbH(),body:JSON.stringify({p_code:c})});
    if(!r.ok)return null;
    const t=(await r.text()).replace(/^"|"$/g,"");
    if(!t)return null;
    localStorage.setItem(PSESS,t);return t;
  }catch(e){return null}
}
async function claimPresCode(c){
  // one-time: the server hashes what he typed and stores it, only while nothing is set
  try{
    const r=await fetch(SUPA_URL+"/rest/v1/rpc/admin_claim_code",{method:"POST",headers:sbH(),body:JSON.stringify({p_plain:c})});
    const t=await r.text();let j=null;try{j=t?JSON.parse(t):null}catch(e){}
    if(r.ok){toast("تم تسجيل كود الرئيس على السيرفر");return true}
    const msg=String((j&&j.message)||("rpc "+r.status));
    if(msg.indexOf("already set")>=0){toast("كود الرئيس متسجل بالفعل على السيرفر");return true}
    toast("كود الرئيس مش متسجل على السيرفر: "+msg);return false;
  }catch(e){toast("مش قادر أسجل كود الرئيس — اتأكد من النت وجرب تاني");return false}
}
let MEMCODES={};
async function presRpc(fn,args){
  if(!PRES_CODE)throw new Error("سجّل دخول بالكود تاني عشان الحفظ على السيرفر");
  const r=await fetch(SUPA_URL+"/rest/v1/rpc/"+fn,{method:"POST",headers:sbH(),body:JSON.stringify(args||{})});
  const t=await r.text();let j=null;try{j=t?JSON.parse(t):null}catch(e){}
  if(!r.ok){const e=new Error((j&&j.message)||("rpc "+r.status));e.status=r.status;throw e}
  return j;
}
async function loadPresUsers(){
  const rows=await presRpc("admin_list_users",{p_code:PRES_CODE});
  MEMCODES={};(rows||[]).forEach(m=>{if(m&&m.code)MEMCODES[m.code.slice(0,16)]=m.code});
  return rows||[];
}
function fullCodeOf(k){return MEMCODES[k]||null}
async function presWrite(label,fn,args){
  try{await presRpc(fn,args);return true}
  catch(e){toast(label+": "+e.message);return false}
}
async function sbRpc(fn,args){
  if(!cloudOn()||!MCODE)throw new Error("no code");
  const r=await fetch(SUPA_URL+"/rest/v1/rpc/"+fn,{method:"POST",headers:sbH(),body:JSON.stringify(args||{})});
  const t=await r.text();let j=null;try{j=t?JSON.parse(t):null}catch(e){}
  if(!r.ok){const e=new Error((j&&j.message)||("rpc "+r.status));e.status=r.status;throw e}
  return j;
}
async function sbReq(method,path,body,pref){
  if(me&&me.qa)return {ok:true,status:200,json:async()=>[],text:async()=>""};
  const r=await fetch(SUPA_URL+"/rest/v1/"+path,{method,headers:sbH(pref?{Prefer:pref}:{}),body:body?JSON.stringify(body):undefined});
  if(!r.ok)throw new Error("cloud "+r.status);
  const t=await r.text();return t?JSON.parse(t):null;
}
const sbGet=p=>sbReq("GET",p);
const sbUp=(p,rows,oc)=>sbReq("POST",p+(oc?"?on_conflict="+oc:""),rows,"resolution=merge-duplicates,return=minimal");
const sbPatch=(p,row)=>sbReq("PATCH",p,row,"return=minimal");
const sbDel=p=>sbReq("DELETE",p,null,"return=minimal");
const enc=encodeURIComponent, normName=x=>(x||"").trim().replace(/\s+/g," ");
function keyForName(n){const f=Object.entries(db.users).find(([k,u])=>u.name&&normName(u.name)===normName(n));return f?f[0]:nameKey(n)}
function localKey(mk,nm){
  db.keymap=db.keymap||{};
  if(db.keymap[mk])return db.keymap[mk];
  let k=mk;
  if(nm){const f=Object.entries(db.users).find(([kk,u])=>u.name&&normName(u.name)===normName(nm));if(f)k=f[0]}
  db.keymap[mk]=k;return k;
}
function memberKeyOf(k){if(!k)return null;if(/^[0-9a-f]{16}$/.test(k))return k;db.keymap=db.keymap||{};for(const mk in db.keymap){if(db.keymap[mk]===k)return mk}return null}
function cloudUser(k,nm){const U=db.users[k]||(db.users[k]={name:"",attempts:[],medals:[],joined:Date.now()});if(nm&&!U.name)U.name=nm;U.attempts=U.attempts||[];U.medals=U.medals||[];return U}
function rowAttempt(row){return {field:row.field,exam:row.exam||1,mcq:row.mcq||0,graded:row.graded||null,mcqOv:row.mcq_ov||null,time:row.time||0,cheats:row.cheats||0,ts:row.ts,qs:row.qs||null,ans:row.ans||null,partial:!!row.partial,missing:row.missing||null,parts:row.parts||null,cloud:true,sent:true}}
const gQ=async p=>{try{return await sbGet(p)}catch(e){return null}};
async function cloudPull(){
  if(!cloudOn())return 0;
  if(me&&!me.president&&!me.qa){
    if(!MCODE)return 0;
    const stt=await sbRpc("member_state",{p_code:MCODE});
    const U=user();let n=0;
    if(U&&stt){
      if(stt.name&&!U.name)U.name=stt.name;
      (stt.attempts||[]).forEach(row=>{
        const ex=U.attempts.find(a=>a.field===row.field);
        const graded=(row.override!=null)?Number(row.override):((row.essay!=null)?(Number(row.auto||0)+Number(row.essay||0)):null);
        if(ex){ex.cloud=true;ex.sent=true;if(graded!=null)ex.graded=graded;if(row.status)ex.status=row.status}
        else{U.attempts.push({field:row.field,exam:row.exam_no||1,mcq:Number(row.auto||0)||0,graded:graded,time:0,cheats:0,ts:row.at?Date.parse(row.at):Date.now(),cloud:true,sent:true,status:row.status})}
        n++;
      });
      (stt.medals||[]).forEach(m=>{if(!U.medals.some(x=>x.type===m.type&&x.ts===m.at))U.medals.push({type:m.type,field:m.field||"",ts:m.at})});
      for(const a of [...(U.attempts||[])]){
        if(a.cloud)continue;
        const ok=await cloudPushAttempt(a,U);
        if(ok){const i=U.attempts.indexOf(a);if(i>=0)U.attempts.splice(i,1)}
      }
    }
    try{const bd=await sbRpc("member_board",{p_code:MCODE,p_field:"general"});
      if(bd){db.settings.published=!!bd.published;
        if(bd.published&&Array.isArray(bd.rows))db.pubres=bd.rows.map(r=>({n:r.name,s:Number(r.score||0),t:0,m:Number(r.medals||0)}));
        else db.pubres=[];}
    }catch(e){}
    db.cloudAt=Date.now();DB.save(db);return n;
  }
  const [ats,mds,st,mem,rv,rs]=await Promise.all([
    gQ("attempts?select=*&order=ts.asc&limit=3000"),
    gQ("medals?select=*&limit=3000"),
    gQ("settings?select=*"),
    (me&&!me.president)?gQ("members?select=name&key=eq."+enc(me.id)):Promise.resolve(null),
    gQ("medal_revokes?select=*&limit=3000"),
    gQ("attempt_resets?select=*&limit=3000")
  ]);
  if(!ats&&!mds&&!st)throw new Error("cloud down");
  let n=0;
  (st||[]).forEach(s=>{if(s.key==="published")db.settings.published=!!s.value;else if(s.key==="announce"&&typeof s.value==="string")db.settings.announce=s.value;else if(s.key==="school"&&typeof s.value==="string")db.settings.school=s.value});
  (ats||[]).forEach(row=>{
    const k=localKey(row.member_key,row.member_name),U=cloudUser(k,row.member_name);
    const rec=rowAttempt(row),ex=U.attempts.find(a=>a.field===row.field);
    if(ex){const lq=(ex.qs&&ex.qs.length)?ex.qs:null,la=(ex.ans&&ex.ans.length)?ex.ans:null,lo=ex.mcqOv;Object.assign(ex,rec);if(lq&&!row.qs){ex.qs=lq;ex.ans=la;if(lo)ex.mcqOv=lo}}
    else U.attempts.push(rec);
    n++;
  });
  (mds||[]).forEach(row=>{
    const k=localKey(row.member_key,row.member_name),U=cloudUser(k,row.member_name),rid="md-"+row.ts+"-"+row.type;
    if(!U.medals.some(m=>m.relayId===rid||(m.type===row.type&&m.ts===row.ts)))U.medals.push({type:row.type,field:row.field||"",ts:row.ts,relayId:rid});
  });
  (rv||[]).forEach(r=>{const k=(db.keymap||{})[r.member_key]||r.member_key;const U=db.users[k];if(U&&U.medals)U.medals=U.medals.filter(m=>!(m.type===r.type&&m.ts===r.ts))});
  (rs||[]).forEach(r=>{const k=(db.keymap||{})[r.member_key]||r.member_key;const U=db.users[k];if(U&&U.attempts)U.attempts=U.attempts.filter(a=>!(a.field===r.field&&(a.ts||0)<=(r.ts||0)))});
  if(mem&&mem[0]&&mem[0].name){const U=user();if(U&&!U.name)U.name=mem[0].name}
  db.cloudAt=Date.now();DB.save(db);
  return n;
}
function rowFor(a,u){return {member_key:me.id,member_name:(u&&u.name)||"",field:a.field,exam:a.exam||1,mcq:mcqOf(a)||0,graded:a.graded||null,mcq_ov:a.mcqOv||null,time:a.time||0,cheats:a.cheats||0,ts:a.ts||Date.now(),qs:a.qs||null,ans:a.ans||null,partial:!!a.partial,missing:a.missing||null,parts:a.parts||null}}
async function cloudPushAttempt(a,u){if(!cloudOn()||!MCODE||!a)return false;
  try{await sbRpc("member_submit",{p_code:MCODE,p_field:a.field,p_exam_no:a.exam||1,p_auto:a.mcq||0,p_paper:{qs:a.qs||[],ans:a.ans||[],mcq:a.mcq||0,time:a.time||0,cheats:a.cheats||0}});a.cloud=true;DB.save(db);return true}
  catch(e){if(e&&(e.status===409||/already submitted/i.test(e.message||""))){a.cloud=true;DB.save(db);return true}return false}}
async function rpcAnon(fn,args){
  if(!cloudOn())return null;
  const r=await fetch(SUPA_URL+"/rest/v1/rpc/"+fn,{method:"POST",headers:sbH(),body:JSON.stringify(args||{})});
  const t=await r.text();let j=null;try{j=t?JSON.parse(t):null}catch(e){}
  if(!r.ok)throw new Error((j&&j.message)||("rpc "+r.status));
  return j;
}
async function seenMember(){
  if(!me||me.president||me.qa||curPage==="exam")return false;
  try{await rpcAnon("member_seen",{p_key:me.hash})}catch(e){}
  try{oldBanner()}catch(e){}
  return true;
}
function pendingLocalAttempts(){
  const u=db.users&&db.users[me.id];
  return ((u&&u.attempts)||[]).filter(a=>!a.cloud&&!a.old);
}
function oldBanner(){
  if(!me||me.president||me.qa||curPage==="exam")return;
  if(localStorage.getItem("sanaa_old_up_done")==="1")return;
  if(!pendingLocalAttempts().length)return;
  if(document.getElementById("oldb"))return;
  const d=document.createElement("div");d.id="oldb";
  d.style.cssText="position:fixed;left:0;right:0;bottom:0;z-index:99998;background:#0f172a;color:#fff;padding:12px 14px;font:15px/1.8 system-ui;border-top:3px solid #38bdf8;box-shadow:0 -6px 18px rgba(0,0,0,.25)";
  d.innerHTML='<div>عندك نتايج قديمة على التليفون ده ولسه متسجلتش على السيرفر. اكتب الكود بتاعك مرة واحدة بس وهنرفعها.</div><div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><input id="oldc" dir="ltr" placeholder="الكود" autocomplete="off" style="flex:1;min-width:140px;padding:10px;border-radius:8px;border:1px solid #475569;font-size:16px"><button id="oldgo" class="btn sm">ارفع نتايجي</button></div><div id="oldm" style="margin-top:6px;font-size:13px;color:#cbd5e1"></div>';
  document.body.appendChild(d);
  document.getElementById("oldgo").onclick=async()=>{
    const c=(document.getElementById("oldc").value||"").trim();if(!c)return;
    const m=document.getElementById("oldm");
    const h=await sha(c);
    if(h!==me.hash){m.textContent="الكود ده مش الكود اللي مسجل بيه على التليفون";return}
    MCODE=c;m.textContent="جاري الرفع...";
    let n=0;for(const a of pendingLocalAttempts()){try{if(await cloudPushAttempt(a,db.users[me.id]))n++}catch(e){}}
    try{await touchMember(c)}catch(e){}
    localStorage.setItem("sanaa_old_up_done","1");
    if(n){m.textContent="تم رفع "+n+" نتيجة، وشكراً";setTimeout(()=>{const x=document.getElementById("oldb");if(x)x.remove()},2000)}
    else{m.textContent="مفيش حاجة جديدة اتلقت على التليفون ده"}
  };
}
async function touchMember(c){
  if(!cloudOn()||!c)return false;
  try{
    const u=db.users[me.id];
    const nm=(u&&u.name&&u.name.trim().split(/\s+/).filter(Boolean).length>=3)?u.name.trim():null;
    const r=await sbRpc("member_touch",{p_code:c,p_name:nm});
    if(r&&r.name&&u&&!u.name){u.name=r.name;DB.save(db)}
    return true;
  }catch(e){return false}
}
async function cloudPushMember(u){if(!cloudOn()||!MCODE||!u||!u.name)return false;try{await sbRpc("member_signup",{p_code:MCODE,p_name:u.name});return true}catch(e){return false}}
async function cloudPushMedal(mk,u,m){if(!cloudOn()||!mk)return false;try{await sbUp("medals",[{member_key:mk,member_name:(u&&u.name)||"",type:m.type,field:m.field||"",ts:m.ts}],"member_key,type,ts");return true}catch(e){return false}}
async function cloudRevokeMedal(mk,type,ts){if(!cloudOn()||!mk)return false;try{await sbDel("medals?member_key=eq."+enc(mk)+"&type=eq."+enc(type)+"&ts=eq."+ts);await sbUp("medal_revokes",[{member_key:mk,type,ts}],"member_key,type,ts");return true}catch(e){return false}}
async function cloudResetAttempt(mk,field,ts){if(!cloudOn()||!mk)return false;try{await sbDel("attempts?member_key=eq."+enc(mk)+"&field=eq."+enc(field));await sbUp("attempt_resets",[{member_key:mk,field,ts:ts||Date.now()}],"member_key,field");return true}catch(e){return false}}
async function cloudGrade(mk,a){if(!cloudOn()||!mk)return false;try{await sbPatch("attempts?member_key=eq."+enc(mk)+"&field=eq."+enc(a.field),{graded:a.graded||null,mcq:mcqOf(a)||0,mcq_ov:a.mcqOv||null});return true}catch(e){return false}}
async function cloudSettings(){if(!cloudOn())return false;try{await sbUp("settings",[{key:"published",value:!!db.settings.published},{key:"announce",value:db.settings.announce||""},{key:"school",value:db.settings.school||""}],"key");return true}catch(e){return false}}
async function cloudPushMine(){
  if(!cloudOn()||!me)return 0;
  let n=0;
  if(!me.president){
    const u=user();if(u&&u.name){
      if(await cloudPushMember(u))n++;
      for(const a of (u.attempts||[])){if(await cloudPushAttempt(a,u))n++}
      for(const m of (u.medals||[])){if(await cloudPushMedal(me.id,u,m))n++}
    }
  }else{
    for(const [k,u] of Object.entries(db.users)){
      const mk=memberKeyOf(k);if(!mk||!u.name)continue;
      try{await sbUp("members",[{key:mk,name:u.name}],"key");n++}catch(e){}
      for(const a of (u.attempts||[])){try{await sbUp("attempts",[Object.assign(rowFor(a,u),{member_key:mk})],"member_key,field");n++}catch(e){}}
      for(const m of (u.medals||[])){try{await sbUp("medals",[{member_key:mk,member_name:u.name||"",type:m.type,field:m.field||"",ts:m.ts}],"member_key,type,ts");n++}catch(e){}}
    }
  }
  return n;
}
// ---------- boot ----------
function boot(){
try{const s=JSON.parse(localStorage.getItem(SKEY));
  const presOk=!!(s&&s.president&&(s.hash===PRESIDENT_HASH||s.hash===ADMIN_HASH));
  const memOk=!!(s&&!s.president&&(CODE_HASHES.includes(s.hash)||(s.qa&&s.hash===QA_HASH)));
  if(presOk){me={id:s.id,hash:s.hash,president:true,admin:s.hash===ADMIN_HASH};try{const t=localStorage.getItem(PSESS);if(t)PRES_CODE=t}catch(e){}}
  else if(memOk){me=s;if(me.qa)me={id:"qa-demo",hash:s.hash,qa:true};if(!db.users[me.id])db.users[me.id]={name:"",attempts:[],medals:[]}}
  else localStorage.removeItem(SKEY)}catch(e){}
applyPrefs();maintBanner();
if(me&&!me.president&&!me.qa)setTimeout(function(){try{seenMember()}catch(e){}},1600);
if(!me)login();
else if(!resumeIfAny()){
  if(me.president||me.qa||!cloudOn())afterLogin();
  else{
    app.innerHTML='<div class="card"><h3>جاري تحميل بياناتك</h3><p class="muted">لحظة واحدة...</p></div>';
    (async()=>{
      let k=null;try{k=await initMemberKey()}catch(e){}
      if(!k)return askKey();
      try{await syncNow()}catch(e){}
      afterLogin();
    })();
  }
}
}
setTimeout(boot,0);
setTimeout(async()=>{
  if(me&&cloudOn()){
    try{
      const n=await cloudPull();
      if(!me.president){const u=user();if(u){for(const a of (u.attempts||[])){if(!a.cloud)await cloudPushAttempt(a,u)}}}
      if(n&&["menu","home","board","profile","dash"].includes(curPage))go(curPage);
    }catch(e){}
  }
  if(me&&me.president){try{await initPresKeys();try{await initMemberKey()}catch(e){}await ensurePresPub();await syncNow()}catch(e){}}
  if(me&&!me.president){try{await initMemberKey();await syncAndEscrow();const r=await syncNow();if(r&&(r.att||r.medal||r.grade||r.set)&&["menu","home","board","profile"].includes(curPage))go(curPage)}catch(e){}retakeNotice()}
  try{if(me&&!me.president){await autoSend(user());await autoSync(user())}}catch(e){}
},900);
setInterval(()=>{if(!me||document.hidden)return;if(me.president){syncNow().then(()=>ensurePresPub()).catch(()=>{})}else{syncAndEscrow().then(()=>retakeNotice()).catch(()=>{})}},45000);
/* ================= الحائط: بوستات وصور على Supabase ================= */
const SB={url:"https://krqhpqbhhmjalzryfhva.supabase.co",key:"sb_publishable_-UVPiMl-iJkPgH-r9JEw8Q_UW6is-vO"};
let SBC=null,PRES_CODE=null;
function sbReady(){return !!(SB.url&&SB.key)}
let SB_LOAD=null;
function sbLoad(){
  if(typeof supabase!=="undefined")return Promise.resolve();
  if(SB_LOAD)return SB_LOAD;
  SB_LOAD=new Promise((res,rej)=>{
    const s=document.createElement("script");
    s.src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js";
    s.onload=()=>res();
    s.onerror=()=>{SB_LOAD=null;rej(new Error("cdn"))};
    document.head.appendChild(s);
  });
  return SB_LOAD;
}
async function sbClient(){
  if(SBC)return SBC;
  if(!sbReady())throw new Error("noconfig");
  await sbLoad();
  SBC=supabase.createClient(SB.url,SB.key,{auth:{persistSession:true,autoRefreshToken:true}});
  const g=await SBC.auth.getSession();
  if(!g.data||!g.data.session){const r=await SBC.auth.signInAnonymously();if(r.error)throw r.error}
  return SBC;
}
function ago(ts){
  const d=Math.max(0,Date.now()-new Date(ts).getTime()),m=Math.floor(d/60000);
  if(m<1)return "الآن";if(m<60)return "منذ "+m+" دقيقة";
  const h=Math.floor(m/60);if(h<24)return "منذ "+h+" ساعة";
  const dy=Math.floor(h/24);if(dy<30)return "منذ "+dy+" يوم";
  return new Date(ts).toLocaleDateString("ar-EG")
}
async function shrinkPic(file,max){
  max=max||1400;
  const bmp=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=URL.createObjectURL(file)});
  const sc=Math.min(1,max/Math.max(bmp.width,bmp.height));
  const c=document.createElement("canvas");
  c.width=Math.round(bmp.width*sc);c.height=Math.round(bmp.height*sc);
  c.getContext("2d").drawImage(bmp,0,0,c.width,c.height);
  return await new Promise(r=>c.toBlob(r,"image/jpeg",0.82));
}
async function feed(){
  setNav("feed");
  const u=user();
  app.innerHTML=`<div class="card hero"><h1>الحائط</h1><p class="muted">بوستات وصور من أعضاء مبادرة صناع الأثر</p></div>
  <div class="card"><h3>اكتب بوست</h3><textarea id="fbody" rows="3" placeholder="اكتب حاجة..." maxlength="2000"></textarea>
  <label class="filebtn" for="fpic">إضافة صورة<input type="file" id="fpic" accept="image/*" hidden></label><span class="fname" id="fpname">مفيش صورة مختارة</span>
  <div class="err" id="ferr"></div><button class="btn" id="fgo">نشر</button></div>
  <div id="flist"><p class="muted">جاري التحميل...</p></div>`;
  if(!sbReady()){$("#flist").innerHTML='<div class="card"><p class="muted">الحائط لسه مش متفعّل</p></div>';return}
  let C;
  try{C=await sbClient()}catch(e){$("#flist").innerHTML='<div class="card"><p class="muted">مش قادر أوصل للحائط دلوقتي</p></div>';return}
  async function load(){
    const {data,error}=await C.from("posts").select("*").order("created_at",{ascending:false}).limit(60);
    if(error){$("#flist").innerHTML='<div class="card"><p class="muted">تعذر تحميل البوستات</p></div>';return}
    if(!data.length){$("#flist").innerHTML='<div class="card"><p class="muted">لسه ما فيش بوستات. ابدأ انت الأول.</p></div>';return}
    $("#flist").innerHTML=data.map(x=>{
      const url=x.photo_path?C.storage.from("feed").getPublicUrl(x.photo_path).data.publicUrl:"";
      return `<div class="card"><div class="row"><div><b>${esc(x.author_name||"عضو")}</b><div class="muted" style="font-size:12px">${ago(x.created_at)}</div></div>${me.president?`<button class="btn sm sec" data-del="${x.id}">حذف</button>`:""}</div>
      <p style="white-space:pre-wrap;margin:10px 0 0">${esc(x.body)}</p>
      ${url?`<img src="${url}" alt="" style="border-radius:14px;margin-top:10px" loading="lazy">`:""}</div>`;
    }).join("");
    app.querySelectorAll("[data-del]").forEach(b=>b.onclick=async()=>{
      if(!PRES_CODE){toast("سجّل دخول الرئيس تاني عشان تحذف");return}
      if(!confirm("تحذف البوست ده؟"))return;
      const r=await C.rpc("delete_post",{p_code:PRES_CODE,p_id:+b.dataset.del});
      if(r.error){toast("مش قادر أحذف");return}
      toast("اتحذف");load();
    });
  }
  (()=>{const fp=$("#fpic"),nm=$("#fpname");if(fp&&nm)fp.onchange=()=>{nm.textContent=(fp.files&&fp.files[0]&&fp.files[0].name)||"مفيش صورة مختارة"}})();
  $("#fgo").onclick=async()=>{
    const body=$("#fbody").value.trim(),f=$("#fpic").files[0],err=$("#ferr");
    err.textContent="";
    if(!body&&!f){err.textContent="اكتب حاجة أو اختار صورة";return}
    const btn=$("#fgo");btn.disabled=true;btn.textContent="جاري النشر...";
    try{
      let path=null;
      if(f){
        const blob=await shrinkPic(f);
        path=`${me.id}/${Date.now()}.jpg`;
        const up=await C.storage.from("feed").upload(path,blob,{contentType:"image/jpeg",upsert:false});
        if(up.error)throw up.error;
      }
      const ins=await C.from("posts").insert({author_name:(u.name||"عضو").slice(0,60),body:(body||" ").slice(0,2000),photo_path:path});
      if(ins.error)throw ins.error;
      $("#fbody").value="";$("#fpic").value="";
      toast("تم النشر");load();
    }catch(e){err.textContent="مش قادر أنشر: "+(e.message||"خطأ")}
    btn.disabled=false;btn.textContent="نشر";
  };
  load();
}
})();
