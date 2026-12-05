const P="/tmp/sanaa-alathar/dev/cdp2.js";
const fs=require("fs");
const U=process.env.SITE||"http://127.0.0.1:8123/index.html";
async function withB(port,fn){process.env.PORT=String(port);delete require.cache[require.resolve(P)];const cdp=require(P);await cdp(fn)}
const MEDALS=[["gold","الوسام الذهبي","#222","#777"],["silver","الوسام الفضي","#444","#aaa"],["bronze","الوسام البرونزي","#333","#888"],["star","وسام التميز","#000","#555"],["effort","وسام الاجتهاد","#555","#bbb"]];
const NAME=process.env.MNAME||"عبد الرحمن أحمد عوض";
const FIELD=process.env.MFIELD||"عام";
(async()=>{
 await withB(9333,async b=>{
  await b.go(U);await b.wait(600);
  for(const [id,mname,color,c2] of MEDALS){
    const dataUrl=await b.ev(`(function(){
      const c=document.createElement('canvas');c.width=1080;c.height=1350;const x=c.getContext('2d');
      const g=x.createLinearGradient(0,0,1080,1350);g.addColorStop(0,"#fff");g.addColorStop(1,"#e8e8e8");x.fillStyle=g;x.fillRect(0,0,1080,1350);
      x.strokeStyle=${JSON.stringify(color)};x.lineWidth=14;x.strokeRect(40,40,1000,1270);x.lineWidth=3;x.strokeRect(65,65,950,1220);
      x.textAlign="center";x.direction="rtl";x.fillStyle="#000";
      x.font="bold 84px Cairo,Tahoma,Arial";x.fillText("صناع الأثر",540,190);
      x.font="38px Cairo,Tahoma,Arial";x.fillStyle="#444";x.fillText("شهادة منح وسام",540,260);
      const rg=x.createRadialGradient(540,560,20,540,560,260);rg.addColorStop(0,${JSON.stringify(c2)});rg.addColorStop(1,${JSON.stringify(color)});
      x.fillStyle="#0003";x.beginPath();x.arc(548,572,250,0,7);x.fill();x.fillStyle=rg;x.beginPath();x.arc(540,560,250,0,7);x.fill();
      x.lineWidth=12;x.strokeStyle="#fff";x.stroke();x.font="230px Arial";x.fillStyle="#fff";x.fillText("★",540,650);
      x.fillStyle=${JSON.stringify(color)};x.font="bold 76px Cairo,Tahoma,Arial";x.fillText(${JSON.stringify(mname)},540,930);
      x.fillStyle="#000";x.font="bold 66px Cairo,Tahoma,Arial";x.fillText(${JSON.stringify(NAME)},540,1040);
      x.font="38px Cairo,Tahoma,Arial";x.fillStyle="#444";x.fillText("في مجال: "+${JSON.stringify(FIELD)},540,1110);
      x.fillStyle="#000";x.font="bold 36px Cairo,Tahoma,Arial";x.fillText("رئيس المبادرة: محمد إبراهيم عبدالخالق",540,1220);
      x.font="28px Cairo,Tahoma,Arial";x.fillStyle="#444";x.fillText(${JSON.stringify(new Date().toLocaleDateString("ar-EG"))},540,1270);
      return c.toDataURL("image/jpeg",0.93);
    })()`);
    if(!dataUrl){console.log("FAIL",id);continue}
    const buf=Buffer.from(String(dataUrl).split(",")[1],"base64");
    const f=`/downloads/shots/medal-${id}.jpg`;
    fs.writeFileSync(f,buf);
    console.log(f,buf.length);
  }
 });
 process.exit(0);
})();
