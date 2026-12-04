import puppeteer from 'puppeteer-core';
const U=process.env.BASE||'http://localhost:4312';
const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu'],headless:'new'});
const errs=[];const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const p=await b.newPage();
p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,150))});p.on('pageerror',e=>errs.push('PE '+e.message.slice(0,150)));
const imgInfo=async(sel)=>p.$$eval(sel,es=>es.slice(0,6).map(e=>({cur:e.currentSrc.split('/').pop(),nw:e.naturalWidth,ok:e.complete&&e.naturalWidth>0})));
// home + hero
await p.setViewport({width:1440,height:900});
await p.goto(U+'/',{waitUntil:'networkidle2'});await sleep(1200);
console.log('hero',await imgInfo('.hero-bg img'));
console.log('feat cards',await imgInfo('.feat img'));
// properties cards
await p.goto(U+'/properties',{waitUntil:'networkidle2'});await sleep(1500);
console.log('cards',await imgInfo('.grid-cards img'));
// detail gallery + lightbox
await p.goto(U+'/properties/1',{waitUntil:'networkidle2'});await sleep(1500);
console.log('detail main',await imgInfo('.gallery .main img'));
await p.click('.gallery .main');await sleep(600);
console.log('lightbox',await imgInfo('.lb img, .lightbox img, [class*=lb] img'));
await p.keyboard.press('Escape');await sleep(300);
// compare
await p.goto(U+'/properties',{waitUntil:'networkidle2'});await sleep(1200);
const cmps=await p.$$('.cmp');await cmps[0].click();await cmps[1].click();await sleep(300);
await p.goto(U+'/compare',{waitUntil:'networkidle2'});await sleep(1000);
console.log('compare',await imgInfo('.pimg img'));
// about credits
await p.goto(U+'/about',{waitUntil:'networkidle2'});await sleep(1200);
console.log('credits',await imgInfo('.credits img'));
// overflow at 3 widths
for(const w of [390,1440,2560]){await p.setViewport({width:w,height:900});
  await p.goto(U+'/properties',{waitUntil:'networkidle2'});await sleep(1000);
  const ov=await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
  console.log('overflow@'+w,ov);}
console.log('errors',errs);await b.close();
