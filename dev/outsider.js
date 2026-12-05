const crypto=require("crypto");
const TOPIC=process.env.TOPIC||"sanaa-9hhs8tfzgqr8hqkuqj9ree";
const PASS="sanaa-relay-v1:"+TOPIC+":2026";
function key(){return crypto.pbkdf2Sync(Buffer.from(PASS,"utf8"),Buffer.from("sanaa-alathar-salt"),100000,32,"sha256")}
function dec(str){
  if(!str||!str.startsWith("S1:"))return null;
  const [iv,ct]=str.slice(3).split(".");
  try{
    const d=crypto.createDecipheriv("aes-256-gcm",key(),Buffer.from(iv,"base64"));
    const tag=Buffer.from(ct,"base64").slice(-16);
    d.setAuthTag(tag);
    const pt=Buffer.concat([d.update(Buffer.from(ct,"base64").slice(0,-16)),d.final()]);
    return JSON.parse(pt.toString("utf8"));
  }catch(e){return null}
}
(async()=>{
  const r=await fetch("https://ntfy.sh/"+TOPIC+"/json?poll=1&since=all");
  const txt=await r.text();
  const kinds={};const samples=[];let plain=0;
  for(const line of txt.split("\n")){
    if(!line.trim())continue;
    let m;try{m=JSON.parse(line)}catch(e){continue}
    if(m.event!=="message"||!m.message)continue;
    const p=dec(m.message);
    if(!p){continue}
    kinds[p.k||("v"+(p.v||1))]=(kinds[p.k||("v"+(p.v||1))]||0)+1;
    if(p.k==="prespub")samples.push("prespub kid "+String(p.jwk&&p.jwk.n).slice(0,8));
    // outsider check: does any decrypted payload contain a plaintext name?
    const s=JSON.stringify(p);
    if(/منة الله|عمر محمد|ادم احمد|عبدالرحمن احمد|طه شريف/.test(s))plain++;
  }
  console.log("kinds:",JSON.stringify(kinds));
  console.log("prespub samples:",samples.slice(-3).join(" | "));
  console.log("PLAINTEXT-NAMES-FOUND:",plain);
})();
