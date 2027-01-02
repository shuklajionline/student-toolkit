// node reel-source.js <fontsDir> <outDir> [stills]  (needs tool-screen.png in outDir)
const {chromium}=require('playwright'),fs=require('fs'),{spawn}=require('child_process');
const [F,D,STILLS]=process.argv.slice(2);
const DUR=20,FPS=30;
const font=(fam,pkg,w)=>`@font-face{font-family:'${fam}';font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(`${F}/node_modules/@fontsource/${pkg}/files/${pkg}-latin-${w}-normal.woff2`).toString('base64')})}`;
const shot='data:image/png;base64,'+fs.readFileSync(D+'/tool-screen.png').toString('base64');
const css=[800,900].map(w=>font('Anybody','anybody',w)).join('')+[600,800].map(w=>font('Hanken Grotesk','hanken-grotesk',w)).join('')+`
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1920px;overflow:hidden;background:#010614;color:#F2F7FF;font-family:'Hanken Grotesk'}
#bg{position:absolute;inset:-200px;background:radial-gradient(circle at 60% 25%,#1F6BFF66,transparent 45%),radial-gradient(circle at 20% 80%,#041341,transparent 60%),#010614}
.s{position:absolute;left:80px;width:880px;top:260px;height:1200px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:44px}
h1{font-family:Anybody;font-weight:900;font-size:108px;line-height:1.12}
h2{font-family:Anybody;font-weight:800;font-size:76px;line-height:1.18}
.big{font-family:Anybody;font-weight:900;font-size:360px;line-height:1;color:#8FD0FF;font-variant-numeric:tabular-nums}
.sub{font-size:54px;font-weight:600;color:#AFC1E0;line-height:1.3}
em{font-style:normal;color:#8FD0FF}.good{color:#7DE7B4}.warn{color:#FFC76B}.bad{color:#FF8F7A}
.grid{display:grid;grid-template-columns:repeat(9,78px);gap:14px}
.grid i{height:78px;border-radius:16px;background:#0d2052}
.tip{width:100%;background:#06143A;border:3px solid #2B62D9;border-radius:32px;padding:36px 24px;font-size:54px;font-weight:800;line-height:1.3}
.phone{width:860px;background:#010614;border:10px solid #2B62D9;border-radius:56px;padding:20px;overflow:hidden}
.phone img{width:100%;display:block}
.btn{background:#1F6BFF;border-radius:28px;padding:34px 44px;font-family:Anybody;font-weight:800;font-size:52px;line-height:1.35}
#note{position:absolute;left:80px;width:880px;top:1492px;text-align:center;font-size:34px;font-weight:600;color:#AFC1E0}
#bar{position:absolute;left:0;top:0;height:12px;background:#8FD0FF}`;
// 45 boxes: days before "from" stay dim-filled, days from..to light up one by one
const grid=(from,to,col)=>`<div class="grid" data-from="${from}" data-to="${to}" data-col="${col}">${'<i></i>'.repeat(45)}</div>`;
const scenes=[
[0,2.4,`<h2>CBSE Class 10 &amp; 12</h2><div class="big beat">45</div><h1>din bache.</h1><div class="tip pop">Pehle kya padhoge? 🤔</div>`],
[2.4,4.8,`<h2>Theory exams<br><em>16 Feb 2027</em> se</h2>${grid(0,45,'#8FD0FF')}<div class="sub">Aaj 2 Jan. 45 dabbe, 3 hisse.</div>`],
[4.8,7.8,`<h2><em>1.</em> Pehle 25 din</h2>${grid(0,25,'#2F7BFF')}<div class="tip late">Weak chapters + roz sawaal ✍️</div><div class="sub">2 Jan se 26 Jan</div>`],
[7.8,10.8,`<h2><span class="good">2.</span> Agle 12 din</h2>${grid(25,37,'#7DE7B4')}<div class="tip late">Har 2 din mein 1 sample paper<br><span class="good">= 6 papers</span> ⏱️</div><div class="sub">27 Jan se 7 Feb</div>`],
[10.8,13.8,`<h2><span class="warn">3.</span> Aakhri 8 din</h2>${grid(37,45,'#FFC76B')}<div class="tip late">Sirf revision: apni galtiyaan<br>aur formulas 🔁<br><span class="bad">Naya chapter? Nahi.</span></div><div class="sub">8 Feb se 15 Feb</div>`],
[13.8,17,`<h2>Countdown saamne rakho 👇</h2><div class="phone pop"><img src="${shot}"></div><div class="tip late good">16 Feb → in 45 days ✅</div><div class="sub">Free. No login. Phone mein save.</div>`],
[17,20,`<h1>Aaj <em>Day 1</em> hai.</h1><div class="btn pop">studenttoolkit.online<br>Tools → My week</div><div class="sub">Save karo 📌 aur study buddy<br>ko bhejo</div><h2 class="late">Kal sirf <span class="bad">44</span> bachenge.</h2>`]];
const html=`<style>${css}</style><div id="bg"></div><div id="bar"></div>${scenes.map(s=>`<div class="s">${s[2]}</div>`).join('')}<div id="note"></div>
<script>
const S=${JSON.stringify(scenes.map(s=>[s[0],s[1]]))},DUR=${DUR};
const cl=v=>Math.max(0,Math.min(1,v)),ease=v=>1-Math.pow(1-cl(v),3);
window.seek=t=>{
 document.getElementById('bar').style.width=(t/DUR*1080)+'px';
 document.getElementById('bg').style.transform='translate('+Math.sin(t/DUR*6.283)*80+'px,'+Math.cos(t/DUR*6.283)*60+'px)';
 document.getElementById('note').textContent=t<13.8?'Date: CBSE date sheet 2027. Plan is only an example.':t<17?'Real tool, shown with an example date added.':'Check your own subject dates in the date sheet.';
 document.querySelectorAll('.s').forEach((s,k)=>{const [a,b]=S[k],on=t>=a&&t<b;s.style.display=on?'flex':'none';if(!on)return;
  const u=t-a,k0=k===0?1:ease(u/.25);
  s.style.opacity=k0;s.style.transform='translateY('+(1-k0)*60+'px) scale('+(1+.035*u/(b-a))+')';
  s.querySelectorAll('.pop').forEach((e,n)=>{const v=ease((u-.35-n*.15)/.3);e.style.opacity=v;e.style.transform='scale('+((.8+.2*v)*(1+.02*Math.abs(Math.sin(u*4))))+')'});
  s.querySelectorAll('.grid').forEach(g=>{const f=+g.dataset.from,to=+g.dataset.to,n=f+Math.round((to-f)*cl((u-.25)/1.3));
   [...g.children].forEach((c,j)=>{c.style.background=j<f?'#33446e':j<n?g.dataset.col:'#0d2052';c.style.transform=j===f&&u>1.6?'scale('+(1+.18*Math.abs(Math.sin(u*6)))+')':''})});
  s.querySelectorAll('.beat').forEach(e=>e.style.transform='scale('+(1+.25*(1-ease(u/.5))+.03*Math.abs(Math.sin(u*5.2)))+')');
  s.querySelectorAll('[data-count]').forEach(e=>{const f=+e.dataset.from;e.textContent=Math.round(f+(+e.dataset.count-f)*ease(u/1.2))});
  s.querySelectorAll('.late').forEach(e=>{const v=ease((u-1.3)/.3);e.style.opacity=v;e.style.transform='scale('+(1.2-.2*v)+')'});
 });
};
</script>`;
// own sound: soft kick on every beat, a tick at each new scene
function wav(file){const R=44100,n=Math.round(DUR*R),x=new Float32Array(n);
 const add=(t,len,f)=>{const s=Math.round(t*R);for(let i=0;i<len*R&&s+i<n;i++)x[s+i]+=f(i/R)};
 for(let t=0;t<DUR-.2;t+=0.6)add(t,.18,u=>.35*Math.sin(2*Math.PI*(95*u-180*u*u))*Math.exp(-u*22));
 for(let t=.3;t<DUR-.2;t+=0.6)add(t,.04,u=>.06*Math.sin(2*Math.PI*3200*u)*Math.exp(-u*160));
 for(const s of scenes)add(s[0],.12,u=>.22*Math.sin(2*Math.PI*880*u)*Math.exp(-u*35));
 for(const t of [1.2,6.1,9.1,12.1,14.3,18.3])add(t,.25,u=>.18*Math.sin(2*Math.PI*1320*u)*Math.exp(-u*18));
 const b=Buffer.alloc(44+n*2);b.write('RIFF');b.writeUInt32LE(36+n*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(R,24);b.writeUInt32LE(R*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(n*2,40);
 x.forEach((v,i)=>b.writeInt16LE(Math.round(Math.max(-1,Math.min(1,v))*32000),44+i*2));fs.writeFileSync(file,b)}
(async()=>{const br=await chromium.launch(),p=await br.newPage({viewport:{width:1080,height:1920}});
await p.setContent(html);await p.evaluate(()=>document.fonts.ready);
// layout check: every scene inside the safe area
for(let k=0;k<scenes.length;k++){const t=scenes[k][1]-.05;await p.evaluate(t=>seek(t),t);
 const r=await p.evaluate(k=>{const s=document.querySelectorAll('.s')[k];s.style.transform='';const e=[...s.querySelectorAll('*')].map(x=>x.getBoundingClientRect()).filter(q=>q.width);return [Math.min(...e.map(q=>q.left)),Math.max(...e.map(q=>q.right)),Math.min(...e.map(q=>q.top)),Math.max(...e.map(q=>q.bottom))].map(Math.round)},k);console.log('scene',k,'l r t b',r.join(' '))}
if(STILLS){for(const t of STILLS.split(',')){await p.evaluate(t=>seek(t),+t);await p.screenshot({path:`${F}/still-${t}.png`})}return br.close()}
const snd=F+'/sound.wav';wav(snd);
const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',''+FPS,'-i','-','-i',snd,'-c:v','libx264','-preset','medium','-crf','21','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-ar','44100','-shortest','-movflags','+faststart',D+'/reel.mp4'],{stdio:['pipe','inherit','inherit']});
for(let i=0;i<DUR*FPS;i++){await p.evaluate(t=>seek(t),i/FPS);if(!ff.stdin.write(await p.screenshot({type:'jpeg',quality:92})))await new Promise(r=>ff.stdin.once('drain',r))}
ff.stdin.end();await new Promise(r=>ff.on('close',r));
await p.evaluate(()=>seek(1.9));await p.screenshot({path:D+'/cover.jpg',type:'jpeg',quality:92});await br.close()})();
