const fs=require("fs");
module.exports=async function(steps){
 const port=process.env.PORT||"9333";
 const tabs=await (await fetch("http://localhost:"+port+"/json/new?about:blank",{method:"PUT"})).json();
 const ws=new WebSocket(tabs.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
 let id=0;const pend={};ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pend[m.id])pend[m.id](m)};
 const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
 await send("Emulation.setDeviceMetricsOverride",{width:+(process.env.W||412),height:+(process.env.H||860),deviceScaleFactor:2,mobile:true});
 const api={go:async u=>{await send("Page.navigate",{url:u});await new Promise(r=>setTimeout(r,1400))},ev:async js=>(await send("Runtime.evaluate",{expression:js,awaitPromise:true,returnByValue:true})).result?.result?.value,shot:async f=>{const r=await send("Page.captureScreenshot",{format:"png"});fs.writeFileSync(f,Buffer.from(r.result.data,"base64"))},wait:ms=>new Promise(r=>setTimeout(r,ms)),send};
 await steps(api);ws.close();
};
