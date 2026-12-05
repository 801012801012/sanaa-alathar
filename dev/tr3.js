const cdp=require("/tmp/sanaa-alathar/dev/cdp2.js");
const U=process.env.U;
const NAME=process.env.TNAME||"عضو تجريبي ثاني ثاني";
cdp(async b=>{
  await b.send("Page.enable");
  await b.go(U);
  await b.wait(1200);
  const has=await b.ev("typeof window.__sanaa");
  console.log("HOOK:",has);
  const out=await b.ev(`(async()=>{
    const nm=__sanaa.nm(${JSON.stringify(NAME)});
    const enc=new TextEncoder();
    const base=await crypto.subtle.importKey("raw",enc.encode("sanaa-name:"+nm),"PBKDF2",false,["deriveBits"]);
    const raw=await crypto.subtle.deriveBits({name:"PBKDF2",salt:enc.encode("sanaa-name-salt-2026"),iterations:150000,hash:"SHA-256"},base,256);
    const k=await crypto.subtle.importKey("raw",raw,{name:"AES-GCM"},false,["encrypt"]);
    const iv=crypto.getRandomValues(new Uint8Array(12));
    const ct=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},k,enc.encode(JSON.stringify({f:"agri",x:7,at:Date.now()}))));
    const b64=u=>btoa(String.fromCharCode(...u));
    await __sanaa.post({v:2,k:"rname",id:"nm",iv:b64(iv),ct:b64(ct)});
    return "posted nm="+nm;
  })()`);
  console.log("ATTACK:",out);
}).catch(e=>{console.error("ERR",e.message);process.exit(1)});
