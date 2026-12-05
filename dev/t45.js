const P="/tmp/sanaa-alathar/dev/cdp2.js";
const U=process.env.SITE;
async function withB(port,fn){process.env.PORT=String(port);delete require.cache[require.resolve(P)];const cdp=require(P);await cdp(fn)}
const clickAt=async(b,sel)=>{const p=JSON.parse(await b.ev("(r=>JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2}))(document.querySelector('"+sel+"').getBoundingClientRect())"));
  await b.send("Input.dispatchMouseEvent",{type:"mousePressed",x:p.x,y:p.y,button:"left",clickCount:1});
  await b.send("Input.dispatchMouseEvent",{type:"mouseReleased",x:p.x,y:p.y,button:"left",clickCount:1});await b.wait(400)};
(async()=>{
  await withB(9333,async b=>{
    await b.send("Page.enable");
    await b.go(U);await b.ev("localStorage.clear()");await b.go(U);await b.wait(1500);
    console.log("has-maint:",String(await b.ev("!!document.getElementById('maint')")));
    console.log("rect:",String(await b.ev("(r=>JSON.stringify({w:r.width,h:r.height,vw:innerWidth,vh:innerHeight}))(document.getElementById('maint').getBoundingClientRect())")));
    console.log("inputs-inside:",String(await b.ev("document.getElementById('maint').querySelectorAll('button,input').length")));
    console.log("topmost-at-center:",String(await b.ev("(e=>e?e.id||e.className||e.tagName:'none')(document.elementFromPoint(innerWidth/2,innerHeight/2))")));
    await b.shot("/downloads/shots/maint-overlay.png");
    await clickAt(b,"#code");
    console.log("tap-on-field-focuses-input:",String(await b.ev("document.activeElement===document.getElementById('code')")));
    await b.ev("document.getElementById('code').focus()");
    await b.send("Input.dispatchKeyEvent",{type:"keyDown",text:"8",key:"8",windowsVirtualKeyCode:56});
    await b.send("Input.dispatchKeyEvent",{type:"char",text:"8",key:"8",windowsVirtualKeyCode:56});
    await b.send("Input.dispatchKeyEvent",{type:"keyUp",key:"8",windowsVirtualKeyCode:56});
    await b.wait(400);
    console.log("typed-value:",JSON.stringify(await b.ev("document.getElementById('code').value")));
    await clickAt(b,"#go");
    console.log("after-tap-go-err:",String(await b.ev("(document.getElementById('err')||{}).textContent||'EMPTY'")));
    console.log("still-login-page:",String(await b.ev("!!document.getElementById('code')")));
    await b.ev("document.getElementById('code').value='801012';document.getElementById('go').click()");await b.wait(900);
    console.log("old-code:",String(await b.ev("(document.getElementById('err')||{}).textContent||'OPENED'")));
    await b.ev("document.getElementById('code').value="+JSON.stringify(process.env.PRESCODE)+";document.getElementById('go').click()");await b.wait(6000);
    console.log("new-code-opened:",String(await b.ev("!document.getElementById('code')")));
    console.log("maint-still:",String(await b.ev("!!document.getElementById('maint')")));
    await b.shot("/downloads/shots/maint-overlay-loggedin.png");
  });
})().catch(e=>{console.error("ERR",e.message);process.exit(1)});
