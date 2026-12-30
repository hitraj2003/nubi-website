// usage: node cdp.mjs script.mjs ; exports open()
import {spawn} from 'node:child_process';import {writeFileSync,mkdtempSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';
export async function open(port=9400+Math.floor(Math.random()*400)){
 const p=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--remote-debugging-port='+port,'--user-data-dir='+mkdtempSync(join(tmpdir(),'cdp-')),'--no-first-run','--force_high_performance_gpu',...(process.env.GL?['--use-angle='+process.env.GL]:[]),'--hide-scrollbars','--allow-file-access-from-files','about:blank'],{stdio:'ignore'});
 process.on('exit',()=>p.kill());let t;for(let i=0;i<150;i++){try{t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type==='page');if(t)break}catch{}await new Promise(r=>setTimeout(r,200))}
 const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
 let id=0;const w=new Map(),logs=[];
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const q=w.get(m.id);w.delete(m.id);m.error?q[1](new Error(JSON.stringify(m.error))):q[0](m.result)}else if(m.method==='Runtime.exceptionThrown')logs.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);else if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')logs.push(JSON.stringify(m.params.args))};
 const send=(method,params={})=>new Promise((a,b)=>{const i=++id;w.set(i,[a,b]);ws.send(JSON.stringify({id:i,method,params}))});
 await send('Page.enable');await send('Runtime.enable');
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 const o={send,wait,logs,
  size:(W,H,m=false)=>send('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:1,mobile:m}),
  go:async u=>{await send('Page.navigate',{url:u});await wait(300);for(let i=0;i<100&&!(await o.ev("document.readyState==='complete'"));i++)await wait(100);await wait(500)},
  ev:async x=>{const r=await send('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception?.description);return r.result.value},
  shot:async(f,full=false)=>{const r=await send('Page.captureScreenshot',{format:'jpeg',quality:80,captureBeyondViewport:!!full,...(full?{clip:{x:0,y:0,scale:full===true?1:full,...(await o.ev('({width:innerWidth,height:document.documentElement.scrollHeight})'))}}:{})});writeFileSync(f,Buffer.from(r.data,'base64'))},
  click:async sel=>{const b=await o.ev(`(()=>{const r=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]})()`);for(const type of['mouseMoved','mousePressed','mouseReleased'])await send('Input.dispatchMouseEvent',{type,x:b[0],y:b[1],button:type==='mouseMoved'?'none':'left',clickCount:1})},
  key:async(key,code=key,vk=0,text)=>{await send('Input.dispatchKeyEvent',{type:'keyDown',key,code,windowsVirtualKeyCode:vk,text});await send('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:vk})},
  close:()=>{ws.close();p.kill()}};
 return o}
