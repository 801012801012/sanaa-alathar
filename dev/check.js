const f=process.argv[2];const L=require("fs").readFileSync(f+".txt","utf8").split("\n").filter(x=>x.trim());let bad=0;
L.forEach(l=>{if(l.startsWith("E|"))return;const p=l.replace(/^H\|/,"").split("|");if(p.length!=6||new Set(p.slice(1,5)).size<4||!/^[0-3]$/.test(p[5])){bad++;console.log("BAD",l)}});
console.log(f,"med",L.filter(l=>!/^[HE]\|/.test(l)).length,"hard",L.filter(l=>l.startsWith("H|")).length,"ess",L.filter(l=>l.startsWith("E|")).length,"bad",bad);
