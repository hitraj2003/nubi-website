// node design/check.mjs <folder> <width> <height> : plays the page like a visitor, takes pictures, reports what covers what. Needs live.mjs
import {open} from './cdp.mjs';import {mkdirSync} from 'node:fs';
const [,,dir,w,h]=process.argv,W=+w,H=+h,b=await open(9500+(W*3+H)%400),bad=[];mkdirSync(dir,{recursive:true});setTimeout(()=>{console.log(w,h,'timed out');process.exit(1)},34000);
await b.size(W,H,W<700);
const shot=n=>b.shot(`${dir}/${w}-${n}.jpg`);
const test=async n=>(await b.ev(`(()=>{const R=e=>e.getBoundingClientRect(),o=[],vis=e=>{const r=R(e);return r.width&&getComputedStyle(e).visibility!=='hidden'},hit=(a,b)=>a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1;
const T=[...document.querySelectorAll('.tell.on :is(h1,h2,p,.btn,.more),.spots b,.win,header a')].filter(vis),N=document.querySelector('.notch:not(.measure) .body');
for(const e of T){const r=R(e),t=e.textContent.trim().slice(0,18);if(vis(N)&&hit(r,R(N)))o.push('notch covers '+t);if(r.left<0||r.right>innerWidth+1||r.top<0||r.bottom>innerHeight+1)o.push('outside: '+t);for(const f of T)if(f!==e&&!e.contains(f)&&!f.contains(e)&&T.indexOf(f)>T.indexOf(e)&&hit(r,R(f)))o.push(t+' touches '+f.textContent.trim().slice(0,18))}
for(const e of document.querySelectorAll('.notch:not(.measure) .in *'))if(e.scrollWidth>e.clientWidth+2&&e.clientWidth&&!e.closest('svg,.hide'))o.push('cut: '+e.textContent.slice(0,20));
for(const e of document.querySelectorAll('button,a'))if(vis(e)&&!e.closest('[inert]')&&(R(e).width<43.5||R(e).height<43.5))o.push('small target: '+e.textContent.trim().slice(0,18));
if(document.documentElement.scrollWidth>innerWidth)o.push('sideways scroll');return o})()`)).forEach(x=>bad.push(n+': '+x));
await b.go('http://localhost:4176/');await shot('1-start');await test('start');
await b.ev('new Promise(r=>{const i=setInterval(()=>{if(K>.38){clearInterval(i);r()}},4)})');await shot('2-leap');await b.ev('new Promise(r=>{const i=setInterval(()=>{if(K>.7){clearInterval(i);r()}},4)})');await shot('2b-swell');await b.wait(1300);await shot('3-asked');await test('asked');
await b.click('[data-pick=SQLite]');await b.wait(3000);await shot('4-answered');await test('answered');
await b.ev("scrollTo({top:story.offsetTop+step(),behavior:'instant'})");await b.wait(3200);await shot('5-night');await test('night');await b.click('.notch [data-may=Allowed]');await b.wait(600);await shot('5b-allowed');await test('allowed');
await b.click('.spots [data-agent=login]');await b.wait(700);await b.click('.notch [data-term]');await b.wait(700);await shot('6-stuck');await test('stuck');
console.log(w+'x'+h,bad.length?'\n  '+bad.join('\n  '):'nothing covered or cut',b.logs.length?'ERRORS '+b.logs:'no errors');b.close();process.exit(0);
