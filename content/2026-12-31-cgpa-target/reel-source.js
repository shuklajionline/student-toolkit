// node reel-source.js <fontsDir> <outDir> [stills]   (needs tool-screen.png in outDir: the site's CGPA tool, Target mode)
const {chromium}=require('playwright'),fs=require('fs'),{spawn}=require('child_process');
const [F,D,STILLS]=process.argv.slice(2);
const DUR=19.5,FPS=30;
const font=(fam,pkg,w)=>`@font-face{font-family:'${fam}';font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(`${F}/node_modules/@fontsource/${pkg}/files/${pkg}-latin-${w}-normal.woff2`).toString('base64')})}`;
const css=[800,900].map(w=>font('Anybody','anybody',w)).join('')+[600,800].map(w=>font('Hanken Grotesk','hanken-grotesk',w)).join('')+`
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1920px;overflow:hidden;background:#010614;color:#F2F7FF;font-family:'Hanken Grotesk'}
#bg{position:absolute;inset:-200px;background:radial-gradient(circle at 60% 25%,#1F6BFF66,transparent 45%),radial-gradient(circle at 20% 80%,#041341,transparent 60%),#010614}
.s{position:absolute;left:80px;width:880px;top:270px;height:1280px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:48px}
h1{font-family:Anybody;font-weight:900;font-size:128px;line-height:1.08}
h2{font-family:Anybody;font-weight:800;font-size:88px;line-height:1.15}
.big{font-family:Anybody;font-weight:900;font-size:270px;line-height:1;color:#8FD0FF;font-variant-numeric:tabular-nums}
.sub{font-size:60px;font-weight:600;color:#AFC1E0;line-height:1.3}
em{font-style:normal;color:#8FD0FF}
.row{display:flex;gap:32px;width:100%}
.card{flex:1;background:#06143A;border:3px solid #2B62D9;border-radius:36px;padding:44px 16px}
.card b{display:block;font-family:Anybody;font-weight:900;font-size:150px}
.card span{display:block;font-size:54px;font-weight:800;margin-top:14px}
.mark{font-family:Anybody;font-weight:900;font-size:68px;margin-top:30px}
.card .mark{font-size:48px}.good{color:#7DE7B4}.bad{color:#FF8F7A}
.sems{display:flex;gap:14px;width:100%}
.sems i{flex:1;height:190px;border-radius:18px;background:#06143A;border:3px solid #2B62D9;font:800 40px 'Hanken Grotesk';font-style:normal;display:flex;align-items:center;justify-content:center;color:#AFC1E0}
.sems i.on{background:#1F6BFF;border-color:#8FD0FF;color:#fff}
.phone{width:760px;border:14px solid #1b2a55;border-radius:60px;overflow:hidden;background:#010614;box-shadow:0 30px 90px #000a}
.phone img{display:block;width:100%}
.btn{background:#1F6BFF;border-radius:28px;padding:36px 48px;font-family:Anybody;font-weight:800;font-size:58px}
#note{position:absolute;left:80px;width:880px;top:1500px;text-align:center;font-size:38px;font-weight:600;color:#AFC1E0}
#bar{position:absolute;left:0;top:0;height:12px;background:#8FD0FF}`;
const sems=n=>`<div class="sems">${[1,2,3,4,5,6,7,8].map(i=>`<i data-i="${i}" data-done="${i<=n?1:0}">${i}</i>`).join('')}</div>`;
const step=(n,val,line,cls)=>`<h2>${n} sem ho gaye?</h2>${sems(n)}<div class="sub">Baaki sem mein SGPA chahiye:</div><div class="big ${cls}" data-count="${val}">0.00</div><div class="mark ${cls}">${line}</div>`;
// [start, end, html]
const scenes=[
[0,3.0,`<h1>Same <em>7.2</em><br>CGPA.</h1><div class="row"><div class="card pop"><b>7.2</b><span>Dost A</span><div class="mark good late">8 possible</div></div><div class="card pop"><b>7.2</b><span>Dost B</span><div class="mark bad late">8 nahi</div></div></div><h2>Aisa kyun? 🤔</h2>`],
[3.0,4.8,`<h1>2027 goal:<br><em>8 CGPA</em></h1><div class="sub">Farak sirf ek cheez ka hai.</div>${sems(0)}`],
[4.8,7.2,step(2,8.27,'Ho sakta hai 💪','good')],
[7.2,9.6,step(4,8.80,'Ab tough ho raha hai','')],
[9.6,12.6,step(6,10.40,'10 ke scale pe impossible ❌','bad')],
[12.6,14.8,`<h2>Farak: <em>bache hue<br>semester</em></h2><div class="row"><div class="card pop"><span>Dost A</span><span>4 sem baaki</span><div class="mark good">SGPA 8.80<br>possible</div></div><div class="card pop"><span>Dost B</span><span>2 sem baaki</span><div class="mark bad">SGPA 10.40<br>impossible</div></div></div><div class="sub">Jitna late, utna mushkil.</div>`],
[14.8,17.3,`<h2>Apna number nikalo</h2><div class="phone"><img src="data:image/png;base64,${fs.readFileSync(D+'/tool-screen.png').toString('base64')}"></div>`],
[17.3,19.5,`<h2>Tum Dost A ho<br>ya Dost B?</h2><div class="btn">studenttoolkit.online</div><div class="sub">Tools → CGPA → <em>Target</em></div><div class="sub">Save karo. Dost ko bhejo.</div>`]];
const html=`<!DOCTYPE html><meta charset="utf-8"><style>${css}</style><body><div id="bg"></div><div id="bar"></div>${scenes.map(s=>`<div class="s">${s[2]}</div>`).join('')}<div id="note">Maths: 8 semesters, equal credits, 10-point scale</div>
<script>
const T=${JSON.stringify(scenes.map(s=>[s[0],s[1]]))},S=[...document.querySelectorAll('.s')],cl=x=>Math.max(0,Math.min(1,x)),ease=x=>1-Math.pow(1-cl(x),3);
window.seek=t=>{
 bar.style.width=(t/${DUR}*1080)+'px';
 bg.style.transform='translate('+Math.sin(t/${DUR}*6.2832)*90+'px,'+Math.cos(t/${DUR}*6.2832)*70+'px)';
 S.forEach((s,k)=>{const [a,b]=T[k],on=t>=a&&t<b;s.style.display=on?'flex':'none';if(!on)return;const u=t-a;
  // first frame is already full, so the loop joins up
  const i=k===0?1:ease(u/.3);s.style.opacity=i;s.style.transform='translateY('+(1-i)*70+'px) scale('+(1+u*.012)+')';
  s.querySelectorAll('.pop').forEach((e,n)=>e.style.transform='scale('+(1+.06*Math.sin(cl((u-.15-n*.3)/.4)*Math.PI))+')');
  s.querySelectorAll('.late').forEach((e,n)=>{const v=ease((u-.9-n*.6)/.25);e.style.opacity=v;e.style.transform='scale('+(1.6-.6*v)+')'});
  if(k===0)s.lastElementChild.style.opacity=ease((u-1.9)/.3);
  s.querySelectorAll('.sems i').forEach(e=>{const n=+e.dataset.i;e.className=e.dataset.done==='1'&&u>.15+n*.08?'on':'';
   if(k===1){const h=u>.5&&Math.floor((u-.5)*9)%8===n-1;e.style.transform=h?'translateY(-24px)':''}});
  s.querySelectorAll('[data-count]').forEach(e=>{const to=+e.dataset.count;e.textContent=(to*ease((u-.25)/.9)).toFixed(2)});
  s.querySelectorAll('.mark:not(.late)').forEach(e=>{const v=ease((u-(k===5?.35:1.15))/.25);e.style.opacity=v;e.style.transform='scale('+(1.4-.4*v)+')'});
  s.querySelectorAll('.phone').forEach(e=>e.style.transform='translateY('+((1-ease(u/.6))*80)+'px) scale('+(1+.05*cl((u-.8)/2))+')');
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
 for(const t of [.9,1.5,6.05,8.45,10.85])add(t,.25,u=>.18*Math.sin(2*Math.PI*1320*u)*Math.exp(-u*18));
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
