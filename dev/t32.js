const P="/tmp/sanaa-alathar/dev/cdp2.js";
const U=process.env.SITE;
async function withB(port,fn){process.env.PORT=String(port);delete require.cache[require.resolve(P)];const cdp=require(P);await cdp(fn)}
(async()=>{
 await withB(9333,async b=>{
  await b.go(U);await b.ev("localStorage.clear()");await b.go(U);
  await b.ev(`document.querySelector('#code').value='801012';document.querySelector('#go').click()`);await b.wait(900);
  await b.ev(`(()=>{const d=JSON.parse(localStorage.getItem('sanaa_db_v1'));
    d.users['imp_x']={name:'عبدالرحمن احمد عوض',attempts:[],medals:[{type:'gold',field:'general',ts:Date.now()-3600000,sent:true},{type:'effort',field:'general',ts:Date.now()-3000000,sent:true}],joined:Date.now()};
    localStorage.setItem('sanaa_db_v1',JSON.stringify(d))})()`);
  await b.go(U);await b.wait(900);
  await b.ev(`document.querySelector('[data-go=dash]').click()`);await b.wait(1200);
  await b.ev(`document.querySelector('[data-t=set]').click()`);await b.wait(900);
  await b.ev(`(()=>{const c=[...document.querySelectorAll('.card')].find(x=>x.innerText.includes('سحب وسام'));if(c)c.scrollIntoView({block:'center'})})()`);await b.wait(600);
  console.log("rows:",String(await b.ev("document.querySelectorAll('[data-rv]').length")));
  await b.shot("/downloads/shots/w3-withdraw-list.png");
 });
 process.exit(0);
})();
