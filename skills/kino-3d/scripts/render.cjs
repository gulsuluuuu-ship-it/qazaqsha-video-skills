#!/usr/bin/env node
// Still:  node render.cjs scene.html out.png --t 2 --level 6
// Video:  node render.cjs scene.html out.mp4 --dur 6 --fps 30 --w 1080 --h 1920
// The page must expose window.renderAt(seconds) and window.READY. CDN three.js is served from ./node_modules/three when present.
const fs=require('fs'),path=require('path'),{spawn}=require('child_process'),{once}=require('events');
const [src,out,...r]=process.argv.slice(2);
if(!src||!out){console.error('usage: render.cjs scene.html out.(png|mp4) [--t 0] [--start 0] [--dur 6] [--fps 30] [--w 720] [--h 1280] [--level n, default all] [--trees 7600] [--name TEXT]');process.exit(1);}
const o={t:0,start:0,dur:6,fps:30,w:720,h:1280}; for(let i=0;i<r.length;i+=2)o[r[i].replace(/^--/,'')]=isNaN(+r[i+1])?r[i+1]:+r[i+1];
let pw; for(const d of[process.cwd(),__dirname]){try{pw=require(require.resolve('playwright',{paths:[d]}));break;}catch{}} pw??=require('playwright');
const roots=[process.cwd(),path.dirname(path.resolve(src))].map(d=>path.join(d,'node_modules/three'));
const three=roots.find(d=>fs.existsSync(d));
(async()=>{
  const b=await pw.chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  let ff; try{
    const p=await b.newPage({viewport:{width:o.w,height:o.h}}); let bad=null;
    p.on('console',m=>{if(m.type()==='error'){bad??=m.text();console.error('[page]',m.text());}}); p.on('pageerror',e=>{bad??=e.message;console.error('[page]',e.message);});
    const html=fs.readFileSync(src);
    await p.route('http://scene.local/**',x=>new URL(x.request().url()).pathname==='/'?x.fulfill({contentType:'text/html',body:html}):(f=>fs.existsSync(f)&&fs.statSync(f).isFile()?x.fulfill({path:f}):x.fulfill({status:204,body:''}))(path.join(path.dirname(path.resolve(src)),path.normalize(decodeURIComponent(new URL(x.request().url()).pathname)))));
    if(three) await p.route(/cdn\.jsdelivr\.net\/npm\/three@[^/]+\//,x=>x.fulfill({path:path.join(three,new URL(x.request().url()).pathname.replace(/^\/npm\/three@[^/]+\//,'')),contentType:'text/javascript',headers:{'access-control-allow-origin':'*'}}));
    const q=Object.entries(o).filter(([k])=>!['t','start','dur','fps'].includes(k)).map(([k,v])=>k+'='+encodeURIComponent(v)).join('&');
    await p.goto(`http://scene.local/?capture=1&${q}`);
    const dead=Date.now()+180000; while(!await p.evaluate(()=>window.READY===true)){ if(bad)throw Error(bad); if(Date.now()>dead)throw Error('READY never came'); await p.waitForTimeout(200); }
    const grab=(t,type)=>p.evaluate(([t,type])=>{window.renderAt(t);return document.querySelector('canvas').toDataURL(type,.96).split(',')[1];},[t,type]).then(s=>Buffer.from(s,'base64'));
    if(!/\.mp4$/i.test(out)){ fs.writeFileSync(out,await grab(o.t,'image/png')); if(bad)throw Error(bad); console.log(out); return; }
    ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate',o.fps,'-i','-','-c:v','libx264','-crf','17','-preset','medium','-pix_fmt','yuv420p','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']});
    const done=once(ff,'close'), n=Math.round(o.dur*o.fps), t0=Date.now();
    for(let i=0;i<n;i++){ if(!ff.stdin.write(await grab(o.start+i/o.fps,'image/jpeg'))) await once(ff.stdin,'drain'); if(i%15===0)console.log(`${i}/${n}  ${((Date.now()-t0)/(i+1)/1000).toFixed(2)} s/frame`); }
    ff.stdin.end(); const [c]=await done; if(c||bad)throw Error(bad||'ffmpeg '+c); console.log(out);
  } finally { await b.close(); }
})().catch(e=>{console.error('FAILED:',e.message);process.exit(1);});
