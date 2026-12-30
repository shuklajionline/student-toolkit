const {chromium}=require('playwright'),fs=require('fs');
const [S,D]=process.argv.slice(2);
const f=(fam,file,w)=>`@font-face{font-family:'${fam}';font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(`${S}/fonts/node_modules/@fontsource/${file}`).toString('base64')})}`;
const fonts=[400,600,700,800].map(w=>f('Inter',`inter/files/inter-latin-${w}-normal.woff2`,w)).join('')+[600,700].map(w=>f('Space Grotesk',`space-grotesk/files/space-grotesk-latin-${w}-normal.woff2`,w)).join('');
const css=fonts+`*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;background:#0c0c12;color:#f8f8fa;font-family:Inter;padding:90px 84px;display:flex;flex-direction:column;overflow:hidden;background-image:radial-gradient(circle at 100% 0%,rgba(255,61,0,.22),transparent 55%)}
.top{display:flex;justify-content:space-between;font-size:30px;font-weight:600;color:#c8c8d0}
.top b{color:#ff3d00}
main{flex:1;display:flex;flex-direction:column;justify-content:center;gap:44px}
h1{font-family:'Space Grotesk';font-size:108px;line-height:1.06;font-weight:700;letter-spacing:-2px}
h2{font-family:'Space Grotesk';font-size:76px;line-height:1.12;font-weight:700}
em{font-style:normal;color:#ff3d00}
p{font-size:42px;line-height:1.45;color:#c8c8d0}
.card{background:#1a1a24;border:2px solid rgba(255,255,255,.1);border-radius:28px;padding:44px 48px}
.f{font-family:'Space Grotesk';font-weight:700;font-size:54px;line-height:1.4;color:#f8f8fa}
.g{color:#00d47b}.y{color:#ffb800}
.foot{font-size:30px;color:#8888a0;font-weight:600;display:flex;justify-content:space-between}`;
const slides=[
`<h1>Kitni class<br><em>bunk</em> kar<br>sakte ho?</h1><p>75% attendance target ka<br>2-minute maths. Guess nahi, calculate.</p><div class="card"><div class="f">Save this before<br>your next bunk.</div></div>`,
`<h2>Step 1:<br>Aaj tumhari attendance <em>kitni hai?</em></h2><div class="card"><div class="f">Attended ÷ Total × 100</div></div><div class="card"><p>Example: 45 classes hui,<br>30 attend ki</p><div class="f">30 ÷ 45 × 100 = <span class="y">66.7%</span></div></div>`,
`<h2>75% se <em>neeche</em> ho?</h2><p>Bina miss kiye itni aur classes chahiye:</p><div class="card"><div class="f">3 × Total − 4 × Attended</div></div><div class="card"><p>45 total, 30 attended</p><div class="f">135 − 120 = <span class="y">15 classes</span></div><p>Check: 45 ÷ 60 = 75%</p></div>`,
`<h2>75% se <em>upar</em> ho?</h2><p>Itni classes miss kar sakte ho:</p><div class="card"><div class="f">Attended ÷ 0.75 − Total</div><p>Decimal aaye toh chhota number lo</p></div><div class="card"><p>48 total, 40 attended</p><div class="f">53.33 − 48 = 5.33<br>= <span class="g">5 classes</span></div><p>6 miss ki toh 40 ÷ 54 = 74.1%</p></div>`,
`<h2>3 galtiyan<br><em>mat karna</em></h2><div class="card"><div class="f">1. Round up karna</div><p>5.33 matlab 5, 6 nahi.</p></div><div class="card"><div class="f">2. Total ko bhool jaana</div><p>Bunk ki hui class bhi total mein judti hai.</p></div><div class="card"><div class="f">3. Sabka rule same samajhna</div><p>Target % aur subject-wise ya overall, apne college se confirm karo.</p></div>`,
`<h2>Formula yaad nahi rakhna?</h2><p>Free <em>Attendance Calculator</em> (Bunk Meter) use karo. Apne numbers daalo, apna target % choose karo.</p><div class="card"><div class="f">studenttoolkit.online<br><span class="y">Tools → Attendance</span></div><p>Free. No sign-up.</p></div><p>Ise us dost ko bhejo jo har bunk se pehle tumse poochta hai.</p>`];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350},deviceScaleFactor:1});
for(let i=0;i<slides.length;i++){const html=`<!DOCTYPE html><meta charset="utf-8"><style>${css}</style><body><div class="top"><span><b>Student</b>Toolkit</span><span>${i+1}/${slides.length}</span></div><main>${slides[i]}</main><div class="foot"><span>@studenttoolkit</span><span>${i<slides.length-1?'Swipe →':'studenttoolkit.online'}</span></div>`;
await p.setContent(html);await p.evaluate(()=>document.fonts.ready);
const o=await p.evaluate(()=>{const m=document.querySelector('main');return [m.scrollHeight-m.clientHeight,document.body.scrollHeight,document.body.scrollWidth]});console.log(i+1,o);
await p.screenshot({path:`${D}/slide-${i+1}.jpg`,type:'jpeg',quality:92});}
fs.writeFileSync(`${D}/slides-source.js`,fs.readFileSync(__filename));await b.close()})();
