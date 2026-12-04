import puppeteer from 'puppeteer-core';
const U=process.env.BASE||'http://localhost:4312';const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const out=process.argv[2]||'/tmp/shots';
const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu'],headless:'new'});
const p=await b.newPage();const errs=[];
p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,160))});p.on('pageerror',e=>errs.push('PE '+e.message.slice(0,150)));
for(const w of [390,1440,2560]){
  await p.setViewport({width:w,height:w<500?844:900});
  for(const [n,u] of [['home','/'],['properties','/properties?am=Gym&q=cairo'],['detail','/properties/7']]){
    await p.goto(U+u,{waitUntil:'networkidle2'});await sleep(1800);
    const ov=await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
    await p.screenshot({path:`${out}/${n}-${w}.png`});console.log(n,w,'overflow',ov);
  }}
console.log('errors',errs);await b.close();
