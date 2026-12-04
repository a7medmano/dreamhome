import puppeteer from 'puppeteer-core';
const U=process.env.BASE||'http://localhost:4312';const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu'],headless:'new'});
const p=await b.newPage();const errs=[];
p.on('console',m=>{if(['error','warning'].includes(m.type()))errs.push(m.type()+': '+m.text().slice(0,160))});p.on('pageerror',e=>errs.push('PE '+e.message.slice(0,150)));
await p.setViewport({width:1440,height:900});
// JS disabled: prerendered HTML shows content
const q=await b.newPage();await q.setJavaScriptEnabled(false);await q.goto(U+'/properties/7',{waitUntil:'load'});
console.log('no-JS detail h1:',await q.$eval('h1',e=>e.textContent.trim()).catch(()=>'none'),'| cards in no-JS /properties:',await (async()=>{await q.goto(U+'/properties');return q.$$eval('.pc',e=>e.length)})());
await q.close();
await p.goto(U+'/',{waitUntil:'networkidle2'});await sleep(1500);console.log('home cards',await p.$$eval('.pc',e=>e.length));
await p.goto(U+'/properties?city=Giza&am=Gym&purpose=sale&sort=pd',{waitUntil:'networkidle2'});await sleep(1500);
console.log('deeplink',await p.$eval('.count',e=>e.textContent.replace(/\s+/g,' ').trim()),'map tiles',await p.$$eval('.leaflet-tile',e=>e.length));
await p.goto(U+'/properties/7',{waitUntil:'networkidle2'});await sleep(1500);
console.log('detail',await p.$eval('h1',e=>e.textContent.trim()),'leaflet',await p.$$eval('.leaflet-container',e=>e.length));
await p.goto(U+'/favourites',{waitUntil:'networkidle2'});await sleep(800);console.log('favourites route h1',await p.$eval('h1',e=>e.textContent.trim()));
await p.goto(U+'/nope-xyz',{waitUntil:'networkidle2'});await sleep(500);console.log('404 kicker',await p.$eval('.kicker',e=>e.textContent.trim()));
await p.goto(U+'/#/properties/3',{waitUntil:'networkidle2'});await sleep(1200);console.log('legacy hash ->',p.url());
// nav click works
await p.goto(U+'/',{waitUntil:'networkidle2'});await sleep(800);await p.click('a[href="/about"]').catch(()=>console.log('no about link'));await sleep(600);console.log('after click',p.url());
console.log('console issues',errs);await b.close();
