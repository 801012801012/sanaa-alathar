// ---------- private sync v2 (encrypted per member) ----------
const SALT_V2=new TextEncoder().encode("sanaa-v2-salt-2026");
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
let lastArch=0;
async function logPull(){
  const r=await fetch(LOG_URL+"?x="+Math.floor(Date.now()/120000),{cache:"no-store"});
  if(!r.ok)throw new Error("log "+r.status);
  const txt=await r.text();const out=[];
  txt.split("\n").forEach(l=>{l=l.trim();if(!l)return;try{const m=JSON.parse(l);if(m&&m.id&&m.message)out.push(m)}catch(e){}});
  return out;
}
async function pullAll(){
  let msgs=[];try{msgs=await relayPull()}catch(e){}
  let logMsgs=[];try{logMsgs=await logPull()}catch(e){}
  return {msgs:msgs.concat(logMsgs),logN:logMsgs.length};
}
async function syncNow(){
  const {msgs,logN}=await pullAll();
  const seen=db.relaySeen||(db.relaySeen={});
  const recs=[];
  db.chunks=db.chunks||{};
  for(const m of msgs){
    const mid=m.id||("log-"+m.time);
    if(seen[mid])continue;
    seen[mid]=1;
    let p=null;try{p=(m.message||"").length<100?null:await relayDecrypt(m.message)}catch(e){}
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
  const res=await applyRecords(recs);
  res.logN=logN;res.total=msgs.length;
  return res;
}
async function archiveSync(){
  window.__archCalls=(window.__archCalls||0)+1;
  if(Date.now()-lastArch<120000)return null;
  lastArch=Date.now();
  try{return await syncNow()}catch(e){return null}
}
function applyOwnAttempt(pay){
  const u=user();if(!u)return;
  u.attempts=u.attempts||[];
  const ex=u.attempts.find(a=>a.field===pay.field);
  const rec={field:pay.field,exam:pay.exam,mcq:pay.mcq||0,mcqOv:pay.mcqOv||null,graded:pay.graded||null,time:pay.time||0,cheats:pay.cheats||0,ts:pay.ts,qs:pay.qs||null,ans:pay.ans||null,partial:!!pay.partial,missing:pay.missing||null,parts:pay.parts||null,sent:true,cloud:true};
  if(ex){const g=ex.graded||rec.graded;Object.assign(ex,rec);if(g)ex.graded=g}
  else u.attempts.push(rec);
}
function applyGrade(pay){
  const u=user();if(!u||!pay||!pay.field)return;
  const at=(u.attempts||[]).find(a=>a.field===pay.field);if(!at)return;
  at.graded=pay.graded||null;if(pay.mcqOv)at.mcqOv=pay.mcqOv;if(typeof pay.mcq==="number")at.mcq=pay.mcq;
  toast("رئيس المبادرة صحح نتيجتك في "+F(pay.field).name);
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
  if(Array.isArray(pay.rows))db.pubres=pay.rows;
}
function importV2Attempt(id,name,pay){
  if(!pay||!pay.field)return 0;
  const k=keyForName(name||("عضو "+String(id).slice(0,4)));
  db.keymap=db.keymap||{};db.keymap[id]=k;
  const U=db.users[k]||(db.users[k]={name:name||"",attempts:[],medals:[],joined:Date.now()});
  if(name)U.name=name;
  U.attempts=U.attempts||[];
  const ex=U.attempts.find(a=>a.field===pay.field&&a.ts===pay.ts);
  const rec={field:pay.field,exam:pay.exam,mcq:pay.mcq||0,mcqOv:pay.mcqOv||null,graded:pay.graded||null,time:pay.time||0,cheats:pay.cheats||0,ts:pay.ts,qs:pay.qs||null,ans:pay.ans||null,partial:!!pay.partial,missing:pay.missing||null,parts:pay.parts||null,imported:true,relayId:"v2-"+pay.ts};
  if(ex)Object.assign(ex,rec);else U.attempts.push(rec);
  return 1;
}
async function applyRecords(recs){
  const res={att:0,medal:0,grade:0,set:0,inbox:0,skip:0};
  for(const p of recs){
    try{
      if(!p||p.v!==2){res.skip++;continue}
      if(p.k==="prespub"){if(p.jwk&&p.jwk.n){db.presPub=p.jwk;db.presPubKid=p.jwk.n.slice(0,8)}continue}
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
        const nm=(db.keys[p.id]||{}).name;
        res.att+=importV2Attempt(p.id,nm,pay);continue;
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
      res.skip++;
    }catch(e){res.skip++}
  }
  if(me&&!me.president){Object.entries(db.users).forEach(([k,u])=>{if(k===me.id)return;(u.attempts||[]).forEach(a=>{delete a.qs;delete a.ans})})}
  DB.save(db);
  return res;
}
async function postInbox(){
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
  if(db.presPubKid===kid)return true;
  await postRecord({v:2,k:"prespub",jwk:PRES.pub});
  db.presPubKid=kid;DB.save(db);
  return true;
}
async function postAttempt(a,u){
  if(!MKEY)throw new Error("nokey");
  const pay={v:2,t:"att",name:u.name,field:a.field,exam:a.exam,mcq:mcqOf(a)||0,mcqOv:a.mcqOv||null,graded:a.graded||null,time:a.time||0,cheats:a.cheats||0,ts:a.ts,qs:a.qs||null,ans:a.ans||null,partial:!!a.partial,missing:a.missing||null,parts:a.parts||null};
  const env=await aesEnc(MKEY,pay);
  await postRecord({v:2,k:"mine",id:me.id,iv:env.iv,ct:env.ct});
  a.sent=true;a.cloud=true;a.sentAt=Date.now();
}
async function autoSend(u){
  if(!u||!u.name||!u.attempts)return 0;
  if(!MKEY){try{await initMemberKey()}catch(e){}}
  if(!MKEY)return 0;
  const pend=u.attempts.filter(a=>!a.sent&&a.qs&&a.qs.length);
  let ok=0;
  for(const a of pend){try{await postAttempt(a,u);ok++}catch(e){}}
  if(ok){DB.save(db);toast("تم إرسال نتيجتك للرئيس تلقائياً")}
  return ok;
}
function medalName(id){const m=(window.MEDALS||[]).find(x=>x.id===id);return m?m.name:id}
async function pushMedal(name,md){
  const id=idOfName(name);if(!id)throw new Error("nokey");
  const k=await keyOfId(id);if(!k)throw new Error("nokey");
  const env=await aesEnc(k,{type:md.type,field:md.field||"",ts:md.ts,act:"add"});
  await postRecord({v:2,k:"medal",id,iv:env.iv,ct:env.ct});
  md.sent=true;
}
async function pushRevoke(rv){
  const id=idOfName(rv.name);if(!id)throw new Error("nokey");
  const k=await keyOfId(id);if(!k)throw new Error("nokey");
  const env=await aesEnc(k,{type:rv.type,field:rv.field||"",ts:rv.ts,act:"del"});
  await postRecord({v:2,k:"medal",id,iv:env.iv,ct:env.ct});
  rv.sent=true;
}
async function pushGrade(u,a){
  const id=idOfName(u&&u.name);if(!id)return false;
  const k=await keyOfId(id);if(!k)return false;
  const env=await aesEnc(k,{field:a.field,graded:a.graded||null,mcqOv:a.mcqOv||null,mcq:mcqOf(a)||0});
  await postRecord({v:2,k:"grade",id,iv:env.iv,ct:env.ct});
  return true;
}
async function publishResults(){
  const rows=[];
  Object.values(db.users).forEach(u=>{if(!u.name)return;(u.attempts||[]).forEach(a=>{if(a.graded)rows.push({n:u.name,f:a.field,s:totalOf(a),t:a.time||0,m:(u.medals||[]).length})})});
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
