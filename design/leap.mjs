// node design/leap.mjs : is the ghost's leap smooth? Real frame times up and down, and whether it stalls on the way
import {open} from './cdp.mjs';
const b=await open(9950);setTimeout(()=>{console.log('timed out');process.exit(1)},25000);await b.size(1440,900);await b.go('http://localhost:4176/');await b.wait(3200);
const run=(v)=>b.ev(`new Promise(d=>{const f=[],p=[],o=[ac.translate,ac.rotate];let y=0,r=0,first=true;const h=hero;ac.translate=function(a,c){if(first){y=c;first=false}return o[0].call(this,a,c)};ac.rotate=function(a){r=a;return o[1].call(this,a)};did.pick='SQLite';let l=0;setOpen(${v});const t=x=>{if(l)f.push(x-l);l=x;p.push([K,y,r]);first=true;if((${v}?full:K===0)){delete ac.translate;delete ac.rotate;d({f,p})}else requestAnimationFrame(t)};requestAnimationFrame(t)})`);
for(const [n,v] of [['down',false],['up',true]]){const {f,p}=await run(v);await b.wait(900);
 const mid=p.filter(q=>q[2]>.12&&q[2]<3.0),turn=mid.slice(1).map((q,i)=>Math.abs(q[2]-mid[i][2])/Math.max(1e-6,Math.abs(q[0]-mid[i][0])));
 console.log(n,'frames',f.length,'worst ms',Math.max(...f).toFixed(1),'over 25ms',f.filter(x=>x>25).length);
 const bins=Array(20).fill(0);for(let i=1;i<p.length;i++){const k=Math.min(19,Math.floor(p[i][0]*20));bins[k]=Math.max(bins[k],Math.abs(p[i][1]-p[i-1][1])/Math.max(1e-6,Math.abs(p[i][0]-p[i-1][0])))}
 console.log('  body speed along the move:',bins.map(x=>Math.round(x)).join(' '))}
b.close();process.exit(0);
