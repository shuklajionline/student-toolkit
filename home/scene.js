import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';

// Homepage scene: a student runs along a lit track towards the college names as the page scrolls.
// The names, texts and links live in index.html (.f cards); this file only reads them.
const $=i=>document.getElementById(i), FIRST=25, GAP=19, BASE=window.HOME_BASE??'/home/';
const stops=[...document.querySelectorAll('#facts .f')].map((el,i)=>({el,n:el.dataset.name.split('|'),z:FIRST+i*GAP}));
const END=stops.at(-1).z-8.5, q=new URLSearchParams(location.search).get('p'), dbg=q===null?null:+q;

try{
const small=innerWidth<760, cv=$('c');
const R=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.12;
const scene=new T.Scene(), NAVY=new T.Color('#010A28');scene.fog=new T.FogExp2(NAVY,.0165);
const cam=new T.PerspectiveCamera(42,1,.1,400);cam.layers.enable(1); // layer 1 (the names) is left out of the floor mirror

// sky: deep blue with drifting energy around the pyramid
const NOISE=`float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.55);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}`;
const sky=new T.Mesh(new T.SphereGeometry(300,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{t:{value:0}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d;uniform float t;${NOISE}void main(){vec3 v=normalize(d);float x=v.x/max(.2,-v.z),y=abs(v.y)/max(.2,-v.z);float f=step(0.,-v.z);
 vec3 c=mix(vec3(.0022,.0125,.055),vec3(.0004,.0014,.0065),smoothstep(0.,.42,y));c+=vec3(.004,.055,.30)*exp(-(x*x*4.2+y*y*15.))*.8*f;
 vec2 w=vec2(x*1.6+fb(vec2(x*2.,y*3.-t*.05))*1.1,y*2.4-t*.035);float r=fb(w*1.5);float a=1.-abs(2.*fb(w*1.25+r*1.7)-1.);float veil=smoothstep(.80,1.,a)*smoothstep(.05,.22,y)*(1.-smoothstep(.45,1.05,y))*smoothstep(.10,.55,abs(x))*f;
 c+=vec3(.004,.085,.52)*veil*.8+vec3(.16,.50,1.)*pow(veil,5.)*.8;vec2 sp=v.xy*170.+v.z*31.;float st=h(floor(sp));c+=vec3(.6,.8,1.)*step(.9965,st)*smoothstep(.5,.1,length(fract(sp)-.5))*smoothstep(.12,.4,y)*.9;gl_FragColor=vec4(c,1.);}`}));
scene.add(sky);

// studio light for the glossy parts
{const e=new T.Scene();e.background=new T.Color('#010616');const p=(c,k,w,h,x,y,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
p('#6CC0FF',9,3,9,-7,3,-4);p('#0A86FF',10,4,8,8,2,-2);p('#D8ECFF',7,7,2,0,8,2);p('#1F94FF',3,10,3,0,1,9);p('#9CD4FF',12,.7,10,4,2,7);
const g=new T.PMREMGenerator(R);scene.environment=g.fromScene(e,.03).texture;scene.environmentIntensity=.5;g.dispose()}
const key=new T.DirectionalLight('#E6F0FF',3.6),rimL=new T.DirectionalLight('#2E7BFF',4.2),rimR=new T.DirectionalLight('#7CC8FF',3.4);
const rig=new T.Group();rig.add(key,rimL,rimR,key.target,rimL.target,rimR.target);key.position.set(2.5,4,5);rimL.position.set(-4,2.6,-3.5);rimR.position.set(4,3.2,-4);scene.add(rig);

// floor: a dark mirror with lit lanes
const FS=`uniform vec3 color;uniform sampler2D tDiffuse;uniform vec3 P;uniform float hop,t,run;varying vec4 vUv;varying vec3 W;${NOISE}
float ln(float x,float w){float f=fwidth(x);return smoothstep(w+f,w,abs(x));}
void main(){vec3 E=cameraPosition;float d=distance(W,E);vec4 u=vUv;float rough=.006+.012*n(W.xz*3.);vec3 r=vec3(0.);for(int i=-2;i<=2;i++)for(int j=0;j<3;j++)r+=min(texture2DProj(tDiffuse,u+vec4(float(i)*rough*.55,float(j)*rough,0.,0.)*u.w).rgb,vec3(.8));r/=15.;
float fr=pow(1.-abs(normalize(E-W).y),3.);vec3 c=vec3(.004,.012,.040)+r*mix(.22,.80,fr);
float lane=1.6,x=W.x/lane,l=abs(fract(x)-.5)*lane;l=lane*.5-l;float in8=1.-smoothstep(6.39,6.41,abs(W.x));float line=ln(l,.018)*in8;float edge=ln(abs(W.x)-6.4,.045);
float near=exp(-d*.035);float pulse=pow(.5+.5*sin(W.z*.42+t*3.2+floor(x+.5)*1.7),14.);
c+=vec3(.05,.26,.95)*line*(.50+1.6*pulse)*(.35+near);c+=vec3(.18,.55,1.)*edge*(1.4+pulse);c+=vec3(.03,.16,.70)*exp(-abs(abs(W.x)-6.4)*2.6)*.22;
float bz=fwidth(W.z),bar=smoothstep(.05+bz,.05,abs(mod(-W.z+3.,19.)-9.5))*in8;c+=vec3(.12,.42,1.)*bar*.7;
vec2 q=(W.xz-P.xz)*vec2(2.7,1.7);c*=1.-exp(-dot(q,q)*2.)*(.80-hop);c+=vec3(.03,.18,.75)*exp(-dot(q,q)*.28)*.16;
float g=1.-exp(-pow(d*.0165,2.));float sx=(W.x-E.x)/max(1.,E.z-W.z);c=mix(c,vec3(.0022,.0125,.055)+vec3(.0032,.044,.24)*exp(-sx*sx*4.2),g*.95);gl_FragColor=vec4(c,1.);}`;
const floor=new Reflector(new T.PlaneGeometry(260,300),{textureWidth:small?512:1024,textureHeight:small?512:1024,clipBias:.002,multisample:0,shader:{name:'floor',uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},P:{value:new T.Vector3()},hop:{value:0},t:{value:0},run:{value:0}},vertexShader:'uniform mat4 textureMatrix;varying vec4 vUv;varying vec3 W;void main(){vUv=textureMatrix*vec4(position,1.);W=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:FS}});
floor.rotation.x=-Math.PI/2;scene.add(floor);const fu=floor.material.uniforms;

// the stepped pyramid at the end of the track
const gloss=new T.MeshPhysicalMaterial({color:'#0084FF',metalness:.70,roughness:.17,clearcoat:1,clearcoatRoughness:.08,envMapIntensity:2.1,emissive:'#0062D0',emissiveIntensity:.34});
const lit=new T.MeshBasicMaterial({color:new T.Color('#69BCFF').multiplyScalar(1.9)}),litSoft=new T.MeshBasicMaterial({color:new T.Color('#2F7DFF').multiplyScalar(1.25)});
const beam=(g,a,b,r,m)=>{const v=b.clone().sub(a),o=new T.Mesh(new T.CylinderGeometry(r,r,v.length(),6),m);o.position.copy(a).addScaledVector(v,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());g.add(o)};
function pyramid(){const g=new T.Group();g.plates=[];[[9,.95],[7.1,.95],[5.2,.95]].forEach(([w,h],i)=>{const p=new T.Group();p.add(new T.Mesh(new RoundedBoxGeometry(w,h,w,4,.16),gloss));const a=w/2-.10,y=h/2+.005;const c=[[-a,-a],[a,-a],[a,a],[-a,a]].map(([x,z])=>new T.Vector3(x,y,z));c.forEach((v,k)=>beam(p,v,c[(k+1)%4],.022,litSoft));p.position.y=.9+i*1.55;g.add(p);g.plates.push(p)});
 const top=new T.Group(),r=2.9,h=4.1,cone=new T.Mesh(new T.ConeGeometry(r,h,4,1).toNonIndexed(),gloss);cone.geometry.computeVertexNormals();cone.position.y=h/2;top.add(cone);const tip=new T.Vector3(0,h,0),b=[0,1,2,3].map(k=>new T.Vector3(Math.sin(k*Math.PI/2)*r,0,Math.cos(k*Math.PI/2)*r));b.forEach((v,k)=>{beam(top,v,tip,.028,lit);beam(top,v,b[(k+1)%4],.022,litSoft)});top.rotation.y=Math.PI/4;top.position.y=5.45;g.add(top);g.plates.push(top);return g}
const pyr=pyramid();scene.add(pyr);const halo=new T.PointLight('#3B9BFF',260,60,2);scene.add(halo);
// small floating copies beside the track
const mini=[];const mp=new T.OctahedronGeometry(1,0),slab=new RoundedBoxGeometry(1.6,.32,1.6,3,.09);for(let i=0;i<14;i++){const g=new T.Group(),s=i%2?1:-1;if(i%3===0){[0,1,2].forEach(k=>{const m=new T.Mesh(slab,gloss);m.scale.setScalar(1-k*.24);m.position.y=k*.52;g.add(m)})}else{g.add(new T.Mesh(mp,gloss));g.scale.set(.62,1.05,.62)}g.position.set(s*(9.2+(i*37%5)*.9),2.1+(i*53%7)*.42,-4-i*9.4);g.y0=g.position.y;scene.add(g);mini.push(g)}

// drifting dust, streaks when fast
const N=small?260:520,dp=new Float32Array(N*3);for(let i=0;i<N;i++){dp[i*3]=(Math.random()-.5)*30;dp[i*3+1]=.2+Math.random()*9;dp[i*3+2]=-Math.random()*60}
const dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(dp,3));const dm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{z:{value:0},t:{value:0},s:{value:600}},vertexShader:'uniform float z,t,s;varying float a;void main(){vec3 p=position;p.z=z+4.-mod(z-p.z+t*.25,60.);p.x+=sin(t*.4+position.y*3.)*.3;vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;a=smoothstep(1.5,6.,-m.z)*smoothstep(58.,30.,-m.z);gl_PointSize=clamp(s*.03/-m.z,1.,7.);}',fragmentShader:'varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.45,.75,1.,smoothstep(.5,0.,d)*a*.75);}'});
const dust=new T.Points(dg,dm);dust.frustumCulled=false;scene.add(dust);

// college names as solid lit letters
let tall=null;function names(){tall=innerWidth<innerHeight;for(const s of stops){if(s.g){scene.remove(s.g);s.g.traverse(o=>{o.geometry?.dispose()});s.tex.dispose()}
 const L=tall?s.n:[s.n.join(' ')],F='850 200px Anybody,"Arial Black",sans-serif',mk=(w,h)=>{const k=document.createElement('canvas');k.width=w;k.height=h;const x=k.getContext('2d');x.font=F;try{x.fontStretch='expanded'}catch{}x.textAlign='center';return[k,x]};
 let[,x]=mk(8,8);const w=Math.min(2048,Math.ceil(Math.max(...L.map(t=>x.measureText(t).width)))+48),h=L.length*186+50;let k;[k,x]=mk(w,h);x.fillStyle='#fff';L.forEach((t,i)=>x.fillText(t,w/2,176+i*186,w-24));
 s.tex=new T.CanvasTexture(k);s.tex.anisotropy=8;s.tex.colorSpace=T.SRGBColorSpace;const mx=tall?5.4:11.2,H=Math.min(tall?3.7:2.5,mx*h/w),W=H*w/h,geo=new T.PlaneGeometry(W,H),g=new T.Group(),D=16;
 for(let i=0;i<=D;i++){const f=i===D,e=i/D,m=new T.MeshBasicMaterial({map:s.tex,alphaTest:.5,alphaToCoverage:true,color:f?new T.Color(1.12,1.22,1.36):new T.Color(.015+.03*e,.10+.22*e,.55+.75*e)});const o=new T.Mesh(geo,m);o.position.z=i*.034;o.layers.set(1);g.add(o)}
 g.position.set(0,2.75+H/2,-s.z);s.H=H;s.g=g;scene.add(g)}}

// the student
const L=new GLTFLoader(),tl=new T.TextureLoader(),tx=async(f,c)=>{const t=await tl.loadAsync(f.startsWith('data:')?f:BASE+f);t.flipY=true;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(c)t.colorSpace=T.SRGBColorSpace;return t};
const [glb,bc,bn,hc,hn,oc]=await Promise.all([L.loadAsync(BASE+'student.glb'),tx('body_color.jpg',1),tx('body_normal.jpg'),tx('head_color.jpg',1),tx('head_normal.jpg'),tx('opacity.webp',1),document.fonts.load('850 200px Anybody','IIM').catch(()=>{})]);
const man=glb.scene,mats={body:new T.MeshStandardMaterial({map:bc,normalMap:bn,roughness:.72,envMapIntensity:.9}),head:new T.MeshPhysicalMaterial({map:hc,normalMap:hn,normalScale:new T.Vector2(1.7,1.7),roughness:.8,envMapIntensity:.35}),opacity:new T.MeshStandardMaterial({map:oc,transparent:true,alphaTest:.35,side:T.DoubleSide,roughness:.6})};
const bones={};man.traverse(o=>{if(o.isMesh){o.material=mats[o.material.name]||mats.body;o.frustumCulled=false}if(o.isBone)bones[o.name]=o});
const hero=new T.Group();hero.add(man);hero.rotation.y=Math.PI;scene.add(hero);
{// scale to metres whatever unit the file uses, then hang a backpack on the upper spine
 hero.rotation.y=0;hero.updateMatrixWorld(true);const hy=bones.Bip01_Head.getWorldPosition(new T.Vector3()).y;man.scale.multiplyScalar(1.587/hy);hero.updateMatrixWorld(true);
 const sp=bones.Bip01_Spine2.getWorldPosition(new T.Vector3()),cloth=new T.MeshStandardMaterial({color:'#101B33',roughness:.62}),trim=new T.MeshStandardMaterial({color:'#1B2C52',roughness:.5}),glow=new T.MeshBasicMaterial({color:new T.Color('#59B4FF').multiplyScalar(1.7)}),b=new T.Group();
 const soft=(w,h,d,r,m,x,y,z,bulge=0)=>{const g=new RoundedBoxGeometry(w,h,d,6,r),p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i)/w*2,Y=p.getY(i)/h*2;if(p.getZ(i)<0)p.setZ(i,p.getZ(i)-bulge*(1-X*X)*(1-Y*Y*.8));p.setX(i,p.getX(i)*(1-.10*Math.max(0,Y)))}g.computeVertexNormals();const o=new T.Mesh(g,m);o.position.set(x,y,z);b.add(o);return o};
 soft(.31,.46,.15,.06,cloth,0,0,-.075,.035);soft(.25,.21,.06,.028,trim,0,-.09,-.175,.018);soft(.27,.13,.05,.024,cloth,0,.13,-.15,.02);
 const st=(pts,r,m)=>{const o=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),40,r,8),m);b.add(o);return o};
 st([[-.11,.015,-.212],[0,.02,-.226],[.11,.015,-.212]],.0045,glow);st([[-.045,.235,-.05],[-.03,.275,-.05],[.03,.275,-.05],[.045,.235,-.05]],.009,trim);
 for(const s of[-1,1]){st([[s*.09,.20,-.02],[s*.105,.245,.06],[s*.115,.19,.175],[s*.125,.03,.215],[s*.15,-.12,.15],[s*.16,-.19,.0]],.017,trim);st([[s*.151,-.17,-.09],[s*.155,0,-.09],[s*.147,.15,-.09]],.0035,glow)}
 b.position.set(0,sp.y-.055,sp.z-.115);scene.add(b);b.updateMatrixWorld(true);bones.Bip01_Spine2.attach(b);hero.rotation.y=Math.PI}
const mix=new T.AnimationMixer(man),act={};for(const c of glb.animations){const a=act[c.name]=mix.clipAction(c);a.play();a.setEffectiveWeight(0)}
const CYC=2.357,cl=(x,a,b)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};

const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4}),comp=new EffectComposer(R,rt);comp.addPass(new RenderPass(scene,cam));const bloom=new UnrealBloomPass(new T.Vector2(4,4),.34,.5,1.0);comp.addPass(bloom);comp.addPass(new OutputPass());
let W=0,H=0,ratio=Math.min(devicePixelRatio||1,small?1.5:1.75);function size(){W=cv.clientWidth;H=cv.clientHeight;R.setPixelRatio(ratio);R.setSize(W,H,false);comp.setPixelRatio(ratio);comp.setSize(W,H);bloom.setSize(W*ratio/2,H*ratio/2);cam.aspect=W/H;dm.uniforms.s.value=H*ratio;if((innerWidth<innerHeight)!==tall)names()}
let cur=0,vel=0,runW=0,ph=0,last=0,shown=-2,slow=0,count=0;const tg=new T.Vector3();
function frame(now){if(dbg===null||count<6)requestAnimationFrame(frame);const raw=(now-last)/1000||.016,dt=Math.min(.05,raw);last=now;const box=$('run').getBoundingClientRect();if(box.bottom<0)return;if(cv.clientWidth!==W||cv.clientHeight!==H)size();
 // weak phones: draw fewer pixels rather than stutter
 if(count++>40&&raw<.2){slow+=raw>.03?1:-1;slow=Math.max(0,slow);if(slow>45&&ratio>.8){ratio=Math.max(.75,ratio*.8);slow=0;size()}}
 const pr=dbg??cl(-box.top/(box.height-innerHeight),0,1),goal=pr*END,old=cur;cur=dbg!==null?goal:cur+(goal-cur)*(1-Math.exp(-dt*4.5));const step=cur-old;vel+=(step/dt-vel)*(1-Math.exp(-dt*8));
 const want=dbg!==null?+(pr>0):cl(Math.abs(vel)/2.2,0,1);runW=dbg!==null?want:runW+(want-runW)*(1-Math.exp(-dt*8));ph=dbg!==null?cur/CYC+.12:ph+cl(step/CYC,-2.1*dt,2.1*dt);
 const t=dbg!==null?6:now/1000,f=((ph%1)+1)%1,sp=sm(6,13,Math.abs(vel))*.7;const set=(n,w,time)=>{const a=act[n];if(!a)return;a.setEffectiveWeight(w);a.time=time*a.getClip().duration};set('idle',1-runW,(t/11.67)%1);set('run',runW*(1-sp),f);set('sprint',runW*sp,f);mix.update(0);
 hero.position.z=-cur;man.rotation.x=0;
 const as=W/H,nar=cl((1.25-as)/.75,0,1),k=sm(0,9,cur),sway=Math.sin(cur*.075)*1.15*k*(1-nar);
 const near=stops.reduce((m,s)=>Math.max(m,sm(12,7,Math.abs(s.z-cur-6))),0);
 cam.position.set((1-k)*(-1.35*(1-nar))+k*(-1.0*(1-nar))+sway,1.42+.38*k+nar*(.35+.25*k),-cur+3.9+1.0*k+nar*(1.9+.3*k));
 tg.set((1-k)*(-1.35*(1-nar))+k*(-.55*(1-nar))+sway*.25,1.62+.75*k+nar*(1.75-1.95*k),-cur-7);cam.fov=(tall?52:41)+cl(Math.abs(vel)*.35,0,7);cam.updateProjectionMatrix();cam.lookAt(tg);
 rig.position.set(0,1,-cur);const pd=31-9*pr;pyr.position.set((1-k)*(3.1*(1-nar)),-.15,-cur-pd-(tall?9:4));pyr.rotation.y=Math.PI/4+.10+Math.sin(t*.25)*.08+pr*.9;pyr.plates.forEach((p,i)=>{p.position.y=(i<3?.9+i*1.55:5.45)+Math.sin(t*.9+i*.8)*.10});halo.position.set(pyr.position.x,7,pyr.position.z+9);
 mini.forEach((g,i)=>{g.position.y=g.y0+Math.sin(t*.8+i)*.18;g.rotation.y=t*.25+i});
 stops.forEach((s,i)=>{const d=s.z-cur,w=i?sm(20.5,17,d):1;s.g.visible=d>-3.4&&w>.01;s.g.scale.set(1,Math.max(.001,w),1);s.g.position.y=2.75+s.H/2;s.g.position.x=i?0:(1-k)*1.7*(1-nar)});
 sky.position.copy(cam.position);sky.material.uniforms.t.value=t;floor.position.set(0,0,-cur-110);fu.P.value.set(0,0,-cur);fu.hop.value=runW*.25;fu.t.value=t+cur*.2;dm.uniforms.z.value=-cur;dm.uniforms.t.value=t;
 comp.render();$('bar').style.transform=`scaleX(${pr})`;
 const i=cur<6?-1:stops.findIndex((s,i)=>cur<s.z-1||i===stops.length-1);if(i!==shown){shown=i;$('intro').classList.toggle('on',i<0);stops.forEach((s,j)=>s.el.classList.toggle('on',j===i));$('hint').style.visibility=i<0?'visible':'hidden'}
 if(!cv.classList.contains('on')){document.documentElement.classList.add('live3d');cv.classList.add('on');window.READY=1}}
size();requestAnimationFrame(frame);
}catch(e){console.error(e);document.documentElement.classList.add('flat');window.READY='flat'}
