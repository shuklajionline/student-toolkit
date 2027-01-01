// node reel-source.js <fontsDir> <outDir> [stills]
const {chromium}=require('playwright'),fs=require('fs'),{spawn}=require('child_process');
const [F,D,STILLS]=process.argv.slice(2);
const DUR=19.5,FPS=30;
const font=(fam,pkg,w)=>`@font-face{font-family:'${fam}';font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(`${F}/node_modules/@fontsource/${pkg}/files/${pkg}-latin-${w}-normal.woff2`).toString('base64')})}`;
const css=[800,900].map(w=>font('Anybody','anybody',w)).join('')+[600,800].map(w=>font('Hanken Grotesk','hanken-grotesk',w)).join('')+`
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1920px;overflow:hidden;background:#010614;color:#F2F7FF;font-family:'Hanken Grotesk'}
#bg{position:absolute;inset:-200px;background:radial-gradient(circle at 60% 25%,#1F6BFF66,transparent 45%),radial-gradient(circle at 20% 80%,#041341,transparent 60%),#010614}
.s{position:absolute;left:80px;width:880px;top:260px;height:1200px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:44px}
h1{font-family:Anybody;font-weight:900;font-size:124px;line-height:1.1}
h2{font-family:Anybody;font-weight:800;font-size:82px;line-height:1.18}
.big{font-family:Anybody;font-weight:900;font-size:230px;line-height:1;color:#8FD0FF;font-variant-numeric:tabular-nums}
.sub{font-size:56px;font-weight:600;color:#AFC1E0;line-height:1.3}
em{font-style:normal;color:#8FD0FF}.good{color:#7DE7B4}.bad{color:#FF8F7A}
.row{display:flex;gap:32px;width:100%}
.card{flex:1;background:#06143A;border:3px solid #2B62D9;border-radius:36px;padding:44px 12px}
.card b{display:block;font-family:Anybody;font-weight:900;font-size:170px;line-height:1.1}
.card span{display:block;font-size:50px;font-weight:800;margin-top:10px}
.grid{display:grid;grid-template-columns:repeat(25,29px);gap:6px}
.grid i{width:29px;height:29px;border-radius:6px;background:#0d2052}
.bars{display:flex;gap:80px;align-items:flex-end;height:560px}
.bars div{width:300px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;font:900 80px Anybody;gap:14px}
.bars i{display:block;width:100%;border-radius:24px 24px 0 0}
.bars span{font:800 50px 'Hanken Grotesk'}
.tip{width:100%;background:#06143A;border:3px solid #2B62D9;border-radius:32px;padding:38px 28px;font-size:54px;font-weight:800;line-height:1.3}
.btn{background:#1F6BFF;border-radius:28px;padding:34px 48px;font-family:Anybody;font-weight:800;font-size:54px}
#note{position:absolute;left:80px;width:880px;top:1492px;text-align:center;font-size:36px;font-weight:600;color:#AFC1E0}
#bar{position:absolute;left:0;top:0;height:12px;background:#8FD0FF}`;
const grid=(n,col)=>`<div class="grid" data-n="${n}" data-col="${col}">${'<i></i>'.repeat(365)}</div>`;
// [start, end, html]
const scenes=[
[0,2.6,`<h1>2027 mein<br>kaun aage?</h1><div class="row"><div class="card pop"><b>6</b><span>ghante roz</span><span class="bad">Aman</span></div><div class="card pop"><b>1</b><span>ghanta roz</span><span class="good">Riya</span></div></div><h2>Guess karo 🤔</h2>`],
[2.6,4.6,`<h2>Dono ne start kiya<br><em>1 January</em> se</h2>${grid(1,'#8FD0FF')}<div class="sub">365 din. 365 dabbe.</div>`],
[4.6,7.6,`<h2>Aman: 6 ghante roz</h2>${grid(10,'#FF8F7A')}<div class="big bad" data-count="60">0</div><div class="sub late">ghante. <em class="bad">Din 11 pe chhod diya.</em></div>`],
[7.6,10.6,`<h2>Riya: 1 ghanta roz</h2>${grid(365,'#7DE7B4')}<div class="big good" data-count="365">0</div><div class="sub late">ghante. Saal bhar chala.</div>`],
[10.6,13.2,`<h1>Riya ke<br><em>6 guna</em> ghante</h1><div class="bars"><div class="bad">60<i data-h="66" style="background:#FF8F7A"></i><span>Aman</span></div><div class="good">365<i data-h="400" style="background:#7DE7B4"></i><span>Riya</span></div></div>`],
[13.2,16.8,`<h2>Apna <em>1 ghanta</em><br>aise banao</h2><div class="tip step">⏰ Roz ek hi time fix karo</div><div class="tip step">📖 25 min padho, 5 min break. Do baar.</div><div class="tip step">🔁 Ek din miss? Doosra din nahi.</div>`],
[16.8,19.5,`<h1>Tum <span class="bad">Aman</span><br>ya <span class="good">Riya</span>?</h1><div class="sub">Comment karo. Dost ko bhejo.</div><div class="btn">studenttoolkit.online</div><div class="sub">Free student tools</div>`]];
const html=`<!DOCTYPE html><meta charset="utf-8"><style>${css}</style><body><div id="bg"></div><div id="bar"></div>${scenes.map(s=>`<div class="s">${s[2]}</div>`).join('')}<div id="note">Aman aur Riya: made-up example</div>
<script>
const T=${JSON.stringify(scenes.map(s=>[s[0],s[1]]))},S=[...document.querySelectorAll('.s')],cl=x=>Math.max(0,Math.min(1,x)),ease=x=>1-Math.pow(1-cl(x),3);
window.seek=t=>{
 bar.style.width=(t/${DUR}*1080)+'px';
 bg.style.transform='translate('+Math.sin(t/${DUR}*6.2832)*90+'px,'+Math.cos(t/${DUR}*6.2832)*70+'px)';
 S.forEach((s,k)=>{const [a,b]=T[k],on=t>=a&&t<b;s.style.display=on?'flex':'none';if(!on)return;const u=t-a;
  const i=k===0?1:ease(u/.3);s.style.opacity=i;s.style.transform='translateY('+(1-i)*70+'px) scale('+(1+u*.01)+')';
  s.querySelectorAll('.pop').forEach((e,n)=>e.style.transform='scale('+(1+.07*Math.sin(cl((u-.15-n*.35)/.4)*Math.PI))+')');
  if(k===0){const h=s.lastElementChild;h.style.opacity=ease((u-1.2)/.3)}
  s.querySelectorAll('.grid').forEach(g=>{const n=+g.dataset.n,v=k===1?(u>.5?1:0):Math.round(n*cl((u-.2)/(n>10?2:1.2)));
   [...g.children].forEach((c,j)=>{c.style.background=j<v?g.dataset.col:'#0d2052';c.style.transform=k===1&&j===0?'scale('+(1+.5*Math.abs(Math.sin(u*6)))+')':''})});
  s.querySelectorAll('[data-count]').forEach(e=>e.textContent=Math.round(+e.dataset.count*cl((u-.2)/(+e.dataset.count>100?2:1.2))));
  s.querySelectorAll('.late').forEach(e=>{const v=ease((u-1.6)/.3);e.style.opacity=v;e.style.transform='scale('+(1.3-.3*v)+')'});
  s.querySelectorAll('[data-h]').forEach(e=>e.style.height=(+e.dataset.h*ease((u-.3)/1.1))+'px');
  s.querySelectorAll('.step').forEach((e,n)=>{const v=ease((u-.4-n*.9)/.3);e.style.opacity=v;e.style.transform='translateX('+(1-v)*80+'px)'});
  s.querySelectorAll('.btn').forEach(e=>e.style.transform='scale('+(1+.04*Math.abs(Math.sin(u*4)))+')');
 });
};
</script>`;
// own sound: soft kick on every beat, a tick at each new scene
function wav(file){const R=44100,n=Math.round(DUR*R),x=new Float32Array(n);
 const add=(t,len,f)=>{const s=Math.round(t*R);for(let i=0;i<len*R&&s+i<n;i++)x[s+i]+=f(i/R)};
 for(let t=0;t<DUR-.2;t+=0.6)add(t,.18,u=>.35*Math.sin(2*Math.PI*(95*u-180*u*u))*Math.exp(-u*22));
 for(let t=.3;t<DUR-.2;t+=0.6)add(t,.04,u=>.06*Math.sin(2*Math.PI*3200*u)*Math.exp(-u*160));
 for(const s of scenes)add(s[0],.12,u=>.22*Math.sin(2*Math.PI*880*u)*Math.exp(-u*35));
 for(const t of [1.2,6.2,9.2,13.6,14.5,15.4])add(t,.25,u=>.18*Math.sin(2*Math.PI*1320*u)*Math.exp(-u*18));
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
await p.evaluate(()=>seek(2.6));await p.screenshot({path:D+'/cover.jpg',type:'jpeg',quality:92});await br.close()})();
