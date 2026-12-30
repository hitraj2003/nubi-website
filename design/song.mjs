// node design/song.mjs <folder> <width> <height> [calm] : plays the song scene and measures it. Needs live.mjs
import {open} from './cdp.mjs';
const [,,dir,w,h,calm]=process.argv,W=+w,H=+h,b=await open(10900+(W+H)%300+(calm?1:0));setTimeout(()=>{console.log(w,'timed out');process.exit(1)},35000);const say=(...a)=>console.log(w+'x'+h,calm||'',...a),st=()=>b.ev("[playing,second.toFixed(1),lyricWas,document.querySelector('#songs h2').textContent].join(' | ')");
await b.size(W,H,W<700);if(calm)await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
await b.go('http://localhost:4176/');await b.ev("did.pick='Postgres';scrollTo({top:story.offsetTop+step()*3,behavior:'instant'})");await b.wait(4200);await b.shot(`${dir}/${w}-s1${calm||''}.jpg`);
if(W>=700){const p=await b.ev("[one.x,one.y-one.h*.55]");for(const type of['mouseMoved','mousePressed','mouseReleased'])await b.send('Input.dispatchMouseEvent',{type,x:p[0],y:p[1],button:type==='mouseMoved'?'none':'left',clickCount:1})}else await b.click('.notch [data-play]');
await b.wait(400);say('playing',await st());await b.wait(3500);
let hit=0;for(let i=0;i<60&&!hit;i++){hit=await b.ev("Math.max(...[0,1,2,3].map(i=>sung(i,songAt())))>.8");if(!hit)await b.wait(30)}await b.shot(`${dir}/${w}-s2${calm||''}.jpg`);
if(!calm)say('frames',await b.ev("new Promise(d=>{const f=[];let l=0;const t=x=>{if(l)f.push(x-l);l=x;f.length<400?requestAnimationFrame(t):d('avg '+(f.reduce((a,b)=>a+b)/400).toFixed(1)+' worst '+Math.max(...f).toFixed(0)+' over25 '+f.filter(v=>v>25).length)};requestAnimationFrame(t)})"));
say('singers per bar',await b.ev("[0,1,2,3].map(i=>{let c=0,was=0;for(let s=6;s<18;s+=.02){const v=sung(i,s)>.5;if(v&&!was)c++;was=v}return c}).join(',')"));
/* every line of the song must fit above the paragraph and below the notch */
const bad=[];for(let l=0;l<5;l++){await b.ev(`second=${l*12};sound(true);draw()`);await b.wait(350);const o=await b.ev("(()=>{const r=e=>e.getBoundingClientRect(),h=r(document.querySelector('#songs h2')),n=r(body);return [h.right>innerWidth,h.top<n.bottom,h.top<floor[3]+4,Math.round(h.top-floor[3])]})()");if(o.slice(0,3).some(Boolean))bad.push(l+':'+o)}say('lines',bad.join(' ; ')||'all fit');
await b.ev("sound(false);draw()");await b.wait(400);say('paused',await st());await b.ev("sound(true);go(4)");await b.wait(1500);say('left',await b.ev("[scene,playing,choir.join()].join(' | ')"));if(b.logs.length)say('ERRORS',b.logs);b.close();process.exit(0);
