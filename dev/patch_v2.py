import re
p='/tmp/sanaa-alathar/app.js'
s=open(p,encoding='utf-8').read()
def rep(old,new,n=1):
    global s
    c=s.count(old)
    assert c==n, (c, old[:80])
    s=s.replace(old,new)

# A) login: derive keys
rep('''    else{$("#err").textContent="الكود غير صحيح";return}
    localStorage.setItem(SKEY,JSON.stringify(me));''',
'''    else{$("#err").textContent="الكود غير صحيح";return}
    try{if(me.president){await initPresKeys()}else{await initMemberKey(c)}}catch(e){}
    localStorage.setItem(SKEY,JSON.stringify(me));''')

# B) finish: send via v2
rep('''  (async()=>{let ok=0;
    try{if(await cloudPushAttempt(rec,user()))ok=1}catch(e){}
    if(!ok){try{ok=await autoSend(user())}catch(e){}}''',
'''  (async()=>{let ok=0;
    try{ok=await autoSend(user())}catch(e){}''')

# C) sendResults: v2
rep('''  let ok=0,fail=0;
  for(const a of pend){
    try{
      const full=attemptPayload(u.name,a);
      const chunks=chunkPayload(full);
      for(const c of chunks)await relayPost(await relayEncrypt(c));
      a.sent=true;a.sentAt=Date.now();delete a.qs;delete a.ans;delete a.graded;delete a.mcqOv;ok++;
    }catch(e){fail++}
  }''',
'''  let ok=0,fail=0;
  for(const a of pend){
    try{await postAttempt(a,u);ok++}catch(e){fail++}
  }''')

# D) dRelay pull: v2 sync
old_pull_start=s.index('  const pull=async()=>{')
old_pull_end=s.index('  $("#rpull").onclick=pull;')
new_pull='''  const pull=async()=>{
    const msg=$("#rmsg");msg.textContent="جاري السحب...";
    let r=null;try{r=await syncNow()}catch(e){}
    if(!r){msg.textContent="مش قادر أوصل للقناة، اتأكد من الإنترنت";return}
    const got=[];
    Object.values(db.users).forEach(u=>(u.attempts||[]).forEach(a=>{if(a.imported||a.cloud)got.push([a.ts||0,u.name,F(a.field).name])}));
    got.sort((x,y)=>y[0]-x[0]);
    msg.textContent=`وصل ${r.total||0} رسالة (الأرشيف ${r.logN||0}) · جديد ${r.att} · مفتوح ${r.inbox}${r.medal?` · ${r.medal} وسام`:""}${r.grade?` · ${r.grade} تصحيح`:""}`;
    $("#rlist").textContent=(got.length?got.slice(0,8).map(g=>`${g[1]} · ${g[2]}`).join(" · "):"مفيش نتائج واردة");
  };
'''
s=s[:old_pull_start]+new_pull+s[old_pull_end:]

# E) dash retry loop medal signature
rep('try{await pushMedal(md,uu.name);n++}catch(e){}','try{await pushMedal(uu.name,md);n++}catch(e){}')
# F) dSet grant medal signature
rep('try{await pushMedal(md,uu.name);DB.save(db)}catch(e){m1="الوسام اتسجل هنا، والإرسال هيتم لوحده لما تفتح اللوحة تاني"}',
    'try{await pushMedal(uu.name,md);DB.save(db)}catch(e){m1="الوسام اتسجل هنا، وهيتسلم للعضو أول ما يفتح الموقع"}')
# G) settings save + publish
rep('DB.save(db);cloudSettings();pushSettings();dash()};','DB.save(db);publishResults();dash()};')
rep('''    const ok=await cloudSettings();pushSettings();const m=$("#pubm");if(m)m.textContent=ok?"تم النشر — الدرجات والمتصدرين ظاهرة لكل الأعضاء على النت":"اتنشر على القناة — الأعضاء هيشوفوه أول ما يفتحوا الموقع";dash()};''',
'''    const n=await publishResults();const m=$("#pubm");if(m)m.textContent=n?("تم النشر — النتايج اتبعتت مشفرة لـ "+n+" عضو"):"مفيش أعضاء مفعّلين لسه — كل عضو يفتح الموقع مرة الأول، وبعدها اضغط نشر تاني";dash()};''')

# H) boot
rep('''    (async()=>{try{await cloudPull()}catch(e){}try{await archiveSync()}catch(e){}afterLogin()})();''',
'''    (async()=>{
      let k=null;try{k=await initMemberKey()}catch(e){}
      if(!k)return askKey();
      try{await syncNow()}catch(e){}
      afterLogin();
    })();''')
rep('''  if(me&&!me.president){try{const r=await archiveSync();if(r&&(r.added||r.medalN||r.gradeN||r.setN)&&["menu","home","board","profile"].includes(curPage))go(curPage)}catch(e){}}''',
'''  if(me&&me.president){try{await initPresKeys();await syncNow();await ensurePresPub()}catch(e){}}
  if(me&&!me.president){try{await initMemberKey();await syncNow();await postInbox();const r=await syncNow();if(r&&(r.att||r.medal||r.grade||r.set)&&["menu","home","board","profile"].includes(curPage))go(curPage)}catch(e){}}''')

# I) boardRows from published results
rep('''function boardRows(fid){
  const rows=[];''',
'''function boardRows(fid){
  if(db.pubres&&db.pubres.length){
    return db.pubres.filter(r=>fid==="general"||r.f===fid).map(r=>({name:r.n,s:r.s,t:r.t,m:r.m||0})).sort((x,y)=>y.s-x.s||x.t-y.t);
  }
  const rows=[];''')

# J) askKey helper before afterLogin
rep('''function afterLogin(){''',
'''function askKey(){
  setNav();
  app.innerHTML=`<div class="card hero"><h2>تفعيل المزامنة المشفرة</h2><p class="muted">اكتب الكود بتاعك مرة واحدة بس، عشان بياناتك تتشفر بمفتاحك وتوصلك على أي تليفون.</p><input id="kc" dir="ltr" placeholder="الكود" autocomplete="off"><div class="err" id="ke"></div><button class="btn" id="kg">تفعيل</button></div>`;
  $("#kg").onclick=async()=>{
    const c=$("#kc").value.trim();if(!c)return;
    const h=await sha(c);
    if(h!==me.hash){$("#ke").textContent="الكود مش هو الكود اللي مسجل بيه";return}
    try{await initMemberKey(c)}catch(e){$("#ke").textContent="مش قادر أفعّل المزامنة";return}
    try{await syncNow();await postInbox()}catch(e){}
    afterLogin();
  };
}
function afterLogin(){''')

open(p,'w',encoding='utf-8').write(s)
print("patched ok")
