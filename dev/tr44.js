const cdp=require("./cdp2.js");
const CODE=process.env.TCODE;
const U="https://801012801012.github.io/sanaa-alathar/index.html?x=";
cdp(async b=>{
  await b.send("Page.enable");
  const login=async(tag)=>{
    await b.go(U+Date.now()); await b.wait(3500);
    const has=await b.ev("!!document.getElementById('code')");
    if(!has){await b.ev("localStorage.removeItem('sanaa_session_v1');localStorage.removeItem('sanaa_active_v1')");await b.go(U+Date.now());await b.wait(3000)}
    await b.ev(`document.getElementById('code').value=${JSON.stringify(CODE)};document.getElementById('go').click()`);
    await b.wait(8000);
    const txt=String(await b.ev("document.body.innerText")).replace(/\s+/g," ").slice(0,200);
    console.log(tag+":",txt);
    await b.shot("/downloads/shots/touch-"+tag+".png");
  };
  await login("1");
  await login("2");
}).then(()=>process.exit(0)).catch(e=>{console.error("ERR",e.message);process.exit(1)});
