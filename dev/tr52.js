const cdp=require("./cdp2.js");
const U=process.env.SITE||"https://801012801012.github.io/sanaa-alathar/index.html";
cdp(async b=>{
  await b.send("Page.enable");
  await b.go(U); await b.wait(5000);
  console.log("HOME:\n"+(await b.ev("document.body.innerText")).slice(0,900));
  await b.shot("/downloads/shots/live-home.png");
  console.log("board:",await b.ev(`(()=>{const els=[...document.querySelectorAll('button,a,[data-go]')].filter(e=>e.innerText&&e.innerText.trim()==='المتصدرين');if(!els.length)return 'no-board';els[0].click();return 'ok'})()`));
  await b.wait(3500);
  console.log("BOARD:\n"+(await b.ev("document.body.innerText")).slice(0,900));
  await b.shot("/downloads/shots/live-board.png");
}).then(()=>process.exit(0)).catch(e=>{console.error("ERR",e.message);process.exit(1)});
