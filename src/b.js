'use strict';
const $=id=>document.getElementById(id), rnd=(a,b)=>a+Math.random()*(b-a), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,t)=>a+(b-a)*t, PI=Math.PI;

/* ================= ÁUDIO: música e efeitos originais, sintetizados ================= */
const Snd={ctx:null,on:true,theme:null,step:0,next:0,
 init(){ if(this.ctx){this.ctx.resume();return;} const C=window.AudioContext||window.webkitAudioContext; if(!C)return;
  const c=this.ctx=new C(); this.master=c.createGain(); this.master.gain.value=this.on?.8:0; const comp=c.createDynamicsCompressor(); this.master.connect(comp); comp.connect(c.destination);
  this.mus=c.createGain(); this.mus.gain.value=.34; this.mus.connect(this.master);
  const d=c.createDelay(); d.delayTime.value=.23; const fb=c.createGain(); fb.gain.value=.25; const w=c.createGain(); w.gain.value=.22; this.echo=c.createGain(); this.echo.connect(d); d.connect(fb); fb.connect(d); d.connect(w); w.connect(this.mus);
  const b=c.createBuffer(1,c.sampleRate*.5,c.sampleRate), x=b.getChannelData(0); for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1; this.noiseBuf=b;
  this.next=c.currentTime+.1; setInterval(()=>this.tick(),40); },
 tone(f,t,dur,type,vol,dest,slide){ const c=this.ctx,o=c.createOscillator(),g=c.createGain(); o.type=type; o.frequency.setValueAtTime(f,t); if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+dur);
  g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(vol,t+.012); g.gain.exponentialRampToValueAtTime(.0001,t+dur); o.connect(g); g.connect(dest||this.master); o.start(t); o.stop(t+dur+.03); },
 noise(t,dur,freq,vol,type,dest){ const c=this.ctx,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(); s.buffer=this.noiseBuf; f.type=type||'bandpass'; f.frequency.value=freq; g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.0001,t+dur); s.connect(f); f.connect(g); g.connect(dest||this.master); s.start(t); s.stop(t+dur+.02); },
 play(name){ if(this.theme!==name){this.theme=name;this.step=0;} },
 tick(){ const th=THEMES[this.theme]; if(!th||!this.ctx)return; const spb=60/th.bpm/2;
  if(this.next<this.ctx.currentTime)this.next=this.ctx.currentTime+.05;
  while(this.next<this.ctx.currentTime+.18){ const i=this.step, t=this.next, bar=Math.floor(i/8)%th.bass.length, s=i%8, m=th.mel[i%th.mel.length], hz=n=>440*Math.pow(2,(n-69)/12), root=th.bass[bar];
   if(m){ this.tone(hz(m),t,spb*1.7,th.lead,.2,this.mus); this.tone(hz(m),t,spb*1.2,th.lead,.12,this.echo); }
   if(s%th.bassEvery===0) this.tone(hz(root),t,spb*1.6,'triangle',.45,this.mus);
   if(s===0) [12,th.minor[bar]?15:16,19].forEach(iv=>this.tone(hz(root+iv),t,spb*7.5,'sine',.09,this.mus));
   if(th.drums){ if(s===0||s===4||(th.drums>1&&s===3)) this.tone(130,t,.16,'sine',.55,this.mus,42); if(s===2||s===6) this.noise(t,.11,1900,.22,'bandpass',this.mus); if(th.drums>1||s%2) this.noise(t,.035,7000,.1,'highpass',this.mus); }
   this.step++; this.next+=spb; } },
 fx(n){ if(!this.ctx||!this.on)return; const t=this.ctx.currentTime, T=(f,d,ty,v,sl,dt)=>this.tone(f,t+(dt||0),d,ty,v,null,sl), N=(d,f,v,ty)=>this.noise(t,d,f,v,ty);
  if(n==='swing')N(.12,900,.16); else if(n==='hit'){N(.1,700,.7,'lowpass');T(170,.12,'square',.22,60);} else if(n==='bag'){T(95,.22,'sine',.8,45);N(.09,500,.5,'lowpass');}
  else if(n==='jump')T(280,.17,'square',.1,620); else if(n==='land')N(.09,240,.45,'lowpass'); else if(n==='step')N(.045,rnd(300,500),.13,'lowpass'); else if(n==='dodge')N(.25,600,.25);
  else if(n==='hurt'){T(420,.25,'sawtooth',.18,130);} else if(n==='power')[523,659,784,1047,1319].forEach((f,i)=>T(f,.22,'square',.12,0,i*.06));
  else if(n==='level')[392,523,659,784,659,1047].forEach((f,i)=>T(f,.3,'triangle',.28,0,i*.1)); else if(n==='good'){T(880,.1,'triangle',.25);T(1320,.16,'triangle',.22,0,.07);}
  else if(n==='bad')T(190,.22,'square',.13,110); else if(n==='talk')T(rnd(500,800),.05,'square',.07); else if(n==='blast'){T(700,.4,'sawtooth',.18,90);N(.3,1200,.3);} else if(n==='gate'){T(70,1.2,'sawtooth',.3,140);[523,784,1047].forEach((f,i)=>T(f,.6,'triangle',.2,0,.5+i*.15));}
 }
};
const THEMES={
 triste:{bpm:68,lead:'sine',bass:[45,41,48,43],minor:[1,0,0,0],bassEvery:8,drums:0,mel:[76,0,0,72,0,0,74,0, 72,0,0,69,0,0,0,0, 67,0,0,72,0,0,76,0, 74,0,0,0,71,0,0,0]},
 escola:{bpm:104,lead:'triangle',bass:[48,43,45,41],minor:[0,0,1,0],bassEvery:4,drums:1,mel:[72,0,76,79,0,76,74,0, 71,0,74,79,0,74,71,0, 72,0,76,81,79,0,76,0, 77,0,76,74,0,72,74,0]},
 telhados:{bpm:128,lead:'square',bass:[45,45,41,43],minor:[1,1,0,0],bassEvery:2,drums:1,mel:[69,0,72,0,76,74,72,0, 69,72,0,74,0,72,69,0, 65,0,69,72,0,77,76,0, 67,0,71,74,0,79,76,74]},
 templo:{bpm:88,lead:'triangle',bass:[38,46,41,48],minor:[1,0,0,0],bassEvery:4,drums:1,mel:[74,0,0,77,81,0,0,0, 82,0,81,0,77,0,0,0, 81,0,0,84,86,0,84,0, 79,0,0,0,76,0,79,0]},
 batalha:{bpm:150,lead:'square',bass:[40,40,48,47],minor:[1,1,0,0],bassEvery:1,drums:2,mel:[64,0,67,71,0,70,71,0, 76,0,74,71,0,67,0,0, 72,0,76,79,0,76,72,0, 71,0,75,78,0,81,78,75]},
 treino:{bpm:118,lead:'sawtooth',bass:[43,48,45,50],minor:[0,0,1,0],bassEvery:2,drums:1,mel:[67,0,0,71,74,0,71,0, 72,0,76,0,79,0,0,0, 69,0,72,0,76,0,74,72, 74,0,0,78,81,0,0,0]}
};

/* ================= CENA ================= */
const renderer=new THREE.WebGLRenderer({antialias:true}); renderer.setPixelRatio(Math.min(devicePixelRatio,1.75)); renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap; document.body.prepend(renderer.domElement);
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x8fd0ff); scene.fog=new THREE.Fog(0xaadcff,45,190);
const cam=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,300);
addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();});
scene.add(new THREE.HemisphereLight(0xdcefff,0x6a5a48,.55));
const sun=new THREE.DirectionalLight(0xfff0d0,.62); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); Object.assign(sun.shadow.camera,{left:-18,right:18,top:18,bottom:-18,near:1,far:70}); sun.shadow.bias=-.0008; scene.add(sun,sun.target);
const fill=new THREE.DirectionalLight(0xffe6d6,.2); cam.add(fill); fill.position.set(.3,.5,1); fill.target.position.set(0,0,-4); cam.add(fill.target); scene.add(cam);
const MAT={}, mat=c=>MAT[c]||(MAT[c]=new THREE.MeshLambertMaterial({color:c}));
const BOX=new THREE.BoxGeometry(1,1,1);
function box(w,h,d,c,x,y,z,par,shadow=true){const m=new THREE.Mesh(BOX,mat(c));m.scale.set(w,h,d);m.position.set(x,y,z);m.castShadow=shadow;m.receiveShadow=true;(par||scene).add(m);return m;}
const solids=[];
function solid(x,z,w,d,h,c,o={}){const y0=o.y0||0;let m=null;if(c!==null){m=box(w,h,d,c,x,y0+h/2,z);if(o.cap!==undefined)box(w+.15,.12,d+.15,o.cap,x,y0+h+.02,z);}
 const s={x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,y0,y1:y0+h,noClimb:o.noClimb,mesh:m,off:false};solids.push(s);return s;}

/* chão e regiões — vila medieval (peças: KayKit Medieval Hexagon Pack, CC0) */
const scTex=new THREE.TextureLoader().load(window.SC.tex);scTex.flipY=false;
const scMat=new THREE.MeshLambertMaterial({map:scTex,emissive:0xffffff,emissiveMap:scTex,emissiveIntensity:.08}),SG={};
function scGeo(n){if(SG[n])return SG[n];const d=window.SC.m[n],raw=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(new Int16Array(raw(d.p)),v=>v/32767*d.m),3));g.setAttribute('normal',new THREE.BufferAttribute(Float32Array.from(new Int8Array(raw(d.n)),v=>v/127),3));
 g.setAttribute('uv',new THREE.BufferAttribute(Float32Array.from(new Uint16Array(raw(d.u)),v=>v/65535),2));g.setIndex(new THREE.BufferAttribute(new Uint16Array(raw(d.i)),1));g.computeBoundingBox();return SG[n]=g;}
function prop(n,x,y,z,s,ry=0,shadow=true){const m=new THREE.Mesh(scGeo(n),scMat);const k=Array.isArray(s)?s:[s,s,s];m.scale.set(...k);m.position.set(x,y,z);m.rotation.y=ry;m.castShadow=shadow;m.receiveShadow=true;scene.add(m);return m;}
/* encaixa a peça exatamente num bloco de colisão (topo plano) */
function fit(n,x,y,z,w,h,d){const b=scGeo(n).boundingBox;return prop(n,x-(b.min.x+b.max.x)/2*w/(b.max.x-b.min.x),y-b.min.y*h/(b.max.y-b.min.y),z-(b.min.z+b.max.z)/2*d/(b.max.z-b.min.z),[w/(b.max.x-b.min.x),h/(b.max.y-b.min.y),d/(b.max.z-b.min.z)]);}
/* construção de telhado inclinado, não escalável */
function house(n,x,z,s,ry=0,col=true){prop(n,x,0,z,s,ry);if(!col)return;const b=scGeo(n).boundingBox,q=Math.abs(Math.sin(ry))>.7;let w=(b.max.x-b.min.x)*s,d=(b.max.z-b.min.z)*s;if(q)[w,d]=[d,w];
 const so=solid(x,z,w*.9,d*.9,(b.max.y-b.min.y)*s,null,{noClimb:true});so.cam=so.y1;}
let seed=7;const sr=(a,b)=>{seed=(seed*16807)%2147483647;return a+(seed/2147483647)*(b-a);};
box(48,1,40,0x7cb648,0,-.5,0,null,false); box(48,1,60,0xa8946f,0,-.5,-50,null,false); box(48,1,54,0x69a449,0,-.5,-107,null,false);
box(400,1,400,0x7aae55,0,-.56,-60,null,false);
box(14,.04,16,0xc4a066,0,.01,1,null,false);box(5,.04,20,0xc4a066,0,.014,-11,null,false);box(5,.04,40,0xc4a066,0,.014,-100,null,false);
{ /* calçamento de pedras e tufos de capim */
 const inst=(geo,color,n,f)=>{const m=new THREE.InstancedMesh(geo,mat(color),n),d=new THREE.Object3D();for(let i=0;i<n;i++){f(d,i);d.updateMatrix();m.setMatrixAt(i,d.matrix);}m.receiveShadow=true;scene.add(m);};
 for(const c of[0xbca985,0x948064])inst(new THREE.CylinderGeometry(.5,.55,.05,7),c,220,d=>{d.position.set(sr(-22,22),.005,sr(-79,-21));d.scale.set(sr(.4,1.1),1,sr(.4,1.1));d.rotation.y=sr(0,6);});
 inst(new THREE.ConeGeometry(.09,.28,4),0x6fb045,500,d=>{let x=sr(-22,22),z=sr(-132,19);if(z<-20&&z>-80)x=(x<0?-1:1)*sr(19.5,22.6);else if(Math.abs(x)<7)x+=x<0?-7:7;d.position.set(x,.11,z);d.scale.setScalar(sr(.6,1.3));d.rotation.y=sr(0,6);});
 for(let i=0;i<70;i++){const x=sr(-22,22),z=sr(-132,-84);prop(i%2?'rock_single_A':'rock_single_C',x<0?x-1:x+1,0,z,sr(.8,1.8),sr(0,6),false);}}
/* muralhas */
for(const x of[-23.5,23.5]){for(let z=-133.6+2.4;z<20.5;z+=4.8)prop('wall_straight',x,0,z,[2.4,2.3,1.2],PI/2);solid(x,-57,1,154,30,null,{noClimb:true}).cam=2.5;}
for(const z of[20.5,-134]){for(let x=-21.6;x<23;x+=4.8)prop('wall_straight',x,0,z,[2.4,2.3,1.2]);solid(0,z,48,1,30,null,{noClimb:true}).cam=2.5;}
function tree(x,z,s=1){const so=solid(x,z,.5*s,.5*s,2*s,null,{noClimb:true});so.cam=3.6*s;prop((x+z)&1?'tree_single_A':'tree_single_B',x,0,z,3*s,sr(0,6));}
/* ESCOLA DA VILA */
house('building_church_blue',-17,11,6,PI/2);house('building_home_A_blue',-18.5,2,4.2,PI/2);
house('building_well_blue',19.5,6,3.4);house('tent',20,-16,5,-.8);
prop('flag_blue',-12,0,7,6);prop('flag_blue',-12,0,15,6);prop('weaponrack',20,0,-9,4.5,-PI/2);prop('target',20.5,0,-12.5,4.5,-PI/2);prop('wheelbarrow',-20,0,17,3.6,.7);
for(const[x,z]of[[21,0],[21,1.2],[-21,-16],[-20,-16.6]]){fit('barrel',x,0,z,.9,.95,.9);solid(x,z,.9,.9,.95,null);}
prop('sack',-19.5,0,16,6,.4);prop('sack',-18.6,0,17.2,6,2);
for(const[x,z]of[[19,16],[19,-3],[-20,-15],[8,17],[-8,17]])tree(x,z);
for(const[x,z]of[[-9,-13],[9,9]]){solid(x,z,2.4,.9,.55,null);const g=new THREE.CylinderGeometry(.3,.3,2.4,10);for(const dz of[-.18,.18]){const m=new THREE.Mesh(g,mat(0x9a6438));m.rotation.z=PI/2;m.position.set(x,.27,z+dz);m.castShadow=true;scene.add(m);}box(2.2,.12,.8,0xc58d55,x,.5,z);}
const crate=(x,z,w,d,h)=>{fit('crate_A_big',x,0,z,w,h,d);solid(x,z,w,d,h,null);};
crate(-18,-6,3,3,1.1);crate(-19.5,-9,2.5,2.5,2.2);
box(9,.08,6,0xb98a58,13,.04,-10,null,false);
for(const x of[-13.5,13.5]){for(let i=0;i<4;i++)prop('wall_straight',x-7.275+i*4.85,0,-20,[2.425,2.75,1]);solid(x,-20,19.4,.8,3,null,{noClimb:true});}
/* VILA ALTA: sobrados de enxaimel com terraço (parkour) */
const WALL=[0xf3e2bd,0xeed7a8,0xf6e9cf],LIP=[0xc4503a,0x3f79b8,0x5f9a52,0xd9962f];let bi=0;
const B=(x,z,w,d,h)=>{const lip=LIP[bi%4],wc=WALL[bi++%3],wood=0x7a4f30;solid(x,z,w,d,h,null);
 box(w,h-.45,d,wc,x,.45+(h-.45)/2,z);box(w+.1,.45,d+.1,0x9a9389,x,.225,z);box(w,.06,d,0xb98a58,x,h-.02,z);
 for(const sx of[-1,1])for(const sz of[-1,1])box(.26,h,.26,wood,x+sx*(w/2-.09),h/2,z+sz*(d/2-.09));
 for(const s of[-1,1]){box(w+.12,.18,.1,wood,x,h-.14,z+s*(d/2+.02));box(.1,.18,d+.12,wood,x+s*(w/2+.02),h-.14,z);
  box(w+.18,.1,.22,lip,x,h+.04,z+s*(d/2));box(.22,.1,d+.18,lip,x+s*(w/2),h+.04,z);
  if(h>2.8){box(w+.1,.14,.08,wood,x,h*.52,z+s*(d/2+.01));box(.08,.14,d+.1,wood,x+s*(w/2+.01),h*.52,z);}}
 const nx=Math.max(2,Math.floor(w/2.4)),wy=h>2.8?[h*.26+.2,h*.73]:[h*.55];
 for(const s of[-1,1])for(let i=0;i<nx;i++)for(const y of wy){const px=x-w/2+(i+.5)*w/nx;if(s>0&&i===0&&y===wy[0])continue;box(.82,.82,.07,wood,px,y,z+s*(d/2+.02),null,false);box(.64,.64,.09,0x8fd0e8,px,y,z+s*(d/2+.025),null,false);box(.07,.64,.11,wood,px,y,z+s*(d/2+.03),null,false);}
 for(const s of[-1,1])for(let pz=z-d/2+1.4;pz<z+d/2-1;pz+=2.4)for(const y of wy){box(.07,.82,.82,wood,x+s*(w/2+.02),y,pz,null,false);box(.09,.64,.64,0x8fd0e8,x+s*(w/2+.025),y,pz,null,false);}
 box(.95,1.5,.1,0x8a5530,x-w/2+w/nx/2,.75,z+d/2+.05);box(.1,.1,.06,0xffc53d,x-w/2+w/nx/2+.3,.75,z+d/2+.12);};
B(-12,-30,9,8,2.6); B(2,-36,7,7,4); B(14,-34,8,9,3); B(15,-52,7,9,5.2);
B(-14,-48,8,10,4.4); B(-2,-58,8,7,2.4); B(10,-68,10,7,3.4); B(-15,-68,9,8,3.2);
for(const[x,z,h]of[[-6,-27,1],[8,-31,1.3],[14,-43,1.5],[-8,-52,1.2],[4,-62,1],[-7,-66,1.3]])crate(x,z,1.8,1.8,h);
crate(-6,-38,3.4,.7,.7);crate(7,-48,3.4,.7,.7);
house('building_market_yellow',-20,-58,2.4,PI/2);prop('flag_red',5,0,-22,6);prop('flag_red',-5,0,-22,6);
{const deco=['building_home_A_blue','building_home_B_red','building_tavern_red','building_blacksmith_green','building_windmill_green','building_home_A_blue','building_tower_A_red'];
 let i=0;for(const sx of[-1,1])for(let z=-24;z>-80;z-=9)house(deco[i++%deco.length],sx*28.5,z,5.5,-sx*PI/2,false);
 for(let x=-18;x<=18;x+=9)house(deco[i++%deco.length],x,26,5,PI,false);}
for(const x of[-13.5,13.5]){for(let i=0;i<4;i++)prop('wall_straight',x-7.275+i*4.85,0,-80,[2.425,3.1,1.25]);solid(x,-80,19.4,1,3.4,null,{noClimb:true});}
/* MONTANHA DO TEMPLO */
for(const[x,z,h]of[[-12,-90,.9],[-15,-95,1.8],[13,-92,1],[17,-98,2.2],[12,-104,3.2]]){solid(x,z,4,4,h,null);box(4,h,4,0x9c9488,x,h/2,z);box(4.14,.16,4.14,0x7fbe55,x,h-.05,z);
 for(const s of[-1,1])for(let y=.45;y<h;y+=.6){box(1.2,.34,.08,0xb5ada0,x+sr(-1.2,1.2),y,z+s*2,null,false);box(.08,.34,1.2,0x857d72,x+s*2,y,z+sr(-1.2,1.2),null,false);}}
solid(0,-121,22,16,.45,0xb9b2a6,{cap:0xd6d0c4}); solid(0,-122,18,12,.9,0xb9b2a6,{cap:0xd6d0c4});
{const g=new THREE.CylinderGeometry(.42,.48,5,12);for(const x of[-7.5,7.5])for(const z of[-117.5,-127]){solid(x,z,.8,.8,5,null,{y0:.9,noClimb:true}).cam=6;const m=new THREE.Mesh(g,mat(0xe2dccd));m.position.set(x,3.4,z);m.castShadow=true;scene.add(m);box(1.1,.3,1.1,0xc7a64f,x,6,z);prop('flag_red',x,6.1,z,6,PI/2);}}
house('building_castle_blue',0,-143,6.5,0,false);house('building_tower_A_red',-19,-130,4.2,0,true);house('building_tower_A_red',19,-130,4.2,0,true);
for(const[x,z]of[[-18,-86],[18,-86],[-19,-112],[19,-114],[-20,-124],[20,-122]])tree(x,z,1.5);
for(const[x,z]of[[-31,-90],[32,-86],[-30,-106],[31,-112],[-33,-124],[30,-130],[-29,8],[30,4],[-31,-8],[33,-14]])prop('trees_A_medium',x,0,z,5,sr(0,6),false);
for(const[x,z,s,n]of[[-52,-55,13,1],[54,-95,17,0],[-48,-140,19,1],[24,-178,22,0],[58,-20,11,1],[-60,10,14,0],[-22,-182,18,1]])prop(n?'mountain_A_grass_trees':'mountain_C_grass',x,-.3,z,s,sr(0,6),false);
for(const[x,y,z,s]of[[-30,24,-40,3],[25,30,-90,4],[-10,34,-150,5],[40,22,10,2.5],[-45,28,-110,3.5]])prop('cloud_big',x,y,z,s,sr(0,6),false);
{const groups=new Map();for(const m of[...scene.children]){if(!m.isMesh||m.isInstancedMesh)continue;m.updateMatrix();const key=m.material.uuid+'|'+Math.floor(m.position.z/35)+'|'+m.castShadow;(groups.get(key)||groups.set(key,[]).get(key)).push(m);}
 for(const list of groups.values()){if(list.length<2)continue;const P=[],N=[],U=[];for(const m of list){const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();g.applyMatrix4(m.matrix);for(const x of g.attributes.position.array)P.push(x);for(const x of g.attributes.normal.array)N.push(x);if(g.attributes.uv)for(const x of g.attributes.uv.array)U.push(x);scene.remove(m);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));
  const m=new THREE.Mesh(g,list[0].material);m.castShadow=list[0].castShadow;m.receiveShadow=true;scene.add(m);}}
/* portões de madeira entre as regiões */
function gate(z,c){const g=new THREE.Group();scene.add(g);for(let i=-3.4;i<=3.4;i+=.68)box(.62,3,.24,c,i,1.5,z,g);for(const y of[.6,2.4])box(7.4,.2,.34,0x4a4d5c,0,y,z,g);
 for(const s of[-1,1])house('building_tower_A_red',s*5.2,z,2.6,0,true);const so=solid(0,z,7.6,.6,30,null,{noClimb:true});so.cam=3;return{g,s:so,open:false,t:0};}
const gates=[gate(-20,0x9a6438),gate(-80,0x7d4a2e)];


/* ===== low-poly: volumes facetados "esticados" entre anéis ===== */
function loft(sec,rings){const P3=[],n=sec.length,v=(j,k)=>{const[y,sx,sz]=rings[k],q=sec[j%n];return[q[0]*sx,y,q[1]*sz];},tri=(a,b,c)=>P3.push(...a,...b,...c);
 for(let k=0;k<rings.length-1;k++)for(let j=0;j<n;j++){tri(v(j,k),v(j+1,k),v(j+1,k+1));tri(v(j,k),v(j+1,k+1),v(j,k+1));}
 const top=rings.length-1,c0=[0,rings[0][0],0],c1=[0,rings[top][0],0];for(let j=0;j<n;j++){tri(c1,v(j,top),v(j+1,top));tri(c0,v(j+1,0),v(j,0));}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P3,3));g.computeVertexNormals();return g;}
const poly=(n,off=0)=>Array.from({length:n},(_,i)=>{const t=i/n*PI*2+off;return[Math.sin(t)*.5,Math.cos(t)*.5];});
const HEADSEC=[[-.33,.5],[.33,.5],[.5,.22],[.5,-.24],[.28,-.5],[-.28,-.5],[-.5,-.24],[-.5,.22]];
const GEO={
 head:loft(HEADSEC,[[.05,.27,.32],[.11,.44,.426],[.21,.53,.426],[.4,.54,.426],[.49,.48,.39],[.52,.3,.26]]),
 hair:loft(poly(9),[[.43,.6,.47],[.53,.6,.52],[.6,.45,.42],[.65,.18,.18]]),
 nape:loft(poly(7),[[.15,.34,.1],[.28,.54,.17],[.46,.58,.2]]),
 chest:loft(poly(8,PI/8),[[-.5,.8,.9],[-.1,.94,1.02],[.25,1.16,1.12],[.42,1.1,1],[.52,.66,.7]]),
 hips:loft(poly(8,PI/8),[[-.6,.66,.8],[-.1,1.06,1.08],[.55,.96,.96]]),
 limb:loft(poly(7),[[-.52,.82,.82],[-.12,1.02,1.02],[.2,1.2,1.2],[.52,1.02,1.02]]),
 ball:new THREE.IcosahedronGeometry(.5,0).toNonIndexed(),
 shoe:loft([[-.3,.5],[.3,.5],[.5,.2],[.45,-.45],[-.45,-.45],[-.5,.2]],[[-.6,1,1],[0,1.04,1.02],[.6,.82,.74]]),
 cone:new THREE.ConeGeometry(.5,1,4).toNonIndexed(),
 disc:new THREE.CircleGeometry(.5,10)};
GEO.ball.computeVertexNormals();GEO.cone.computeVertexNormals();
function part(g,c,par,w=1,h=1,d=1,x=0,y=0,z=0){const m=new THREE.Mesh(g,mat(c));m.scale.set(w,h,d);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=g!==GEO.disc;par.add(m);return m;}

/* ===== CHIBI: cabeça grande, formas macias, olhos enormes ===== */
const CG={ball:new THREE.SphereGeometry(.5,22,16),limb:new THREE.CylinderGeometry(.5,.46,1,14,1,true),
 body:new THREE.LatheGeometry([[0,-.52],[.4,-.52],[.56,-.34],[.55,-.05],[.47,.24],[.34,.45],[.16,.54],[0,.55]].map(p=>new THREE.Vector2(...p)),20),
 capTop:new THREE.SphereGeometry(.5,28,12,0,PI*2,0,PI*.3),capBack:new THREE.SphereGeometry(.5,28,18,PI*.93,PI*1.14,0,PI*.7),
 lock:new THREE.ConeGeometry(.5,1,10),ahoge:new THREE.TorusGeometry(.085,.017,8,16,PI*1.15),band:new THREE.CylinderGeometry(.5,.5,1,32,1,true)};
const BAND=new THREE.MeshLambertMaterial({color:0xe0362c,side:THREE.DoubleSide});
function makeChibi(o){
 const root=new THREE.Group(),body=new THREE.Group(),pivot=new THREE.Group(),hips=new THREE.Group(),torso=new THREE.Group(),head=new THREE.Group();
 root.add(body);body.add(pivot);pivot.add(hips);hips.add(torso);torso.add(head);
 const r={root,body,pivot,hips,torso,head,limbs:[],pose:zero(),chibi:true,L:{th:.2,sh:.18,ft:.09,ua:.17,fa:.17},sx:.2,sy:.31,spread:.24,chestBase:[.36,.38,.3]};
 const E=(c,par,w,h,d,x=0,y=0,z=0,g=CG.ball)=>part(g,c,par,w,h,d,x,y,z);
 E(o.pants,hips,.31,.2,.27,0,.01,0);r.chest=E(o.shirt,torso,.36,.38,.3,0,.2,0,CG.body);r.belt=E(0x2b2f45,torso,.355,.05,.3,0,.055,0);
 E(0xffffff,torso,.17,.07,.14,0,.37,.04);
 head.position.y=.37;
 /* rosto: bochechas cheias e queixo pequeno */
 E(o.skin,head,.8,.7,.72,0,.35,0);E(o.skin,head,.6,.42,.6,0,.23,.02);
 for(const s of[-1,1]){E(o.skin,head,.1,.14,.09,s*.395,.28,-.02);E(0xe79b84,head,.03,.06,.03,s*.43,.28,0);}
 E(o.hair,head,.86,.76,.79,0,.38,-.012,CG.capTop);E(o.hair,head,.85,.76,.79,0,.36,-.02,CG.capBack);
 for(const[x,y,z,w,h,rz,rx]of[[-.29,.55,.23,.15,.24,-.55,2.75],[-.17,.58,.31,.19,.25,-.35,2.6],[-.01,.6,.33,.2,.22,-.12,2.55],[.14,.59,.31,.18,.23,.45,2.6],[.27,.55,.24,.14,.22,.65,2.75],[-.37,.32,.07,.13,.3,-.12,PI],[.37,.32,.07,.13,.3,.12,PI],[-.2,.18,-.27,.2,.26,-.35,PI+.3],[0,.15,-.32,.21,.25,0,PI+.35],[.2,.18,-.27,.2,.26,.35,PI+.3],[.24,.68,-.12,.2,.2,-.8,-.4],[-.24,.67,-.14,.2,.2,.8,-.4]]){const m=E(o.hair,head,w,h,w*.6,x,y,z,CG.lock);m.rotation.set(rx,0,rz);}
 r.tuft=E(o.hair,head,1,1,1,.02,.82,0,CG.ahoge);r.tuft.rotation.z=-.3;
 r.eyes=[];r.brows=[];
 const bh=new THREE.Group();bh.position.set(0,.05,.142);head.add(bh);
 for(const s of[-1,1]){const e=new THREE.Group();e.position.set(s*.158,.305,.33);e.rotation.set(0,s*.38,0);head.add(e);
  E(0x2a1a14,e,.175,.215,.05,0,.008,-.006);E(0xffffff,e,.155,.195,.055,0,-.002,0);E(o.iris,e,.125,.165,.04,-s*.008,-.012,.018);E(0x120c10,e,.078,.11,.03,-s*.008,-.008,.031);
  const g=new THREE.MeshBasicMaterial({color:0xffffff});for(const[x,y,k]of[[.028,.035,.052],[-.028,-.042,.026]]){const m=new THREE.Mesh(CG.ball,g);m.scale.set(k,k,.015);m.position.set(x,y,.048);e.add(m);}
  r.eyes.push(e);const br=E(o.hair,bh,.12,.022,.02,s*.15,.39,.222);br.scale.set(.12,.026,.025);r.brows.push(br);
  E(0xf58f8a,head,.11,.06,.025,s*.245,.19,.281).rotation.y=s*.72;}
 E(o.skin,head,.045,.035,.04,0,.215,.358);
 const mh=new THREE.Group();mh.position.set(0,.028,.127);head.add(mh);r.mouth=E(0x8a2f35,mh,.09,.025,.012,0,.12,.214);r.smile=new THREE.Mesh(new THREE.CircleGeometry(.5,20,PI,PI),mat(0x8a2f35));r.smile.scale.set(.13,.13,1);r.smile.position.set(0,.173,.359);r.smile.visible=false;head.add(r.smile);
 const th=new THREE.Group();th.position.set(.04,.03,.11);head.add(th);r.tear=E(0x8fd8ff,th,.045,.085,.03,.19,.18,.23);r.tear.visible=false;
 r.band=new THREE.Mesh(CG.band,BAND);r.band.scale.set(.875,.065,.805);r.band.position.set(0,.53,-.012);head.add(r.band);
 r.tail=new THREE.Group();r.tail.position.set(.1,.51,-.42);head.add(r.tail);for(const k of[-1,1]){const m=new THREE.Mesh(BOX,BAND);m.scale.set(.07,.035,.26);m.position.set(k*.05,0,-.1);m.rotation.y=k*.35;r.tail.add(m);}
 r.band.visible=r.tail.visible=false;
 function limb(par,x,y,l1,l2,w,c1,c2,end,endC){const a=new THREE.Group(),b=new THREE.Group();a.position.set(x,y,0);par.add(a);a.add(b);b.position.y=-l1;
  const m1=E(c1,a,w,l1,w,0,-l1/2,0,CG.limb),m2=E(c2,b,w*.92,l2,w*.92,0,-l2/2,0,CG.limb),balls=[[E(c1,a,w,w,w),w],[E(c2,b,w*.96,w*.96,w*.96),w*.96]];
  const e=end==='hand'?E(endC,b,w*1.4,w*1.4,w*1.3,0,-l2-.015,0):E(endC,b,w*1.35,.14,w*2,0,-l2-.025,.05);
  r.limbs.push({m:[m1,m2],w:[w,w*.92],balls,e});return[a,b,e];}
 [r.ls,r.le,r.lh]=limb(torso,r.sx,r.sy,r.L.ua,r.L.fa,.115,o.shirt,o.skin,'hand',o.skin);
 [r.rs,r.re,r.rhd]=limb(torso,-r.sx,r.sy,r.L.ua,r.L.fa,.115,o.shirt,o.skin,'hand',o.skin);
 [r.lhp,r.lkn]=limb(hips,.095,-.01,r.L.th,r.L.sh,.15,o.pants,o.pants,'foot',o.shoe);
 [r.rhp,r.rkn]=limb(hips,-.095,-.01,r.L.th,r.L.sh,.15,o.pants,o.pants,'foot',o.shoe);
 r.pack=new THREE.Group();torso.add(r.pack);E(0x2f7d6b,r.pack,.34,.33,.2,0,.19,-.2);E(0x255f52,r.pack,.22,.14,.08,0,.13,-.3);E(0xffd23f,r.pack,.075,.075,.03,.07,.25,-.3);
 scene.add(root);return r;
}

/* ===== AVENTURA: cartoon heroico (tronco largo, mãos e botas grandes, sombreado pintado) ===== */
function grad(g,lo=.68,hi=1.1){g=g.clone();g.computeBoundingBox();const{min,max}=g.boundingBox,p=g.attributes.position,c=[];for(let i=0;i<p.count;i++){const k=lo+(hi-lo)*(p.getY(i)-min.y)/(max.y-min.y||1);c.push(k,k,k);}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g;}
const TMAT={},tmat=c=>TMAT[c]||(TMAT[c]=new THREE.MeshLambertMaterial({color:c,vertexColors:true,emissive:new THREE.Color(c).multiplyScalar(.09)}));
const lathe=(pts,n=22)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),n);
const TG={ball:grad(CG.ball),
 head:grad(lathe([[0,.01],[.2,.025],[.31,.09],[.36,.2],[.37,.36],[.34,.51],[.22,.61],[0,.65]]),.8,1.06),
 chest:grad(lathe([[0,-.52],[.34,-.5],[.35,-.3],[.46,0],[.56,.22],[.54,.38],[.36,.49],[0,.52]])),
 up:grad(lathe([[0,-.52],[.4,-.5],[.46,0],[.52,.5],[0,.52]],12)),
 fore:grad(lathe([[0,-.52],[.36,-.5],[.55,-.18],[.52,.15],[.4,.5],[0,.52]],12)),
 leg:grad(lathe([[0,-.52],[.4,-.5],[.45,0],[.55,.45],[0,.52]],12)),
 boot:grad(lathe([[0,-.5],[.5,-.5],[.54,-.18],[.46,.16],[.36,.5],[0,.5]],16)),
 ring:grad(new THREE.CylinderGeometry(.5,.47,1,18)),
 lock:grad(CG.lock,.75,1.2),cap:grad(CG.capTop),back:grad(CG.capBack)};
function makeToon(o){
 const root=new THREE.Group(),body=new THREE.Group(),pivot=new THREE.Group(),hips=new THREE.Group(),torso=new THREE.Group(),head=new THREE.Group();
 root.add(body);body.add(pivot);pivot.add(hips);hips.add(torso);torso.add(head);
 const r={root,body,pivot,hips,torso,head,limbs:[],pose:zero(),chibi:true,toon:true,mat:tmat,L:{th:.22,sh:.2,ft:.11,ua:.22,fa:.22},sx:.29,sy:.34,spread:.2,chestBase:[.5,.46,.38]};
 const E=(c,par,w,h,d,x=0,y=0,z=0,g=TG.ball)=>{const m=part(g,0,par,w,h,d,x,y,z);m.material=tmat(c);return m;};
 E(o.pants,hips,.36,.22,.29,0,.01,0);r.chest=E(o.shirt,torso,.5,.46,.38,0,.22,0,TG.chest);
 r.belt=E(0x6b3d22,torso,.37,.1,.3,0,.045,0,TG.ring);E(0xffc53d,torso,.11,.1,.05,0,.045,.155);
 for(const s of[-1,1]){const k=E(o.collar||0xffc53d,torso,.19,.07,.08,s*.07,.385,.13);k.rotation.z=s*.55;}
 head.position.y=.42;
 E(o.skin,head,1,1,.9,0,0,0,TG.head);
 if(o.jaw)E(o.skin,head,.56,.24,.44,0,.13,.08);
 for(const s of[-1,1]){E(o.skin,head,.11,.19,.1,s*.375,.31,-.02);E(0xd98a6c,head,.035,.09,.04,s*.42,.31,.005);}
 E(o.skin,head,.12,.11,.13,0,.255,.335);
 /* cabelo em mechas grossas com topete */
 const lock=(x,y,z,w,h,rx,ry,rz)=>{const m=E(o.hair,head,w,h,w*.75,x,y,z,TG.lock);m.rotation.set(rx,ry,rz);return m;};
 if(!o.bald){E(o.hair,head,.8,.74,.74,0,.36,-.012,TG.cap);E(o.hair,head,.79,.76,.74,0,.36,-.02,TG.back);
  for(const[x,y,z,w,h,rz]of[[-.2,.6,.22,.24,.26,.75],[-.05,.66,.24,.27,.34,.6],[.12,.66,.21,.25,.32,.35],[.25,.58,.17,.19,.24,.15]]){E(o.hair,head,w,w*.75,w,x,y-.04,z-.03);lock(x+.01,y+.04,z+.02,w*.8,h,1.0,0,-rz);}
  for(const[x,y,z,w,h,rx,rz]of[[-.34,.38,.08,.14,.24,PI,-.15],[.34,.38,.08,.14,.24,PI,.15],[-.19,.2,-.27,.22,.26,PI+.45,-.35],[0,.17,-.31,.23,.26,PI+.5,0],[.19,.2,-.27,.22,.26,PI+.45,.35],[.18,.64,-.18,.24,.24,-.9,-.5],[-.18,.64,-.18,.24,.24,-.9,.5]])lock(x,y,z,w,h,rx,0,rz);}
 else E(o.hair,head,.79,.6,.74,0,.3,-.03,TG.back);
 r.tuft=lock(.03,.74,.06,.11,.22,-.2,0,-.6);r.tuft.visible=!o.bald;
 if(o.beard){for(const[x,y,z,w,h]of[[0,.06,.27,.36,.28],[-.2,.12,.22,.22,.22],[.2,.12,.22,.22,.22]])E(o.beard,head,w,h,.18,x,y,z);
  for(const s of[-1,1])E(o.beard,head,.19,.07,.08,s*.09,.19,.345).rotation.z=-s*.35;}
 r.eyes=[];r.brows=[];
 const bh=new THREE.Group();bh.position.set(0,.06,.118);head.add(bh);
 for(const s of[-1,1]){const e=new THREE.Group();e.position.set(s*.13,.345,.305);e.rotation.y=s*.33;head.add(e);
  E(0x3a2418,e,.135,.16,.045,0,.008,-.006);E(0xffffff,e,.115,.14,.05,0,-.002,0);E(o.iris,e,.082,.108,.035,-s*.006,-.006,.018);E(0x140e10,e,.05,.07,.025,-s*.006,-.004,.03);
  const g=new THREE.Mesh(CG.ball,new THREE.MeshBasicMaterial({color:0xffffff}));g.scale.set(.032,.032,.012);g.position.set(.018,.024,.044);e.add(g);r.eyes.push(e);
  const br=E(o.brow||o.hair,bh,.18,.055,.055,s*.14,.39,.222);r.brows.push(br);
  if(o.cute)E(0xf58f8a,head,.09,.05,.025,s*.235,.23,.29).rotation.y=s*.68;}
 const mh=new THREE.Group();mh.position.set(0,.04,.11);head.add(mh);r.mouth=E(0x7a262c,mh,.09,.025,.012,0,.12,.214);
 r.smile=new THREE.Mesh(new THREE.CircleGeometry(.5,20,PI,PI),mat(0x7a262c));r.smile.scale.set(.15,.14,1);r.smile.position.set(0,.19,.334);r.smile.visible=false;head.add(r.smile);
 const th=new THREE.Group();th.position.set(.02,.06,.09);head.add(th);r.tear=E(0x8fd8ff,th,.045,.085,.03,.19,.18,.23);r.tear.visible=false;
 r.band=new THREE.Mesh(CG.band,BAND);r.band.scale.set(.775,.075,.72);r.band.position.set(0,.5,-.012);head.add(r.band);
 r.tail=new THREE.Group();r.tail.position.set(.08,.49,-.37);head.add(r.tail);for(const k of[-1,1]){const m=new THREE.Mesh(BOX,BAND);m.scale.set(.08,.035,.3);m.position.set(k*.06,0,-.12);m.rotation.y=k*.35;r.tail.add(m);}
 r.band.visible=r.tail.visible=false;
 function arm(x){const a=new THREE.Group(),b=new THREE.Group();a.position.set(x,r.sy,0);torso.add(a);a.add(b);b.position.y=-r.L.ua;
  const m1=E(o.skin,a,.12,r.L.ua,.12,0,-r.L.ua/2,0,TG.up),m2=E(o.skin,b,.15,r.L.fa,.15,0,-r.L.fa/2,0,TG.fore);
  const balls=[[E(o.shirt,a,.2,.19,.2,0,-.02,0),.2],[E(o.skin,b,.12,.12,.12),.12]];
  E(o.wrap||0x8a5130,b,.135,.09,.135,0,-r.L.fa+.075,0,TG.ring);
  const h=E(o.skin,b,.2,.19,.18,0,-r.L.fa-.04,0);E(o.skin,b,.075,.09,.075,x>0?-.075:.075,-r.L.fa-.02,.065);
  r.limbs.push({m:[m1,m2],w:[.12,.15],balls,e:h});return[a,b,h];}
 function leg(x){const a=new THREE.Group(),b=new THREE.Group();a.position.set(x,-.03,0);hips.add(a);a.add(b);b.position.y=-r.L.th;
  const m1=E(o.pants,a,.17,r.L.th,.17,0,-r.L.th/2,0,TG.leg),m2=E(o.pants,b,.15,r.L.sh,.15,0,-r.L.sh/2,0,TG.leg);
  const balls=[[E(o.pants,a,.16,.16,.16),.16],[E(o.pants,b,.14,.14,.14),.14]];
  E(o.shoe,b,.21,.17,.22,0,-r.L.sh+.01,0,TG.boot);E(o.shoe,b,.21,.13,.29,0,-r.L.sh-.045,.055);E(o.cuff||0xf2d2a0,b,.2,.05,.2,0,-r.L.sh+.095,0,TG.ring);
  r.limbs.push({m:[m1,m2],w:[.17,.15],balls,e:null});return[a,b,null];}
 [r.ls,r.le,r.lh]=arm(r.sx);[r.rs,r.re,r.rhd]=arm(-r.sx);[r.lhp,r.lkn]=leg(.115);[r.rhp,r.rkn]=leg(-.115);
 r.pack=new THREE.Group();torso.add(r.pack);if(o.pack){r.pack.position.set(.07,-.1,.07),r.pack.scale.setScalar(.8),E(0x2f8a6f,r.pack,.36,.35,.22,0,.21,-.23);E(0x236b56,r.pack,.24,.15,.09,0,.15,-.33);E(0xffc53d,r.pack,.08,.08,.03,.07,.27,-.34);}
 scene.add(root);return r;
}

/* ================= PERSONAGEM ARTICULADO ================= */
const L={th:.36,sh:.34,ft:.09,ua:.27,fa:.3};
const JOINTS=['bob','rz','lw','rw','py','la','ra','ry','rx','tx','ty','tz','hx','hy','lsx','lsz','le','rsx','rsz','re','lhx','lhz','lk','rhx','rhz','rk'];
const zero=()=>Object.fromEntries(JOINTS.map(k=>[k,0]));
function makeRig(o){
 const root=new THREE.Group(), body=new THREE.Group(), pivot=new THREE.Group(), hips=new THREE.Group(), torso=new THREE.Group(), head=new THREE.Group();
 root.add(body); body.add(pivot); pivot.add(hips); hips.add(torso); torso.add(head);
 const r={root,body,pivot,hips,torso,head,limbs:[],pose:zero(),L,sx:.275,sy:.43,spread:0,chestBase:[.42,.44,.25]};
 const lp=!!o.lp; head.position.y=.51;
 if(lp){part(GEO.hips,o.pants,hips,.34,.18,.22);r.chest=part(GEO.chest,o.shirt,torso,.42,.44,.25,0,.27,0);r.belt=part(GEO.hips,o.belt||0x2b2f45,torso,.35,.06,.235,0,.07,0);
  part(GEO.limb,o.skin,head,.12,.1,.12,0,.02,0);part(GEO.head,o.skin,head);part(GEO.hair,o.hair,head,1,1,1,0,0,-.012);part(GEO.nape,o.hair,head,1,1,1,0,0,-.17);
  /* franja e topete em pontas */
  for(const[x,y,z,w,h,rx,rz]of[[-.17,.45,.21,.15,.17,PI,-.35],[-.05,.46,.22,.17,.2,PI,-.15],[.09,.47,.215,.14,.13,PI,.5],[.19,.45,.18,.11,.14,PI,.55],[-.27,.36,.05,.1,.2,PI,-.1],[.27,.36,.05,.1,.2,PI,.1],[-.14,.62,-.06,.18,.17,-.3,.6],[.14,.61,-.1,.17,.16,-.5,-.7],[0,.62,-.17,.2,.18,-1,0],[-.12,.34,-.23,.16,.22,PI+.4,-.3],[.12,.34,-.23,.16,.22,PI+.4,.3]])part(GEO.cone,o.hair,head,w,h,w*.7,x,y,z).rotation.set(rx,0,rz);
  r.tuft=part(GEO.cone,o.hair,head,.1,.24,.08,.04,.7,0);r.tuft.rotation.z=-.55;
  for(const s of[-1,1])part(GEO.ball,o.skin,head,.07,.12,.09,s*.268,.26,-.01);
  part(GEO.cone,o.skin,head,.06,.06,.05,0,.19,.222).rotation.x=PI/2;}
 else{box(.34,.18,.22,o.pants,0,0,0,hips);
 r.chest=box(.42,.44,.25,o.shirt,0,.27,0,torso); r.belt=box(.38,.07,.245,o.belt||0x2b2f45,0,.07,0,torso);
 box(.14,.08,.12,o.skin,0,.02,0,head);
 box(.5,.44,.42,o.skin,0,.28,0,head);
 box(.54,.14,.46,o.hair,0,.52,-.01,head); box(.54,.34,.12,o.hair,0,.33,-.19,head); for(const s of[-1,1])box(.06,.22,.28,o.hair,s*.265,.4,-.05,head);
 box(.34,.09,.08,o.hair,-.07,.46,.21,head); r.tuft=box(.08,.17,.08,o.hair,.05,.65,0,head); r.tuft.rotation.z=-.45;}
 r.eyes=[];r.brows=[];
 for(const s of[-1,1]){const e=new THREE.Group();e.position.set(s*.115,.27,.213);head.add(e);if(lp){part(GEO.disc,0xffffff,e,.13,.15,1,0,0,.004);part(GEO.disc,o.iris||0x3a2416,e,.092,.116,1,-s*.008,-.008,.008);part(GEO.disc,0x14100e,e,.048,.064,1,-s*.008,-.01,.01);part(GEO.disc,0xffffff,e,.034,.036,1,.018,.024,.012);}else{box(.12,.14,.012,0xffffff,0,0,0,e,false);box(.085,.11,.012,o.iris||0x3a2416,-s*.008,-.008,.008,e,false);box(.032,.032,.012,0xffffff,.018,.022,.015,e,false);}r.eyes.push(e);
  r.brows.push(box(.13,.028,.02,o.hair,s*.115,.385,.222,head,false));if(lp)part(GEO.disc,0xf29a8e,head,.075,.045,1,s*.16,.158,.216);else box(.07,.035,.01,0xf29a8e,s*.19,.16,.212,head,false);}
 r.mouth=box(.09,.025,.012,0x7a2b2b,0,.12,.214,head,false);
 r.tear=box(.035,.08,.02,0x8fd8ff,.19,.18,.23,head,false); r.tear.visible=false;
 r.band=lp?part(GEO.hips,0xe0362c,head,.6,.065,.5,0,.446,-.008):box(.56,.075,.47,0xe0362c,0,.44,-.005,head); r.tail=box(.09,.05,.3,0xe0362c,.12,.43,-.36,head); r.band.visible=r.tail.visible=false;
 function limb(par,x,y,l1,l2,w,c1,c2,end,endC){const a=new THREE.Group(),b=new THREE.Group();a.position.set(x,y,0);par.add(a);a.add(b);b.position.y=-l1;
  const balls=[];let m1,m2,e;
  if(lp){m1=part(GEO.limb,c1,a,w,l1+.02,w,0,-l1/2,0);m2=part(GEO.limb,c2,b,w*.86,l2,w*.86,0,-l2/2,0);
   balls.push([part(GEO.ball,c1,a,w*1.18,w*1.18,w*1.18),w*1.18],[part(GEO.ball,c2,b,w,w,w),w]);
   e=end==='hand'?part(GEO.ball,endC,b,w*1.25,w*1.35,w*1.2,0,-l2-.015,0):part(GEO.shoe,endC,b,w*1.2,.1,w*1.8,0,-l2-.04,w*.3);}
  else{m1=box(w,l1+.05,w,c1,0,-l1/2,0,a);m2=box(w*.88,l2+.02,w*.88,c2,0,-l2/2,0,b);
   e=end==='hand'?box(w*1.12,w*1.1,w*1.12,endC,0,-l2,0,b):box(w*1.1,.1,w*1.7,endC,0,-l2-.04,w*.3,b);}
  r.limbs.push({m:[m1,m2],w:[w,w*(lp?.86:.88)],balls,e});return[a,b,e];}
 [r.ls,r.le,r.lh]=limb(torso,.275,.43,L.ua,L.fa,.12,o.shirt,o.skin,'hand',o.skin);
 [r.rs,r.re,r.rhd]=limb(torso,-.275,.43,L.ua,L.fa,.12,o.shirt,o.skin,'hand',o.skin);
 [r.lhp,r.lkn]=limb(hips,.105,-.03,L.th,L.sh,.15,o.pants,o.pants,'foot',o.shoe);
 [r.rhp,r.rkn]=limb(hips,-.105,-.03,L.th,L.sh,.15,o.pants,o.pants,'foot',o.shoe);
 if(o.pack){r.pack=new THREE.Group();torso.add(r.pack);if(lp)part(GEO.chest,0x2f7d6b,r.pack,.3,.34,.17,0,.25,-.21);else box(.34,.34,.17,0x2f7d6b,0,.25,-.21,r.pack);box(.22,.14,.05,0x255f52,0,.17,-.31,r.pack);box(.08,.08,.02,0xffd23f,.07,.3,-.3,r.pack);}
 scene.add(root);return r;
}
function setBody(r,scale,headS,muscle){r.root.scale.setScalar(scale);r.head.scale.setScalar(headS);const C=r.chestBase;r.chest.scale.set(C[0]*(1+muscle*.4),C[1],C[2]*(1+muscle*.3));
 r.limbs.forEach((l,i)=>{const k=1+muscle*(i<2?.6:.3);l.m.forEach((m,j)=>{m.scale.x=m.scale.z=l.w[j]*k;});l.balls.forEach(([m,s])=>m.scale.setScalar(s*k));});r.ls.position.x=r.sx+muscle*.07;r.rs.position.x=-r.sx-muscle*.07;}
function legDrop(L,h,k){return L.th*Math.cos(h)+L.sh*Math.cos(h+k);}
/* aplica pose: blend suave; pés sempre apoiados quando no chão */
function applyPose(r,p,rate,dt,plant){const c=r.pose,a=1-Math.exp(-rate*dt);
 for(const k of JOINTS){let d=p[k]-c[k];if(k==='rx'||k==='ry'||k==='rz')d=Math.atan2(Math.sin(d),Math.cos(d));c[k]+=d*a;}
 r.pivot.rotation.set(c.rx,c.ry,c.rz);r.hips.rotation.y=c.py||0;r.torso.rotation.set(c.tx,c.ty,c.tz);r.head.rotation.set(c.hx,c.hy,0);
 r.ls.rotation.set(c.lsx,0,c.lsz+r.spread);r.le.rotation.x=c.le;r.rs.rotation.set(c.rsx,0,c.rsz-r.spread);r.re.rotation.x=c.re;
 r.lhp.rotation.set(c.lhx,0,c.lhz);r.lkn.rotation.x=c.lk;r.rhp.rotation.set(c.rhx,0,c.rhz);r.rkn.rotation.x=c.rk;
 const L=r.L,full=L.th+L.sh+L.ft+.03;
 const drop=plant?Math.max(legDrop(L,c.lhx,c.lk)*Math.cos(c.lhz),legDrop(L,c.rhx,c.rk)*Math.cos(c.rhz))+L.ft+.03:full;
 const hy=drop-.9+(c.bob||0);r.hips.position.y=r.ease?lerp(r.hips.position.y,hy,1-Math.exp(-13*dt)):hy; r.pivot.position.y=.9;}
/* IK de dois ossos no plano sagital: mãos fixas na barra ou no chão sem esticar */
function ik(dz,dy,l1,l2){const d=clamp(Math.hypot(dz,dy),.08,l1+l2-.001),e=Math.acos(clamp((d*d-l1*l1-l2*l2)/(2*l1*l2),-1,1));return{s:Math.atan2(-dz,-dy)+Math.atan2(l2*Math.sin(e),l1+l2*Math.cos(e)),e:-e};}
function face(r,mood,t){const blink=((t%3.4)+3.4)%3.4<.11?.12:1,sad=mood==='sad',mad=mood==='det',joy=mood==='joy',hurt=mood==='hurt';
 if(r.smile){r.smile.visible=joy;r.mouth.visible=!joy;}
 r.eyes.forEach(e=>e.scale.y=(e.userData.h||1)*(r.eyeK||1)*(hurt?.15:blink*(mad?.72:joy?.85:1)));
 r.brows.forEach((b,i)=>{const s=i?1:-1;b.rotation.z=sad?-s*.32:mad?s*.34:0;b.position.y=sad?.375:mad?.368:.392;});
 r.mouth.scale.set(joy?.13:sad?.06:.09,joy?.06:hurt?.08:.025,.012);r.tear.visible=sad&&(t%4)<2.2;if(r.tear.visible)r.tear.position.y=.2-(t%4)*.05;}

/* ===== MODELOS KayKit Adventurers (Kay Lousberg, CC0) movidos pelo esqueleto do jogo ===== */
const KKS=.75, KKGEO={}, KKANIM=[];
const kkImg=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src;});
async function kkLoad(){const L=new THREE.GLTFLoader();
 for(const[n,d]of Object.entries(window.KK)){const buf=Uint8Array.from(atob(d.glb),c=>c.charCodeAt(0)).buffer;
  const g=await new Promise((ok,no)=>L.parse(buf,'',ok,no));KKGEO[n]={scene:g.scene,img:await kkImg(d.tex)};if(g.animations.length)KKANIM.push(...g.animations);}}
/* repinta uma faixa de matiz da textura (roupa), preservando luz e sombra */
const KKTEX={};
function kkTex(model,paint){const key=model+JSON.stringify(paint||0);if(KKTEX[key])return KKTEX[key];const img=KKGEO[model].img,c=document.createElement('canvas');c.width=img.width;c.height=img.height;const x=c.getContext('2d');x.drawImage(img,0,0);
 if(paint){const d=x.getImageData(0,0,c.width,c.height),p=d.data,col=new THREE.Color(),h={};for(let i=0;i<p.length;i+=4){col.setRGB(p[i]/255,p[i+1]/255,p[i+2]/255).getHSL(h);
   const deg=h.h*360;for(const[lo,hi,to,lm]of paint)if(deg>=lo&&deg<hi&&h.s>.12){const t=new THREE.Color(to),th={};t.getHSL(th);col.setHSL(th.h,th.s,clamp(th.l*(h.l/.35)*(lm||1),0,.96));p[i]=col.r*255;p[i+1]=col.g*255;p[i+2]=col.b*255;break;}}
  x.putImageData(d,0,0);}
 const t=new THREE.CanvasTexture(c);t.flipY=false;return KKTEX[key]=t;}
function kkMat(tex){return new THREE.MeshLambertMaterial({map:tex,skinning:true,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:.14});}
const V3=(x,y,z)=>new THREE.Vector3(x,y,z), QI=new THREE.Quaternion();
function kkClone(src){const c=src.clone(true),map=new Map();(function w(a,b){map.set(a,b);a.children.forEach((k,i)=>w(k,b.children[i]));})(src,c);
 src.traverse(o=>{if(o.isSkinnedMesh){const m=map.get(o);m.skeleton=new THREE.Skeleton(o.skeleton.bones.map(b=>map.get(b)),o.skeleton.boneInverses);m.bind(m.skeleton,o.bindMatrix);}});return c;}
function makeKK(o){
 const k=KKS, r=makeToon({skin:0xffffff,hair:o.hair||0x2a1c18,shirt:0x888888,pants:0x444444,shoe:0x222222,iris:0x3a2416});
 r.body.traverse(m=>{if(m.isMesh)m.visible=false;});
 Object.assign(r,{kk:true,chibi:true,toon:false,mat,L:{th:.17,sh:.11,ft:.109,ua:.182,fa:.25},sx:.16,sy:.41,spread:.24});
 r.ls.position.set(.16,.41,0);r.rs.position.set(-.16,.41,0);r.le.position.y=r.re.position.y=-r.L.ua;r.lhp.position.set(.128,-.03,0);r.rhp.position.set(-.128,-.03,0);r.lkn.position.y=r.rkn.position.y=-r.L.th;r.head.position.y=.51;
 const model=kkClone(KKGEO[o.model].scene);model.scale.setScalar(k);r.root.add(model);r.model=model;
 const bone={},meshes=[];model.updateMatrixWorld(true);
 model.traverse(n=>{if(n.isBone)bone[n.name]=n;if(n.isSkinnedMesh){n.geometry=n.geometry.clone();n.material=kkMat(kkTex(o.model,o.paint));n.castShadow=true;n.frustumCulled=false;n.userData.base=n.geometry.attributes.position.array.slice();meshes.push(n);}});
 r.bone=bone;r.meshes=meshes;
 /* proporções próprias: pernas e braços mais longos que os da base */
 {r.root.add(model);r.root.updateMatrixWorld(true);const y=()=>r.root.worldToLocal(bone.footl.getWorldPosition(new THREE.Vector3())).y,y0=y();
  r.stretch=[];for(const s of['l','r']){for(const n of['lowerleg','foot'])bone[n+s].position.multiplyScalar(1.6);for(const n of['lowerarm','wrist'])bone[n+s].position.multiplyScalar(1.15);}
  r.root.updateMatrixWorld(true);r.legExtra=y0-y();r.footH=y0/k;r.L={th:r.L.th*1.6,sh:r.L.sh*1.6,ft:r.L.ft,ua:r.L.ua*1.15,fa:r.L.fa*1.15};r.L0={...r.L};r.legExtra0=r.legExtra;}
 /* orientação de repouso no espaço do modelo; braços vêm em T e são baixados */
 r.root.updateMatrixWorld(true);const inv=r.root.getWorldQuaternion(new THREE.Quaternion()).invert();
 const down=s=>new THREE.Quaternion().setFromUnitVectors(V3(s,0,0),V3(0,-1,0));
 const list=[['hips','hips'],['spine','spine'],['chest','torso'],['head','head'],['upperarml','ls',1],['lowerarml','le',1],['upperarmr','rs',-1],['lowerarmr','re',-1],['upperlegl','lhp'],['lowerlegl','lkn'],['upperlegr','rhp'],['lowerlegr','rkn'],['footl','lkn',0,'la'],['footr','rkn',0,'ra']];
 r.map=list.map(([b,s,side,ankle])=>({b:bone[b],s,ankle,q:(side?down(side):new THREE.Quaternion()).multiply(inv.clone().multiply(bone[b].getWorldQuaternion(new THREE.Quaternion())))}));
 r.rest=Object.values(bone).map(b=>({b,q:b.quaternion.clone(),p:b.position.clone(),raw:b.quaternion.clone(),rawP:b.position.clone(),out:b.quaternion.clone()}));
 for(const s of['l','r'])for(const n of['lowerleg','foot','lowerarm','wrist']){const e=r.rest.find(q=>q.b===bone[n+s]);if(e)for(const v of[e.p,e.rawP])r.stretch.push([v,e.p.clone()]);}
 r.mixer=new THREE.AnimationMixer(model);r.act={};for(const a of KKANIM)r.act[a.name]=r.mixer.clipAction(a);r.cur=null;
 /* rosto, membros, faixa e mochila presos aos ossos */
 const holder=(b,x,y,z)=>{const g=new THREE.Group(),bq=inv.clone().multiply(b.getWorldQuaternion(new THREE.Quaternion())).invert(),w=b.getWorldPosition(V3(0,0,0));g.quaternion.copy(bq);
   g.position.copy(b.worldToLocal(r.root.localToWorld(r.root.worldToLocal(w).add(V3(x*k,y*k,z*k)))));b.add(g);return g;};
 const hd=holder(bone.head,0,0,0),E=(c,par,w,h,d,x=0,y=0,z=0,g=CG.ball)=>part(g,c,par,w,h,d,x,y,z);
 r.hd=hd;charParts(r,bone,holder,hd,k,o.c);limbParts(r,bone,holder,k,o.c,o.c.skin||SKIN,o.cute?0xe9e4d6:(o.c.arm||o.c.cloth));
 r.band=new THREE.Group();r.tail=new THREE.Group();r.pack=new THREE.Group();
 if(o.cute){
  r.band=new THREE.Mesh(CG.band,BAND);r.band.scale.set(1.13,.09,1.1);r.band.position.set(0,.6,-.05);hd.add(r.band);r.band.visible=false;
  r.tail=new THREE.Group();r.tail.position.set(.1,.58,-.55);hd.add(r.tail);for(const s of[-1,1]){const m=new THREE.Mesh(BOX,BAND);m.scale.set(.1,.045,.34);m.position.set(s*.07,0,-.13);m.rotation.y=s*.35;r.tail.add(m);}r.tail.visible=false;
  const c=holder(bone.chest,0,0,0);r.pack=new THREE.Group();c.add(r.pack);E(0x2f8a6f,r.pack,.52,.5,.34,0,-.02,-.4);E(0x236b56,r.pack,.34,.22,.14,0,-.12,-.56);E(0xffc53d,r.pack,.1,.1,.05,.1,.07,-.58);}
 r.grow=(head,arm,leg,body)=>{bone.head.scale.setScalar(head);for(const m of r.meshes){const a=m.geometry.attributes.position,b=m.userData.base,n=m.name;
   for(let i=0;i<b.length;i+=3){let x=b[i],y=b[i+1],z=b[i+2];if(/Arm/.test(n)){if(Math.abs(x)>.23){y=1.107+(y-1.107)*arm;z*=arm;}}else if(/Leg/.test(n)){const cx=x>0?.171:-.171;x=cx+(x-cx)*leg;z*=leg;}else if(/Body/.test(n)){x*=body;z*=body;}a.array[i]=x;a.array[i+1]=y;a.array[i+2]=z;}a.needsUpdate=true;}if(r.tunic)for(const t of r.tunic)t.scale.set(body,1,body);const ln=r.len||1;for(const g of r.segs.arm)g.scale.set(arm,ln,arm);for(const g of r.segs.leg)g.scale.set(leg,ln,leg);for(const[h]of r.hands)h.scale.y=1/ln;};
 return r;
}
/* ===== PERSONAGENS próprios (traço anime) sobre o esqueleto KayKit ===== */
let SKIN=null;
function eyeArt(x,shape,iris,side,star){
 const W=256,H=288,hex=c=>'#'+c.toString(16).padStart(6,'0'),ink='#26140f';x.clearRect(0,0,W,H);x.save();if(side<0){x.translate(W,0);x.scale(-1,1);}
 x.lineCap='round';x.lineJoin='round';
 if(shape==='closed'){x.strokeStyle=ink;x.lineWidth=22;x.beginPath();x.moveTo(30,135);x.quadraticCurveTo(128,205,226,135);x.stroke();x.restore();return;}
 const top={big:14,sharp:96,half:118,glow:100}[shape],lift={big:0,sharp:-52,half:0,glow:-40}[shape];
 const lid=()=>{x.moveTo(20,top+70);x.bezierCurveTo(40,top+4,100,top-6+(shape==='half'?8:0),150,top+lift*.25);x.bezierCurveTo(195,top+lift*.7+8,226,top+lift+30,236,top+lift+62);};
 x.beginPath();lid();x.bezierCurveTo(232,230,190,272,128,274);x.bezierCurveTo(60,272,22,220,20,top+70);x.closePath();
 x.fillStyle=shape==='glow'?'#0b1020':'#fff';x.fill();x.save();x.clip();
 const cy=shape==='big'?152:178,rx=shape==='big'?88:66,ry=shape==='big'?116:88;
 const g=x.createLinearGradient(0,cy-ry,0,cy+ry);
 if(shape==='glow'){g.addColorStop(0,'#2bd8ff');g.addColorStop(1,'#d8fbff');}else{g.addColorStop(0,'#1a0c08');g.addColorStop(.45,hex(iris));g.addColorStop(1,'#ffe9a8');}
 x.fillStyle=g;x.beginPath();x.ellipse(126,cy,rx,ry,0,0,7);x.fill();x.lineWidth=12;x.strokeStyle=shape==='glow'?'#0e6f99':ink;x.stroke();
 if(shape!=='glow'){x.fillStyle='#120805';x.beginPath();x.ellipse(126,cy-6,rx*.42,ry*.46,0,0,7);x.fill();}
 if(shape==='big'){x.fillStyle='#ffffff55';x.fillRect(20,0,230,70);}
 x.restore();x.save();if(side<0){x.translate(W,0);x.scale(-1,1);} /* brilhos no mesmo lado nos dois olhos */
 x.fillStyle='#fff';const big=shape==='big';x.beginPath();x.ellipse(big?90:104,big?106:160,big?33:18,big?40:20,-.4,0,7);x.fill();
 x.beginPath();x.arc(big?170:150,big?212:214,big?14:8,0,7);x.fill();
 if(star){const sx=166,sy=118,R=34;x.fillStyle='#ffe34d';x.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,q=i%2?R*.26:R;x.lineTo(sx+Math.sin(a)*q,sy-Math.cos(a)*q);}x.closePath();x.fill();}
 x.restore();
 x.strokeStyle=ink;x.lineWidth=26;x.beginPath();lid();x.stroke();
 if(big){x.lineWidth=14;x.beginPath();x.moveTo(228,top+52);x.lineTo(248,top+26);x.moveTo(206,top+24);x.lineTo(222,top);x.stroke();}
 x.lineWidth=8;x.beginPath();x.moveTo(70,266);x.quadraticCurveTo(128,284,188,264);x.stroke();x.restore();
}
const CAST={
 nino:{hair:0x3b2318,lit:0x6a3f26,eye:0x8a4a22,shape:'big',star:true,cloth:0xe6dcc6,belt:0x8a6a48,scarf:0xc8372d,blush:true,patches:true,plaster:true,style:'nino',pants:0x55607a},
 bento:{hair:0xeeeae0,lit:0xffffff,eye:0x5a3a20,shape:'closed',cloth:0x5f8a3a,belt:0xc8372d,style:'old',beard:true,brow:0xf4f1ea,browH:2.3},
 caio:{hair:0xc4431c,lit:0xff8a2a,eye:0x3f8a3a,shape:'sharp',cloth:0xb83a34,belt:0x3a2a20,style:'spiky',fang:true},
 rico:{hair:0xd9a52c,lit:0xffe27a,eye:0x3a6fd0,shape:'half',cloth:0x6a47a8,belt:0xf0c23a,style:'bowl',collar:0xf6f1e4,emblem:0xf0c23a},
 brutao:{hair:0x1c1a22,lit:0x3a3648,eye:0x8a2a1a,shape:'sharp',cloth:0x4a2f28,belt:0x1c1a22,style:'mohawk',scar:true,pads:0x6a6a74,brow:0x1c1a22,browH:2.2,cape:0x7a1f1f},
 Tito:{hair:0x14141c,lit:0x333344,eye:0x8a7a20,shape:'half',cloth:0x2b7f86,belt:0x222233,style:'hood',hood:0x2b7f86,arm:0x2b7f86},
 Vex:{hair:0x5a2f9a,lit:0xb07aff,eye:0xa030c0,shape:'sharp',cloth:0x2e2a44,belt:0x8a4ad0,style:'asym',arm:0x3a3360},
 Nara:{hair:0x8a2f50,lit:0xe86a90,eye:0xc83a70,shape:'big',cloth:0x35685a,belt:0xf0a32b,style:'twin',bow:0xffc53d,blush:true,arm:0x35685a},
 Grilo:{hair:0x2f7a3a,lit:0x9be04a,eye:0x3aa030,shape:'sharp',cloth:0xc9822b,belt:0x3a2a20,style:'bushy',goggles:true,fang:true,arm:0xc9822b},
 ferrao:{hair:0x1a1418,lit:0x4a3a44,eye:0xb8322a,shape:'half',cloth:0x2a1f24,belt:0x8a1f2a,style:'long',arm:0x2a1f24,cape:0x3a1a20,pads:0x55555f,skin:0xb07a58},
 guard:{hair:0xdfe4f2,lit:0xffffff,eye:0x2bd8ff,shape:'glow',cloth:0x232c58,belt:0xd9a400,style:'long',mask:0x161a30,horns:0xf0c23a,emblem:0x2bd8ff,cape:0x8a1f2a,pads:0xd9a400,skin:0x9a6a50}};
function charParts(r,bone,holder,hd,k,c){
 const M=col=>new THREE.MeshLambertMaterial({color:col,emissive:col,emissiveIntensity:.14});
 const add=(par,geo,m,x=0,y=0,z=0,sx=1,sy=1,sz=1)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;par.add(o);return o;};
 if(SKIN===null){const hm=r.meshes.find(m=>/Head/.test(m.name)),P=hm.geometry.attributes.position,uv=hm.geometry.attributes.uv,img=KKGEO.mage.img,cv=document.createElement('canvas');cv.width=img.width;cv.height=img.height;const x=cv.getContext('2d');x.drawImage(img,0,0);
  let ear=0;for(let i=0;i<P.count;i++)if(P.getX(i)>P.getX(ear))ear=i;const p=x.getImageData(Math.min(cv.width-1,uv.getX(ear)*cv.width|0),Math.min(cv.height-1,uv.getY(ear)*cv.height|0),1,1).data;SKIN=(p[0]<<16)|(p[1]<<8)|p[2];}
 r.model.traverse(n=>{if(n.isMesh&&!/Arm|Leg/.test(n.name))n.visible=false;});
 const skin=M(c.skin||SKIN),ink=M(0x3a2016);
 const RX=.5,RY=.53,RZ=.455,CY=.43,N=2.15,surf=(dx,dy,dz,s)=>{const t=Math.pow(Math.pow(Math.abs(dx),N)+Math.pow(Math.abs(dy),N)+Math.pow(Math.abs(dz),N),-1/N)*s;return[dx*t*RX,CY+dy*t*RY,dz*t*RZ];};
 const zAt=(x,y)=>RZ*Math.pow(Math.max(0,1-Math.pow(Math.abs(x/RX),N)-Math.pow(Math.abs((y-CY)/RY),N)),1/N);
 /* "adesivo" curvado sobre o rosto */
 const decal=(par,tex,cx,cy,w,h,off=.012)=>{const g=new THREE.PlaneGeometry(1,1,12,12),p=g.attributes.position,cz=zAt(cx,cy)+off;for(let i=0;i<p.count;i++){const x=cx+p.getX(i)*w,y=cy+p.getY(i)*h;p.setXYZ(i,x-cx,y-cy,zAt(x,y)+off-cz);}
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,color:0xf2f2f2}));m.position.set(cx,cy,cz);par.add(m);return m;};
 const art=(w,h,draw)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;draw(cv.getContext('2d'));return new THREE.CanvasTexture(cv);};
 const headG=new THREE.SphereGeometry(1,40,30),hp=headG.attributes.position;for(let i=0;i<hp.count;i++)hp.setXYZ(i,...surf(hp.getX(i),hp.getY(i),hp.getZ(i),1));headG.computeVertexNormals();add(hd,headG,skin);
 for(const s of[-1,1])add(hd,CG.ball,skin,s*.5,.27,-.02,.11,.19,.14);
 if(!c.mask)add(hd,CG.ball,skin,0,.2,zAt(0,.2),.05,.038,.05);
 /* olhos, sobrancelhas e boca (animados por face()) */
 r.eyes=[];r.brows=[];const irisList=[];
 for(const s of[-1,1]){const tex=art(256,288,x=>eyeArt(x,c.shape,c.eye,s,c.star));irisList.push([tex,s]);const e=decal(hd,tex,s*.195,.3,.255,.29);e.userData={w:1,h:1};r.eyes.push(e);}
 r.setIris=col=>{for(const[t,s]of irisList){eyeArt(t.image.getContext('2d'),c.shape,col,s,c.star);t.needsUpdate=true;}};
 const bh=new THREE.Group();bh.position.set(0,.12,.225);hd.add(bh);const brow=M(c.brow||c.hair);
 for(const s of[-1,1]){const m=add(bh,CG.ball,brow,s*.2,.39,.222,.15,.024*(c.browH||1),.04);m.userData.h=m.scale.y;r.brows.push(m);}
 r.blush=[];r.plaster=[];r.teen=new THREE.Group();r.adult=new THREE.Group();hd.add(r.teen,r.adult);r.teen.visible=r.adult.visible=false;
 const mh=new THREE.Group();mh.position.set(0,-.02,.17);hd.add(mh);r.mouth=add(mh,CG.ball,M(0x7a2a30),0,.12,.214,.08,.022,.012);
 r.smile=new THREE.Mesh(new THREE.CircleGeometry(.5,20,PI,PI),M(0x8a3038));r.smile.scale.set(.14,.14,1);r.smile.position.set(0,.14,zAt(0,.11)+.012);r.smile.visible=false;hd.add(r.smile);
 const th=new THREE.Group();th.position.set(.07,.04,.19);hd.add(th);r.tear=add(th,CG.ball,M(0x8fd8ff),.19,.18,.23,.036,.062,.03);r.tear.visible=false;
 if(c.fang)add(hd,GEO.cone,M(0xffffff),.035,.095,zAt(.035,.095)+.008,.022,.036,.016).rotation.x=PI;
 if(c.blush){const tex=art(128,80,x=>{const g=x.createRadialGradient(64,40,4,64,40,60);g.addColorStop(0,'#ff6f7acc');g.addColorStop(1,'#ff6f7a00');x.fillStyle=g;x.fillRect(0,0,128,80);x.strokeStyle='#c8404f';x.lineWidth=5;x.lineCap='round';for(const i of[-1,0,1]){x.beginPath();x.moveTo(60+i*20,52);x.lineTo(72+i*20,30);x.stroke();}});
  for(const s of[-1,1])r.blush.push(decal(hd,tex,s*.3,.14,.17,.1,.016));}
 if(c.plaster){const tex=art(96,96,x=>{x.translate(48,48);for(const a of[.78,-.78]){x.save();x.rotate(a);x.fillStyle='#f4dcae';x.fillRect(-42,-12,84,24);x.fillStyle='#d6b27c';x.fillRect(-13,-12,26,24);x.restore();}});r.plaster.push(decal(hd,tex,-.31,.17,.13,.13,.024));}
 if(c.scar){const tex=art(64,160,x=>{x.strokeStyle='#8a3b36';x.lineWidth=9;x.lineCap='round';x.beginPath();x.moveTo(22,6);x.lineTo(42,154);for(const y of[40,80,120]){x.moveTo(14,y+6);x.lineTo(52,y-6);}x.stroke();});decal(hd,tex,.3,.3,.09,.36,.028);}
 /* cabelo */
 const base=new THREE.Color(c.hair),lit=new THREE.Color(c.lit),hair=M(c.hair),tri=t=>Math.abs((t-Math.floor(t))*2-1);
 const cap=(o)=>{const U=64,V=16,pos=[],col=[],idx=[],tmp=new THREE.Color(),vol=o.vol||1.085;
  for(let i=0;i<=U;i++){const u=i/U,phi=u*PI*2,f=Math.cos(phi),side=Math.sin(phi),front=Math.max(0,(f-.35)/.65),back=Math.max(0,(-f+.2)/1.2);
   let low=f>.35?lerp(o.side,typeof o.front==='function'?o.front(side):o.front,Math.min(1,front*2.2)):lerp(o.side,o.back,back);
   low-=(1-tri(u*11+.3))*(front>0?o.teeth*(side>0?1:.55):o.teeth*.85);
   const end=Math.acos(clamp(low,-.95,.95)),start=o.crown?(f>.5?end:o.crown):0;
   for(let j=0;j<=V;j++){const v=j/V,th=start+v*(end-start),lump=.035*Math.sin(phi*7+v*5)+.02*Math.sin(phi*13),s=o.crown&&f>.5?.97:j===V?1.025:vol+lump*Math.sin(v*PI*.9);
    pos.push(...surf(Math.sin(th)*side,Math.cos(th),Math.sin(th)*f,s));tmp.copy(base).lerp(lit,clamp(.5+.5*Math.sin(phi*11+v*3),0,1)*(1-v*.6)*.75);col.push(tmp.r,tmp.g,tmp.b);}}
  for(let i=0;i<U;i++)for(let j=0;j<V;j++){const a=i*(V+1)+j,d=a+V+1;idx.push(a,a+1,d,d,a+1,d+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
  add(hd,g,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,emissive:base.clone().multiplyScalar(.3)}));};
 const lock=(par,pts,w,m)=>{const cv=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),g=new THREE.TubeGeometry(cv,16,w,8,false),q=g.attributes.position,c0=new THREE.Vector3();
  for(let i=0;i<=16;i++){cv.getPointAt(i/16,c0);const f=1-.9*i/16;for(let j=0;j<=8;j++){const n=i*9+j;q.setXYZ(n,c0.x+(q.getX(n)-c0.x)*f,c0.y+(q.getY(n)-c0.y)*f,c0.z+(q.getZ(n)-c0.z)*f);}}g.computeVertexNormals();return add(par,g,m||hair);};
 const spike=(x,y,z,len,w,bx=0,by=0,bz=0,m)=>{const d=new THREE.Vector3(x,y,z).normalize(),a=surf(d.x,d.y,d.z,1.02),mid=[a[0]+d.x*len*.6,a[1]+d.y*len*.6,a[2]+d.z*len*.6];lock(hd,[a,mid,[a[0]+d.x*len+bx,a[1]+d.y*len+by,a[2]+d.z*len+bz]],w,m);};
 r.tuft=new THREE.Group();hd.add(r.tuft);
 const st=c.style;
 if(st==='nino'){cap({front:.36,side:-.12,back:-.6,teeth:.16});const t=r.tuft;t.position.set(.02,.99,-.02);
  lock(t,[[0,-.04,0],[.02,.16,.02],[.14,.24,.09],[.27,.17,.13]],.095);lock(t,[[-.04,-.04,-.03],[-.1,.1,-.06],[-.21,.13,-.08]],.065);
  const gold=new THREE.MeshLambertMaterial({color:0xffc53d,emissive:0xffa51f,emissiveIntensity:.45});
  lock(hd,[surf(.25,.9,.35,1.1),surf(.36,.68,.68,1.14),surf(.38,.4,.84,1.13),surf(.5,.24,.85,1.1)],.06,gold);
  /* adolescente: topete e nuca mais longos; último ano: cabelo preso */
  for(const[x,w]of[[-.5,.12],[-.15,.15],[.2,.14]])lock(r.teen,[surf(x*.6,.95,.3,1.08),surf(x,.9,.55,1.32),surf(x+.35,.7,.7,1.36)],w);
  for(const x of[-.3,.3])lock(r.teen,[surf(x,-.2,-.9,1.04),surf(x*1.2,-.55,-.8,1.16),surf(x*1.5,-.82,-.6,1.14)],.11);
  lock(r.adult,[surf(0,.2,-1,1.08),[0,.45,-.78],[0,.2,-.92],[.06,-.2,-.82]],.15);add(r.adult,CG.ball,M(0xc8372d),0,.6,-.53,.19,.19,.19);}
 else if(st==='spiky'){cap({front:.4,side:-.05,back:-.45,teeth:.2});for(const[x,y,z,l]of[[0,1,.35,.3],[.45,.85,.15,.28],[-.45,.85,.15,.28],[.8,.45,-.2,.24],[-.8,.45,-.2,.24],[0,.8,-.6,.34],[.4,.5,-.75,.28],[-.4,.5,-.75,.28],[.15,1,-.1,.34]])spike(x,y,z,l,.13,0,.02,-.08);}
 else if(st==='bowl'){cap({front:s=>s>.2?.27:.45,side:-.2,back:-.45,teeth:0,vol:1.11});lock(hd,[surf(-.3,.9,.3,1.12),surf(.15,.8,.6,1.16),surf(.6,.45,.66,1.14),surf(.8,.1,.55,1.08)],.11);}
 else if(st==='mohawk'){cap({front:.55,side:.12,back:-.25,teeth:.02,vol:1.02});for(let i=0;i<7;i++){const a=.55-i*.33;spike(0,Math.cos(a),Math.sin(a),.3-.012*i,.12,0,0,-.06,M(0x8a2a22));}}
 else if(st==='old'){cap({front:.2,side:-.2,back:-.5,teeth:.14,crown:.95,vol:1.09});}
 else if(st==='asym'){cap({front:s=>lerp(.5,.02,clamp(-s*2.2,0,1)),side:-.3,back:-.62,teeth:.14});spike(-.3,.9,.3,.26,.14,-.14,-.14,.1);spike(.5,.7,-.5,.3,.12,0,-.1,0);}
 else if(st==='twin'){cap({front:.36,side:-.15,back:-.5,teeth:.1});for(const s of[-1,1]){lock(hd,[surf(s*.85,.35,-.35,1.02),[s*.7,.55,-.25],[s*.8,.2,-.25],[s*.72,-.22,-.18]],.15);add(hd,CG.ball,M(c.bow),s*.57,.6,-.2,.17,.17,.17);}}
 else if(st==='bushy'){cap({front:.42,side:-.1,back:-.5,teeth:.18,vol:1.12});for(let i=0;i<14;i++){const a=i*2.4,y=.95-i*.075,q=Math.sqrt(1-y*y);if(Math.cos(a)>-.2&&y<.55)continue;spike(Math.sin(a)*q,y,Math.cos(a)*q*(Math.cos(a)>0?.3:1),.2,.15,0,.06,0);}}
 else if(st==='long'){cap({front:.4,side:-.45,back:-.8,teeth:.18,vol:1.1});for(const s of[-1,1])lock(hd,[surf(s*.8,.2,.45,1.08),[s*.5,.05,.3],[s*.52,-.3,.3],[s*.45,-.62,.28]],.11);for(const x of[-.28,0,.28])lock(hd,[[x*.8,.35,-.44],[x,0,-.52],[x*1.3,-.45,-.44],[x*1.6,-.82,-.38]],.17);}
 else if(st==='hood'){cap({front:.34,side:-.1,back:-.4,teeth:.2,vol:1.04});const g=new THREE.SphereGeometry(1,40,26,0,PI*2,0,PI*.8),p=g.attributes.position,I=[],src=g.index.array;
  for(let i=0;i<p.count;i++)p.setXYZ(i,...surf(p.getX(i),p.getY(i),p.getZ(i),1.17));
  for(let i=0;i<src.length;i+=3){let x=0,y=0,z=0;for(let j=0;j<3;j++){x+=p.getX(src[i+j])/3;y+=p.getY(src[i+j])/3;z+=p.getZ(src[i+j])/3;}if(!(z>.2&&y<.78&&Math.abs(x)<.45))I.push(src[i],src[i+1],src[i+2]);}
  g.setIndex(I);g.computeVertexNormals();const hm=M(c.hood);hm.side=THREE.DoubleSide;add(hd,g,hm);spike(0,.8,-.6,.3,.17,0,-.1,0,hm);}
 /* acessórios do rosto e da cabeça */
 if(c.beard){const w=M(0xf4f1ea);for(const[x,l,wd]of[[0,.46,.17],[.14,.34,.12],[-.14,.34,.12],[.27,.2,.09],[-.27,.2,.09]])lock(hd,[[x,.08,zAt(x,.08)-.04],[x*1.1,-.08,.44],[x*.8,.08-l,.36]],wd,w);for(const s of[-1,1])lock(hd,[[0,.16,.45],[s*.14,.15,.45],[s*.3,.04,.38]],.05,w);}
 if(c.mask){const g=new THREE.SphereGeometry(1,40,14,0,PI*2,PI*.58,PI*.42),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,...surf(p.getX(i),p.getY(i),p.getZ(i),1.035));g.computeVertexNormals();add(hd,g,M(c.mask));}
 if(c.horns){const h=M(c.horns);for(const s of[-1,1])lock(hd,[[s*.3,.82,.3],[s*.52,1.08,.3],[s*.55,1.34,.18]],.1,h);add(hd,new THREE.OctahedronGeometry(1),M(c.emblem),0,.74,zAt(0,.74)+.06,.075,.12,.05);}
 if(c.goggles){const rim=M(0x6a4a2a),glass=M(0x8fe0ff);for(const s of[-1,1]){const t=add(hd,new THREE.TorusGeometry(.1,.032,8,20),rim,s*.14,.72,.47);t.rotation.x=-.45;add(hd,CG.ball,glass,s*.14,.72,.465,.18,.18,.04).rotation.x=-.45;}add(hd,new THREE.TorusGeometry(.5,.028,6,40),rim,0,.72,0,1.04,.97,1).rotation.x=PI/2;}
 /* roupa */
 r.root.updateMatrixWorld(true);
 const at=b=>{const l=r.root.worldToLocal(b.getWorldPosition(new THREE.Vector3()));return holder(b,-l.x/k,-l.y/k,-l.z/k);};
 const hips=at(bone.hips),chest=at(bone.chest),lathe=pts=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),24);
 const cloth=M(c.cloth),belt=M(c.belt),skirt=new THREE.Group(),top=new THREE.Group();hips.add(skirt);chest.add(top);
 add(skirt,lathe([[.001,.56],[.29,.56],[.315,.57],[.275,.68],[.248,.8],[.24,.86]]),cloth,0,0,0,1,1,.82);
 add(top,lathe([[.245,.74],[.262,.9],[.29,1.04],[.27,1.16],[.17,1.24],[.001,1.26]]),cloth,0,0,0,1,1,.82);
 add(skirt,new THREE.TorusGeometry(.258,.032,8,28),belt,0,.79,0,1,.82,1).rotation.x=PI/2;
 lock(skirt,[[.1,.79,.22],[.13,.68,.27],[.11,.55,.3]],.028,belt);
 r.patch=[];if(c.patches)for(const[par,m,px,py,pz,w,h,a]of[[skirt,M(0x7f9a62),-.15,.6,.25,.13,.12,.18],[top,M(0xb9854e),.14,1.0,.225,.1,.1,-.25]]){const o=add(par,BOX,m,px,py,pz,w,h,.025);o.rotation.set(0,Math.atan2(px,pz*1.3),a);r.patch.push(o);}
 if(c.collar)add(top,new THREE.TorusGeometry(.2,.06,8,24),M(c.collar),0,1.15,.02,1,.9,1).rotation.x=PI/2+.2;
 if(c.emblem&&!c.scar)add(top,new THREE.OctahedronGeometry(1),M(c.emblem),0,.98,.25,.07,.1,.04);
 if(c.pads)for(const s of[-1,1])add(top,CG.ball,M(c.pads),s*.31,1.14,0,.26,.18,.3);
 if(c.cape){const g=new THREE.CylinderGeometry(.27,.5,.85,20,4,true,PI*.55,PI*.9),m=M(c.cape);m.side=THREE.DoubleSide;add(top,g,m,0,.74,-.02);}
 if(c.scarf){const red=M(c.scarf);add(top,new THREE.TorusGeometry(.245,.095,10,28),red,0,1.13,.03,1,.95,1).rotation.x=PI/2+.2;
  add(top,CG.ball,red,.12,1.08,.28,.15,.14,.11);lock(top,[[.12,1.08,.28],[.18,.94,.33],[.16,.8,.31]],.075,red);
  const flag=new THREE.Group();flag.position.set(-.14,1.13,-.2);top.add(flag);
  lock(flag,[[0,0,0],[-.22,-.05,-.18],[-.36,-.22,-.28],[-.46,-.45,-.3]],.09,red).onBeforeRender=()=>{const t=performance.now()/1000;flag.rotation.x=Math.sin(t*3.1)*.09;flag.rotation.z=Math.sin(t*2.3)*.07;};}
 r.cloth=cloth;r.tunic=[skirt,top];
}
/* clip = null: copia a pose do jogo (treinos, parkour, golpes especiais); senão toca a animação do modelo */
const XAXIS=new THREE.Vector3(1,0,0),Q1=new THREE.Quaternion(),Q2=new THREE.Quaternion(),Q3=new THREE.Quaternion(),P1=new THREE.Vector3();
function kkDrive(r,clip,dt){const R=r.rest;for(const s of R){s.b.quaternion.copy(s.raw);s.b.position.copy(s.rawP);}
 if(clip&&r.act[clip[0]]){const a=r.act[clip[0]];if(r.cur!==a){r.mixer.stopAllAction();a.reset().play();r.cur=a;r.soft=.14;}
   const dur=a.getClip().duration;if(clip[1]!==null){a.time=clamp(clip[1],0,.999)*dur;r.mixer.update(0);}else r.mixer.update(dt*(clip[2]||1));
   for(const s of R){s.raw.copy(s.b.quaternion);s.rawP.copy(s.b.position);}}
 else{if(r.cur){r.cur=null;r.soft=.14;}
   r.root.updateMatrixWorld(true);const inv=r.root.getWorldQuaternion(Q3).invert().clone(),dq={};
   const q=n=>n==='spine'?q('hips').clone().slerp(q('torso'),.5):dq[n]||(dq[n]=inv.clone().multiply(r[n].getWorldQuaternion(new THREE.Quaternion())));
   for(const s of R){s.b.quaternion.copy(s.q);s.b.position.copy(s.p);}
   /* quadril acompanha o esqueleto do jogo */
   const hips=r.bone.hips,target=r.root.worldToLocal(r.hips.getWorldPosition(P1.set(0,0,0))).add(V3(0,.406*KKS+r.legExtra-(r.L.th+r.L.sh+r.L.ft+.06),0).applyQuaternion(q('hips')));
   r.root.updateMatrixWorld(true);hips.position.copy(hips.parent.worldToLocal(r.root.localToWorld(target)));
   const rq=r.root.getWorldQuaternion(new THREE.Quaternion());
   for(const m of r.map){m.b.parent.updateWorldMatrix(true,false);m.b.parent.getWorldQuaternion(Q1);Q2.copy(rq).multiply(q(m.s));if(m.ankle)Q2.multiply(Q3.setFromAxisAngle(XAXIS,r.pose[m.ankle]||0));m.b.quaternion.copy(Q1.invert().multiply(Q2.multiply(m.q)));}}
 /* transição curta entre animações */
 r.soft=Math.max(0,(r.soft||0)-dt);const a=r.soft>0?1-Math.exp(-18*dt):1;for(const s of R){s.out.slerp(s.b.quaternion,a);s.b.quaternion.copy(s.out);}
 if(r.hands)for(const[h,side,j]of r.hands)h.rotation.y=side*PI/2*(1-clamp(r.pose[j]||0,0,1));
 r.bone.upperarml.scale.copy(r.ls.scale);r.bone.upperarmr.scale.copy(r.rs.scale);
 r.bone.head.position.copy(R.find(s=>s.b===r.bone.head).p);if(r.head.position.z){r.hd.parent.updateWorldMatrix(true,false);r.bone.head.position.z+=r.head.position.z/KKS;}}

/* ================= ANIMAÇÕES ================= */
const ease=x=>x*x*(3-2*x);
function basePose(t){const p=zero();p.lsz=.12;p.rsz=-.12;p.le=p.re=-.2;p.tx=Math.sin(t*2)*.015;p.hx=Math.sin(t*2+1)*.02;return p;}
/* ===== ANIMAÇÕES próprias: caminhada, corrida, artes marciais e parkour por quadros-chave ===== */
const smooth=t=>t*t*(3-2*t);
/* quadros: [[u,{junta:valor}],...]; junta omitida volta para a pose de base p */
function kf(p,u,F){u=clamp(u,0,1);let i=0;while(i<F.length-2&&u>F[i+1][0])i++;const[a,A]=F[i],[b,B]=F[i+1],t=smooth(clamp((u-a)/(b-a||1),0,1));
 for(const k of new Set([...Object.keys(A),...Object.keys(B)]))p[k]=lerp(k in A?A[k]:p[k],k in B?B[k]:p[k],t);}
function walkPose(p,ph,sp){const run=clamp((sp-2.2)/2.6,0,1),a=clamp(sp/2.2,0,1),s=Math.sin(ph),c=Math.cos(ph);
 const hip=lerp(.52,.92,run)*a,lift=lerp(.95,2,run)*a;
 p.lhx=-s*hip-run*.22;p.rhx=s*hip-run*.22;
 /* joelho: dobra alto na passagem e amortece no apoio */
 p.lk=a*(Math.pow(Math.max(0,c),1.4)*lift+Math.max(0,-c)*Math.max(0,s)*lerp(.25,.55,run)+.06);
 p.rk=a*(Math.pow(Math.max(0,-c),1.4)*lift+Math.max(0,c)*Math.max(0,-s)*lerp(.25,.55,run)+.06);
 p.la=(s>0?-.32:.3)*Math.abs(s)*a;p.ra=(s<0?-.32:.3)*Math.abs(s)*a;
 const arm=lerp(.42,1.15,run)*a;p.lsx=s*arm;p.rsx=-s*arm;p.lsz=.1+.06*run;p.rsz=-.1-.06*run;
 p.le=-lerp(.22,1.55,run)-Math.max(0,-s)*lerp(.35,.25,run)*a;p.re=-lerp(.22,1.55,run)-Math.max(0,s)*lerp(.35,.25,run)*a;
 p.py=-s*lerp(.1,.16,run)*a;p.ty=s*lerp(.14,.28,run)*a;p.tz=c*.035*a;p.tx=lerp(.05,.3,run)*a;p.hx=-p.tx*.65;p.hy=-(p.py+p.ty)*.8;}
/* base de luta: pé esquerdo à frente, queixo baixo, punhos altos */
function guard(p){Object.assign(p,{lsx:-.85,lsz:.12,le:-1.9,rsx:-.55,rsz:-.12,re:-2.15,lhx:-.42,lhz:.1,lk:.5,rhx:.22,rhz:-.14,rk:.42,py:-.3,ty:-.12,tx:.14,hy:.38,hx:.04,la:-.05,ra:.15});}
function atkPose(p,kind,u){guard(p);
 if(kind==='jab')p.lw=Math.sin(clamp((u-.2)/.65,0,1)*PI);else if(kind==='cross')p.rw=Math.sin(clamp((u-.2)/.65,0,1)*PI);
 if(kind==='jab')kf(p,u,[[0,{}],[.22,{lsx:-.6,le:-2.2,ty:.02,lk:.62}],[.48,{lsx:-1.6,le:-.02,lsz:-.05,py:-.42,ty:-.45,hy:.8,lhx:-.62,lk:.58,rk:.2,tx:.2}],[.6,{lsx:-1.58,le:-.04,lsz:-.05,py:-.42,ty:-.45,hy:.8,lhx:-.62,lk:.58,rk:.2}],[1,{}]]);
 else if(kind==='cross')kf(p,u,[[0,{}],[.26,{rsx:-.35,re:-2.3,py:-.5,ty:-.3,rk:.65,hy:.55}],[.48,{rsx:-1.6,re:-.02,rsz:.12,py:.38,ty:.55,hy:-.8,tx:.26,lk:.72,lhx:-.55,rhx:.5,rk:.22,ra:.75,lsx:-.65,le:-2.2}],[.62,{rsx:-1.55,re:-.06,rsz:.12,py:.36,ty:.52,hy:-.78,tx:.24,lk:.7,lhx:-.55,rhx:.5,rk:.22,ra:.75,lsx:-.65,le:-2.2}],[1,{}]]);
 else if(kind==='hook')kf(p,u,[[0,{}],[.3,{rsx:-.45,rsz:-1.15,re:-1.7,py:-.65,ty:-.55,lk:.7,rk:.75,tx:.22}],[.5,{rsx:-1.35,rsz:-.45,re:-1.55,py:.35,ty:.6,hy:-.7,rk:.3,rhx:.35,ra:.7}],[.68,{rsx:-1.3,rsz:.35,re:-1.7,py:.5,ty:.75,hy:-.9,ra:.75}],[1,{}]]);
 else if(kind==='front')kf(p,u,[[0,{}],[.28,{rhx:-1.55,rk:2.25,ra:.2,lhx:0,lk:.3,py:0,ty:0,hy:0,tx:-.02}],[.48,{rhx:-1.72,rk:.04,ra:-.55,lhx:.14,lk:.16,py:.18,ty:-.1,tx:-.34,hx:.28,lsx:-.5,rsx:.35,re:-.9,rsz:-.5}],[.62,{rhx:-1.68,rk:.12,ra:-.5,lhx:.14,lk:.16,py:.18,tx:-.32,hx:.28,lsx:-.5,rsx:.35,re:-.9,rsz:-.5}],[.8,{rhx:-1.4,rk:2.1,ra:.2,lhx:0,lk:.3,tx:0}],[1,{}]]);
 else if(kind==='round'){p.ry=smooth(clamp((u-.12)/.72,0,1))*PI*2;kf(p,u,[[0,{}],[.24,{rhx:-1,rhz:-1,rk:2.2,lk:.45,tz:.25,py:0}],[.48,{rhx:-.35,rhz:-1.6,rk:.06,ra:-.6,lk:.14,lhx:0,tz:.55,hy:0,tx:0,lsx:-.3,lsz:1.1,le:-.6,rsx:.45,rsz:-.5,re:-.5}],[.66,{rhx:-.35,rhz:-1.55,rk:.1,ra:-.6,lk:.14,tz:.52,lsz:1.1,le:-.6,rsx:.45,re:-.5}],[.84,{rhx:-.9,rhz:-.7,rk:2,tz:.15}],[1,{}]]);}
 else if(kind==='meia'){p.ry=smooth(clamp((u-.08)/.84,0,1))*PI*2;const low={tx:1.25,hx:-.5,py:0,ty:0,hy:0,lhx:-.75,lk:1.15,lhz:.45,rhx:-.15,rk:.04,rsx:-1.5,rsz:-.1,re:-.05,lsx:-.3,lsz:1.3,le:-.7};
  kf(p,u,[[0,{}],[.28,low],[.5,Object.assign({},low,{rhx:-1.15,rhz:-1.75,ra:-.55,tx:1.05})],[.68,Object.assign({},low,{rhz:-1.2})],[1,{}]]);}
 else if(kind==='palm')kf(p,u,[[0,{}],[.3,{lsx:.35,rsx:.35,le:-2.1,re:-2.1,lsz:.25,rsz:-.25,py:-.55,ty:-.3,lhx:-.75,lk:1.25,rhx:.3,rk:1.05,lhz:.3,rhz:-.3,tx:.05}],[.48,{lsx:-1.5,rsx:-1.6,le:-.02,re:-.02,lsz:-.04,rsz:.04,py:.1,ty:.1,hy:-.1,tx:.34,lhx:-1,lk:1.1,rhx:.75,rk:.08,ra:.6}],[.68,{lsx:-1.5,rsx:-1.55,le:-.04,re:-.04,py:.1,ty:.1,hy:-.1,tx:.32,lhx:-1,lk:1.1,rhx:.75,rk:.08,ra:.6}],[1,{}]]);
 /* autodefesa: empurrar para abrir distância, palma no queixo e canelada baixa */
 else if(kind==='push')kf(p,u,[[0,{}],[.26,{lsx:-.45,rsx:-.45,le:-2.2,re:-2.2,py:0,ty:0,hy:0,tx:.02,lk:.6,rk:.55}],[.48,{lsx:-1.45,rsx:-1.45,le:-.12,re:-.12,lsz:.06,rsz:-.06,py:0,ty:0,hy:0,tx:.3,lhx:-.75,lk:.75,rhx:.5,rk:.12,ra:.55}],[.66,{lsx:-1.4,rsx:-1.4,le:-.2,re:-.2,py:0,ty:0,hy:0,tx:.28,lhx:-.75,lk:.75,rhx:.5,rk:.12,ra:.55}],[1,{}]]);
 else if(kind==='heel')kf(p,u,[[0,{}],[.25,{rsx:-.2,re:-2.1,py:-.45,ty:-.3,rk:.6}],[.48,{rsx:-1.75,re:-.3,py:.25,ty:.4,hy:-.6,tx:.2,lhx:-.55,lk:.65,rhx:.4,rk:.2,ra:.6}],[.64,{rsx:-1.7,re:-.35,py:.25,ty:.4,hy:-.6,tx:.2,lhx:-.55,lk:.65,rhx:.4,rk:.2,ra:.6}],[1,{}]]);
 else if(kind==='shin')kf(p,u,[[0,{}],[.28,{rhx:-.55,rk:1.35,lhx:-.1,lk:.35,py:0,ty:0,hy:0,tx:.02}],[.48,{rhx:-.8,rk:.12,ra:-.35,lhx:.05,lk:.28,py:.12,tx:-.1,hx:.2,lsz:.35,rsz:-.35}],[.66,{rhx:-.6,rk:.5,lk:.3,tx:0}],[1,{}]]);
 else if(kind==='upper')kf(p,u,[[0,{}],[.28,{rsx:.25,re:-1.9,lk:1,rk:.9,py:-.4,ty:-.3,tx:.3}],[.48,{rsx:-2.1,re:-1.5,py:.35,ty:.45,hy:-.6,lk:.25,rk:.15,tx:-.12}],[.64,{rsx:-2.3,re:-1.35,py:.35,ty:.45,hy:-.6,lk:.25,rk:.15,tx:-.12}],[1,{}]]);
 else if(kind==='side'){p.ry=-PI/2*smooth(clamp(Math.min(u/.3,(1-u)/.25),0,1));kf(p,u,[[0,{}],[.3,{lhx:-.3,lhz:1,lk:2.2,rhx:0,rk:.3,py:0,ty:0,hy:.9,tz:.25,tx:0}],[.48,{lhx:0,lhz:1.6,lk:.04,rhx:0,rk:.15,py:0,ty:0,hy:1.2,tz:.6,tx:0,lsz:.5,rsz:-.9,re:-.8}],[.66,{lhx:0,lhz:1.55,lk:.1,rhx:0,rk:.15,py:0,ty:0,hy:1.2,tz:.55,tx:0,lsz:.5,rsz:-.9,re:-.8}],[.84,{lhx:-.3,lhz:.8,lk:2,hy:.6,tz:.2}],[1,{}]]);}
 else if(kind==='axe')kf(p,u,[[0,{}],[.3,{rhx:-1.5,rk:.5,lhx:0,lk:.2,py:0,ty:0,hy:0,tx:-.05}],[.44,{rhx:-2.75,rk:.02,ra:-.2,lhx:.1,lk:.18,tx:-.32,hx:.25,py:.15,lsz:.7,rsz:-.7}],[.6,{rhx:-.8,rk:.1,lhx:-.1,lk:.45,tx:.15,py:.1}],[.75,{rhx:-.2,rk:.4,lk:.5}],[1,{}]]);
 else if(kind==='martelo'){p.ry=PI/2*smooth(clamp(Math.min(u/.3,(1-u)/.25),0,1));kf(p,u,[[0,{}],[.3,{rhx:-.5,rhz:-1.1,rk:2.3,lhx:0,lk:.4,py:0,ty:0,hy:-.8,tz:-.3,tx:0}],[.48,{rhx:-.2,rhz:-1.85,rk:.05,lhx:0,lk:.3,py:0,ty:0,hy:-1.1,tz:-.75,tx:0,lsx:.2,lsz:1.2,le:-.1,rsz:-.4}],[.64,{rhx:-.2,rhz:-1.8,rk:.1,lk:.3,py:0,ty:0,hy:-1.1,tz:-.7,tx:0,lsz:1.2,le:-.1}],[.84,{rhx:-.5,rhz:-.9,rk:2,tz:-.2}],[1,{}]]);}
 else if(kind==='rasteira'){p.ry=smooth(clamp((u-.1)/.8,0,1))*PI*2;const low={lhx:-1.6,lk:2.4,rhx:-.35,rhz:-1.25,rk:.04,tx:.75,hx:-.5,py:0,ty:0,hy:0,lsx:-1.1,le:-.1,lsz:.3,rsx:-1.3,re:-1.6};
  kf(p,u,[[0,{}],[.25,low],[.75,low],[1,{}]]);}
 else if(kind==='armada'){p.ry=smooth(clamp((u-.08)/.82,0,1))*PI*2;kf(p,u,[[0,{}],[.28,{tx:.45,hy:-.9,lk:.6,rk:.6}],[.5,{rhx:-.2,rhz:-1.95,rk:.02,lk:.18,tz:.6,tx:0,lsz:1.1,rsx:.4}],[.68,{rhx:-.25,rhz:-1.7,rk:.05,tz:.5,lsz:1.1}],[1,{}]]);}
 else if(kind==='queixada'){p.ry=-PI*.55*Math.sin(u*PI);kf(p,u,[[0,{}],[.28,{rhx:-.9,rhz:.6,rk:.5,lk:.3}],[.48,{rhx:-2,rhz:-.5,rk:.03,tx:-.2,lsz:.8,rsz:-.8}],[.66,{rhx:-.9,rhz:-1.3,rk:.1,lsz:.8,rsz:-.8}],[1,{}]]);}
 else if(kind==='tornado'){const k=Math.sin(clamp((u-.15)/.7,0,1)*PI);p.ry=smooth(clamp((u-.05)/.85,0,1))*PI*2;kf(p,u,[[0,{}],[.25,{lk:1.2,rk:1.2,tx:.3}],[.52,{rhx:-1.85,rk:.03,lhx:-.9,lk:1.9,tx:-.2,lsx:-1.2,rsx:.4}],[.7,{rhx:-1.5,rk:.2,lhx:-.6,lk:1.4}],[1,{}]]);p.bob=(p.bob||0)+.55*k;}
 else if(kind==='borboletak'){const k=Math.sin(u*PI);p.ry=smooth(clamp((u-.08)/.84,0,1))*PI*2;p.tx=1.25*k;p.hx=-.7*k;p.lhz=.95*k;p.rhz=-.95*k;p.lhx=p.rhx=.35*k;p.lk=p.rk=.15;p.lsz=1.3*k+.12;p.rsz=-p.lsz;p.le=p.re=-.2;p.bob=.6*k;}
 else if(kind==='pegada')kf(p,u,[[0,{}],[.45,{lsx:-1.35,rsx:-1.35,le:-.5,re:-.5,lsz:.1,rsz:-.1,tx:.2,lk:.5,rk:.4}],[.75,{lsx:-.9,rsx:-.9,le:-1.6,re:-1.6,tx:-.05,lk:.55,rk:.55}],[1,{}]]);
 else if(kind==='ogoshi'){p.ry=-PI*.8*Math.sin(u*PI);kf(p,u,[[0,{}],[.3,{lsx:-1.4,rsx:-1.2,le:-.9,re:-1,lk:1,rk:1,tx:.2}],[.55,{lsx:-1,rsx:-.3,le:-.5,re:-1.6,tx:.95,ty:.6,lk:.7,rk:.7,hx:-.2}],[.75,{lsx:-.6,rsx:-.2,le:-.3,tx:.9,ty:.7,lk:.6,rk:.6}],[1,{}]]);}
 else if(kind==='seoi'){p.ry=PI*Math.sin(u*PI);kf(p,u,[[0,{}],[.28,{lsx:-1.5,rsx:-1.6,le:-.8,re:-1.5,lk:1.3,rk:1.3,tx:.1}],[.55,{lsx:-2.6,rsx:-2.4,le:-1.5,re:-1.5,tx:1.15,lk:1,rk:1,hx:-.4}],[.75,{lsx:-1,rsx:-.9,le:-.4,re:-.4,tx:1.25,lk:.8,rk:.8}],[1,{}]]);}
 else if(kind==='osoto')kf(p,u,[[0,{}],[.3,{lsx:-1.4,rsx:-1.4,le:-.8,re:-.8,rhx:-1.1,rk:.2,lk:.4,tx:-.1}],[.55,{lsx:-.9,rsx:-1.2,le:-.5,re:-.4,rhx:.95,rk:.05,lk:.55,tx:.75,hx:-.3}],[.75,{rhx:.8,rk:.1,tx:.65,lk:.5}],[1,{}]]);
 else if(kind==='ashi')kf(p,u,[[0,{}],[.3,{lsx:-1.3,rsx:-1.3,le:-1,re:-1,rhz:-.8,rhx:-.2,rk:.1,lk:.5}],[.55,{lsx:-1.1,rsx:-1.5,le:-.6,re:-.6,rhz:.5,rhx:-.35,rk:.05,lk:.5,ty:.4}],[1,{}]]);
 else if(kind==='tomoe'){kf(p,u,[[0,{}],[.22,{lsx:-1.4,rsx:-1.4,le:-.9,re:-.9,lk:1.4,rk:1.4}],[.5,{lsx:-2.2,rsx:-2.2,le:-.3,re:-.3,rhx:-1.9,rk:.05,lhx:-1.2,lk:1.5,tx:-.1}],[.75,{lhx:-1.3,rhx:-1.3,lk:1.6,rk:1.6,tx:.4}],[1,{}]]);const k=Math.sin(clamp((u-.2)/.6,0,1)*PI);p.rx=-1.45*k;p.bob=(p.bob||0)-.28*k;}
 else if(kind==='kiblast')kf(p,u,[[0,{}],[.34,{lsx:.55,rsx:.55,le:-1.7,re:-1.7,lsz:-.1,rsz:.1,py:-.6,ty:-.55,hy:.9,lk:.9,rk:.85}],[.5,{lsx:-1.55,rsx:-1.55,le:0,re:0,lsz:-.12,rsz:.12,py:0,ty:0,hy:0,tx:.25,lhx:-.8,lk:.9,rhx:.55,rk:.3}],[.75,{lsx:-1.55,rsx:-1.55,le:0,re:0,lsz:-.12,rsz:.12,py:0,ty:0,hy:0,tx:.2,lhx:-.8,lk:.9,rhx:.55,rk:.3}],[1,{}]]);}
/* parado: respira e troca o peso de perna */
function idlePose(p,t,shy){const br=Math.sin(t*2.1),w=Math.sin(t*.55);p.tx=br*.02;p.hx=-br*.012;p.lsz=.12+br*.025;p.rsz=-.12-br*.025;p.le=p.re=-.22-br*.04;p.py=w*.06;p.ty=-w*.04;p.tz=w*.025;p.lk=.06+Math.max(0,w)*.14;p.rk=.06+Math.max(0,-w)*.14;p.hy=Math.sin(t*.37)*.16;
 if(shy){Object.assign(p,{tx:.24+br*.02,hx:.3,hy:w*.12,lsx:-.3,rsx:-.34,le:-.85,re:-.9,lsz:-.02,rsz:.02,lhz:-.05,rhz:.05,lk:.2,rk:.24,lhx:-.1,rhx:-.08});}}
function airPose(p,vy){const t=clamp((5-vy)/11,0,1);   /* 0 impulso, .5 topo, 1 queda */
 kf(p,t,[[0,{lhx:.05,lk:.08,la:.6,rhx:.2,rk:.25,ra:.6,lsx:-2.7,rsx:-2.5,le:-.25,re:-.3,lsz:.25,rsz:-.25,tx:-.06,hx:-.15}],[.45,{lhx:-1.25,lk:1.9,la:.1,rhx:-.55,rk:1.55,ra:.2,lsx:-1.2,rsx:-.5,le:-.8,re:-.7,lsz:.55,rsz:-.55,tx:.22,hx:-.05}],[1,{lhx:-.6,lk:.55,la:-.25,rhx:-.15,rk:.45,ra:-.2,lsx:-.5,rsx:-.3,le:-.5,re:-.5,lsz:1.15,rsz:-1.15,tx:.14,hx:.15}]]);}
function climbPose(p,u,vault,kind){
 if(kind==='kong')return kf(p,u,[[0,{lsx:-2.7,rsx:-2.7,le:-.2,re:-.2,tx:.3,lhx:.2,lk:.3,rhx:.4,rk:.4}],[.4,{lsx:-1.3,rsx:-1.3,le:-.05,re:-.05,tx:1.15,hx:-.9,lhx:-2.3,lk:2.4,rhx:-2.3,rk:2.4}],[.7,{lsx:.6,rsx:.6,le:-.1,re:-.1,tx:.25,hx:-.2,lhx:-1.9,lk:1.6,rhx:-1.9,rk:1.6}],[1,{lsx:-1,rsx:-1,le:-.5,re:-.5,tx:.25,lhx:-.8,lk:1.1,rhx:-.5,rk:.9}]]);
 if(kind==='speed')return kf(p,u,[[0,{lsx:-1.2,tx:.2}],[.45,{lsx:-.5,lsz:.5,le:-.1,rsx:-1.6,rsz:-1,rz:-1,lhx:-1.3,lk:.5,rhx:-.9,rk:.9,lhz:.5,hx:.1}],[.75,{lsx:.3,lsz:.8,rz:-.5,lhx:-1,lk:.8,rhx:-.3,rk:.7}],[1,{lhx:-.5,lk:.6,rk:.4}]]);
 if(vault)kf(p,u,[[0,{lsx:-1.9,rsx:-1.9,le:-.3,re:-.3,tx:.4,lhx:-.5,lk:.9,rhx:.4,rk:.5}],[.4,{lsx:-1.1,rsx:-1.1,le:-.05,re:-.05,tx:.85,hx:-.6,lhx:-2.1,lk:2.35,rhx:-2,rk:2.3}],[.7,{lsx:.5,rsx:.5,le:-.1,re:-.1,tx:.35,hx:-.2,lhx:-1.7,lk:1.5,rhx:-1.3,rk:1.6}],[1,{lsx:-.3,rsx:.2,le:-.6,re:-.6,tx:.2,lhx:-.7,lk:.8,rhx:.15,rk:.5}]]);
 else kf(p,u,[[0,{lsx:-3,rsx:-2.95,le:-.15,re:-.15,lsz:.15,rsz:-.15,tx:-.05,hx:-.35,lhx:-.5,lk:.9,rhx:-.1,rk:.4}],[.25,{lsx:-2.4,rsx:-2.3,le:-1.9,re:-1.9,tx:.1,lhx:-1.3,lk:1.9,rhx:-.2,rk:.9}],[.5,{lsx:-.7,rsx:-.6,le:-1.6,re:-1.6,tx:.65,hx:-.5,lhx:-.4,lk:.8,rhx:-.6,rk:1.6}],[.72,{lsx:.15,rsx:-.5,le:-.1,re:-.4,tx:.6,lhx:.3,lk:.6,rhx:-1.9,rhz:-.7,rk:2.2}],[1,{lsx:-.2,rsx:.1,le:-.6,re:-.6,tx:.22,lhx:-.6,lk:1,rhx:-.3,rk:.9}]]);}
function rollPose(p,u){p.rx=smooth(clamp((u-.08)/.76,0,1))*PI*2;
 kf(p,u,[[0,{}],[.2,{tx:.75,hx:.5,lhx:-1.2,lk:1.7,rhx:-.7,rk:1.5,lsx:-1.7,rsx:-1.5,le:-.7,re:-1.1,ry:0}],[.5,{tx:1.05,hx:.75,lhx:-2.1,lk:2.4,rhx:-1.8,rk:2.3,lsx:-1.1,rsx:-.8,le:-1.7,re:-1.9}],[.82,{tx:.6,hx:.1,lhx:-1.5,lk:2,rhx:-.4,rk:1.7,lsx:-.9,rsx:.2,le:-.6,re:-.6}],[1,{}]]);}
function wallRunPose(p,t){walkPose(p,t*17,6);p.tx=-.22;p.hx=-.25;p.lsx=-2.5+Math.sin(t*17)*.5;p.rsx=-2.5-Math.sin(t*17)*.5;p.le=p.re=-.7;}

/* ===== membros próprios (braços, mãos, pernas e botas) presos aos ossos ===== */
function limbParts(r,bone,holder,k,c,skinColor,armColor){
 const M=col=>new THREE.MeshLambertMaterial({color:col,emissive:col,emissiveIntensity:.14});
 const skin=M(skinColor),sleeve=r.sleeve=M(armColor),pants=M(c.pants||0x4a3f55),boot=M(c.boot||0x7a3e24),sole=M(0x2a1c18),wrap=M(c.scarf||c.belt);
 r.root.updateMatrixWorld(true);
 const pos=b=>r.root.worldToLocal(b.getWorldPosition(new THREE.Vector3())).divideScalar(k);
 const at=b=>holder(b,0,0,0);
 const add=(par,geo,m,x=0,y=0,z=0,sx=1,sy=1,sz=1)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;par.add(o);return o;};
 const ball=new THREE.SphereGeometry(1,14,10);
 /* segmento afilado de um osso até o próximo; o eixo Y local segue o membro */
 const seg=(a,b,r1,r2,m,kind)=>{const d=pos(b).sub(pos(a)),len=d.length(),g=new THREE.Group();at(a).add(g);g.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());
  add(g,new THREE.CylinderGeometry(r2,r1,len,14,1,true),m,0,len/2,0);add(g,ball,m,0,0,0,r1,r1,r1);add(g,ball,m,0,len,0,r2,r2,r2);r.segs[kind].push(g);return{g,len};};
 r.segs={arm:[],leg:[]};r.wraps=[];r.hands=[];r.meshes.forEach(m=>m.visible=false);
 for(const s of['l','r']){
  seg(bone['upperarm'+s],bone['lowerarm'+s],.098,.074,sleeve,'arm');
  const fore=seg(bone['lowerarm'+s],bone['wrist'+s],.076,.056,skin,'arm');
  /* punho da manga e bandagens de luta */
  add(fore.g,new THREE.TorusGeometry(.078,.022,8,18),sleeve,0,.02,0).rotation.x=PI/2;
  for(let i=0;i<3;i++){const t=add(fore.g,new THREE.TorusGeometry(.064-i*.002,.017,6,16),wrap,0,fore.len*(.6+i*.16),0);t.rotation.x=PI/2+(i%2?.12:-.12);r.wraps.push(t);}
  /* mão: palma, dedos fechados e polegar */
  const hand=new THREE.Group();fore.g.add(hand);hand.position.y=fore.len;const side=s==='l'?1:-1;hand.rotation.y=side*PI/2;r.hands.push([hand,side,s+'w']);
  add(hand,ball,skin,0,.072,0,.075,.088,.058);for(let i=0;i<4;i++)add(hand,ball,skin,(i-1.5)*.034,.14,-.012,.021,.03,.03);add(hand,ball,skin,-side*.066,.07,-.022,.028,.05,.028).rotation.z=side*.5;
  const th=seg(bone['upperleg'+s],bone['lowerleg'+s],.125,.092,pants,'leg'),sh=seg(bone['lowerleg'+s],bone['foot'+s],.092,.07,pants,'leg');
  add(sh.g,new THREE.CylinderGeometry(.086,.098,sh.len*.62,14),boot,0,sh.len*.69,0);add(sh.g,new THREE.TorusGeometry(.096,.022,8,18),wrap,0,sh.len*.38,0).rotation.x=PI/2;
  /* bota: acompanha o osso do pé; bico para a frente */
  const f=pos(bone['foot'+s]),foot=at(bone['foot'+s]),h=r.footH;
  add(foot,ball,boot,0,-h+.075,.045,.098,.08,.155);add(foot,ball,boot,0,-h+.1,-.02,.092,.1,.092);add(foot,BOX,sole,0,-h+.018,.045,.17,.036,.29);}
}
const STYLES={
 basico:{name:'Autodefesa',p:['push','heel'],k:['shin']},
 boxe:{name:'Boxe',p:['jab','cross','hook','upper'],k:['front'],mul:1.25},
 capoeira:{name:'Capoeira',p:['jab','cross'],k:['meia','martelo','rasteira','round'],mul:1.2,area:true},
 kungfu:{name:'Kung Fu',p:['jab','cross','palm'],k:['front','side','axe','round'],mul:1.45},
 judo:{name:'Judô',p:['pegada','ogoshi'],k:['osoto','ashi'],mul:1.3}
};
/* golpes avançados, liberados ao longo da faculdade e do estágio */
const ADV={capoeira:[['k',15,'armada'],['k',17,'queixada']],kungfu:[['k',17,'tornado'],['k',20,'borboletak']],judo:[['p',17,'seoi'],['k',20,'tomoe']]};
const movesOf=(id,b)=>[...(ADV[id]||[]).filter(a=>a[0]===b&&S.q>=a[1]).map(a=>a[2]),...STYLES[id][b]];
const ATK={jab:{d:.34,dmg:6,r:1.35,a:1.1},cross:{d:.4,dmg:8,r:1.45,a:1.1},hook:{d:.48,dmg:12,r:1.35,a:1.3,kb:4},front:{d:.52,dmg:11,r:1.65,a:1,kb:4},round:{d:.66,dmg:14,r:1.8,a:4,kb:6},meia:{d:.75,dmg:15,r:2,a:4,kb:6},palm:{d:.55,dmg:17,r:1.6,a:1.2,kb:8},kiblast:{d:.6,dmg:0,r:0,a:0},push:{d:.46,dmg:6,r:1.35,a:1.2,kb:7},heel:{d:.4,dmg:7,r:1.3,a:1.1,kb:3},shin:{d:.5,dmg:9,r:1.45,a:1.1,kb:3},
 upper:{d:.46,dmg:12,r:1.3,a:1.1,kb:4},side:{d:.56,dmg:13,r:1.75,a:1,kb:6},axe:{d:.62,dmg:15,r:1.6,a:1,kb:3},martelo:{d:.56,dmg:13,r:1.75,a:1.2,kb:5},rasteira:{d:.66,dmg:10,r:1.7,a:4,kb:6},
 armada:{d:.72,dmg:18,r:1.9,a:4,kb:7},queixada:{d:.66,dmg:17,r:1.8,a:1.6,kb:6},tornado:{d:.8,dmg:22,r:1.9,a:4,kb:8},borboletak:{d:.82,dmg:20,r:1.9,a:4,kb:7},
 pegada:{d:.4,dmg:6,r:1.3,a:1.1,kb:-1},ogoshi:{d:.66,dmg:16,r:1.4,a:1.2,thr:1},seoi:{d:.72,dmg:22,r:1.45,a:1.2,thr:1},osoto:{d:.6,dmg:15,r:1.5,a:1.1,thr:1},ashi:{d:.46,dmg:10,r:1.6,a:1.6,thr:1},tomoe:{d:.85,dmg:24,r:1.45,a:1.1,thr:1}};
const ATKN={upper:'Uppercut',side:'Chute lateral',axe:'Chute machado',martelo:'Martelo',rasteira:'Rasteira',armada:'Armada',queixada:'Queixada',tornado:'Chute tornado',borboletak:'Chute borboleta',pegada:'Pegada (kumi-kata)',ogoshi:'O-goshi',seoi:'Seoi-nage',osoto:'O-soto-gari',ashi:'De-ashi-barai',tomoe:'Tomoe-nage'};

/* ================= ESTADO ================= */
const fresh=()=>({lv:1,xp:0,pts:0,for:1,agi:1,vig:1,ki:1,v:2,q:0,n:0,frag:[],done:{},styles:['basico'],style:'basico',sk:{}});
let S=fresh(), saved=null;
try{saved=JSON.parse(localStorage.getItem('superacao-v1'));}catch(e){}
const save=()=>{try{localStorage.setItem('superacao-v1',JSON.stringify(S));}catch(e){}};
const maxHp=()=>60+S.vig*12+S.lv*5, maxEn=()=>50+S.ki*10+S.vig*3, need=()=>40+S.lv*35;
const SKILLS=[
 {id:'djump',name:'Pulo duplo',req:3,q:4,desc:'Segundo salto no ar, com mortal'},
 {id:'wall',name:'Corrida na parede',req:4,q:4,desc:'Corra contra a parede e salte dela'},
 {id:'blast',name:'Rajada de Ki',req:10,q:14,desc:'Só depois do colégio'},
 {id:'iron',name:'Guarda de ferro',req:3,desc:'Recebe 25% menos dano'}];

const HERO={skin:0xf2c29a,hair:0x4a2b18,shirt:0xf4f4f8,pants:0x34518f,shoe:0xd9481c,pack:true,iris:0x2a5a8a};
const heroes=[makeRig(HERO),makeRig({...HERO,lp:true}),makeChibi({...HERO,iris:0x3f86c9}),makeToon({...HERO,shirt:0xf6f1e4,iris:0x2f7fd0,shoe:0x9a4a24,collar:0xd9481c,wrap:0xd9481c,cute:true})];
let look=3;try{const v=localStorage.getItem('superacao-look4');if(v!==null&&heroes[+v])look=+v;}catch(e){}
let hero=heroes[look];heroes.forEach(h=>h.root.visible=h===hero);
const P={x:-2,y:0,z:5,vx:0,vy:0,vz:0,yaw:.25,ground:true,hp:80,en:60,ph:0,atk:null,combo:0,comboT:0,dodge:0,inv:0,hurt:0,coyote:0,jbuf:0,jumps:0,flip:0,trick:null,ti:-1,land:0,climb:null,wallT:0,wall:null,buff:null,buffT:0,mood:'sad',moodT:0,sit:false};
function applyGrowth(){const g=clamp((S.lv-1)/9,0,1);
 if(hero.kk){const m=clamp((S.for-1)/10,0,1),i=stageOf(S.q),a=STAGES[i];hero.root.scale.setScalar(a.h+g*.03);setStage(hero,i);hero.grow(a.head,(.78+Math.min(i,3)*.09+m*.25),(.8+Math.min(i,3)*.08+m*.12),a.body+m*.1);
  hero.wraps.forEach(w=>w.visible=S.styles.length>1);
  hero.band.visible=hero.tail.visible=S.lv>=3;hero.pack.visible=S.q<4;return;}setBody(hero,lerp(.8,1.08,g),hero.toon?lerp(1,.88,g):hero.chibi?lerp(1.04,.92,g):lerp(1.12,.92,g),clamp((S.for-1)/10,0,1));
 hero.band.visible=hero.tail.visible=S.lv>=3; hero.pack.visible=S.q<4; hero.chest.material=(hero.mat||mat)(S.q>=10?0xf0a32b:S.q>=4?0x2e9bd6:0xf4f4f8);}


/* ================= VOZES (narração com a voz do aparelho) ================= */
const Voz={ok:true,synth:'speechSynthesis'in window&&'SpeechSynthesisUtterance'in window,on:true,n:0,last:'',lastAt:0,
 /* g: f/m · p: tom · r: ritmo */
 quem(who){const age=typeof STAGES!=='undefined'?STAGES[stageOf(S.q)].age:8;
  if(who==='Nino')return{g:'m',p:age<=8?1.7:age<=12?1.5:age<=15?1.2:1.02,r:1};
  if(/Celeste|Dona Lu|Rosa/.test(who))return{g:'f',p:.85,r:.86};
  if(/^Seu Bento/.test(who))return{g:'m',p:.65,r:.85};
  const fem=/^(Lia|Duda|Bia|Nara|Profa|Professora|Coord|Gestora|Márcia|Ouvidora|Veterana|Policial|Dona)/.test(who);
  const crianca=age<=12&&/^(Lia|Caio|Rico|Menino|Dudu|Leco)/.test(who);
  if(fem)return{g:'f',p:crianca?1.55:/Lia|Duda|Bia|Veterana/.test(who)?1.25:1.02,r:/Profa|Professora|Coord|Gestora|Ouvidora|Márcia/.test(who)?.93:1};
  if(/Ferrão|Vargas|Duarte|Salles|Brutão|Veterano|Valentão$|Capanga|Assaltante/.test(who))return{g:'m',p:.6,r:.98};
  if(/^Caio|^Brito|^Jaca|Kadu|Comparsa|Igor/.test(who))return{g:'m',p:crianca?1.3:.8,r:1.05};
  if(/^Rico|^Sandro|^Pino|Caco|Vitor|Monitor|Amigo|Passageiro|Vendedor|Dudu|Leco/.test(who))return{g:'m',p:crianca?1.45:1.15,r:1.1};
  if(/Vigia|Guarda|Fiscal|Motorista|Segurança|Tomé/.test(who))return{g:'m',p:.75,r:.92};
  if(/Ônibus/.test(who))return{g:'f',p:1.1,r:1.02};
  if(/Menino|Calouro|Beto|Téo|Juca/.test(who))return{g:'m',p:age<=15?1.5:1.1,r:1};
  return{g:'f',p:1,r:.95};},
 vozes(g){const all=speechSynthesis.getVoices().filter(v=>/^pt/i.test(v.lang));const br=all.filter(v=>/br/i.test(v.lang));const l=br.length?br:all;
  const F=/female|femin|luciana|francisca|maria|vit[oó]ria|camila|joana|fernanda|thalita|helo/i,M=/(^|[^e])male|mascul|felipe|daniel|antonio|antônio|reed|rocko|eddy|grandpa/i;
  const same=l.filter(v=>g==='f'?F.test(v.name):!F.test(v.name)&&M.test(v.name));return{list:same.length?same:l,match:same.length>0};},
 /* falas de adultos e narradora vêm gravadas (voices.js); o resto usa a voz do aparelho */
 src:null,cache:{},
 clip(it){const c=window.VOZES||{};return c[it.who+'|'+it.text];},
 corta(){if(this.src){this.src.onended=null;try{this.src.stop();}catch(e){}this.src=null;}document.querySelectorAll('[data-falando]').forEach(e=>{e.style.outline='';delete e.dataset.falando;});},
 falar(items,fim){if(!this.on||!Snd.on)return;items=items.map(it=>({...it,text:TX(it.text)}));if(this.synth)speechSynthesis.cancel();this.corta();const run=++this.n;let i=0;
  const prox=()=>{if(run!==this.n)return;const it=items[i++];if(!it){this.duck(false);fim&&fim();return;}
   const liga=()=>{this.duck(true);if(it.el){it.el.style.outline='4px solid #fff';it.el.dataset.falando=1;}};
   const fimDe=()=>{if(it.el){it.el.style.outline='';delete it.el.dataset.falando;}prox();};
   const data=this.clip(it);
   if(data){Snd.init();const ctx=Snd.ctx,toca=buf=>{if(run!==this.n)return;const s=ctx.createBufferSource(),g=ctx.createGain();g.gain.value=1.25;s.buffer=buf;s.connect(g);g.connect(Snd.master);s.onended=fimDe;this.src=s;liga();s.start();};
    if(this.cache[data])return toca(this.cache[data]);const bin=atob(data),u8=new Uint8Array(bin.length);for(let k=0;k<bin.length;k++)u8[k]=bin.charCodeAt(k);ctx.decodeAudioData(u8.buffer,buf=>{this.cache[data]=buf;toca(buf);},fimDe);return;}
   if(!this.synth)return fimDe();
   const q=this.quem(it.who),{list,match}=this.vozes(q.g),u=new SpeechSynthesisUtterance(it.text.replace(/[()◆❗✓▸⬇…]/g,' ').trim());
   let h=0;for(const c of it.who)h=(h*31+c.charCodeAt(0))>>>0;if(list.length){u.voice=list[h%list.length];u.lang=u.voice.lang;}else u.lang='pt-BR';
   u.pitch=clamp(match||!list.length?q.p:q.g==='m'?q.p*.75:q.p,.3,2);u.rate=q.r;u.volume=/^\(/.test(it.text)?.75:1;
   u.onstart=()=>{if(run===this.n)liga();};u.onend=u.onerror=()=>{if(run===this.n)fimDe();};speechSynthesis.speak(u);};
  prox();},
 parar(){this.n++;if(this.synth)speechSynthesis.cancel();this.corta();this.duck(false);},
 duck(d){if(Snd.mus)Snd.mus.gain.value=d?.1:.34;},
 aviso(t){const now=performance.now();if(t===this.last&&now-this.lastAt<5000)return;this.last=t;this.lastAt=now;this.falar([{who:'Narrador',text:t}]);}};
function toast(t,ms=1900){if(typeof SALA!=='undefined'&&SALA&&!dlgQ&&$('card').classList.contains('hide'))Voz.aviso(t);const e=$('toast');e.textContent=t;e.style.opacity=1;clearTimeout(toast.h);toast.h=setTimeout(()=>e.style.opacity=0,ms);}
function gainXp(n){S.xp+=n;while(S.xp>=need()){S.xp-=need();S.lv++;S.pts+=2;P.hp=maxHp();P.en=maxEn();Snd.fx('level');toast('NÍVEL '+S.lv+'! Nino ficou mais forte');P.moodT=2;burst(P.x,P.y+1,P.z,0xffd23f,30);}applyGrowth();save();}

/* diálogo */
let dlgQ=null;
function say(lines,done){dlgQ={lines,i:0,done};showLine();}
function showLine(){const[who,bruto]=dlgQ.lines[dlgQ.i],txt=TX(bruto);$('dlg').innerHTML='<b></b><div></div><small>'+(PC?'Espaço ou clique para continuar ▸':'toque para continuar ▸')+'</small>';$('dlg').children[0].textContent=who;$('dlg').children[1].textContent=txt;$('dlg').classList.remove('hide');Snd.fx('talk');Voz.falar([{who,text:txt}]);
 if(Voz.ok){const v=document.createElement('button');v.textContent='🔊 Ouvir de novo';v.style.cssText='border:0;border-radius:10px;padding:8px 12px;margin-top:8px;background:#ffd23f;color:#141a33;font:700 14px system-ui';v.onpointerdown=v.onclick=ev=>ev.stopPropagation();v.addEventListener('pointerup',ev=>{ev.stopPropagation();Voz.falar([{who,text:txt}]);});$('dlg').appendChild(v);}}
function nextLine(){if(!dlgQ)return;if(++dlgQ.i<dlgQ.lines.length)return showLine();const d=dlgQ.done;dlgQ=null;$('dlg').classList.add('hide');Voz.parar();d&&d();}
$('dlg').onclick=nextLine;

/* ================= NPCs, inimigos, itens ================= */
function tag(){const d=document.createElement('div');d.className='tag';$('tags').appendChild(d);return d;}
let mestre=makeRig({skin:0xb98060,hair:0xd8d8d8,shirt:0x6b7a3f,pants:0x4a4036,shoe:0x2b2018});setBody(mestre,1.08,.85,.25);mestre.root.position.set(5,0,4);mestre.root.rotation.y=-1.2;
const npcTag=tag();npcTag.textContent='Seu Bento';
const enemies=[];
function enemy(name,x,z,o){const r=makeRig({skin:o.skin||0xd9a079,hair:o.hair||0x222222,shirt:o.shirt,pants:o.pants||0x3a3a48,shoe:0x222222,iris:0x222222});setBody(r,o.scale,.85,o.muscle||.2);
 const e={o,name,r,x,y:o.y||0,z,hx:x,hz:z,hy:o.y||0,hp:o.hp,max:o.hp,dmg:o.dmg,sp:o.sp,kind:o.kind,req:o.req,until:o.until||99,boss:o.boss,xp:o.xp,st:'idle',t:0,cd:1,yaw:0,ph:0,kx:0,kz:0,flash:0,atk:'jab',tag:tag()};
 e.tag.innerHTML='<span></span><div class="bar"><i style="background:#ff4f64"></i></div>';e.tag.firstChild.textContent=name;enemies.push(e);return e;}
enemy('Valentão Caio',9,-6,{shirt:0x8a2f2f,scale:.93,hp:34,dmg:6,sp:2.4,kind:'bully',req:2,until:4,xp:28});
enemy('Maior: Dudu',8,-5,{shirt:0x3b4a6b,scale:1.1,muscle:.25,hp:60,dmg:8,sp:2.7,kind:'maior',req:4,until:7,xp:40});
enemy('Maior: Leco',-8,-8,{shirt:0x6b5a2f,scale:1.13,muscle:.3,hp:66,dmg:8,sp:2.6,kind:'maior',req:4,until:7,xp:40,hair:0x222222});
enemy('Maior: Brito',7,-10,{shirt:0x7a2f2f,scale:1.18,muscle:.45,hp:95,dmg:12,sp:3,kind:'veterano',req:7,until:10,xp:60});
enemy('Maior: Sandro',-6,-13,{shirt:0x2f2f3f,scale:1.2,muscle:.5,hp:105,dmg:12,sp:2.9,kind:'veterano',req:7,until:10,xp:60,hair:0xc9822b});
enemy('Parceiro Davi (treino)',4,12,{shirt:0xe8e8ee,pants:0xe8e8ee,scale:1.2,muscle:.4,hp:220,dmg:2,sp:2.4,kind:'sparring',req:15,xp:10});
enemy('Valentão Rico',-7,-9,{shirt:0x5b3f8a,scale:.95,hp:40,dmg:7,sp:2.5,kind:'bully',req:2,until:4,xp:30,hair:0xc9822b});
enemy('Brutão, o chefe do pátio',1,-15,{shirt:0x222233,scale:1.25,muscle:.6,hp:120,dmg:13,sp:2.3,kind:'brutao',req:3,until:4,xp:90,boss:true});
for(const[x,z,n]of[[-4,-45,'Tito'],[8,-58,'Vex'],[-9,-60,'Nara'],[5,-73,'Grilo']])enemy('Gangue: '+n,x,z,{shirt:0x2b6b5a,scale:1.02,muscle:.35,hp:100,dmg:13,sp:3.3,kind:'gangue',req:9,until:10,xp:45});
enemy('Chefe da gangue: Ferrão',0,-121,{shirt:0xb8322a,pants:0x222222,hair:0xf2f2f2,scale:1.45,muscle:.8,y:.9,hp:340,dmg:19,sp:3.4,kind:'guard',req:14,xp:250,boss:true});

/* elenco no estilo aventura */
const mestreRigs=[mestre,makeToon({skin:0xc98d66,hair:0xe8e8e8,brow:0xe8e8e8,beard:0xf2f2f2,bald:true,shirt:0x5f7d3a,pants:0x54453a,shoe:0x4a3020,iris:0x5a3a20,jaw:true})];
setBody(mestreRigs[1],1.14,.95,.3);mestreRigs[1].root.position.copy(mestre.root.position);
for(const e of enemies){const o=e.o,adult=e.kind==='guard',boss=e.boss;
 const t=makeToon({skin:o.skin||0xe2a77e,hair:o.hair||0x2a2028,shirt:o.shirt,pants:o.pants||0x3a3a52,shoe:0x3a2a24,iris:adult?0xb8322a:0x4a3424,jaw:boss,beard:adult?0xf2f2f2:null,cuff:0x8a8a96,wrap:0x33333f});
 setBody(t,o.scale,.95,o.muscle||.2);t.root.visible=false;e.rigs=[e.r,t];}
function castLook(){const i=look===4?2:look===3?1:0;
 for(const e of enemies){const n=e.rigs[i];if(n===e.r)continue;n.pose={...e.r.pose};n.root.position.copy(e.r.root.position);n.root.rotation.copy(e.r.root.rotation);e.r.root.visible=false;n.root.visible=true;e.r=n;}
 mestreRigs.forEach(m=>m.root.visible=false);mestre=mestreRigs[i];mestre.root.visible=true;}
castLook();

const items=[];
function orb(x,y,z,type,c){const m=new THREE.Group();const core=new THREE.Mesh(new THREE.OctahedronGeometry(.32),new THREE.MeshLambertMaterial({color:c,emissive:c,emissiveIntensity:.6}));m.add(core);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(.5,.035,6,16),mat(0xffffff));ring.rotation.x=PI/2;m.add(ring);m.position.set(x,y,z);scene.add(m);const it={m,type,x,y,z,off:0,c};items.push(it);return it;}
orb(-19.5,3,-9,'fogo',0xff5a1f); orb(16,1,4,'vento',0x6cf0c8); orb(2,4.9,-36,'raio',0xffe83b); orb(-14,1,-58,'pedra',0xc09a6a); orb(12,4.1,-104,'fogo',0xff5a1f); orb(-14,1,-108,'pedra',0xc09a6a);
const frags=[[-14,5.3,-48],[15,6.1,-52],[10,4.3,-68]].map((p,i)=>{const it=orb(...p,'frag',0x8ab4ff);it.id=i;it.m.children[0].visible=false;const c=[0xd9481c,0x2e6fb0,0x5f9d3a][i];box(.46,.54,.26,c,0,0,0,it.m,false);box(.32,.2,.1,0xf0c23a,0,-.1,.17,it.m,false);box(.2,.14,.06,0x3a2a24,0,.34,0,it.m,false);return it;});
const BUFFS={fogo:['Punhos de Fogo',0xff5a1f,'dano em dobro'],vento:['Passo do Vento',0x6cf0c8,'corre e salta mais'],pedra:['Pele de Pedra',0xc09a6a,'quase não sente dano'],raio:['Reflexo de Raio',0xffe83b,'golpes muito rápidos']};

/* partículas e projéteis */
const parts=[];
function burst(x,y,z,c,n=10,up=1){for(let i=0;i<n;i++){const m=new THREE.Mesh(BOX,new THREE.MeshBasicMaterial({color:c}));m.scale.setScalar(rnd(.04,.11));m.position.set(x,y,z);scene.add(m);parts.push({m,vx:rnd(-3,3),vy:rnd(0,4)*up,vz:rnd(-3,3),t:rnd(.25,.6)});}}
const shots=[];
/* ===== KI: ar deslocado (onda de pressão, anéis de choque, riscos de vento, poeira) ===== */
const air=[];
const kiShell=op=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{op:{value:op}},
 vertexShader:'varying vec3 n,v;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=-m.xyz;gl_Position=projectionMatrix*m;}',
 fragmentShader:'uniform float op;varying vec3 n,v;void main(){float r=1.-abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(mix(vec3(.82,.88,.92),vec3(1.),r),op*(.05+pow(r,2.5)));}'});
const KIG={dome:new THREE.SphereGeometry(1,28,12,0,PI*2,0,PI*.5).rotateX(PI/2),ball:new THREE.SphereGeometry(1,24,16),ring:new THREE.RingGeometry(.86,1,40),line:new THREE.BoxGeometry(1,1,1)};
const puffTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
function airAdd(m,life,o={}){scene.add(m);air.push(Object.assign({m,t:0,life,op:o.op??.7,s0:m.scale.clone(),grow:1,v:null},o));return m;}
const basicAir=(c,op)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:op,depthWrite:false,side:THREE.DoubleSide});
function shockRing(x,y,z,yaw,r,grow,life,op,flat){const m=new THREE.Mesh(KIG.ring,basicAir(0xffffff,op));m.position.set(x,y,z);if(flat)m.rotation.x=-PI/2;else m.rotation.y=yaw;m.scale.setScalar(r);airAdd(m,life,{op,grow});}
function puff(x,y,z,vx,vy,vz,size,life,c=0xe8d9bc,op=.75){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:puffTex,color:c,transparent:true,opacity:op,depthWrite:false}));m.position.set(x,y,z);m.scale.setScalar(size);airAdd(m,life,{op,grow:2.4,v:new THREE.Vector3(vx,vy,vz)});}
function streak(x,y,z,yaw,len,vel,life){const m=new THREE.Mesh(KIG.line,basicAir(0xffffff,.85));m.position.set(x,y,z);m.rotation.y=yaw;m.scale.set(.018,.018,len);airAdd(m,life,{op:.85,v:new THREE.Vector3(Math.sin(yaw)*vel,0,Math.cos(yaw)*vel)});}
function kiWave(x,y,z,yaw,size=1){const m=new THREE.Group();m.position.set(x,y,z);m.rotation.y=yaw;
 for(const[s,len,off,op]of[[.52,.5,0,.9],[.38,.4,-.22,.6],[.26,.3,-.4,.45]]){const d=new THREE.Mesh(KIG.dome,kiShell(op));d.scale.set(s*size,s*size,len*size);d.position.z=off;m.add(d);}
 scene.add(m);return m;}
/* disparo: estouro de ar nas mãos e no chão em volta */
function kiRelease(x,y,z,yaw,floor){const fx=Math.sin(yaw),fz=Math.cos(yaw);
 shockRing(x,y,z,yaw,.22,6,.3,.95);shockRing(x-fx*.25,y,z-fz*.25,yaw,.3,3.5,.36,.7);shockRing(x-fx*.6,floor+.06,z-fz*.6,0,.3,8,.45,.8,true);
 for(let i=0;i<16;i++){const a=i/16*PI*2;puff(x-fx*.6+Math.sin(a)*.4,floor+.12,z-fz*.6+Math.cos(a)*.4,Math.sin(a)*rnd(2.5,4),rnd(.1,.7),Math.cos(a)*rnd(2.5,4),rnd(.25,.4),rnd(.3,.5));}
 for(let i=0;i<10;i++){const a=rnd(0,PI*2),q=rnd(.2,.55);streak(x+Math.cos(a)*q*fz,y+Math.sin(a)*q,z-Math.cos(a)*q*fx,yaw,rnd(.5,1.1),rnd(5,11),rnd(.12,.22));}
 shake=.2;}
function kiTrail(s,dt){const p=s.m.position,yaw=s.m.rotation.y,fx=Math.sin(yaw),fz=Math.cos(yaw);const wob=1+Math.sin(time*60)*.07;s.m.scale.set(wob,2-wob,1);
 s.rt=(s.rt||0)-dt;if(s.rt<=0){s.rt=.055;shockRing(p.x-fx*.35,p.y,p.z-fz*.35,yaw,.3,2.8,.28,.55);
  if(p.y-s.floor<1.6)for(const d of[-1,1])puff(p.x+fz*d*.3,s.floor+.1,p.z-fx*d*.3,fz*d*rnd(1.5,3),rnd(.3,1.1),-fx*d*rnd(1.5,3),rnd(.22,.36),rnd(.3,.5));}
 for(let i=0;i<2;i++){const a=rnd(0,PI*2),q=rnd(.3,.6);streak(p.x+Math.cos(a)*q*fz-fx*rnd(0,.6),p.y+Math.sin(a)*q,p.z-Math.cos(a)*q*fx-fz*rnd(0,.6),yaw,rnd(.4,.9),-rnd(2,5),rnd(.1,.18));}}
function kiImpact(x,y,z,yaw){const d=new THREE.Mesh(KIG.ball,kiShell(.9));d.position.set(x,y,z);d.scale.setScalar(.35);airAdd(d,.28,{op:.9,grow:4,shell:true});
 shockRing(x,y,z,yaw,.3,6,.3,.9);shockRing(x,y,z,yaw+PI/2,.25,5,.26,.6);
 for(let i=0;i<14;i++){const a=rnd(0,PI*2),e=rnd(-.4,1);puff(x,y,z,Math.cos(a)*rnd(2,4),e*2.5,Math.sin(a)*rnd(2,4),rnd(.2,.4),rnd(.25,.45),0xffffff,.65);}shake=.22;}
function airUpdate(dt){for(let i=air.length-1;i>=0;i--){const a=air[i];a.t+=dt;const u=a.t/a.life;if(u>=1){scene.remove(a.m);a.m.material.dispose();air.splice(i,1);continue;}
  a.m.scale.copy(a.s0).multiplyScalar(1+(a.grow-1)*(1-(1-u)*(1-u)));const op=a.op*(1-u);if(a.shell)a.m.material.uniforms.op.value=op;else a.m.material.opacity=op;
  if(a.v){a.m.position.addScaledVector(a.v,dt);a.v.multiplyScalar(Math.exp(-4*dt));}}}

/* ===== FASES DA VIDA ESCOLAR: o Nino cresce ===== */
const STAGES=[
 {name:'Ensino Fundamental I',age:8,h:.76,head:.95,len:.86,body:.82,eye:1.08,cloth:0xe6dcc6},
 {name:'Ensino Fundamental II',age:12,h:.9,head:.83,len:1.02,body:.9,eye:.96,cloth:0x2e9bd6,card:'Quatro anos depois. As pernas cresceram, o mundo também.'},
 {name:'Ensino Médio',age:15,h:1.03,head:.74,len:1.16,body:1.02,eye:.84,cloth:0x2f4a86,card:'Três anos depois. Quem era o menor da sala já olha nos olhos.'},
 {name:'Último ano',age:17,h:1.13,head:.68,len:1.26,body:1.1,eye:.78,cloth:0xf0a32b,card:'O ano da formatura. Falta pouco para o colégio acabar.'},
 {name:'Começo da vida adulta',age:18,h:1.16,head:.66,len:1.3,body:1.13,eye:.76,cloth:0x7a2f3a,card:'O colégio ficou para trás. Vêm o ônibus lotado e a faculdade.'},
 {name:'Meio da faculdade',age:20,h:1.19,head:.65,len:1.33,body:1.16,eye:.75,cloth:0x2f6a4a,card:'Metade do curso. As injustiças ficam mais discretas, e as respostas também.'},
 {name:'Estágio',age:22,h:1.21,head:.64,len:1.35,body:1.18,eye:.74,cloth:0xe8e4da,card:'Primeiro trabalho. Agora o que você faz pesa na vida dos colegas.'}];
const stageOf=q=>q<4?0:q<7?1:q<10?2:q<13?3:q<17?4:q<20?5:6;
function chapterCard(i){const s=STAGES[i];$('card').innerHTML='<small></small><h2></h2><p></p><button class="big">Continuar</button>';const c=$('card').children;c[0].textContent='Fase '+(i+1)+' · '+s.age+' anos';c[1].textContent=s.name;c[2].textContent=s.card;c[3].onclick=()=>{Voz.parar();$('card').classList.add('hide');};$('card').classList.remove('hide');Snd.fx('level');Voz.falar([{who:'Narrador',text:s.name+'. '+s.age+' anos. '+s.card}]);}
/* muda altura, proporções, rosto, cabelo e roupa do Nino */
function setStage(r,i){const s=STAGES[i];r.stage=i;r.len=s.len;r.eyeK=s.eye;
 for(const[b,p]of r.stretch){b.copy(p).multiplyScalar(s.len);}
 const L0=r.L0;r.L={th:L0.th*s.len,sh:L0.sh*s.len,ft:L0.ft,ua:L0.ua*s.len,fa:L0.fa*s.len};r.legExtra=r.legExtra0*(1.6*s.len-1)/.6;
 for(const e of r.eyes){e.scale.x=e.userData.w*s.eye;}
 r.blush.forEach(m=>m.visible=i===0);r.plaster.forEach(m=>m.visible=i===0);r.patch.forEach(m=>m.visible=i===0);r.teen.visible=i>=2;r.adult.visible=i>=3;r.brows.forEach(b=>b.scale.y=b.userData.h*(1+Math.min(i,3)*.28));
 r.cloth.color.set(s.cloth);r.cloth.emissive.set(s.cloth);r.sleeve.color.set(s.cloth);r.sleeve.emissive.set(s.cloth);r.setIris(i>=3?0xd89a10:i>=2?0xb06c16:0x8a4a22);}

/* ===== PROVA DE FUGA (parkour contra o relógio) ===== */
const COURSE=[[-2,9],[7,7],[9,-3],[3,-11],[-7,-11],[-13,-2],[-9,8]];
let RUN=null;
const runMark=new THREE.Group();{const gold=new THREE.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:.9}),ring=new THREE.Mesh(new THREE.TorusGeometry(.8,.09,8,28),gold);ring.rotation.x=PI/2;runMark.add(ring);
 const beam=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,4,16,1,true),new THREE.MeshBasicMaterial({color:0xffe98a,transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide}));beam.position.y=2;runMark.add(beam);runMark.visible=false;scene.add(runMark);}
const runSpot={x:-6,z:5,tag:null};
/* um ponto da prova fica em cima de uma caixa: é preciso escalar */
function coursePoints(){const c=solids.filter(s=>!s.off&&!s.noClimb&&s.y1>.5&&s.y1<1.4&&Math.abs((s.x0+s.x1)/2)<19&&Math.abs((s.z0+s.z1)/2)<17).sort((a,b)=>a.x0-b.x0)[0];
 const pts=COURSE.map(([x,z])=>({x,z,y:0}));if(c)pts.splice(4,0,{x:(c.x0+c.x1)/2,z:(c.z0+c.z1)/2,y:c.y1});return pts;}
function startRun(){RUN={pts:coursePoints(),i:0,t:45};P.x=runSpot.x;P.z=runSpot.z;P.y=0;P.vx=P.vy=P.vz=0;toast('PROVA DE FUGA: siga as luzes!',2200);Snd.fx('good');}
function endRun(ok){const left=RUN.t;RUN=null;runMark.visible=false;$('buff').textContent='';if(!ok){Snd.fx('bad');return toast('O tempo acabou. Tente de novo!',2200);}
 Snd.fx('level');toast('Escapou! Sobraram '+Math.ceil(left)+'s',2400);P.moodT=2.5;S.agi+=.3;if(S.q===11)setQ(12);gainXp(30);save();}
function runUpdate(dt){if(!RUN)return;if(dlgQ||TR)return;RUN.t-=dt;const p=RUN.pts[RUN.i];runMark.visible=true;runMark.position.set(p.x,p.y+.1,p.z);runMark.children[0].rotation.z+=dt*2;
 $('buff').textContent=`Fuga ${RUN.i}/${RUN.pts.length} · ${Math.max(0,Math.ceil(RUN.t))}s`;$('buff').style.color='#ffd23f';
 if(Math.hypot(P.x-p.x,P.z-p.z)<1.1&&Math.abs(P.y-p.y)<.6){RUN.i++;Snd.fx('good');burst(p.x,p.y+.6,p.z,0xffd23f,14);if(RUN.i>=RUN.pts.length)return endRun(true);}
 if(RUN.t<=0)endRun(false);}
runSpot.tag=tag();runSpot.tag.textContent='◆ Prova de fuga';box(2,.06,2,0xd9a400,runSpot.x,.04,runSpot.z,null,false);

/* ================= MISSÕES ================= */
const QUESTS=[
 {t:'Fale com Seu Bento',d:'O velho Bento viu tudo. Chegue perto e toque em Ação.'},
 {t:'Faça 1 treino',d:'Vá ao saco de pancadas vermelho, a leste.'},
 {t:'Canse 2 valentões',d:'Sem socos: esquive, corra e empurre até cansarem. Use a cabeça!'},
 {t:'Vença o Brutão sem bater',d:'Canse-o, faça-o trombar ou leve-o até Seu Bento.'},
 {t:'Encare os 2 meninos maiores',d:'Dudu e Leco mandam no pátio. Defenda-se sem começar a briga.'},
 {t:'Missão: o roubo na feira',d:'Vá até a marca da feira, no pátio.'},
 {t:'Recupere as 3 mochilas',d:'Os maiores jogaram as mochilas dos pequenos nos telhados. Use caixas, paredes e saltos.'},
 {t:'Proteja os mais novos (2)',d:'Brito e Sandro cercam os pequenos no pátio.'},
 {t:'Missão: a cola na prova',d:'Vá até a sala da prova.'},
 {t:'Encare a gangue (3)',d:'Eles assaltam nas ruas da Vila Alta. Defenda-se para poder denunciar.'},
 {t:'Missão: o vestibular',d:'Vá até o local de prova.'},
 {t:'Último ano: a grande prova',d:'Faça a Prova de Fuga (quadrado dourado no pátio).'},
 {t:'Sua formatura',d:'Fale com Seu Bento no pátio da escola.'},
 {t:'Depois do colégio',d:'Seu Bento tem uma última lição. Fale com ele.'},
 {t:'Enfrente o chefe da gangue',d:'O esconderijo fica no alto, depois das ruas da Vila Alta.'},
 {t:'Primeiro dia de ônibus',d:'Vá ao ponto de ônibus, no sul do pátio.'},
 {t:'Faculdade: o trote',d:'Pegue o ônibus no ponto.'},
 {t:'Faculdade: a nota injusta',d:'Pegue o ônibus no ponto.'},
 {t:'Na rua: o entregador',d:'Vá até o ponto de ônibus.'},
 {t:'Faculdade: o trabalho em grupo',d:'Pegue o ônibus no ponto.'},
 {t:'Estágio: a assinatura',d:'Pegue o ônibus no ponto.'},
 {t:'Estágio: os gritos',d:'Pegue o ônibus no ponto.'},
 {t:'Estágio: o não da Bia',d:'Pegue o ônibus no ponto.'},
 {t:'Na rua: o assalto',d:'Vá até o ponto de ônibus.'},
 {t:'Na rua: a vingança',d:'Os demitidos querem acertar as contas. Vá até o ponto de ônibus.'},
 {t:'Jornada cumprida!',d:'Treine o que quiser.'}];
/* saves antigos usavam outra numeração */
const migrate=s=>{s.done=s.done||{};if(s.v===2)return s;s.q=[0,1,2,3,6,9,11,11,12,13][s.q]??s.q;s.v=2;s.done=s.done||{};if(s.sala)s.done.sala=true;if(s.q<14){s.styles=s.styles.filter(x=>x!=='capoeira');if(!s.styles.includes(s.style))s.style='basico';delete s.kiLesson;}return s;};
const grant=()=>{if(S.q>=15&&!S.styles.includes('judo'))S.styles.push('judo');};
function setQ(q){const was=stageOf(S.q);S.q=q;S.n=0;grant();if(stageOf(q)>was)chapterCard(stageOf(q));if(q>=6)openGate(0);if(q>=14)openGate(1);applyGrowth();save();setTimeout(()=>{if(S.q===q&&!dlgQ&&$('card').classList.contains('hide'))Voz.aviso('Novo objetivo. '+QUESTS[q].t+'. '+QUESTS[q].d);},900);}
function openGate(i,quiet){const g=gates[i];if(g.open)return;g.open=true;g.s.off=true;if(!quiet)Snd.fx('gate');else g.g.position.y=-4;}
function questUI(){questBase();if(PC){const q=$('quest'),h=TX(q.innerHTML);if(h!==q.innerHTML)q.innerHTML=h;}}
function questBase(){if(!SALA&&S.q===9&&S.n>=3){$('quest').innerHTML='<b>Denuncie à polícia</b>Vá ao posto policial, a oeste do pátio.';return;}if(SALA){$('quest').innerHTML='<b>Missão: '+SALA.m.quest+'</b>'+(SALA.st==='assalto'?'Não reaja. Fique parado.':SALA.st==='policia'?'A polícia chegou.':SALA.st==='apanha'?'Não revide. Proteja-se até chegar ajuda.':SALA.st==='fight'?'Eles atacaram: defenda-se.':SALA.st==='chase'?(SALA.beat?'Agora fale com '+SALA.m.cast.adulto[0]+'.':SALA.m.proofs?'Provas: '+SALA.got.length+'/3. Depois fale com '+SALA.m.cast.adulto[0]+'.':'Chegue até '+SALA.m.cast.adulto[0]+'. Não precisa bater.'):'Veja o que está acontecendo.');return;}const q=QUESTS[S.q];const c=[2,4,7].includes(S.q)?` (${S.n}/2)`:S.q===6?` (${S.frag.length}/3)`:S.q===9?` (${S.n}/3)`:'';$('quest').innerHTML=`<b>${q.t}${c}</b>${q.d}`;}
function talk(){
 if(S.q===0)say([['Seu Bento','Ei, garoto. Levanta. Cair não é vergonha.'],['Nino','Eles são maiores que eu… Eu não consigo.'],['Seu Bento','Não precisa vencer ninguém. Primeiro aprenda a se proteger e a sair de perto.'],['Seu Bento','Ainda não consegue. "Ainda" é a palavra mais forte que existe.'],['Seu Bento','Bata naquele saco vermelho até o braço lembrar que é seu.']],()=>{setQ(1);toast('Novo objetivo: treinar');});
 else if(S.q===12)say([['Seu Bento','Lembra do menino que dizia "eu não consigo"?'],['Nino','Lembro. Ele tinha medo de tudo.'],['Seu Bento','Você aprendeu a se proteger, a escapar e a escolher quando não lutar. Isso é força.'],['Nino','Obrigado por não ter desistido de mim.'],['Seu Bento','O colégio acabou. A sua jornada, não.']],()=>{setQ(13);P.moodT=4;toast('FORMATURA! Você concluiu o colégio',4000);gainXp(120);});
 else if(S.q===13)say([['Seu Bento','Agora você é grande o bastante para o resto da lição.'],['Seu Bento','Capoeira: ginga, meia-lua, mão no chão. O chefe da gangue não sabe lidar com quem nunca para.'],['Seu Bento','Calistenia: domine o peso do próprio corpo. E o Ki, o fôlego que se aprende a sentir.']],()=>{S.kiLesson=true;if(!S.styles.includes('capoeira'))S.styles.push('capoeira');S.style='capoeira';setQ(14);save();toast('Liberado: capoeira, calistenia e Ki',3500);Snd.fx('level');});
 else if(S.q===2||S.q===3)say([['Seu Bento','Ele é maior e mais forte. Não troque soco: esquive e deixe ele cansar.'],['Seu Bento','Faça ele errar perto de uma caixa. E pedir ajuda a um adulto também é esperteza.']]);
 else if(S.q>=7&&!S.styles.includes('boxe'))say([['Seu Bento','Você aguentou firme. Vou te ensinar o que aprendi no ringue.'],['Seu Bento','Boxe: jab, direto e gancho. Toque em Estilo para trocar. Use para se defender, nunca para mandar.']],()=>{S.styles.push('boxe');S.style='boxe';save();applyGrowth();toast('Estilo aprendido: BOXE');Snd.fx('level');});
 else say([['Seu Bento',['Treine, coma, durma e volte. Força é o que sobra depois de levantar de novo.','Passe aqui a cada vitória. Sempre tenho algo a ensinar.','Não bata para humilhar. Você sabe como dói.'][Math.random()*3|0]]]);
}

/* ================= TREINOS JOGÁVEIS ================= */
const STATIONS=[
 {id:'saco',name:'Saco de pancadas',stat:'for',label:'Força',x:13,z:-10,yaw:PI/2,hint:'Toque quando a marca estiver no verde'},
 {id:'barra',name:'Barra fixa',stat:'vig',label:'Vigor',x:16,z:11,yaw:PI,hint:'SEGURE para subir, solte no alto para descer'},
 {id:'corda',name:'Pular corda',stat:'agi',label:'Agilidade',x:6,z:14,yaw:PI,hint:'Toque logo antes da corda passar nos pés'},
 {id:'flexao',name:'Flexões',stat:'for',label:'Força',x:-6,z:12,yaw:PI/2,hint:'SEGURE para descer, solte no verde para subir'},
 {id:'medit',name:'Meditação',stat:'ki',label:'Foco',x:-5,z:2,yaw:0,hint:'Segure para inspirar, solte para expirar: siga a zona'},
 {id:'postura',stat:'ki',label:'Foco',x:0,z:-7,yaw:0,hint:'Segure e solte para manter o equilíbrio na zona'},
 {id:'manobra',stat:'agi',label:'Agilidade',x:-12,z:3,yaw:PI/2,hint:'Toque quando a marca estiver no verde'},
 {id:'calis',stat:'vig',label:'Vigor',x:11,z:3,yaw:0,lock:14,hint:'Segure e solte para manter o equilíbrio na zona'}];
/* na infância os treinos são brincadeiras */
const stName=s=>{const i=S.q<7?0:S.q<14?1:2,N={saco:['Saco de pancadas','Saco de pancadas','Saco de pancadas'],barra:['Brincar de macaco','Barra fixa','Barra (calistenia)'],corda:['Pular corda','Pular corda','Pular corda'],flexao:['Brincar de lagarto','Flexões','Flexões (calistenia)'],medit:['Respirar fundo','Meditação','Meditação do Ki'],postura:['Brincar de estátua','Posturas marciais','Posturas marciais'],manobra:['Siga o mestre','Treino de parkour','Treino de parkour'],calis:['Calistenia (após o colégio)','Calistenia (após o colégio)','Calistenia']};return N[s.id][i];};
let bag,rope,barY=2.05;
{const s=STATIONS[0];solid(s.x+2.4,s.z,.3,.3,3.4,0x444a60,{noClimb:true});box(1.7,.2,.2,0x444a60,s.x+1.7,3.35,s.z);bag=new THREE.Group();bag.position.set(s.x+1,3.25,s.z);scene.add(bag);box(.05,1.4,.05,0x222222,0,-.7,0,bag);box(.62,1.3,.62,0xc0392b,0,-1.95,0,bag);box(.64,.12,.64,0xf4f4f8,0,-1.6,0,bag);}
{const s=STATIONS[1];for(const dx of[-.85,.85])box(.14,barY,.14,0x8c93a8,s.x+dx,barY/2,s.z);box(1.9,.08,.08,0xdfe3ee,s.x,barY,s.z);}
{const pts=[];for(let i=0;i<=20;i++)pts.push(new THREE.Vector3());rope=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0xffd23f}));rope.visible=false;rope.frustumCulled=false;scene.add(rope);for(let i=0;i<=20;i++)box(.045,.045,.045,0xe0362c,0,0,0,rope,false);}
for(const s of STATIONS){box(2.4,.06,2.4,s.id==='medit'?0x7a5fb0:0x39507a,s.x,.04,s.z,null,false);s.tag=tag();s.tag.textContent='◆ '+stName(s);}
let TR=null;
const REPS=8;
function startTrain(s){TR={s,n:0,score:0,t:0,pos:0,v:0,hold:false,phase:0,act:0,q:0,armed:true,air:-1,done:0};
 P.x=s.x;P.z=s.z;P.y=0;P.vx=P.vy=P.vz=0;P.yaw=s.yaw;P.atk=null;hero.pack.visible=false;
 $('tname').textContent=stName(s)+' — '+s.label;$('thint').textContent=TX(s.hint);$('train').classList.remove('hide');$('pad').classList.add('hide');$('touch').classList.add('hide');
 $('tbtn').textContent=['barra','flexao','medit','postura','calis'].includes(s.id)?'SEGURE':'AGORA!';}
function endTrain(){if(!TR)return;const{s,score,n}=TR;TR=null;rope.visible=false;hero.head.position.z=0;hero.ls.scale.setScalar(1);hero.rs.scale.setScalar(1);hero.root.position.y=0;applyGrowth();$('train').classList.add('hide');$('pad').classList.remove('hide');$('touch').classList.remove('hide');
 if(n>=REPS){const q=score/REPS;const gain=q>.75?1:q>.4?.6:.3;S[s.stat]+=gain;Snd.fx('level');toast(`${s.label} +${gain.toFixed(1)} · ${q>.75?'PERFEITO':q>.4?'Bom treino':'Continue tentando'}`,2600);P.moodT=2.5;if(S.q===1)setQ(2);gainXp(Math.round(14+22*q));}save();}
function rep(q){TR.n++;TR.score+=q;Snd.fx(q>.6?'good':q>0?'talk':'bad');if(TR.n>=REPS)TR.done=.9;}
/* mãos reais do personagem (centro da palma, no mundo) */
function palms(){if(!hero.hands||!hero.hands.length)return null;hero.root.updateMatrixWorld(true);return hero.hands.map(([h])=>h.localToWorld(new THREE.Vector3(0,.09,0)));}
function trainGrip(){hero.ease=false;const id=TR.s.id;if(id!=='barra'&&id!=='corda')return;let H=palms();
 const fx=Math.sin(P.yaw),fz=Math.cos(P.yaw),sc=hero.root.scale.x;
 if(id==='barra'){if(!H)return;const m=H[0].clone().add(H[1]).multiplyScalar(.5);
  /* encaixa as palmas exatamente no ferro */
  hero.root.position.y+=barY-m.y;hero.root.position.x+=TR.s.x-m.x;hero.root.position.z+=TR.s.z-m.z;return;}
 if(!H)H=[-1,1].map(k=>new THREE.Vector3(P.x+Math.cos(P.yaw)*k*.35*sc,.85*sc+(TR.h||0),P.z-Math.sin(P.yaw)*k*.35*sc));
 const [A,B]=H,ang=TR.phase+PI,c=Math.cos(ang),s=Math.sin(ang),base=(A.y+B.y)/2,top=V.copy(hero.root.position).y+2.05*sc,R=lerp(base-.03,Math.max(.3,top-base),smooth((c+1)/2)),N=rope.children.length;
 const a=rope.geometry.attributes.position;
 for(let i=0;i<N;i++){const t=i/(N-1),u=t*2-1,w=1-u*u*u*u,wide=1+.35*w,mx=(A.x+B.x)/2,mz=(A.z+B.z)/2;
  const x=mx+(lerp(A.x,B.x,t)-mx)*wide+fx*s*R*w,z=mz+(lerp(A.z,B.z,t)-mz)*wide+fz*s*R*w,y=Math.max(.03,lerp(A.y,B.y,t)+c*R*w);
  a.setXYZ(i,x,y,z);rope.children[i].position.set(x,y,z);}
 a.needsUpdate=true;}
function trainPress(down){if(!TR||TR.done)return;TR.hold=down;const id=TR.s.id;
 if(down&&id==='manobra'&&TR.act<=0){const d=Math.abs(TR.pos-.72),l=Object.keys(TRICKS).filter(k=>TRICKS[k].st<=stageOf(S.q));TR.q=d<.08?1:d<.17?.6:0;TR.act=TRICKS[l[TR.n%l.length]].d;Snd.fx('jump');}
 if(down&&id==='saco'&&TR.act<=0){const d=Math.abs(TR.pos-.72);const q=d<.07?1:d<.16?.6:0;TR.act=.45;TR.q=q;TR.kind=kid()?'push':['jab','cross','hook','front'][TR.n%4];Snd.fx('swing');}
 if(down&&id==='corda'&&TR.air<0){TR.air=0;Snd.fx('jump');}}
function trainUpdate(dt,p){const T=TR,id=T.s.id,HL=hero.L,arm=HL.ua+HL.fa,full=HL.th+HL.sh+HL.ft+.03;T.t+=dt;
 let zone=[0,0],mark=0,fill=0;
 if(T.done){T.done-=dt;if(T.done<=0){endTrain();return false;}}
 if(id==='saco'){T.pos=(T.pos+dt*(.75+T.n*.06))%1;zone=[.65,.14];mark=T.pos;guard(p);
  if(T.act>0){const was=T.act;T.act-=dt;const u=1-T.act/.45;atkPose(p,T.kind,u);if(was>.45*.55&&T.act<=.45*.55){bag.userData.v=(bag.userData.v||0)+1.2+T.q*2;Snd.fx('bag');burst(T.s.x+.75,1.3,T.s.z,0xffffff,4+T.q*8);rep(T.q);}}
  else{p.lk+=Math.sin(T.t*7)*.12;p.rk+=Math.sin(T.t*7)*.12;}}
 else if(id==='barra'){const prev=T.pos;T.pos=clamp(T.pos+(T.hold?1.05-T.n*.04:-1.3)*dt,0,1);
  if(T.armed&&T.pos>.82&&!T.hold){T.armed=false;rep(clamp(1-(1-T.pos)*3,.3,1));}
  if(T.pos<.08&&!T.done)T.armed=true;
  if(T.armed&&T.pos>=1&&prev>=1){T.stall=(T.stall||0)+dt;if(T.stall>.6){T.armed=false;T.stall=0;rep(.3);}}
  zone=[.82,.18];mark=T.pos;fill=T.pos;
  const sc=hero.root.scale.x,k=hero.kk?1.3:hero.toon?1.3:hero.chibi?1.38:1,wide=.4+hero.spread,reach=arm*k*Math.cos(wide),sh=lerp(barY-reach*sc*.99,barY-reach*sc*.3,ease(T.pos));   /* altura do ombro */
  hero.ls.scale.setScalar(k);hero.rs.scale.setScalar(k);if(hero.chibi)hero.head.position.z=.33;
  const a=ik(0.001,(barY-sh)/sc/Math.cos(wide)/k,HL.ua,HL.fa);p.lsx=p.rsx=a.s-2*PI;p.le=p.re=a.e;p.lsz=.4;p.rsz=-.4;p.lw=p.rw=1;p.lk=p.rk=.9;p.lhx=p.rhx=-.15;p.hx=-.3*T.pos;
  hero.root.position.y=sh-(full+hero.sy)*sc;}
 else if(id==='flexao'){T.pos=clamp(T.pos+(T.hold?.95:-1.8)*dt,0,1);if(!T.hold&&T.pos>0&&T.v){const d=T.v;T.v=0;if(d>.45)rep(d>.72&&d<.93?1:.45);} if(T.hold)T.v=T.pos;
  zone=[.72,.21];mark=T.pos;fill=T.pos;
  const shoulderH=lerp(arm*.98,arm*(hero.chibi?.48:.33),T.pos),tilt=Math.acos(clamp((shoulderH-.03)/(full+hero.sy),-1,1));p.rx=tilt;p.hx=hero.chibi?-.8:-.55;
  /* mãos fixas no chão: resolve ombro em coordenadas do corpo */
  const a=ik(shoulderH*Math.sin(tilt),-shoulderH*Math.cos(tilt),HL.ua,HL.fa);p.lsx=p.rsx=a.s;p.le=p.re=a.e;p.lsz=.1;p.rsz=-.1;p.lk=p.rk=.02;T.lift=shoulderH;}
 else if(id==='corda'){const w=4.6+T.n*.28;const prevPh=T.phase;T.phase+=dt*w;const c=Math.cos(T.phase);
  const passed=Math.floor(prevPh/(2*PI))<Math.floor(T.phase/(2*PI));
  if(T.air>=0){T.air+=dt;if(T.air>.5)T.air=-1;}
  const h=T.air>=0?Math.sin(T.air/.5*PI)*.5:0;
  if(passed&&!T.done&&T.t>1){if(h>.18)rep(h>.4?1:.65);else{rep(0);P.moodT=-.8;}}
  hero.root.position.y=h;guard(p);p.ty=p.hy=0;p.lsx=p.rsx=-.15;p.le=p.re=-1.2;p.lsz=.55;p.rsz=-.55;p.lsx=p.rsx=-.1+Math.sin(T.phase)*.08;p.le=p.re=-1.1+c*.08;p.lhx=p.rhx=h>.05?-.35:-.12;p.lk=p.rk=h>.05?.8:.24;
  const ph=(T.phase%(2*PI))/(2*PI);mark=ph;zone=[.76,.16];
  rope.visible=true;T.h=h;}
 else if(id==='medit'){T.v=clamp(T.v+(T.hold?.75:-.75)*dt,-.7,.7);T.pos=clamp(T.pos+T.v*dt,0,1);const tgt=.5+Math.sin(T.t*1.25)*.32;zone=[tgt-.13,.26];mark=T.pos;fill=T.pos;
  if(Math.abs(T.pos-tgt)<.13)T.q+=dt;T.phase+=dt;if(T.phase>1.8&&!T.done){rep(clamp(T.q/1.35,0,1));T.phase=0;T.q=0;}
  p.lhx=p.rhx=-1.5;p.lhz=.7;p.rhz=-.7;p.lk=p.rk=2.3;p.lsx=p.rsx=-.35;p.le=p.re=-1.0;p.lsz=.35;p.rsz=-.35;p.tx=-.03+T.pos*.04;
  hero.root.position.y=-(full-.3)*hero.root.scale.x+.08+Math.max(0,T.n-3)*.07+Math.sin(T.t*2)*.03*(T.n>3?1:0);
  if(Math.random()<dt*14)burst(P.x+rnd(-.7,.7),rnd(.1,1.2),P.z+rnd(-.7,.7),0xb9a0ff,1,.6);}
 else if(id==='postura'||id==='calis'){const list=stanceList(id),S_=STANCES[list[T.n%list.length]];
  T.v=clamp(T.v+(T.hold?.75:-.75)*dt,-.7,.7);T.pos=clamp(T.pos+T.v*dt,0,1);const tgt=.5+Math.sin(T.t*1.1)*.3;zone=[tgt-.14,.28];mark=T.pos;fill=T.pos;
  if(Math.abs(T.pos-tgt)<.14)T.q+=dt;T.phase+=dt;if(T.phase>2.2&&!T.done){rep(clamp(T.q/1.6,0,1));T.phase=0;T.q=0;}
  const k=list[T.n%list.length];for(const j of JOINTS)p[j]=0;STANCES[k].f(p,T.t);if(T.shown!==k){T.shown=k;$('thint').textContent=STANCES[k].n+' · '+T.s.hint;}}
 else if(id==='manobra'){const list=Object.keys(TRICKS).filter(k=>TRICKS[k].st<=stageOf(S.q));T.pos=(T.pos+dt*(.65+T.n*.04))%1;zone=[.65,.15];mark=T.pos;hero.root.position.y=0;
  if(T.act>0){const k=list[T.n%list.length],M=TRICKS[k];T.act-=dt;const u=clamp(1-T.act/M.d,0,1);for(const j of JOINTS)p[j]=0;M.f(p,u);hero.root.position.y=M.up?Math.max(0,M.up*u*M.d-11*(u*M.d)**2):0;if(T.act<=0)rep(T.q);}
  else{idlePose(p,T.t,false);const k=list[T.n%list.length];if(T.shown!==k){T.shown=k;$('thint').textContent=TRICKS[k].n+' · '+T.s.hint;}}}
 $('zone').style.cssText=`left:${zone[0]*100}%;width:${zone[1]*100}%`;$('mark').style.left=`calc(${mark*100}% - 3px)`;$('fill').style.width=fill*100+'%';
 $('tinfo').textContent=`Repetição ${Math.min(T.n,REPS)}/${REPS} · acerto ${T.n?Math.round(T.score/T.n*100):0}%`;return true;}
const tb=$('tbtn');tb.onpointerdown=e=>{e.preventDefault();tb.setPointerCapture(e.pointerId);trainPress(true);};tb.onpointerup=tb.onpointercancel=()=>trainPress(false);$('tquit').onclick=endTrain;

/* ================= ENTRADA ================= */
const keys={},inp={x:0,y:0};let yawCam=0,pitchCam=.32,joyId=null,lookId=null,jx=0,jy=0,lx=0,ly=0;
const busy=()=>dlgQ||TR||!$('card').classList.contains('hide')||!$('skills').classList.contains('hide')||!started;
function press(k){Snd.init();if(dlgQ){if(k==='act'||k==='jump'||k==='punch')nextLine();return;}if(SALA&&SALA.st==='assalto'&&$('card').classList.contains('hide')){if(k!=='act')reagiu();return;}if(busy())return;
 if(k==='jump')P.jbuf=.15;else if(k==='punch'||k==='kick')attack(k);else if(k==='dodge')dodge();else if(k==='trick')trick();else if(k==='power')power();else if(k==='style')cycleStyle();else if(k==='act')act();}
const KM={' ':'jump',j:'punch',k:'kick',l:'dodge',shift:'dodge',i:'power',r:'power',u:'trick',f:'trick',q:'style',e:'act',enter:'act'};
/* ---- computador x celular ---- */
let PC=matchMedia('(hover:hover) and (pointer:fine)').matches;
const TXT=[['Chegue perto e toque em Ação','Chegue perto e aperte a tecla E'],['Toque em Estilo','Aperte a tecla Q'],['Toque quando','Aperte Espaço quando'],['Toque logo antes','Aperte Espaço logo antes']];
const TX=s=>PC?TXT.reduce((t,[x,y])=>t.split(x).join(y),s):s;
const TECLAS={jump:'Espaço',dodge:'Shift',punch:'Clique · J',kick:'Clique dir. · K',trick:'F',power:'R',style:'Q',act:'E'};
for(const[k,v]of Object.entries(TECLAS))document.querySelector('#pad [data-k='+k+']').dataset.key=v;
$('bSkill').dataset.key='H';$('bSound').dataset.key='M';
const ajudaEl=[...document.querySelectorAll('#title p')].pop(),ajudaToque=ajudaEl.innerHTML;
function setPC(v){PC=v;document.body.classList.toggle('pc',v);ajudaEl.innerHTML=v?'<b>WASD</b> ou setas: andar · <b>Espaço</b>: pular · <b>Shift</b>: esquivar<br><b>Clique</b>: golpear · <b>E</b>: ação · arraste o mouse para girar a câmera<br>As teclas aparecem nos botões durante o jogo.':ajudaToque;}
setPC(PC);
addEventListener('pointerdown',e=>{const v=e.pointerType!=='touch';if(v!==PC)setPC(v);},true);
addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button');if(t&&PC)t.blur();});
function teclaCartao(k){const c=$('card');if(c.classList.contains('hide'))return false;const bs=[...c.querySelectorAll('button')].filter(x=>!x.textContent.startsWith('🔊'));
 if(/^[1-9]$/.test(k)&&bs[+k-1])bs[+k-1].click();else if((k==='enter'||k===' ')&&bs.length===1)bs[0].click();return true;}
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();if(!PC)setPC(true);
 if(TR){if((k===' '||k==='e'||k==='j'||k==='enter')&&!e.repeat)trainPress(true);if(k==='escape')endTrain();e.preventDefault();return;}
 if(!started){if(k==='enter'){e.preventDefault();$('bStart').click();}return;}
 if(k===' '||k==='enter'||k.startsWith('arrow'))e.preventDefault();
 if(!e.repeat&&teclaCartao(k))return;
 if(!e.repeat&&!dlgQ){if(k==='h'){if($('skills').classList.contains('hide'))$('bSkill').click();else closeSkills();return;}if(k==='m'){$('bSound').click();return;}if(k==='v'){bVoz.click();return;}}
 keys[k]=true;if(KM[k]&&!e.repeat){e.preventDefault();press(KM[k]);}});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();keys[k]=false;if(TR&&(k===' '||k==='e'||k==='j'||k==='enter'))trainPress(false);});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;});
document.querySelectorAll('#pad button').forEach(b=>{b.onpointerdown=e=>{e.preventDefault();b.classList.add('on');press(b.dataset.k);};b.onpointerup=b.onpointercancel=b.onpointerleave=()=>b.classList.remove('on');});
const tz=$('touch');
let mouse=null;
tz.oncontextmenu=e=>e.preventDefault();
tz.addEventListener('wheel',e=>{camera.d=clamp((camera.d||5.6)+Math.sign(e.deltaY)*.5,4,8.5);},{passive:true});
tz.onpointerdown=e=>{Snd.init();tz.setPointerCapture(e.pointerId);if(e.pointerType==='mouse'){mouse={b:e.button,x:e.clientX,y:e.clientY,d:0};lx=e.clientX;ly=e.clientY;return;}if(e.clientX<innerWidth*.45&&e.clientY>innerHeight*.35&&joyId===null){joyId=e.pointerId;jx=e.clientX;jy=e.clientY;const j=$('joy').style;j.left=(jx-60)+'px';j.top=(jy-60)+'px';j.bottom='auto';}else if(lookId===null){lookId=e.pointerId;lx=e.clientX;ly=e.clientY;}};
tz.onpointermove=e=>{if(e.pointerType==='mouse'){if(!mouse)return;mouse.d=Math.max(mouse.d,Math.hypot(e.clientX-mouse.x,e.clientY-mouse.y));if(mouse.d>6){yawCam-=(e.clientX-lx)*.007;pitchCam=clamp(pitchCam+(e.clientY-ly)*.004,.02,1.1);lookT=2;}lx=e.clientX;ly=e.clientY;return;}if(e.pointerId===joyId){let dx=(e.clientX-jx)/50,dy=(e.clientY-jy)/50;const m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m;}inp.x=dx;inp.y=dy;$('knob').style.transform=`translate(${dx*40}px,${dy*40}px)`;}
 else if(e.pointerId===lookId){yawCam-=(e.clientX-lx)*.007;pitchCam=clamp(pitchCam+(e.clientY-ly)*.004,.02,1.1);lx=e.clientX;ly=e.clientY;lookT=2;}};
tz.onpointerup=tz.onpointercancel=e=>{if(e.pointerType==='mouse'){if(mouse&&mouse.d<=6&&e.type==='pointerup')press(mouse.b===2?'kick':'punch');mouse=null;return;}if(e.pointerId===joyId){joyId=null;inp.x=inp.y=0;$('knob').style.transform='';}if(e.pointerId===lookId)lookId=null;};
let lookT=0;

/* ================= AÇÕES ================= */
const on=e=>S.q>=e.req&&S.q<e.until;
function nearestEnemy(max){let best=null,bd=max;for(const e of enemies){if(e.st==='down'||!on(e))continue;const d=Math.hypot(e.x-P.x,e.z-P.z);if(d<bd&&Math.abs(e.y-P.y)<1.6){bd=d;best=e;}}return best;}
function attack(btn){if(noRevide())return toast('Nino não revida. Esquive!',900);if(P.climb||P.dodge>0||P.trick)return;if(P.atk){if(P.atk.t/P.atk.dur>.45)P.atk.queued=btn;return;}
 if(kid()&&btn!=='punch')return;const st=STYLES[S.style],list=kid()?['push']:movesOf(S.style,btn==='punch'?'p':'k');if(P.comboT<=0||P.lastBtn!==btn)P.combo=0;const kind=list[P.combo%list.length];P.combo++;P.lastBtn=btn;
 const a=ATK[kind],dur=a.d*(P.buff==='raio'?.6:1)*(1-Math.min(.2,(S.agi-1)*.02));P.atk={kind,t:0,dur,hit:false};
 const e=nearestEnemy(3);if(e)P.yaw=Math.atan2(e.x-P.x,e.z-P.z);Snd.fx('swing');if(ATKN[kind])toast(ATKN[kind],600);}
function dodge(){if(P.dodge>0||P.climb||P.en<10)return;P.en-=10;P.dodge=.55;P.inv=.45;P.atk=null;const m=moveVec();if(m.m>.2)P.yaw=Math.atan2(m.x,m.z);Snd.fx('dodge');
 P.dk='rolar';if(kid()){P.di=((P.di??-1)+1)%KIDDODGE.length;P.dk=KIDDODGE[P.di];if(DODGEN[P.dk])toast(DODGEN[P.dk],700);}}
function power(){if(noRevide())return;if(S.q<14)return;if(!S.sk.blast){toast('Rajada de Ki: desbloqueie em Habilidades',1500);return;}if(P.en<22||P.atk)return toast('Sem energia',900);P.en-=22;P.atk={kind:'kiblast',t:0,dur:ATK.kiblast.d,hit:false};const e=nearestEnemy(12);if(e)P.yaw=Math.atan2(e.x-P.x,e.z-P.z);}
function cycleStyle(){const i=S.styles.indexOf(S.style);S.style=S.styles[(i+1)%S.styles.length];P.combo=0;toast('Estilo: '+STYLES[S.style].name,1000);save();}
function near(){if(SALA)return SALA.st==='intro'||SALA.st==='choice'||SALA.st==='ride'?null:SALA.st==='chase'&&P.z>6.6?{sair:true}:null;if(S.q===9&&S.n>=3&&Math.hypot(P.x-POSTO[0],P.z-POSTO[1]-.9)<1.7&&P.y<.5)return{policia:true};{const id=openM();if(id&&P.y<.5)return{sala:id};}if(Math.hypot(P.x-5,P.z-4)<2.4&&P.y<.5)return{m:true};for(const s of STATIONS)if(Math.hypot(P.x-s.x,P.z-s.z)<1.9&&P.y<.5)return{s};if(!RUN&&Math.hypot(P.x-runSpot.x,P.z-runSpot.z)<1.4&&P.y<.5)return{run:true};return null;}
function act(){const n=near();if(!n)return;if(n.m){P.yaw=Math.atan2(5-P.x,4-P.z);talk();}else if(S.q===0)toast('Fale com Seu Bento primeiro',1400);else if(n.run)startRun();else if(n.sala)salaEnter(n.sala);else if(n.policia)denunciar();else if(n.sair)salaExit();else if(n.s.lock&&S.q<n.s.lock)toast('A calistenia começa depois da formatura',2000);else startTrain(n.s);}
function hitEnemy(e,dmg,kb,thr){if(thr&&!kid()){e.hp-=dmg;e.st='thrown';e.t=0;e.kx=e.kz=0;e.cd=2;Snd.fx('hit');shake=.2;if(e.hp<=0)defeat(e);return;}const soft=kid();if(!soft)e.hp-=dmg;e.flash=.18;const a=Math.atan2(e.x-P.x,e.z-P.z),f=(kb||2)*(e.boss?.4:1);e.kx=Math.sin(a)*f;e.kz=Math.cos(a)*f;if(soft){e.st='stun';e.t=e.boss?.6:1;tire(e,.07);}else if(!e.boss||kb>5){e.st='stun';e.t=.35;}Snd.fx('hit');burst(e.x,e.y+1.1,e.z,0xffffff,8);shake=.12;
 if(e.hp<=0)defeat(e);}
function defeat(e,how){if(e.st==='down')return;e.hp=0;e.st='down';e.t=e.sala?1e9:e.kind==='sparring'?5:e.boss?1e9:30;gainXp(e.xp);if(how==='cansou')toast(e.name.split(',')[0]+' ficou sem fôlego e desistiu!',2600);else if(how==='adulto')toast('Seu Bento viu tudo! O valentão foi embora',2600);if(e.kind==='maior'&&S.q===4){S.n++;if(S.n>=2){setQ(5);say([['Dudu','Tá bom, tá bom. O pátio não é só nosso.'],['Nino','Nunca foi.']]);}}
  if(e.kind==='veterano'&&S.q===7){S.n++;if(S.n>=2){setQ(8);say([['Menino','Eles sempre pegavam a gente… valeu, Nino.'],['Nino','Eu já fui do seu tamanho. Se voltarem, chame um adulto e me chame.']]);}}
  if(e.kind==='bully'&&S.q===2){S.n++;if(S.n>=2){setQ(3);toast('Os valentões recuaram! Volte ao Seu Bento');}}
  if(e.kind==='brutao'&&S.q===3){setQ(4);say([['Brutão','Chega… não aguento mais. Eu desisto!'],['Nino','Eu… consegui? Eu consegui!'],['Seu Bento','Você venceu sem virar um deles. Guarde isso, garoto.']]);}
  if(e.kind==='gangue'&&S.q===9&&S.n<3){S.n++;questUI();if(S.n>=3)say([['Nino','Eles deixaram cair carteiras que não são deles.'],['Nino','Não vou resolver isso sozinho. Vou levar tudo à polícia.']]);}
  if(e.kind==='guard'){setQ(15);say([['Ferrão','Chega… acabou. Ninguém nunca teve coragem de vir aqui.'],['Policial Paula','Recebemos sua denúncia. Daqui em diante é com a gente.'],['Nino','Eu não precisava acabar com ele. Só precisava que parasse.'],['Seu Bento','Agora vem a faculdade. Leve o judô: derrubar sem machucar. O Davi treina com você no pátio.']],()=>{if(!S.styles.includes('kungfu')){S.styles.push('kungfu');save();toast('Aprendidos: KUNG FU e JUDÔ',3500);}});}
  save();}
function hurtHero(dmg,e){if(P.inv>0||TR||dlgQ)return;if(S.sk.iron)dmg*=.75;if(P.buff==='pedra')dmg*=.2;P.hp-=dmg;P.hurt=.3;P.trick=null;P.inv=.55;P.moodT=-1;shake=.22;Snd.fx('hurt');if(P.buff!=='pedra'){const a=Math.atan2(P.x-e.x,P.z-e.z);P.vx=Math.sin(a)*6;P.vz=Math.cos(a)*6;P.atk=null;}
 if(P.hp<=0&&SALA&&SALA.foes)return fightLost();
 if(P.hp<=0){P.hp=maxHp();P.x=3;P.z=5;P.y=0;P.vx=P.vy=P.vz=0;P.moodT=-4;enemies.forEach(n=>{if(!n.sala&&n.st!=='down'){n.st='idle';n.hp=n.max;n.x=n.hx;n.z=n.hz;}});say([['Seu Bento','Caiu. Acontece. Treine mais um pouco e tente de novo — você já está mais perto.']]);}}

/* ================= FÍSICA E PARKOUR ================= */
const R=.3;
function hits(x,y,z,h,eps=.02){for(const s of solids)if(!s.off&&x+R>s.x0&&x-R<s.x1&&z+R>s.z0&&z-R<s.z1&&y<s.y1-eps&&y+h>s.y0)return s;return null;}
function moveVec(){let x=inp.x+((keys.d||keys.arrowright)?1:0)-((keys.a||keys.arrowleft)?1:0),y=inp.y+((keys.s||keys.arrowdown)?1:0)-((keys.w||keys.arrowup)?1:0);let m=Math.hypot(x,y);if(m>1){x/=m;y/=m;m=1;}
 const s=Math.sin(yawCam),c=Math.cos(yawCam);return{x:x*c+y*s,z:-x*s+y*c,m};}
function physics(dt){const h=1.5*hero.root.scale.x, mv=busy()?{x:0,z:0,m:0}:moveVec();
 if(P.climb){const c=P.climb;c.t+=dt/c.dur;const u=clamp(c.t,0,1),up=ease(clamp(u/.65,0,1)),fw=ease(clamp((u-.45)/.55,0,1));P.y=lerp(c.y0,c.y1,up);P.x=lerp(c.x0,c.x1,fw);P.z=lerp(c.z0,c.z1,fw);P.vx=P.vz=P.vy=0;if(u>=1){P.climb=null;P.ground=true;Snd.fx('land');}return;}
 let max=4.6+Math.min(2.2,(S.agi-1)*.25)+(P.buff==='vento'?2.6:0)+(S.lv<2?-.5:0);
 if(P.atk&&P.ground)max*=.15;
 if(P.dodge>0){P.dodge-=dt;const sp=(P.dk==='abaixar'||P.dk==='negativa'?0:P.dk==='tenkan'?3.2:P.dk==='recuo'?-5.5:P.dk==='lado'?5.5:7.5)*Math.min(1,P.dodge/.2+.35),a=P.yaw+(P.dk==='lado'||P.dk==='tenkan'?PI/2:0);P.vx=Math.sin(a)*sp;P.vz=Math.cos(a)*sp;}
 else if(P.trick){const T=TRICKS[P.trick.k],f=T.fw;if(T.side){P.vx=-Math.cos(P.yaw)*f;P.vz=Math.sin(P.yaw)*f;}else{P.vx=Math.sin(P.yaw)*f;P.vz=Math.cos(P.yaw)*f;}}
 else{const acc=1-Math.exp(-(P.ground?11:P.wallT>0?2:3.5)*dt);if(P.ground||mv.m>.1){P.vx+=(mv.x*max-P.vx)*acc;P.vz+=(mv.z*max-P.vz)*acc;}
  if(mv.m>.15&&!P.atk){const tgt=Math.atan2(mv.x,mv.z),d=Math.atan2(Math.sin(tgt-P.yaw),Math.cos(tgt-P.yaw));P.yaw+=d*(1-Math.exp(-13*dt));}}
 /* pulo */
 P.jbuf-=dt;P.coyote=P.ground?.12:P.coyote-dt;const jv=8.1+(P.buff==='vento'?2.4:0)+Math.min(1,(S.agi-1)*.1);
 if(P.jbuf>0){ if(P.coyote>0){P.vy=jv;P.ground=false;P.coyote=0;P.jbuf=0;P.jumps=1;Snd.fx('jump');burst(P.x,P.y+.1,P.z,0xdddddd,6,.3);}
  else if(P.wall&&S.sk.wall&&S.q>=4){P.vy=jv*.95;P.vx=P.wall.nx*5.5;P.vz=P.wall.nz*5.5;P.yaw=Math.atan2(P.wall.nx,P.wall.nz);P.wall=null;P.jbuf=0;P.wallT=0;P.jumps=1;Snd.fx('jump');}
  else if(((S.sk.djump&&S.q>=4)||P.buff==='vento')&&P.jumps<2){P.vy=jv*.92;P.jumps=2;P.flip=S.sk.djump?.55:0;P.jbuf=0;Snd.fx('jump');burst(P.x,P.y,P.z,0x9fe8ff,8,.2);}}
 P.vy-=22*dt;
 if(P.wallT>0){P.wallT-=dt;P.vy=Math.max(P.vy,P.wallT*7);if(Math.random()<dt*20)Snd.fx('step');}
 /* mover por eixo, com degrau, salto sobre obstáculo, escalada e parede */
 const blocked=(s,ax,sgn)=>{const top=s.y1-P.y;
  if(!s.noClimb&&P.ground&&top<=.5){if(!hits(P.x,s.y1,P.z,h)){P.y=s.y1;return false;}}
  const dx=ax==='x'?sgn:0,dz=ax==='z'?sgn:0,push=mv.x*dx+mv.z*dz>.35;
  if(!s.noClimb&&push&&!P.atk){const tx=P.x+dx*(R+.35),tz=P.z+dz*(R+.35),vault=P.ground&&top<=1.0*hero.root.scale.x+.1,grab=!P.ground&&top>-.1&&top<=1.9*hero.root.scale.x&&P.vy<4;
   if((vault||grab)&&!hits(tx,s.y1+.02,tz,h)){const kind=vault&&stageOf(S.q)>=2?((P.vc=(P.vc||0)+1)%2?'kong':'speed'):'';if(kind)toast(kind==='kong'?'Salto do gato':'Speed vault',800);P.climb={kind,t:0,dur:vault?(kind?.46:.34):.62-Math.min(.2,(S.agi-1)*.03),vault,x0:P.x,y0:P.y,z0:P.z,x1:tx,y1:s.y1+.01,z1:tz};P.yaw=Math.atan2(dx,dz);P.atk=null;Snd.fx(vault?'jump':'land');return true;}
   if(!P.ground){P.wall={nx:-dx,nz:-dz,t:.18};if(S.sk.wall&&S.q>=4&&!P.usedWall&&top>1.4){P.usedWall=true;P.wallT=.55;P.yaw=Math.atan2(dx,dz);}}}
  return true;};
 const steps=Math.ceil(Math.max(Math.abs(P.vx),Math.abs(P.vz),Math.abs(P.vy))*dt/.18)||1,sd=dt/steps;
 let grounded=false;const fall=P.vy;
 for(let i=0;i<steps&&!P.climb;i++){
  for(const ax of['x','z']){const v=ax==='x'?P.vx:P.vz;if(!v)continue;const n=P[ax]+v*sd,s=hits(ax==='x'?n:P.x,P.y+.001,ax==='z'?n:P.z,h);
   if(!s)P[ax]=n;else if(blocked(s,ax,Math.sign(v))){if(P.climb)break;if(ax==='x')P.vx=0;else P.vz=0;}else P[ax]=n;}
  if(P.climb)break;
  let ny=P.y+P.vy*sd;const s=hits(P.x,ny,P.z,h,P.vy<=0?1e-5:.02);   /* caindo: sem folga, senão treme em cima das coisas */
  if(s){if(P.vy<=0){ny=s.y1;grounded=true;}else ny=P.y;P.vy=0;}
  if(ny<=0){ny=0;grounded=true;P.vy=0;}P.y=ny;}
 if(grounded&&!P.ground&&fall<-5){P.land=.18;Snd.fx('land');burst(P.x,P.y+.05,P.z,0xcccccc,7,.3);}
 P.ground=grounded;if(grounded){P.jumps=0;P.usedWall=false;P.wallT=0;P.wall=null;}
 if(P.wall){P.wall.t-=dt;if(P.wall.t<=0)P.wall=null;}}


/* ================= POSTURAS E MANOBRAS ================= */
const P_=o=>p=>Object.assign(p,o);
const legsWide={lhz:.6,rhz:-.6,lhx:-.55,rhx:-.55,lk:1.2,rk:1.2};
const STANCES={
 guarda:{n:'Guarda de proteção',f:P_({lsx:-1.1,rsx:-1.1,le:-1.5,re:-1.5,lsz:.2,rsz:-.2,lhx:-.4,lk:.45,rhx:.3,rk:.35,lhz:.12,rhz:-.12,tx:.08})},
 cavalo:{n:'Postura do cavalo',f:P_({...legsWide,lsx:.15,rsx:.15,le:-1.75,re:-1.75,lsz:.3,rsz:-.3})},
 arco:{n:'Postura do arco',f:P_({lhx:-1.05,lk:1.15,rhx:.65,rk:.05,lhz:.14,rhz:-.14,rsx:-1.5,re:-.05,lsx:.35,le:-1.9,py:.25,ty:.2,hy:-.4})},
 garca:{n:'Postura da garça',f:P_({rhx:-1.45,rk:1.9,lk:.15,lsz:1.6,rsz:-1.6,le:-.5,re:-.5,lsx:-.2,rsx:-.2})},
 boxe:{n:'Guarda de boxe',f:p=>guard(p)},
 gato:{n:'Postura do gato',f:P_({rhx:-.15,rk:1.2,lhx:-.75,lk:.45,lsx:-1.35,le:-.9,rsx:-.8,re:-1.6,tx:.05,py:-.2,hy:.2})},
 ginga:{n:'Ginga da capoeira',f:(p,t)=>{const s=Math.sin(t*4.2),l=Math.max(0,s),m=Math.max(0,-s);Object.assign(p,{lhx:-.7*m+.6*l,lk:.5+.6*m,rhx:-.7*l+.6*m,rk:.5+.6*l,lhz:.3,rhz:-.3,tx:.22,py:s*.35,ty:s*.25,hy:-s*.4,lsx:-.3-l*1.1,le:-.6-l*1.3,rsx:-.3-m*1.1,re:-.6-m*1.3,lsz:.5,rsz:-.5});}},
 cocorinha:{n:'Cocorinha',f:P_({lhx:-1.9,rhx:-1.9,lk:2.3,rk:2.3,lhz:.3,rhz:-.3,tx:.5,hx:-.35,lsx:-1.3,le:-1.6,rsx:-.2,re:-.4,rsz:-.9})},
 pubu:{n:'Postura rasteira (pu bu)',f:P_({lhx:-.3,lhz:1.15,lk:.05,rhx:-1.65,rk:2.3,rhz:-.2,tx:.4,hx:-.3,lsx:-.5,lsz:1,le:-.2,rsx:-1.2,re:-1.7})},
 bloqueio:{n:'Bloqueio alto',f:P_({lsx:-2.6,le:-1.35,lsz:-.25,rsx:-.3,re:-2,lhx:-.7,lk:.75,rhx:.5,rk:.12,tx:.06})},
 parada:{n:'Parada de mãos',air:1,f:(p,t)=>{p.rx=PI;p.lsx=p.rsx=-PI+.05;p.lsz=.15;p.rsz=-.15;p.le=p.re=-.04;p.lk=p.rk=.04;p.hx=-.6;p.bob=.12;p.lhx=Math.sin(t*2)*.08;p.rhx=-p.lhx;}},
 lsit:{n:'Apoio em L',air:1,f:P_({lhx:-1.55,rhx:-1.55,lk:.03,rk:.03,lsx:.12,rsx:.12,lsz:.2,rsz:-.2,le:-.05,re:-.05,bob:-.22})},
 pistola:{n:'Agachamento pistola',f:P_({lhx:-1.55,lk:2.2,rhx:-1.5,rk:.05,lsx:-1.55,rsx:-1.55,le:-.1,re:-.1,tx:.45,hx:-.35})}
};
const stanceList=id=>id==='calis'?['parada','lsit','pistola']:S.q<7?['guarda','cavalo','arco','garca','bloqueio']:['cavalo','arco','garca','gato','pubu','bloqueio','boxe',...(S.q>=14?['ginga','cocorinha']:[])];
/* postura de combate de cada estilo */
function combatStance(p,t){const st=S.style;if(st==='capoeira')STANCES.ginga.f(p,t);else if(st==='kungfu')STANCES.gato.f(p,t);else if(st==='judo')guard(p),p.lsx=p.rsx=-1.05,p.le=p.re=-.9,p.lsz=.15,p.rsz=-.15,p.lk=p.rk=.55,p.tx=.16;else if(st==='boxe'){guard(p);const b=Math.sin(t*7);p.lk+=b*.1;p.rk+=b*.1;}else STANCES.guarda.f(p,t);}
const tuck=(p,k)=>{p.lhx=p.rhx=-1.85*k;p.lk=p.rk=2.3*k;p.le=p.re=-.3-1.2*k;p.tx=.5*k;};
const spin=u=>smooth(clamp((u-.08)/.84,0,1))*PI*2;
/* st = fase da vida em que aprende; up = impulso vertical; fw = avanço */
const TRICKS={
 ukemi:{n:'Queda segura (ukemi)',st:0,up:0,fw:-2.6,d:.7,f:(p,u)=>{rollPose(p,u);p.rx=-p.rx;}},
 estrela:{n:'Estrela',st:0,up:0,fw:2.6,side:1,d:.8,f:(p,u)=>{const k=Math.sin(u*PI);p.bob=0;p.rz=spin(u);p.lsz=.12+2.8*Math.min(1,k*1.8);p.rsz=-p.lsz;p.lhz=.75*k;p.rhz=-.75*k;p.le=p.re=-.05;p.bob=.27*k;}},
 salto:{n:'Salto de precisão',st:0,up:6.4,fw:3.2,d:.6,f:(p,u)=>kf(p,u,[[0,{lhx:-.9,rhx:-.9,lk:1.6,rk:1.6,lsx:.9,rsx:.9,tx:.5}],[.3,{lhx:-.2,rhx:-.2,lk:.2,rk:.2,lsx:-2.6,rsx:-2.6,tx:.1}],[.7,{lhx:-1.3,rhx:-1.3,lk:1.5,rk:1.5,lsx:-1.5,rsx:-1.5,tx:.25}],[1,{lhx:-.8,rhx:-.8,lk:1.4,rk:1.4,lsx:-1.3,rsx:-1.3,tx:.4}]])},
 giro:{n:'Pirueta 360',st:1,up:7,fw:1,d:.68,f:(p,u)=>{p.ry=spin(u);const k=Math.sin(u*PI);p.lsx=p.rsx=-.5*k;p.lsz=.2+.3*k;p.rsz=-p.lsz;p.le=p.re=-1.8*k;p.lk=.5*k;p.rk=.9*k;}},
 mergulho:{n:'Rolamento com salto',st:1,up:5,fw:5,d:.75,f:(p,u)=>{rollPose(p,u);if(u<.3){const e=smooth(u/.3);p.lsx=lerp(-2.9,p.lsx,e);p.rsx=lerp(-2.9,p.rsx,e);p.le=lerp(-.1,p.le,e);p.re=lerp(-.1,p.re,e);}}},
 frontal:{n:'Mortal para frente',st:2,up:8,fw:3,d:.74,f:(p,u)=>{tuck(p,Math.sin(u*PI));p.rx=spin(u);p.lsx=p.rsx=u<.5?lerp(-2.9,-.8,Math.sin(u*PI)):lerp(-.8,-.9,(u-.5)*2);if(u>.72){const e=smooth((u-.72)/.28);p.lhx=p.rhx=lerp(p.lhx,-.75,e);p.lk=p.rk=lerp(p.lk,1.3,e);p.tx=lerp(p.tx,.35,e);}}},
 costas:{n:'Mortal para trás',st:2,up:8.2,fw:-1.6,d:.76,f:(p,u)=>{const k=Math.sin(u*PI);tuck(p,k);p.tx=-.2*(1-k);p.rx=-spin(u);p.lsx=p.rsx=u<.3?-3:u<.5?lerp(-3,-.9,smooth((u-.3)/.2)):-.9;p.hx=u<.4?-.4:.2;if(u>.72){const e=smooth((u-.72)/.28);p.lhx=p.rhx=lerp(p.lhx,-.75,e);p.lk=p.rk=lerp(p.lk,1.3,e);p.tx=lerp(p.tx,.35,e);}}},
 lateral:{n:'Mortal lateral',st:2,up:7.8,fw:2.2,d:.72,f:(p,u)=>{const k=Math.sin(u*PI);tuck(p,k*.8);p.rz=spin(u);p.lsx=p.rsx=-.7;p.lsz=.6;p.rsz=-.6;}},
 parafuso:{n:'Parafuso',st:3,up:8.6,fw:2.4,d:.8,f:(p,u)=>{const k=Math.sin(u*PI);p.ry=spin(u);p.rz=spin(u)*.5>PI/2?PI*.5*k:spin(u)*.5;p.tz=0;p.rz=1.25*k;p.lsx=p.rsx=-.3;p.lsz=.15;p.rsz=-.15;p.le=p.re=-1.9*k;p.lhz=.25*k;p.rk=.5*k;}},
 aulivre:{n:'Aú sem mão (capoeira)',st:4,up:6.6,fw:2.8,side:1,d:.72,f:(p,u)=>{const k=Math.sin(u*PI);p.rz=spin(u);p.lsz=.3+.5*k;p.rsz=-p.lsz;p.lhz=.95*k;p.rhz=-.95*k;p.le=p.re=-1.2*k;}},
 gainer:{n:'Mortal gainer (parkour)',st:4,up:8.6,fw:2.8,d:.8,f:(p,u)=>{const k=Math.sin(u*PI);tuck(p,k*.7);p.rx=-spin(u);p.rhx=lerp(p.rhx,-2,u<.3?Math.sin(u/.3*PI):0);p.lsx=p.rsx=u<.35?-2.8:-.8;}},
 webster:{n:'Webster (parkour)',st:5,up:8.4,fw:3.2,d:.76,f:(p,u)=>{const k=Math.sin(u*PI);tuck(p,k*.6);p.rx=spin(u);p.rhx=lerp(p.rhx,1.3,k);p.rk=.3;p.lsx=p.rsx=-.6;}},
 btwist:{n:'Borboleta com giro (Kung Fu)',st:5,up:7.4,fw:2,d:.82,f:(p,u)=>{const k=Math.sin(u*PI);p.ry=spin(u);p.tx=1.3*k;p.hx=-.6*k;p.lhz=.7*k;p.rhz=-.7*k;p.lsx=p.rsx=-.4;p.lsz=.3;p.rsz=-.3;p.le=p.re=-1.8*k;}},
 duplo:{n:'Mortal duplo',st:6,up:9.6,fw:2,d:.92,f:(p,u)=>{const k=Math.sin(u*PI);tuck(p,k);p.rx=spin(u)*2;p.lsx=p.rsx=-.9;}}
};
/* aos 8 anos não há soco nem chute: esquivar, empurrar, cansar e pensar */
const kid=()=>stageOf(S.q)===0;
const KIDDODGE=['rolar','abaixar','lado','negativa','tenkan','recuo'];
const DODGEN={abaixar:'Cocorinha!',lado:'Esquiva lateral!',negativa:'Negativa!',tenkan:'Giro de esquiva!',recuo:'Pulo para trás!'};
function tire(e,f){if(e.st==='down')return;e.hp-=e.max*f*(e.boss?.6:1);e.flash=.12;if(e.hp<=0)defeat(e,'cansou');}
function trick(){if(noRevide())return;if(P.trick||P.climb||P.dodge>0||P.atk)return;const st=stageOf(S.q),list=Object.keys(TRICKS).filter(k=>TRICKS[k].st<=st&&(P.ground||TRICKS[k].up>0&&k!=='mergulho'));
 if(st>=4)list.reverse();if(!list.length||P.en<8)return toast('Sem energia',900);P.en-=8;P.ti=((P.ti??-1)+1)%list.length;const k=list[P.ti],T=TRICKS[k];P.trick={k,t:0,dur:T.d};if(T.side){const m=moveVec();if(m.m>.2)P.yaw=Math.atan2(m.z,-m.x);}
 if(T.up){P.vy=T.up;P.ground=false;P.coyote=0;Snd.fx('jump');}else Snd.fx('swing');P.inv=Math.max(P.inv,.3);toast(T.n,900);}
/* pose do herói a partir do estado */
function heroPose(dt,t){const sp=Math.hypot(P.vx,P.vz);let p=basePose(t),rate=16,plant=P.ground;
 if(P.ground&&sp>.3){const prev=Math.sin(P.ph);P.ph+=dt*(5+sp*1.25);walkPose(p,P.ph,sp);if(Math.sign(prev)!==Math.sign(Math.sin(P.ph))&&sp>1.5)Snd.fx('step');rate=22;}
 else if(P.ground){if(nearestEnemy(4.5))combatStance(p,t);else idlePose(p,t,S.lv<2&&S.q<2&&!nearestEnemy(6));}
 else airPose(p,P.vy);
 if(P.wallT>0)wallRunPose(p,t);
 if(P.trick){P.trick.t+=dt;const u=clamp(P.trick.t/P.trick.dur,0,1);p=zero();TRICKS[P.trick.k].f(p,u);rate=lerp(16,45,clamp(P.trick.t/.12,0,1));plant=false;if(u>=1&&(P.ground||P.trick.t>1.2)){P.trick=null;P.rec=.28;}}
 if(P.atk){const u=P.atk.t/P.atk.dur;p=zero();atkPose(p,P.atk.kind,u);rate=40;}
 if(P.flip>0){P.flip-=dt;const u=1-clamp(P.flip/.55,0,1);p.rx=smooth(u)*PI*2;const k=Math.sin(u*PI);p.lhx=p.rhx=-1.8*k;p.lk=p.rk=2.3*k;p.lsx=p.rsx=lerp(-2.6,-.9,k);p.le=p.re=-1.5*k;p.tx=.5*k;rate=40;}
 if(P.dodge>0){p=zero();const u=1-P.dodge/.55,k=Math.sin(PI*clamp(u,0,1));
  if(P.dk==='abaixar'){STANCES.cocorinha.f(p);p.lsx=p.rsx=-2.2;p.le=p.re=-1.9;p.hx=.3;rate=30;}
  else if(P.dk==='negativa'){Object.assign(p,{rhx:-1.7,rk:2.4,lhx:-1.25,lk:.08,lhz:.5,tx:.35,tz:.35*k,rsx:.55,rsz:-.5,re:-.1,lsx:-1.5,le:-2,hx:-.2});rate=32;}
  else if(P.dk==='tenkan'){p.ry=smooth(clamp(u,0,1))*PI*2;Object.assign(p,{lhz:.3,rhz:-.3,lk:.6,rk:.6,lsx:-1,rsx:-.8,le:-.7,re:-.9,lsz:.7*k,rsz:-.7*k});rate=45;}
  else if(P.dk==='lado'){Object.assign(p,{lhz:.75*k,rhz:-.2,lk:.3+.5*k,rk:.3+k,tz:-.45*k,lsz:1.1*k+.2,rsz:-.5,le:-.6,re:-.9});rate=35;}
  else if(P.dk==='recuo'){Object.assign(p,{tx:.55*k,lhx:-.9*k,rhx:-.7*k,lk:1.3*k,rk:1.5*k,lsx:-1.3*k,rsx:-1.3*k,le:-.3,re:-.3,bob:.22*k});rate=35;}
  else{rollPose(p,u);rate=45;plant=false;}}
 if(P.climb){p=zero();climbPose(p,clamp(P.climb.t,0,1),P.climb.vault,P.climb.kind);rate=30;plant=false;}
 if(P.land>0){P.land-=dt;const k=clamp(P.land/.18,0,1);p.lk+=1.2*k;p.rk+=1.2*k;p.lhx-=.65*k;p.rhx-=.65*k;p.tx+=.35*k;p.lsx-=.4*k;p.rsx-=.4*k;p.lsz+=.4*k;p.rsz-=.4*k;}
 if(P.hurt>0){P.hurt-=dt;const k=clamp(P.hurt/.3,0,1);p.tx=-.5*k;p.hx=-.45*k;p.lsz=.9*k;p.rsz=-.9*k;p.lk+=.4*k;p.rhx+=.4*k;rate=30;}
 if(P.rec>0&&!P.trick){P.rec-=dt;rate=Math.min(rate,lerp(22,9,clamp(P.rec/.28,0,1)));}
 hero.ease=P.rec>0&&!P.trick&&!P.atk;
 return{p,rate,plant};}

/* ================= INIMIGOS ================= */
let fighting=false;
function enemyUpdate(e,dt,t){const vis=S.q<e.until&&S.q>=e.req-(e.kind==='bully'?2:e.kind==='brutao'?3:0)&&!(e.kind==='maior'&&SALA);e.r.root.visible=vis;if(!vis){e.tag.style.display='none';return;}
 let p=basePose(t+e.hx),rate=14;idlePose(p,t+e.hx*1.7);const dx=P.x-e.x,dz=P.z-e.z,d=Math.hypot(dx,dz),active=on(e)&&(!SALA||!!e.sala)&&!dlgQ&&!TR&&Math.abs(P.y-e.y)<2.2;
 e.flash=Math.max(0,e.flash-dt);e.cd-=dt;let sp=0;
 if(e.st==='down'){e.t-=dt;p.lhx=p.rhx=-1.5;p.lk=p.rk=.6;p.tx=-.25;p.hx=.45;p.lsx=p.rsx=.5;if(e.t<=0){e.st='idle';e.hp=e.max;e.x=e.hx;e.z=e.hz;}}
 else if(e.st==='thrown'){e.t+=dt;const u=clamp(e.t/.7,0,1),k=Math.sin(u*PI);p.rx=spin(u);p.bob=1.1*k;p.lhx=-1.2*k;p.rhx=-.5*k;p.lk=p.rk=.9*k;p.lsx=p.rsx=-1.6*k;p.lsz=.8*k;p.rsz=-.8*k;rate=40;if(u>=1){e.st='stun';e.t=.9;burst(e.x,e.y+.1,e.z,0xd9c08a,14);Snd.fx('bag');shake=.18;}}
 else if(e.st==='stun'){e.t-=dt;p.tx=-.4;p.hx=-.35;p.lsz=.7;p.rsz=-.7;rate=28;if(e.t<=0)e.st='chase';}
 else if(e.st==='wind'){e.t-=dt;atkPose(p,e.atk,.25);p.lk+=.2;rate=18;e.yaw=Math.atan2(dx,dz);if(e.t<=0){e.st='strike';e.t=0;e.did=false;Snd.fx('swing');}}
 else if(e.st==='strike'){const dur=ATK[e.atk].d;e.t+=dt;
  if(kid()&&e.t<dur*.6){const nx=e.x+Math.sin(e.yaw)*3.2*dt,nz=e.z+Math.cos(e.yaw)*3.2*dt;if(!hits(nx,e.y+.35,nz,1)){e.x=nx;e.z=nz;}else if(!e.did){e.did=true;e.st='stun';e.t=1.3;e.cd=1.6;tire(e,.3);Snd.fx('bag');toast('Ele trombou! Boa ideia!',1600);}}const u=.3+e.t/dur*.7;atkPose(p,e.atk,u);rate=36;if(!e.did&&u>.5){e.did=true;const reach=e.boss?2.2:1.6,a=Math.atan2(dx,dz)-e.yaw;const hit=d<reach&&(e.atk==='round'||Math.cos(a)>.4)&&!(P.inv>0||P.dodge>0);if(hit)hurtHero(e.dmg,e);else if(kid()){tire(e,.16);if(d<reach+1)toast('Errou! Ele está cansando',900);}}if(e.t>=dur&&e.st==='strike'){e.st='chase';e.cd=e.boss?rnd(.6,1.2):rnd(1,1.9);}}
 else{const aggro=active&&d<(e.sala?40:e.kind==='sparring'?3.6:e.boss?9:7);let tx=aggro?P.x:e.hx,tz=aggro?P.z:e.hz;const td=Math.hypot(tx-e.x,tz-e.z),stop=aggro?(e.boss?1.7:1.25):.3;
  if(td>stop){sp=e.sp*(aggro?1:.6);e.yaw=Math.atan2(tx-e.x,tz-e.z);e.st=aggro?'chase':'idle';}
  else if(aggro){e.yaw=Math.atan2(dx,dz);guard(p);if(e.cd<=0){e.st='wind';e.t=e.boss?.55:.6;const pool=e.kind==='guard'?['jab','round','palm','front','hook']:e.kind==='gangue'?['cross','front','round']:e.boss?['cross','hook','front']:['jab','cross'];e.atk=pool[Math.random()*pool.length|0];}}
  if(aggro)fighting=true;}
 if(kid()&&active&&e.st!=='down'){if(sp&&e.st==='chase'&&d>2)tire(e,.022*dt);
  if(fighting&&Math.hypot(e.x-5,e.z-4)<3.6&&d<9)defeat(e,'adulto');}
 if(e.st==='down')sp=0;
 if(sp){e.ph+=dt*(5+sp*1.25);walkPose(p,e.ph,sp);const nx=e.x+Math.sin(e.yaw)*sp*dt,nz=e.z+Math.cos(e.yaw)*sp*dt;if(!hits(nx,e.y+.35,e.z,1))e.x=nx;if(!hits(e.x,e.y+.35,nz,1))e.z=nz;else if(e.sala){const s=hits(e.x,e.y+.35,nz,1),ax=e.x+(e.x<(s.x0+s.x1)/2?-1:1)*sp*dt;if(!hits(ax,.35,e.z,1))e.x=ax;}}
 if(Math.abs(e.kx)+Math.abs(e.kz)>.05){const nx=e.x+e.kx*dt,nz=e.z+e.kz*dt;if(!hits(nx,e.y+.35,e.z,1))e.x=nx;if(!hits(e.x,e.y+.35,nz,1))e.z=nz;const f=Math.exp(-8*dt);e.kx*=f;e.kz*=f;}
 e.r.root.position.set(e.x,e.y+(e.st==='down'?-.4:0),e.z);const cur=e.r.root.rotation.y;e.r.root.rotation.y=cur+Math.atan2(Math.sin(e.yaw-cur),Math.cos(e.yaw-cur))*(1-Math.exp(-10*dt));
 applyPose(e.r,p,rate,dt,true);if(e.r.kk)kkDrive(e.r,null,dt);face(e.r,e.st==='down'||e.st==='stun'?'hurt':'det',t+e.hz);
 e.tag.lastChild.firstChild.style.background=kid()?'#ffd23f':'#ff4f64';e.tag.lastChild.firstChild.style.width=Math.max(0,e.hp/e.max*100)+'%';e.tag.firstChild.textContent=e.st==='wind'?'❗':e.name;e.tag.firstChild.style.fontSize=e.st==='wind'?'24px':'';
 place(e.tag,e.x,e.y+1.75*e.r.root.scale.x,e.z,d<14&&e.st!=='down');}
const V=new THREE.Vector3();
function place(el,x,y,z,show){V.set(x,y,z).project(cam);if(!show||V.z>1||!started){el.style.display='none';return;}el.style.display='';el.style.left=(V.x*.5+.5)*innerWidth+'px';el.style.top=(-V.y*.5+.5)*innerHeight+'px';}

/* ================= HABILIDADES ================= */
function skillsUI(){const b=$('skillBody');let h=`<div class="phead"><h2>Nino · Nível ${S.lv}</h2><button class="x" aria-label="Fechar">✕</button></div><p>Pontos disponíveis: <b>${S.pts}</b></p>`;
 for(const[k,n,d]of[['for','Força','mais dano e músculos'],['agi','Agilidade','corre, salta e golpeia melhor'],['vig','Vigor','mais vida'],['ki','Foco','mais fôlego']])h+=`<div class="row"><div><b>${n} ${(+S[k]).toFixed(1)}</b><br><small>${d}</small></div><button data-s="${k}" ${S.pts<1?'disabled':''}>+1</button></div>`;
 h+='<h3 style="margin-top:12px">Técnicas (2 pontos)</h3>';
 for(const s of SKILLS)h+=`<div class="row"><div><b>${s.name}</b><br><small>${s.desc} · nível ${s.req}${S.q<(s.q||0)?(s.q>=14?' · depois da formatura':' · depois do pátio'):''}</small></div><button data-t="${s.id}" ${S.sk[s.id]||S.pts<2||S.lv<s.req||S.q<(s.q||0)?'disabled':''}>${S.sk[s.id]?'✓':'Aprender'}</button></div>`;
 h+=`<p style="margin-top:10px">Estilos: ${S.styles.map(s=>STYLES[s].name).join(', ')}</p>`;h+='<div class="pfoot"><button class="full" id="bClose">Voltar ao jogo</button></div>';const sc=b.scrollTop;b.innerHTML=h;b.scrollTop=sc;
 b.querySelectorAll('[data-s]').forEach(x=>x.onclick=()=>{if(S.pts<1)return;S.pts--;S[x.dataset.s]++;Snd.fx('good');applyGrowth();save();skillsUI();});
 b.querySelectorAll('[data-t]').forEach(x=>x.onclick=()=>{if(S.pts<2)return;S.pts-=2;S.sk[x.dataset.t]=true;Snd.fx('level');save();skillsUI();});
 $('bClose').onclick=b.querySelector('.x').onclick=closeSkills;}
function closeSkills(){$('skills').classList.add('hide');}
$('skills').addEventListener('click',e=>{if(e.target.id==='skills')closeSkills();});
addEventListener('keydown',e=>{if(e.key==='Escape')closeSkills();});
$('bSkill').onclick=()=>{if(TR||dlgQ)return;skillsUI();$('skills').classList.remove('hide');};
const bVoz=document.createElement('button');bVoz.id='bVoz';bVoz.dataset.key='V';$('tools').appendChild(bVoz);
try{Voz.on=localStorage.getItem('superacao.voz')!=='0';}catch(e){}
const vozUI=()=>bVoz.textContent=!Voz.ok?'Voz: indisponível':Voz.on?'Voz: ligada':'Voz: desligada';vozUI();
bVoz.onclick=()=>{if(!Voz.ok)return toast('Este navegador não lê em voz alta. Abra o jogo no Chrome ou Safari.',4000);Voz.on=!Voz.on;try{localStorage.setItem('superacao.voz',Voz.on?'1':'0');}catch(e){}vozUI();if(Voz.on)Voz.falar([{who:'Nino',text:'Agora eu falo!'}]);else Voz.parar();};
$('quest').style.pointerEvents='auto';$('quest').addEventListener('pointerup',()=>Voz.falar([{who:'Narrador',text:!SALA&&!(S.q===9&&S.n>=3)?'Novo objetivo. '+QUESTS[S.q].t+'. '+QUESTS[S.q].d:$('quest').innerText}]));
addEventListener('pointerdown',()=>{if(Voz.synth){speechSynthesis.getVoices();speechSynthesis.speak(new SpeechSynthesisUtterance(''));}},{once:true});
$('bSound').onclick=()=>{Voz.parar();Snd.init();Snd.on=!Snd.on;if(Snd.master)Snd.master.gain.value=Snd.on?.8:0;$('bSound').textContent='Som: '+(Snd.on?'ligado':'mudo');};

/* ================= VISUAL ================= */
const lookName=()=>'Visual: '+['blocos','low-poly','chibi','aventura','Aventura medieval'][look];
function swapLook(){if(TR)return;const old=hero;look=(look+1)%heroes.length;hero=heroes[look];hero.pose={...old.pose};hero.root.position.copy(old.root.position);hero.root.rotation.copy(old.root.rotation);old.root.visible=false;hero.root.visible=true;applyGrowth();castLook();
 $('bLook').textContent=$('bLook2').textContent=lookName();try{localStorage.setItem('superacao-look4',look);}catch(e){}}
$('bLook').onclick=$('bLook2').onclick=swapLook;$('bLook').textContent=$('bLook2').textContent=lookName();

/* ================= MISSÕES COM ESCOLHA ================= */
const SX=200;let SALA=null,SALABASE=null;
Object.assign(CAST,{
 prof:{hair:0x4a2c20,lit:0x8a5a3a,eye:0x3a2a20,shape:'half',cloth:0x2f7f8a,belt:0xf0c23a,style:'long',arm:0x2f7f8a,skin:0xa8705a},
 vigia:{hair:0x2a2028,lit:0x55404a,eye:0x3a2a20,shape:'half',cloth:0x8a2f2f,belt:0xf0c23a,style:'long',arm:0x8a2f2f,skin:0xb07a58},
 fiscal:{hair:0xc8c8d0,lit:0xffffff,eye:0x2f4a6a,shape:'half',cloth:0x2b2f45,belt:0xd9a400,style:'long',arm:0x2b2f45,skin:0xd9a079}});
const M={
 sala:{door:[-13,11.5],tit:'A sala de aula',when:()=>S.q>=1&&S.q<4,xp:60,quest:'Ajude a Lia',theme:'aula',
  cast:{vit:['Lia','Nara','hood',.74],m1:['Caio','caio','rogue',.86],m2:['Rico','rico','rogue',.88],adulto:['Professora Ana','prof','hood',1.12]},
  intro:[['Caio','Lê de novo, gagueja de novo! Quero ouvir!'],['Lia','Me devolve meu caderno… por favor.'],['Nino','(Eu conheço essa sensação.)'],['Caio','Que foi, Nino? Vai contar pra professora?']],
  sub:'Eles perceberam que você viu.',ok:'Chamar a professora',go:[['Nino','Lia, aguenta firme. Eu volto com ajuda!'],['Caio','Pega ele! Não deixa chegar na porta!']],
  no:[['Partir para cima dos dois','Virou briga','Eles são dois e maiores. No meio da confusão, ninguém percebe o que fizeram com a Lia.'],['Fingir que não viu','A Lia ficou sozinha','Ela olha para o chão. Amanhã pode acontecer de novo, com ela ou com você.']],
  win:[['Nino','Professora, pegaram o caderno da Lia e estão rindo dela!'],['Professora Ana','Obrigada por me chamar. Caio, Rico: o caderno, agora.'],['Caio','…Ninguém nunca chama ninguém quando é comigo.'],['Professora Ana','Depois conversamos sobre isso, só nós dois. Mas o que você fez não se faz.'],['Lia','Obrigada, Nino.']],
  end:'Você ajudou de verdade',ask:'Quem é o adulto em quem você confia para contar uma coisa assim?'},
 feira:{door:[13,11.5],tit:'O roubo na feira',when:()=>S.q===5,xp:80,quest:'Denuncie o roubo',theme:'feira',
  cast:{vit:['Dona Rosa','prof','hood',1.02],m1:['Jaca','Vex','rogue',1.05],m2:['Pino','Tito','rogue',1],adulto:['Vigia Tomé','vigia','barb',1.2]},
  intro:[['Dona Rosa','Maçã fresquinha! Olha a maçã!'],['Jaca','Distrai ela que eu pego a bolsa do dinheiro.'],['Nino','(Aquele dinheiro é o dia inteiro de trabalho dela.)'],['Pino','O pirralho viu! Ei, fica quietinho aí.']],
  sub:'Eles são maiores e sabem que você viu.',ok:'Avisar o vigia',go:[['Nino','Seu Tomé! Seu Tomé!'],['Jaca','Cala ele! Não deixa chegar no vigia!']],
  no:[['Arrancar a bolsa da mão dele','Perigo à toa','A bolsa rasga, você se machuca e eles fogem. Coisa se recupera, você não se troca.'],['Olhar para o outro lado','A banca fechou','Dona Rosa volta para casa sem o dinheiro. Ninguém soube quem foi.']],
  win:[['Nino','Aqueles dois pegaram a bolsa da Dona Rosa. Eu vi.'],['Vigia Tomé','Você fez certo em vir até mim em vez de brigar. Vocês dois, parados.'],['Pino','Lá em casa tá faltando comida…'],['Dona Rosa','Devolvendo, a gente conversa. Sempre tem caixa para carregar na feira, pago direito.'],['Dona Rosa','Obrigada, menino.']],
  end:'Coragem com cabeça',ask:'Qual a diferença entre denunciar e se vingar?'},
 cola:{door:[-13,11.5],tit:'A cola na prova',when:()=>S.q===8,xp:110,quest:'Não deixe a cola passar',theme:'aula',
  cast:{vit:['Duda','Nara','hood',.98],m1:['Brito','brutao','barb',1.1],m2:['Sandro','rico','rogue',1.05],adulto:['Professora Ana','prof','hood',1.22]},
  intro:[['Sandro','Copiei a prova da Duda inteira. Ela nem percebeu.'],['Brito','Nino, passa essa cola para a fileira da frente.'],['Nino','(Se descobrirem, vão achar que foi a Duda que deu.)'],['Brito','Vai passar ou vai arrumar problema?']],
  sub:'A cola está na sua mão.',ok:'Recusar e avisar a professora',go:[['Nino','Não vou passar. E a Duda não vai levar a culpa.'],['Brito','Segura ele antes que chegue na mesa!']],
  no:[['Passar a cola','Todo mundo perde','As provas saíram iguais. A Duda, que estudou, tirou zero junto.'],['Jogar fora e ficar quieto','Não resolveu','Eles fizeram outra cola. A Duda continua sem saber que copiaram dela.']],
  win:[['Nino','Professora, copiaram a prova da Duda sem ela saber.'],['Professora Ana','Entendi. Ela não será punida por isso.'],['Sandro','Se eu reprovar, meu pai me tira do colégio.'],['Professora Ana','Então venha na aula de reforço. Nota copiada não ensina nada.'],['Duda','Achei que você ia entrar na deles. Valeu.']],
  end:'Nota que vale é a sua',ask:'Quem sai prejudicado quando alguém cola?'},
 vest:{door:[13,-12],tit:'O vestibular',when:()=>S.q===10,xp:150,quest:'Impeça a fraude',theme:'aula',
  cast:{vit:['Lia','Nara','hood',1.08],m1:['Vendedor','Grilo','rogue',1.2],m2:['Capanga','brutao','barb',1.22],adulto:['Fiscal Álvaro','fiscal','knight',1.25]},
  intro:[['Vendedor','Gabarito do vestibular. Pagou, passou.'],['Lia','Estudei o ano inteiro. São só dez vagas…'],['Nino','(Cada vaga comprada é alguém que estudou ficando de fora.)'],['Capanga','Você ouviu demais. Vai comprar ou vai sumir?']],
  sub:'Falta pouco para a prova começar.',ok:'Avisar o fiscal',go:[['Nino','Guarda o seu gabarito. Eu vou falar com o fiscal.'],['Vendedor','Não deixa ele chegar lá!']],
  no:[['Comprar o gabarito','Vaga de mentira','A fraude foi descoberta depois. A matrícula foi anulada, e o ano inteiro foi junto.'],['Fazer a prova e não contar','Vagas compradas','A lista saiu. A Lia ficou de fora por uma posição.']],
  win:[['Nino','Estão vendendo gabarito ali atrás.'],['Fiscal Álvaro','A sala está suspensa. Vamos aplicar outra prova, para todos.'],['Lia','Outra prova? Tudo bem. Essa eu sei fazer.'],['Nino','Eu também vou fazer do meu jeito.']],
  end:'Passar por mérito',ask:'Se ninguém fosse descobrir, você faria diferente?'}};

/* ----- vida adulta: faculdade, rua, ônibus e estágio ----- */
const STOP=[6,15.4];
Object.assign(CAST,{
 idosa:{hair:0xe8e8ee,lit:0xffffff,eye:0x4a3a30,shape:'half',cloth:0x8a5a9a,belt:0xf0c23a,style:'long',arm:0x8a5a9a,skin:0xd9a079},
 chefe:{hair:0x3a3a40,lit:0x8a8a92,eye:0x2a2a30,shape:'half',cloth:0x3b3f4a,belt:0xd9a400,style:'long',arm:0x3b3f4a,skin:0xd9a079},
 gestora:{hair:0x1e1612,lit:0x5a4438,eye:0x3a2418,shape:'half',cloth:0x8a2f5a,belt:0xf0c23a,style:'long',arm:0x8a2f5a,skin:0x8a5a40},
 motora:{hair:0x2a2028,lit:0x55404a,eye:0x3a2a20,shape:'half',cloth:0x2e6fb0,belt:0x1a2238,style:'long',arm:0x2e6fb0,skin:0xb07a58}});
const P3=(label,cast,model,s)=>[label,cast,model,s];
const cast=(vit,m1,m2,adulto)=>({vit,m1,m2,adulto});
const ADULT=(step,tit,theme,quest,o)=>({door:STOP,step,tit,theme,quest,when:()=>S.q===step,xp:150+(step-15)*25,...o});
Object.assign(M,{
 lugar:ADULT(15,'O lugar no ônibus','onibus','Defenda Dona Celeste',{
  cast:cast(P3('Dona Celeste','idosa','hood',1.1),P3('Passageiro','Grilo','rogue',1.2),P3('Amigo dele','Vex','rogue',1.18),P3('Motorista','motora','barb',1.24)),
  intro:[['Dona Celeste','Meu filho, esse é o assento preferencial. Minhas pernas não aguentam.'],['Passageiro','Cheguei primeiro. Vai de pé, vovó.'],['Nino','(O ônibus inteiro olhando para o celular.)'],['Amigo dele','E você, tá olhando o quê?']],
  sub:'Ninguém no ônibus se mexeu.',ok:'Oferecer apoio e chamar o motorista',go:[['Nino','Dona, segure aqui. Vou falar com o motorista.'],['Passageiro','Senta aí! Não vai não!']],
  no:[['Arrancar o homem do banco','Freada e confusão','Na briga, Dona Celeste quase cai. Quem precisava de ajuda ficou em perigo.'],['Colocar o fone e ignorar','Mais um que não viu','Ela viaja de pé até o fim e desce mancando.']],
  win:[['Nino','O assento preferencial está ocupado e ela não consegue ficar de pé.'],['Motorista','O ônibus só segue quando ela estiver sentada. É lei.'],['Passageiro','Tá, tá… senta aí.'],['Dona Celeste','Já ninguém fala nada hoje em dia. Obrigada.']],
  end:'Um basta já muda o ônibus',ask:'Por que tanta gente vê e não faz nada?'}),
 trote:ADULT(16,'O trote','aula','Pare o trote',{ride:'Faculdade',
  cast:cast(P3('Calouro Beto','Tito','hood',1.14),P3('Veterano','brutao','barb',1.24),P3('Veterana','Nara','rogue',1.18),P3('Coordenadora','gestora','hood',1.26)),
  intro:[['Veterano','Calouro bebe o que a gente mandar e fica de joelho.'],['Calouro Beto','Eu não quero. Eu não bebo.'],['Veterana','Todo mundo passou por isso. Frescura.'],['Nino','(Se ele não quer, não é brincadeira.)']],
  sub:'O Beto disse que não quer.',ok:'Tirar o Beto dali e avisar a coordenação',go:[['Nino','Beto, levanta. Você não precisa fazer isso.'],['Veterano','Ninguém vai dedurar ninguém!']],
  no:[['Desafiar o veterano para lutar','Trote com plateia','Vira espetáculo, filmam a briga e o Beto continua humilhado no vídeo.'],['Entrar na brincadeira','Você virou parte','O Beto passa mal. No próximo ano, esperam que você faça igual.']],
  win:[['Nino','Estão obrigando um calouro a beber.'],['Coordenadora','Trote que humilha é proibido aqui. Vou agora, e o Beto recebe atendimento.'],['Veterana','Fizeram comigo também… achei que era assim.'],['Coordenadora','Então você sabe como é. Ajude a fazer diferente.']],
  end:'Tradição não justifica abuso',ask:'Qual a diferença entre brincadeira e humilhação?'}),
 nota:ADULT(17,'A nota injusta','aula','Junte provas pela Duda',{ride:'Faculdade',proofs:['Prova corrigida da Duda','Gabarito oficial','Assinaturas da turma'],
  cast:cast(P3('Duda','Nara','hood',1.16),P3('Prof. Salles','chefe','knight',1.26),P3('Monitor','Vex','rogue',1.18),P3('Coord. Inês','gestora','hood',1.24)),
  intro:[['Prof. Salles','Bolsista querendo nota alta? Contente-se com três.'],['Duda','Professor, minhas respostas batem com o gabarito.'],['Prof. Salles','Reclame e veja o que acontece no semestre que vem.'],['Nino','(Gritar não muda a nota. Prova, sim.)']],
  sub:'O professor tem poder sobre a nota.',ok:'Juntar provas e ir à coordenação',go:[['Nino','Duda, se você quiser, a gente documenta isso.'],['Duda','Quero. Eu preciso dessa bolsa.']],
  no:[['Gritar com o professor','Ele virou a vítima','Você é advertido por desrespeito, e ninguém olha a prova da Duda.'],['Aconselhar a deixar para lá','A bolsa foi perdida','Sem a nota, a Duda perde a bolsa no fim do semestre.']],
  win:[['Duda','Quero pedir revisão. Aqui está tudo.'],['Coord. Inês','Outra banca vai corrigir. E vou apurar o que foi dito em sala.'],['Duda','Sozinha eu não teria vindo.']],
  end:'Fato pesa mais que grito',ask:'Que provas você guardaria numa situação assim?'}),
 entrega:ADULT(18,'O entregador','rua','Ajude o entregador',{
  cast:cast(P3('Entregador Juca','Tito','hood',1.18),P3('Valentão','brutao','barb',1.26),P3('Comparsa','Grilo','rogue',1.22),P3('Guarda','fiscal','knight',1.28)),
  intro:[['Valentão','Gente como você não encosta a bicicleta na minha calçada.'],['Entregador Juca','Só vim entregar, senhor. Devolve a mochila.'],['Comparsa','Chuta essa mochila!'],['Nino','(Eu sei lutar. Justamente por isso tenho que pensar.)']],
  sub:'Dois contra um, no meio da rua.',ok:'Ficar ao lado dele e chamar a guarda',go:[['Nino','Eu vi tudo, e vou chamar a guarda.'],['Valentão','Volta aqui!']],
  no:[['Usar tudo o que treinou neles','Força demais','Um deles se machuca feio. Agora você responde por isso, e o caso do Juca some.'],['Filmar e seguir andando','Só um vídeo','O vídeo rende curtidas. O Juca perde a entrega e o dia.']],
  win:[['Nino','Dois homens estão agredindo um entregador ali.'],['Guarda','Estou indo. Você aceita ser testemunha?'],['Nino','Aceito.'],['Entregador Juca','Parece que hoje alguém me enxergou.']],
  end:'Saber lutar e escolher não lutar',ask:'Quando defender alguém não significa bater?'}),
 grupo:ADULT(19,'O trabalho em grupo','aula','Mostre quem fez o trabalho',{ride:'Faculdade',proofs:['Histórico do arquivo','Mensagens do grupo','Rascunho com data'],
  cast:cast(P3('Lia','Nara','hood',1.16),P3('Igor','rico','rogue',1.22),P3('Vitor','Vex','rogue',1.18),P3('Profa. Helô','prof','hood',1.24)),
  intro:[['Igor','Tirei o nome da Lia. Ela nem vai perceber até a nota sair.'],['Lia','Eu fiz metade do trabalho sozinha!'],['Vitor','Você prova como?'],['Nino','(O arquivo lembra de tudo.)']],
  sub:'Apagaram o nome dela.',ok:'Reunir o histórico e falar com a professora',go:[['Nino','Lia, o arquivo guarda cada alteração. Vamos?'],['Lia','Vamos.']],
  no:[['Apagar o trabalho do grupo','Todos zerados','Sem arquivo, não há prova. A Lia tira zero junto.'],['Ameaçar o Igor','Agora o problema é você','Ele mostra a ameaça para a professora.']],
  win:[['Lia','Professora, veja quem escreveu cada parte.'],['Profa. Helô','Está claro. A nota será individual.'],['Igor','Eu estava com medo de reprovar…'],['Profa. Helô','Medo se resolve pedindo ajuda, não apagando colega.']],
  end:'Crédito a quem fez',ask:'Você já levou crédito por algo que outro fez?'}),
 assina:ADULT(20,'A assinatura','escritorio','Não assine a mentira',{ride:'Estágio',proofs:['Recibos originais','Planilha com os valores reais','E-mail pedindo sua assinatura'],
  cast:cast(P3('Dona Lu','idosa','hood',1.1),P3('Caco','rico','rogue',1.24),P3('Dutra','Grilo','rogue',1.2),P3('Gestora Márcia','gestora','hood',1.28)),
  intro:[['Caco','Assina aqui que as notas estão certas, estagiário.'],['Nino','Esses valores são o dobro dos recibos.'],['Caco','Se perguntarem, foi a Dona Lu da limpeza que sumiu com o dinheiro.'],['Dona Lu','Eu? Trabalho aqui há vinte anos…']],
  sub:'Seu nome vai no documento.',ok:'Não assinar e reunir os fatos',go:[['Nino','Meu nome não vai nisso. Nem o dela vai levar a culpa.']],
  no:[['Assinar só desta vez','Agora é seu problema','A auditoria chega. A assinatura no documento é a sua.'],['Recusar e não contar','Sobrou para ela','Outro assina. Dona Lu é demitida.']],
  win:[['Nino','Não assinei. Estes são os valores reais.'],['Gestora Márcia','Obrigada. Dona Lu está fora de qualquer suspeita, e isso vai por escrito.'],['Dona Lu','Meu nome é o que eu tenho. Deus lhe pague.']],
  end:'Responsabilidade tem o seu nome',ask:'O que você faria se o desonesto fosse seu amigo?'}),
 gritos:ADULT(21,'Os gritos','escritorio','Apoie o Téo',{ride:'Estágio',proofs:['E-mails com ofensas','Datas e horários das humilhações','Relato de um colega que quis falar'],
  cast:cast(P3('Téo','Tito','hood',1.18),P3('Chefe Vargas','chefe','knight',1.28),P3('Caco','rico','rogue',1.24),P3('Márcia (RH)','gestora','hood',1.26)),
  intro:[['Chefe Vargas','Inútil! Até o estagiário faz melhor que você.'],['Téo','Desculpa… eu refaço.'],['Caco','Ri, gente, senão sobra para nós.'],['Nino','(Ele me usou para humilhar o Téo. Não vou rir.)']],
  sub:'Todo dia é a mesma coisa.',ok:'Apoiar o Téo e registrar',go:[['Nino','Téo, isso não é cobrança, é humilhação. Quer registrar? Eu testemunho.'],['Téo','Quero. Achei que o problema era eu.']],
  no:[['Gritar de volta com o chefe','Mais gritos','Você é desligado, e o Téo fica sozinho com ele.'],['Rir para não sobrar','Plateia também pesa','O Téo adoece e pede demissão.']],
  win:[['Téo','Quero fazer uma denúncia. Trouxe os registros.'],['Márcia (RH)','Vamos apurar. Cobrar resultado pode, humilhar não.'],['Téo','É a primeira vez em meses que respiro aqui.']],
  end:'Cobrar é diferente de humilhar',ask:'Como se cobra um erro com respeito?'}),
 respeito:ADULT(22,'O não da Bia','escritorio','Apoie a Bia',{ride:'Estágio',proofs:['Mensagens que a Bia decidiu mostrar','Sua anotação: data, hora e o que viu','Relato de outra colega, que quis falar'],
  cast:cast(P3('Bia','Nara','hood',1.16),P3('Sr. Duarte','chefe','knight',1.28),P3('Caco','rico','rogue',1.24),P3('Ouvidora','gestora','hood',1.26)),
  intro:[['Sr. Duarte','Jantar comigo hoje, Bia. Sua efetivação passa por mim.'],['Bia','Eu já disse que não. Por favor, pare de insistir.'],['Caco','Relaxa, é só o jeito dele.'],['Nino','(Ela disse não. Não é o jeito dele, é assédio.)']],
  sub:'Ela disse não, e ele continuou.',ok:'Perguntar à Bia como pode ajudar',go:[['Nino','Bia, eu vi. A culpa não é sua. Quer ajuda? Posso ser testemunha.'],['Bia','Quero. Do meu jeito: com registro, na ouvidoria.']],
  no:[['Partir para cima dele','A história mudou de lado','Você é desligado por agressão, e a denúncia dela perde força.'],['Contar no grupo do trabalho','Ela foi exposta','Todos comentam a vida da Bia sem ela ter escolhido isso.']],
  win:[['Bia','Vim registrar. O Nino viu e está comigo.'],['Ouvidora','Você fez certo. Ele sai do seu caminho enquanto apuramos, e sua vaga está protegida.'],['Sr. Duarte','Foi só um convite.'],['Ouvidora','Usar o cargo para insistir depois de um não é assédio.'],['Bia','Obrigada por me perguntar antes de agir.']],
  end:'Não é não',ask:'Como apoiar sem decidir pela outra pessoa? No Brasil, o Ligue 180 orienta e recebe denúncias de violência contra a mulher.'})
});

/* posto policial */
const POSTO=[-10,10];CAST.policia={hair:0x241a16,lit:0x5a4438,eye:0x3a2418,shape:'half',cloth:0x1f3a68,belt:0xd9a400,style:'long',arm:0x1f3a68,skin:0x9a6a50};
const postoTag=tag();let paula=null;
{const[x,z]=POSTO;box(2.4,2,.3,0xe8eef6,x,1,z-1);box(2.6,.35,.5,0x2e6fb0,x,2.15,z-1);box(.5,.2,.2,0xff4f64,x-.3,2.42,z-1,null,false);box(.5,.2,.2,0x4aa8ff,x+.3,2.42,z-1,null,false);solid(x,z-1,2.4,.4,2,null,{noClimb:true});}
function postoUpdate(dt,t){const[x,z]=POSTO,show=S.q===9&&S.n>=3&&!SALA;if(!paula&&hero.kk&&show){paula=npc('Policial Paula','policia','knight',1.2);}
 if(paula){paula.r.root.visible=S.q>=9&&!SALA;if(paula.r.root.visible){const p=basePose(t);idlePose(p,t);paula.r.root.position.set(x,0,z);paula.r.root.rotation.y=Math.atan2(P.x-x,P.z-z);applyPose(paula.r,p,12,dt,true);kkDrive(paula.r,null,dt);face(paula.r,'ok',t);}}
 postoTag.textContent=show?'❗ Posto policial':'Posto policial';place(postoTag,x,2.9,z,!SALA&&S.q>=9&&Math.hypot(P.x-x,P.z-z)<26);}
function denunciar(){say([['Nino','Três deles me cercaram na Vila Alta. Deixaram cair estas carteiras.'],['Policial Paula','Você fez bem em trazer. Seu nome fica protegido, e seus pais serão avisados.'],['Nino','Eles têm um chefe.'],['Policial Paula','Então não vá atrás dele. Isso agora é trabalho nosso.']],()=>{gainXp(100);setQ(10);toast('Denúncia registrada. Novo objetivo: '+QUESTS[10].t,3000);});}

/* briga de verdade: só na vida adulta, e só quando eles atacam */
function startApanha(){SALA.st='apanha';SALA.hits=0;SALA.clock=0;SALA.atkT=0;SALA.A.m1.stun=0;toast('Não revide. Pode esquivar e se afastar.',3000);questUI();}
function fimApanha(){SALA.st='chase';SALA.beat=true;say(SALA.m.socorro,()=>toast('Agora fale com '+SALA.m.cast.adulto[0],2600));questUI();}
const noRevide=()=>SALA&&SALA.st==='apanha';
function startAssalto(){SALA.st='assalto';SALA.clock=0;toast('Não se mexa. Espere.',2500);questUI();}
function reagiu(){for(const k in keys)keys[k]=false;inp.x=inp.y=0;salaGo(SX-1,5.5,PI);SALA.st='choice';salaCard('Reagir aumenta o risco','Com uma arma, qualquer movimento brusco pode custar uma vida. Fique parado.',[['Tentar de novo',()=>{startAssalto();}]]);}
function startFight(){const{m,A}=SALA;SALA.st='fight';SALA.foes=m.fight.map((k,i)=>{const n=A[k];const tg=tag();tg.innerHTML='<span></span><div class="bar"><i style="background:#ff4f64"></i></div>';tg.firstChild.textContent=n.label;n.tag.style.display='none';
  const hp=m.fight.length>2?170:140+(S.q-15)*12;const e={o:{},sala:true,key:k,name:n.label,r:n.r,x:n.x,y:0,z:n.z,hx:n.x,hz:n.z,hy:0,hp,max:hp,dmg:10+(S.q>18?2:0),sp:3+i*.3,kind:'sala',req:0,until:99,boss:false,xp:25,st:'idle',t:0,cd:.8+i*.6,yaw:n.yaw,ph:0,kx:0,kz:0,flash:0,atk:'jab',tag:tg};enemies.push(e);return e;});
 toast('Eles atacaram. Defenda-se!',2200);questUI();}
function endFight(){if(!SALA||!SALA.foes)return;for(const e of SALA.foes){const n=SALA.A[e.key];n.x=e.x;n.z=e.z;n.yaw=e.yaw;e.tag.remove();enemies.splice(enemies.indexOf(e),1);}SALA.foes=null;}
function fightLost(){salaGo(SX-1,5.5,PI);P.hp=maxHp();P.inv=1.5;for(const e of SALA.foes){Object.assign(e,{x:e.hx,z:e.hz,hp:e.max,st:'idle',cd:1.5,kx:0,kz:0});}toast('Levante. Esquive primeiro, depois contra-ataque',2800);}
for(const k of['lugar','trote','entrega','grupo'])M[k].fight=['m1','m2'];
M.nota.fight=['m2','m3'];M.nota.cast.m3=['Amigo do monitor','Grilo','rogue',1.2];
M.nota.ambush=[['Monitor','Larga essa pasta. Isso não sai daqui.'],['Nino','Sai, sim. Pela porta.']];
M.grupo.ambush=[['Igor','Você não vai mostrar isso para ninguém!']];
/* estágio: o agressor bate, o Nino não revida, denuncia e ele é demitido */
const NAOREVIDE=['Nino','(Se eu revidar, vira briga de dois. Proteger e denunciar.)'];
for(const[k,quem,fala,demissao]of[
 ['assina','Caco','Você não vai entregar isso, não!','Caco, você está demitido.'],
 ['gritos','Chefe Vargas','Me dá essa pasta, moleque!','Vargas, você está demitido.'],
 ['respeito','Sr. Duarte','Vai acabar com a minha carreira por causa dela?!','Sr. Duarte, o senhor está demitido.']]){
 const m=M[k],adulto=m.cast.adulto[0];m.apanha=true;m.ambush=[[quem,fala],NAOREVIDE];
 m.socorro=[[adulto,'Chega! Afaste-se dele agora. As câmeras viram tudo.']];
 m.win=[['Nino','Ele me agrediu, e eu não revidei.'],...m.win,[adulto,demissao+' A agressão vai para a polícia.'],[quem,'Isso não vai ficar assim.']];}
/* os demitidos vão atrás dele na rua */
M.vinganca=ADULT(24,'A vingança','rua','Defenda-se e proteja o Téo',{fight:['m1','m2','m3'],
 cast:{...cast(P3('Téo','Tito','hood',1.18),P3('Sr. Duarte','chefe','knight',1.28),P3('Chefe Vargas','chefe','barb',1.28),P3('Policial Paula','policia','knight',1.26)),m3:P3('Caco','rico','rogue',1.24)},
 intro:[['Chefe Vargas','Olha quem está voltando para casa. O dedo-duro.'],['Sr. Duarte','Perdi meu cargo por sua causa.'],['Téo','Nino, são três…'],['Nino','Vocês perderam o cargo pelo que fizeram. Deixem a gente passar.'],['Caco','Não vão passar.']],
 sub:'Três contra dois, na rua.',ok:'Proteger o Téo e se defender',go:[['Nino','Téo, liga para a polícia e fica atrás de mim.'],['Sr. Duarte','Pega ele!']],
 no:[['Ir atrás deles depois, um por um','Virou vingança','Quem caça vira agressor. A denúncia contra eles perde força.'],['Provocar e dar o primeiro soco','Quem começou foi você','A câmera da rua só mostra o seu golpe.']],
 win:[['Nino','Eles nos cercaram e atacaram. Parei quando pararam.'],['Policial Paula','O Téo ligou e as câmeras confirmam. Eles vão responder na justiça.'],['Téo','Antes eu abaixava a cabeça. Hoje eu liguei.'],['Nino','Você também lutou, Téo.']],
 end:'Do medo à coragem',ask:'Qual a diferença entre se defender e se vingar?'});
/* o assalto: aqui não se luta. Ficar calmo, entregar e contar com a polícia */
M.assalto=ADULT(23,'O assalto','rua','Fique vivo: não reaja',{assalto:true,
 cast:cast(P3('Lia','Nara','hood',1.16),P3('Assaltante','Grilo','rogue',1.26),P3('Comparsa','brutao','barb',1.26),P3('Policial Paula','policia','knight',1.26)),
 intro:[['Assaltante','Perdeu! Estou armado. Passa a mochila e o celular.'],['Lia','Nino…'],['Nino','(Eu sei lutar. Mas nenhum golpe é mais rápido que um disparo.)'],['Comparsa','Sem gracinha, os dois.']],
 sub:'Ele diz que está armado.',ok:'Ficar calmo e entregar, sem movimentos bruscos',go:[['Nino','Calma. Pode levar. Vou tirar a mochila devagar.']],
 no:[['Desarmar com um golpe','Risco de vida','Basta um segundo para alguém levar um tiro, você ou a Lia.'],['Sair correndo','A Lia ficou','O susto faz o assaltante reagir, e ela está ao alcance dele.']],
 win:[['Policial Paula','Passei na hora certa. Estão presos. Aqui está a mochila de vocês.'],['Lia','Você podia ter lutado…'],['Nino','Podia. Mas a gente está aqui, inteiro.'],['Policial Paula','Fez certo. Não reaja, observe e chame o 190.']],
 end:'Às vezes, a força é esperar',ask:'O que vale mais que um celular ou uma mochila? Em emergência, ligue 190.'});
M.entrega.no[0]=['Chegar batendo nos dois','Quem começou foi você','Ninguém viu o que eles fizeram antes, e a agressão vira sua.'];
M.entrega.win[0]=['Nino','Aqueles dois agrediram o entregador.'];
const doorTags={},doors={};
for(const[id,m]of Object.entries(M)){const[x,z]=m.door,k=m.door.join();if(!doors[k]){const g=new THREE.Group();scene.add(g);doors[k]=g;if(m.door===STOP){box(.12,2.2,.12,0x5a616e,x-1,1.1,z,g);box(.7,.45,.08,0x2e6fb0,x-1,2.1,z,g);box(2.4,.1,.9,0xc4503a,x+.4,1.9,z-.2,g);box(.1,1.9,.1,0x5a616e,x+1.5,.95,z-.5,g);box(1.6,.12,.4,0x8a5a32,x+.5,.45,z-.5,g);}
 else{box(.22,2,.22,0x6b4426,x-.8,1,z,g);box(.22,2,.22,0x6b4426,x+.8,1,z,g);box(1.9,.25,.3,0xc4503a,x,2.1,z,g);}box(1.6,.05,1.2,0xffd23f,x,.03,z+.5,g,false);}doorTags[id]=tag();}
const openM=()=>Object.keys(M).find(id=>M[id].when()&&Math.hypot(P.x-M[id].door[0],P.z-M[id].door[1]-.4)<1.5);
function npc(label,cast,model,scale){const t=makeKK({model,c:CAST[cast],paint:CAST[cast].arm?[[75,175,CAST[cast].arm]]:null});setBody(t,scale,1,0);t.grow(.86,1.05,1.05,1);t.root.visible=false;return{r:t,label,scale,x:0,z:0,yaw:0,ph:0,stun:0,tag:tag()};}
function salaBase(){if(SALABASE)return SALABASE;const aula=new THREE.Group(),feira=new THREE.Group(),onibus=new THREE.Group(),rua=new THREE.Group(),escritorio=new THREE.Group(),passa=new THREE.Group();scene.add(aula,feira,onibus,rua,escritorio);onibus.add(passa);
 const desks=[[-3.6,-1.6,3.4],[2.2,-1.6,3.4],[-.6,-4.8,3.6],[5,-4.8,2.4],[-5.4,-4.8,2.2],[3.4,2.2,2.6]];
 /* ônibus: bancos, barras e a cidade passando na janela */
 box(14,.02,18,0x4a4e58,SX,.035,-1,onibus,false);box(1.2,.01,18,0xf0c23a,SX,.05,-1,onibus,false);
 for(const[x,z,w]of desks){box(w,.55,.14,0x2e6fb0,SX+x,.9,z+.36,onibus);box(w,.08,.7,0x3f86c9,SX+x,.67,z,onibus);}
 for(const z of[-7,-2.5,3,6])for(const s of[-1,1])box(.08,2.4,.08,0xf0c23a,SX+s*6.3,1.2,z,onibus,false);
 for(const s of[-1,1]){for(let z=-9;z<=7;z+=3.2)box(.06,1,2.6,0xbfe6ff,SX+s*6.98,1.5,z,onibus);}
 for(let i=0;i<14;i++){const s=i%2?1:-1,z=-10+Math.floor(i/2)*3,g=new THREE.Group();passa.add(g);g.position.set(SX+s*9.5,0,z);box(1.6,1.5+(i*7%5)*.5,1.8,[0xc9785a,0x8a9ab0,0xd9c08a,0x7a9a6a][i%4],0,1+(i*7%5)*.25,0,g);}
 /* rua */
 box(14,.02,18,0x55585f,SX,.035,-1,rua,false);for(const s of[-1,1])box(2.4,.05,18,0xb6b0a4,SX+s*5.8,.05,-1,rua,false);
 for(let z=-8;z<=6;z+=2.6)box(.22,.01,1.3,0xf6f1e4,SX,.06,z,rua,false);
 for(const[x,z,w]of desks){box(w,.3,.82,0x3f7a4a,SX+x,.75,z,rua);}
 for(const z of[-6,1,6]){box(.12,2.8,.12,0x3a3f4a,SX-6.4,1.4,z,rua);box(.5,.2,.2,0xffe98a,SX-6.1,2.8,z,rua,false);}
 /* escritório */
 box(14,.02,18,0x6f7f96,SX,.035,-1,escritorio,false);box(5,1.5,.08,0xf4f6fa,SX-2,1.5,-9.97,escritorio);box(1.5,2,.1,0x5a616e,SX+4.8,1,-9.95,escritorio);
 for(const[x,z,w]of desks){for(const k of[-.28,.28]){box(.62,.42,.06,0x22262e,SX+x+k*w,.98,z-.2,escritorio);box(.54,.34,.02,0x7fd0ff,SX+x+k*w,.98,z-.16,escritorio,false);box(.4,.04,.22,0x2a2e38,SX+x+k*w,.66,z+.12,escritorio,false);}}
 const proofs=[0,1,2].map(()=>{const m=new THREE.Group();box(.42,.54,.06,0xfff3c4,0,0,0,m,false);for(let i=0;i<3;i++)box(.26,.04,.02,0x8a6a20,0,.12-i*.12,.04,m,false);const ring=new THREE.Mesh(new THREE.TorusGeometry(.5,.035,6,20),new THREE.MeshBasicMaterial({color:0xffd23f}));ring.rotation.x=PI/2;ring.position.y=-.55;m.add(ring);m.visible=false;scene.add(m);return m;});
 box(30,.1,32,0x6f9f54,SX,-.06,-1,null,false);box(14,.04,18,0xc99a63,SX,0,-1,null,false);for(let i=-6;i<=6;i+=2)box(.04,.01,18,0xa87d4c,SX+i,.025,-1,aula,false);
 const wall=(x,z,w,d,h,c)=>{const s=solid(x,z,w,d,h,c,{noClimb:true});s.cam=0;return s;};
 wall(SX,-10.2,14.8,.4,2.6,0xf3e2bd);wall(SX-7.2,-1,.4,18,2.2,0xeed7a8);wall(SX+7.2,-1,.4,18,2.2,0xeed7a8);wall(SX,8.2,14.8,.4,3,null);
 box(5,1.4,.08,0x27453a,SX-2,1.5,-9.97,aula);box(5.2,.1,.14,0x8a5a32,SX-2,.75,-9.95,aula);
 for(const z of[-6,-1,4])for(const s of[-1,1])box(.06,.9,1.6,0xbfe6ff,SX+s*6.98,1.35,z,aula);
 box(1.5,2,.1,0x8a5a32,SX+4.8,1,-9.95,aula);
 box(14,.02,18,0x9a958c,SX,.035,-1,feira,false);for(let i=-6;i<=6;i+=1.5)for(let j=-9;j<=7;j+=1.5)box(.7,.01,.7,0x86817a,SX+i,.05,j,feira,false);
 box(2.2,.72,.9,0x7a4f30,SX-2,.36,-8);solid(SX-2,-8,2.2,.9,.72,null).cam=0;
 [[-3.6,-1.6,3.4],[2.2,-1.6,3.4],[-.6,-4.8,3.6],[5,-4.8,2.4],[-5.4,-4.8,2.2],[3.4,2.2,2.6]].forEach(([x,z,w],i)=>{solid(SX+x,z,w,.8,.62,0xb07a45,{cap:0xd9a867}).cam=0;box(w*.3,.06,.35,0xf6f1e4,SX+x-w*.2,.72,z,aula);
  for(let k=0;k<6;k++)box(.2,.18,.2,[0xd9481c,0xf0c23a,0x5f9d3a][(i+k)%3],SX+x-w*.4+k*w*.16,.76,z,feira,false);
  for(const s of[-1,1])box(.08,1.5,.08,0x6b4426,SX+x+s*w/2,.75,z-.45,feira,false);box(w+.3,.08,.5,i%2?0xc4503a:0x2e7fc0,SX+x,1.55,z-.45,feira,false);});
 return SALABASE={aula,feira,onibus,rua,escritorio,passa,proofs,casts:{}};}
const salaGo=(x,z,yaw)=>{Object.assign(P,{x,z,y:0,vx:0,vy:0,vz:0,yaw,atk:null,trick:null,dodge:0,climb:null});hero.root.position.set(x,0,z);hero.root.rotation.y=yaw;yawCam=0;camT.set(x,1,z);camD=8;};
const PROOFS=[[SX-5.6,-3],[SX+5.6,-.2],[SX-3,-7.4]];
const showTheme=th=>{for(const k of['aula','feira','onibus','rua','escritorio'])SALABASE[k].visible=k===th;};
const SPOTS={m3:[SX+1.8,1.2],vit:[SX-2.3,2],m1:[SX-.8,1.3],m2:[SX+.3,2.6],adulto:[SX+4.8,-8.6]};
function salaEnter(id){if(!hero.kk)return toast('Missão indisponível neste visual',1800);const m=M[id],base=salaBase();
 const A=base.casts[id]||(base.casts[id]=Object.fromEntries(Object.entries(m.cast).map(([k,c])=>[k,npc(...c)])));
 SALA={id,m,A,st:'intro',tries:0,got:[]};for(const[k,n]of Object.entries(A)){[n.x,n.z]=SPOTS[k];n.stun=0;n.r.root.visible=!m.ride;n.tag.style.display='none';}
 const arrive=()=>{SALA.st='intro';showTheme(m.theme);for(const n of Object.values(A))n.r.root.visible=true;salaGo(SX-1,5.5,PI+.7);if(m.assalto){A.adulto.r.root.visible=false;A.adulto.tag.style.display='none';}say(m.intro,salaChoice);};
 Snd.fx('talk');if(!m.ride)return arrive();
 SALA.st='ride';showTheme('onibus');salaGo(SX,3,PI);say([['Ônibus 7','Portas fechando. Próxima parada: '+m.ride+'.'],['Nino','(Segurar firme… e pensar no dia de hoje.)'],['Ônibus 7',m.ride+'. Pode descer.']],arrive);}
function salaCard(title,text,buttons){const c=$('card');c.innerHTML='<small></small><h2></h2><p></p>';c.children[0].textContent=SALA.m.tit;c.children[1].textContent=title;c.children[2].textContent=text;
 for(const[label,fn]of buttons){const b=document.createElement('button');b.textContent=label;b.dataset.key=c.querySelectorAll('button').length+1;b.className='op';b.style.cssText='width:min(100%,360px);padding:14px 16px;border:0;border-radius:14px;background:#ffd23f;color:#141a33;font:700 16px system-ui';b.onclick=()=>{Voz.parar();c.classList.add('hide');Snd.fx('talk');fn();};c.appendChild(b);}
 c.classList.remove('hide');
 if(Voz.ok){const bs=[...c.querySelectorAll('button')],dito=text.replace(/^\+\d+ de experiência\. /,''),ler=()=>Voz.falar([{who:'Narrador',text:title+(/[?!.]$/.test(title)?' ':'. ')+dito},...bs.map((el,i)=>({who:'Narrador',text:(bs.length>1?'Opção '+(i+1)+': ':'')+el.textContent,el}))]);
  const v=document.createElement('button');v.textContent='🔊 Ouvir de novo';v.style.cssText='border:2px solid #ffd23f;border-radius:14px;padding:10px 16px;background:transparent;color:#ffd23f;font:700 15px system-ui';v.onclick=ler;ler();c.appendChild(v);}}
function salaChoice(){SALA.st='choice';const m=SALA.m,wrong=([label,title,text])=>[label,()=>salaCard(title,text+' Tente de outro jeito.',[['Voltar e escolher',salaChoice]])];
 const right=[m.ok,()=>{SALA.st='chase';SALA.A.m1.stun=1.3;SALA.A.m2.stun=.3;say(m.go,()=>m.assalto?startAssalto():m.fight&&!m.proofs?startFight():toast(m.proofs?'Recolha as 3 provas e leve a '+m.cast.adulto[0]:'Chegue até '+m.cast.adulto[0]+'! Desvie, empurre ou pule',3000));}];
 salaCard('O que o Nino faz?',m.sub,[wrong(m.no[0]),right,wrong(m.no[1])]);}
function salaCaught(){SALA.tries++;const A=SALA.A;salaGo(SX-1,5.5,PI);P.inv=1;for(const k of['m1','m2']){[A[k].x,A[k].z]=SPOTS[k];A[k].stun=1.1;}Snd.fx('hurt');
 toast(SALA.tries<2?'Te seguraram! Tente dar a volta':'Dica: empurre quem estiver na frente, ou dê a volta',2600);}
function salaPush(){if(!SALA||SALA.st!=='chase'||SALA.m.proofs||SALA.beat)return;for(const n of[SALA.A.m1,SALA.A.m2]){const dx=n.x-P.x,dz=n.z-P.z,d=Math.hypot(dx,dz);if(d<1.6&&Math.cos(Math.atan2(dx,dz)-P.yaw)>.2){n.stun=1.4;const nx=n.x+dx/d*1.1,nz=n.z+dz/d*1.1;if(!hits(nx,.35,nz,1)){n.x=nx;n.z=nz;}Snd.fx('bag');}}}
function salaWin(){const{m,A,id}=SALA,first=!S.done[id];SALA.st='end';A.m1.stun=A.m2.stun=0;$('toast').style.opacity=0;
 salaGo(A.adulto.x-.6,A.adulto.z+1.3,PI);A.m1.x=SX+2.4;A.m1.z=-7.4;A.m2.x=SX+3.4;A.m2.z=-6.6;if(A.m3){A.m3.x=SX+1.4;A.m3.z=-6.8;}A.vit.x=SX+5.8;A.vit.z=-7.4;
 say(m.fight?[['Nino','Eles partiram para cima. Só me defendi, e parei quando pararam.'],...m.win]:m.win,()=>{if(first){S.done[id]=true;gainXp(m.xp);save();}Snd.fx('level');
  salaCard(m.end,(first?'+'+m.xp+' de experiência. ':'')+'Para conversar: '+m.ask,[['Voltar ao pátio',salaExit]]);});}
function salaExit(){endFight();const{m,A,id,st}=SALA;SALA=null;for(const n of Object.values(A)){n.r.root.visible=false;n.tag.style.display='none';}salaGo(m.door[0],m.door[1]+1.4,0);
 if(st==='end'){const step=m.step??{feira:5,cola:8,vest:10}[id];if(step===S.q){setQ(S.q+1);toast('Novo objetivo: '+QUESTS[S.q].t,3000);}}}
function salaUpdate(dt,t){for(const k in doors)doors[k].visible=Object.values(M).some(m=>m.door.join()===k&&m.when());
 for(const[id,m]of Object.entries(M)){const[x,z]=m.door;place(doorTags[id],x,2.55,z,!SALA&&!TR&&!RUN&&m.when()&&Math.hypot(P.x-x,P.z-z)<22);doorTags[id].textContent=S.done[id]?'◆ '+m.tit+' ✓':'❗ '+m.tit;}
 if(SALABASE){const list=SALA&&SALA.m.proofs;SALABASE.proofs.forEach((o,i)=>{o.visible=!!list&&SALA.st==='chase'&&!SALA.got.includes(i);o.position.set(PROOFS[i][0],.95+Math.sin(t*3+i)*.12,PROOFS[i][1]);o.rotation.y+=dt*2;});}
 if(!SALA)return;yawCam=0;const A=SALA.A,calm=!!SALA.m.proofs,chase=SALA.st==='chase';
 if(SALABASE.onibus.visible)for(const g of SALABASE.passa.children){g.position.z+=dt*9;if(g.position.z>11)g.position.z-=21;}
 if(SALA.st==='ride')return;
 if(SALA.st==='assalto'&&!dlgQ){if(moveVec().m>.3)return reagiu();SALA.clock+=dt;if(SALA.clock>8){SALA.st='policia';SALA.clock=0;A.adulto.x=SX+4;A.adulto.z=-6;A.adulto.r.root.visible=true;Snd.fx('level');toast('A polícia está passando!',2400);questUI();}}
 if(chase&&calm&&!dlgQ)PROOFS.forEach(([x,z],i)=>{if(!SALA.got.includes(i)&&Math.hypot(P.x-x,P.z-z)<1){SALA.got.push(i);Snd.fx('good');toast('Prova '+SALA.got.length+'/3: '+SALA.m.proofs[i],2200);questUI();if(SALA.got.length===3&&(SALA.m.fight||SALA.m.apanha))say(SALA.m.ambush,SALA.m.apanha?startApanha:startFight);}});
 if(SALA.st==='fight'&&SALA.foes.every(e=>e.st==='down')){endFight();SALA.st='chase';SALA.beat=true;const k=SALA.m.fight[0];say([[A[k].label,'Tá bom, chega! Parei.']],()=>toast('Agora fale com '+SALA.m.cast.adulto[0],2600));questUI();}
 if(chase){fighting=!calm;if(Math.hypot(P.x-A.adulto.x,P.z-A.adulto.z)<1.7&&P.y<.4){if(!calm||SALA.got.length>=3&&(!(SALA.m.fight||SALA.m.apanha)||SALA.beat))return salaWin();if(!SALA.warn){SALA.warn=1;toast('Faltam provas: '+(3-SALA.got.length),2000);}}else SALA.warn=0;}
 const ease=Math.max(.7,1-.1*Math.max(0,SALA.tries-1))*(1+.05*Math.min(3,stageOf(S.q)));
 for(const[key,n]of Object.entries(A)){if(SALA.foes&&SALA.m.fight.includes(key))continue;let p=basePose(t+n.scale*7),sp=0,mood='ok';idlePose(p,t+n.scale*7);
  if(key[0]==='m'){mood=SALA.beat?'sad':'det';if(SALA.st==='policia'){mood='sad';p.lsx=p.rsx=-2.9;p.le=p.re=-.3;}
   if(n.stun>0){n.stun-=dt;p.tx=-.3;p.lsz=.7;p.rsz=-.7;p.hx=-.3;mood='hurt';}
   else if(SALA.st==='apanha'&&key==='m1'&&!dlgQ){SALA.clock+=dt;
    const dx=P.x-n.x,dz=P.z-n.z,d=Math.hypot(dx,dz);n.yaw=Math.atan2(dx,dz);
    if(SALA.atkT>0){SALA.atkT+=dt;const u=Math.min(1,SALA.atkT/.9);atkPose(p,'cross',u<.45?.25:.25+(u-.45)*1.36);
     if(!SALA.did&&u>.6){SALA.did=true;if(d<1.5&&P.dodge<=0&&P.inv<=0){const dmg=maxHp()*.16;P.hp=Math.max(P.hp,maxHp()*.3+dmg*1.1);hurtHero(dmg,n);SALA.hits++;}}
     if(u>=1)SALA.atkT=0;}
    else if(d>1.15){sp=3;const ux=dx/d,uz=dz/d,nx=n.x+ux*sp*dt,nz=n.z+uz*sp*dt,free=!hits(n.x,.35,nz,1);if(!hits(nx,.35,n.z,1))n.x=nx;if(free)n.z=nz;else n.x+=(n.x<SX?1:-1)*sp*dt;n.ph+=dt*(5+sp*1.25);walkPose(p,n.ph,sp);}
    else{SALA.atkT=.001;SALA.did=false;Snd.fx('swing');}
    if(SALA.hits>=3||SALA.clock>14){SALA.atkT=0;fimApanha();}}
   else if(chase&&!calm&&!SALA.beat&&!dlgQ){/* um persegue, o outro tenta fechar o caminho */
    let tx=P.x,tz=P.z;if(key==='m2'&&Math.hypot(P.x-n.x,P.z-n.z)>2){tx=lerp(P.x,A.adulto.x,.7);tz=lerp(P.z,A.adulto.z,.7);}
    const dx=tx-n.x,dz=tz-n.z,d=Math.hypot(dx,dz);sp=d>.3?(key==='m1'?3.1:3.4)*ease:0;
    if(sp){let ux=dx/d,uz=dz/d;const desk=hits(n.x+ux*.45,.35,n.z+uz*.45,1);
     if(desk){ux=Math.abs(dx)>1.5?Math.sign(dx):Math.sign(n.x-(desk.x0+desk.x1)/2)||1;uz=0;}
     const nx=n.x+ux*sp*dt,nz=n.z+uz*sp*dt;if(!hits(nx,.35,n.z,1))n.x=nx;if(!hits(n.x,.35,nz,1))n.z=nz;n.yaw=Math.atan2(ux,uz);n.ph+=dt*(5+sp*1.25);walkPose(p,n.ph,sp);}
    const front=P.atk&&P.atk.t/P.atk.dur<.6&&Math.cos(Math.atan2(n.x-P.x,n.z-P.z)-P.yaw)>.2;
    if(Math.hypot(P.x-n.x,P.z-n.z)<.7&&P.y<.45&&P.inv<=0&&P.dodge<=0&&!P.trick&&!P.climb&&!front){salaCaught();return;}}
   else n.yaw=Math.atan2((chase?P.x:A.vit.x)-n.x,(chase?P.z:A.vit.z)-n.z);}
  else if(key==='vit'){n.yaw=Math.atan2(P.x-n.x,P.z-n.z);mood=SALA.st==='end'?'joy':'sad';if(SALA.st!=='end'){p.hx=.35;p.lsx=p.rsx=-.5;p.le=p.re=-1.8;}}
  else if(SALA.st==='policia'){const tx=SX+1,tz=0,dx=tx-n.x,dz=tz-n.z,d=Math.hypot(dx,dz);SALA.clock+=dt;if(d>.3){n.x+=dx/d*4*dt;n.z+=dz/d*4*dt;n.yaw=Math.atan2(dx,dz);n.ph+=dt*10;walkPose(p,n.ph,4);sp=4;}else n.yaw=Math.atan2(A.m1.x-n.x,A.m1.z-n.z);if(SALA.clock>2.6){salaWin();return;}}
  else{n.yaw=Math.atan2(P.x-n.x,P.z-n.z);p.lsx=p.rsx=.3;p.le=p.re=-.6;if(SALA.m.assalto&&SALA.st!=='end')continue;}
  n.r.root.position.set(n.x,0,n.z);const cur=n.r.root.rotation.y;n.r.root.rotation.y=cur+Math.atan2(Math.sin(n.yaw-cur),Math.cos(n.yaw-cur))*(1-Math.exp(-10*dt));
  applyPose(n.r,p,sp?22:12,dt,true);kkDrive(n.r,null,dt);face(n.r,mood,t+n.scale);
  n.tag.textContent=n.label+(key==='adulto'&&chase?' ⬇':'');place(n.tag,n.x,1.9*n.r.root.scale.x+.15,n.z,true);}}

/* ================= INÍCIO ================= */
let started=false;
function start(data){
 if(data){S=migrate(Object.assign(fresh(),{v:undefined},data.S));Object.assign(P,data.pos);}
 if(S.q<14&&S.sk.blast){delete S.sk.blast;S.pts+=2;save();}   /* quem já tinha aprendido o Ki recebe os pontos de volta */
 grant();if(P.x>150){P.x=-13;P.z=12.9;}
 started=true;Snd.init();['title'].forEach(i=>$(i).classList.add('hide'));['hud','tools','pad','touch'].forEach(i=>$(i).classList.remove('hide'));
 if(S.q>=6)openGate(0,true);if(S.q>=14)openGate(1,true);applyGrowth();if(!data)P.hp=maxHp(),P.en=maxEn();
 if(S.q===0&&!data){P.x=1;P.z=4.5;P.yaw=.3;yawCam=.25;Snd.play('triste');say([['Caio','Olha o Nino! Perdeu o lanche de novo, fraquinho?'],['Rico','Vai chorar? Vai contar pra quem?'],['Nino','(Um dia… eu não vou mais abaixar a cabeça.)'],['Seu Bento','Ei! Vocês dois, circulando! …Garoto, venha falar comigo.']]);}}
if(saved){S=migrate(Object.assign(fresh(),{v:undefined},saved));$('bStart').textContent='Continuar (nível '+S.lv+')';$('bNew').classList.remove('hide');if(S.q>=4)P.x=3;}
$('bStart').onclick=()=>start();
let armNew=false;
$('bNew').onclick=()=>{if(!armNew){armNew=true;$('bNew').textContent=(PC?'Clique':'Toque')+' de novo para apagar';return;}S=fresh();save();start();};

/* ================= LAÇO PRINCIPAL ================= */
let last=performance.now(),time=0,shake=0,camD=5.5,camT=new THREE.Vector3(0,1.2,4),themeHold=0;
function update(dt){time+=dt;fighting=false;const paused=!$('skills').classList.contains('hide')||!$('card').classList.contains('hide');if(paused)return;
 let pose;
 if(TR){const p=basePose(time);hero.root.position.set(P.x,0,P.z);if(trainUpdate(dt,p)){const id=TR.s.id;pose={p,rate:id==='saco'?32:id==='manobra'?45:22,plant:id==='saco'||id==='corda'||(id==='postura'&&!STANCES[TR.shown]?.air)||(id==='calis'&&TR.shown==='pistola')};
    if(id==='flexao'){const sc=hero.root.scale.x,tl=hero.pose.rx,H=hero.L,full=H.th+H.sh+H.ft+.03,back=.4*(full+hero.sy)/1.25;hero.root.position.y=((TR.lift||.4)+.04-.9-Math.cos(tl)*(full-.9+hero.sy))*sc;hero.root.position.x=P.x-Math.sin(P.yaw)*back;hero.root.position.z=P.z-Math.cos(P.yaw)*back;}}}
 if(!TR){if(P.atk){const a=P.atk;a.t+=dt;const u=a.t/a.dur,A=ATK[a.kind];
    if(!a.hit&&u>.45){a.hit=true;if(a.kind==='kiblast'){const x=P.x+Math.sin(P.yaw)*.7,y=P.y+1*hero.root.scale.x,z=P.z+Math.cos(P.yaw)*.7,m=kiWave(x,y,z,P.yaw);kiRelease(x,y,z,P.yaw,P.y);shots.push({m,floor:P.y,vx:Math.sin(P.yaw)*14,vz:Math.cos(P.yaw)*14,t:1.1});Snd.fx('blast');}
     else{if(a.kind==='palm'&&S.q>=14){const x=P.x+Math.sin(P.yaw)*.8,y=P.y+.85*hero.root.scale.x,z=P.z+Math.cos(P.yaw)*.8;shockRing(x,y,z,P.yaw,.18,5,.24,.9);shockRing(x+Math.sin(P.yaw)*.4,y,z+Math.cos(P.yaw)*.4,P.yaw,.25,3.5,.3,.6);for(let k=0;k<6;k++)streak(x+rnd(-.3,.3),y+rnd(-.3,.3),z+rnd(-.3,.3),P.yaw,rnd(.4,.8),rnd(5,9),.16);}
     salaPush();const st=STYLES[S.style];for(const e of enemies){if(e.st==='down'||!on(e))continue;const dx=e.x-P.x,dz=e.z-P.z,d=Math.hypot(dx,dz),ang=Math.atan2(dx,dz)-P.yaw;if(d<A.r+(e.boss?.4:0)&&Math.abs(e.y-P.y)<1.5&&(A.a>3||Math.cos(ang)>Math.cos(A.a)))hitEnemy(e,A.dmg*(st.mul||(stageOf(S.q)?1.25:1))*(.65+S.for*.18)*(P.buff==='fogo'?2:1),A.kb,A.thr);}}}
    if(a.t>=a.dur){const q=a.queued;P.atk=null;P.comboT=.5;if(q)attack(q);}}
  P.comboT-=dt;physics(dt);pose=heroPose(dt,time);hero.root.position.set(P.x,P.y,P.z);
  const cur=hero.root.rotation.y;hero.root.rotation.y=cur+Math.atan2(Math.sin(P.yaw-cur),Math.cos(P.yaw-cur))*(1-Math.exp(-22*dt));}
 else hero.root.rotation.y=P.yaw;
 if(pose)applyPose(hero,pose.p,pose.rate,dt,pose.plant);if(hero.kk)kkDrive(hero,null,dt);if(TR)trainGrip();
 P.inv-=dt;P.moodT=P.moodT>0?Math.max(0,P.moodT-dt):Math.min(0,P.moodT+dt);
 const mood=P.hurt>0?'hurt':P.moodT>0?'joy':(P.moodT<0||(S.q<2&&!TR))?'sad':(TR||P.atk||fighting)?'det':S.lv>3&&Math.hypot(P.vx,P.vz)>3?'joy':'ok';face(hero,mood,time);
 hero.tail.rotation.x=-.3+Math.sin(time*9)*.15+Math.min(.5,Math.hypot(P.vx,P.vz)*.08);
 P.en=Math.min(maxEn(),P.en+dt*(TR?2:8));if(!fighting)P.hp=Math.min(maxHp(),P.hp+dt*3);
 for(const e of enemies)enemyUpdate(e,dt,time);
 /* itens */
 for(const it of items){if(it.type==='frag'&&(S.frag.includes(it.id)||S.q<6)){it.m.visible=false;continue;}if(it.type!=='frag'&&S.q<4){it.m.visible=false;continue;}if(it.off>0){it.off-=dt;it.m.visible=false;continue;}it.m.visible=true;it.m.rotation.y+=dt*2.4;it.m.position.y=it.y+Math.sin(time*3+it.x)*.15;
  if(Math.hypot(P.x-it.x,P.z-it.z)<.85&&Math.abs(P.y+.7-it.y)<1.1&&!TR){burst(it.x,it.y,it.z,it.c,24);Snd.fx('power');P.moodT=1.5;
   if(it.type==='frag'){S.frag.push(it.id);toast('Mochila recuperada '+S.frag.length+'/3');gainXp(30);if(S.frag.length>=3&&S.q===6){setQ(7);say([['Menino','Nossas mochilas! Achei que nunca mais ia ver.'],['Nino','Da próxima vez, a gente conta para um adulto também.']]);}}
   else{P.buff=it.type;P.buffT=16;it.off=28;const b=BUFFS[it.type];toast(b[0]+'! '+b[2]);}}}
 if(P.buff){P.buffT-=dt;const b=BUFFS[P.buff];$('buff').textContent=b[0]+' '+Math.ceil(P.buffT)+'s';$('buff').style.color='#'+b[1].toString(16).padStart(6,'0');if(Math.random()<dt*30)burst(P.x+rnd(-.3,.3),P.y+rnd(.2,1.2),P.z+rnd(-.3,.3),b[1],1,1.4);if(P.buffT<=0){P.buff=null;$('buff').textContent='';}}
 for(let i=shots.length-1;i>=0;i--){const s=shots[i];s.t-=dt;s.m.position.x+=s.vx*dt;s.m.position.z+=s.vz*dt;kiTrail(s,dt);
  let done=s.t<=0||hits(s.m.position.x,s.m.position.y,s.m.position.z,.1);for(const e of enemies)if(!done&&e.st!=='down'&&on(e)&&Math.hypot(e.x-s.m.position.x,e.z-s.m.position.z)<.9){hitEnemy(e,14+S.ki*5,6);done=true;}if(done){kiImpact(s.m.position.x,s.m.position.y,s.m.position.z,s.m.rotation.y);scene.remove(s.m);s.m.children.forEach(c=>c.material.dispose());shots.splice(i,1);}}
 airUpdate(dt);postoUpdate(dt,time);salaUpdate(dt,time);runUpdate(dt);place(runSpot.tag,runSpot.x,1.4,runSpot.z,!TR&&!RUN&&S.q>0&&Math.hypot(P.x-runSpot.x,P.z-runSpot.z)<14);
 for(let i=parts.length-1;i>=0;i--){const q=parts[i];q.t-=dt;q.vy-=9*dt;q.m.position.x+=q.vx*dt;q.m.position.y+=q.vy*dt;q.m.position.z+=q.vz*dt;if(q.t<=0){scene.remove(q.m);q.m.material.dispose();parts.splice(i,1);}}
 gates.forEach(g=>{if(g.open&&g.g.position.y>-4){g.g.position.y-=dt*1.6;}});
 bag.userData.v=(bag.userData.v||0);bag.userData.v+=-bag.rotation.z*14*dt;bag.userData.v*=Math.exp(-1.3*dt);bag.rotation.z+=bag.userData.v*dt;
 mestre.root.rotation.y=Math.atan2(P.x-5,P.z-4);const mp=basePose(time);idlePose(mp,time);mp.lsx=mp.rsx=.35;mp.le=mp.re=-.5;applyPose(mestre,mp,8,dt,true);if(mestre.kk)kkDrive(mestre,null,dt);face(mestre,'ok',time+1);
 /* música */
 themeHold-=dt;if(started){let th=TR?'treino':fighting?'batalha':S.q===0?'triste':P.z<-80?'templo':P.z<-20?'telhados':'escola';if(th==='batalha')themeHold=2.5;else if(themeHold>0&&!TR)th='batalha';Snd.play(th);}
 /* interface */
 if(started){$('sName').textContent=`Nino · ${STAGES[stageOf(S.q)].age} anos · Nv ${S.lv}`;$('hp').style.width=P.hp/maxHp()*100+'%';$('en').style.width=P.en/maxEn()*100+'%';$('xp').style.width=S.xp/need()*100+'%';questUI();
  document.querySelector('[data-k=power]').classList.toggle('hide',S.q<14);
  if(kid())S.style='basico';document.querySelector('[data-k=kick]').classList.toggle('hide',kid());document.querySelector('[data-k=style]').classList.toggle('hide',S.styles.length<2||kid());
  for(const s of STATIONS){const n='◆ '+stName(s);if(s.tag.textContent!==n)s.tag.textContent=n;}
  {const self=S.style==='basico';for(const[k,t]of[['punch',self?'Empurrar':'Soco'],['kick',self?'Canela':'Chute']]){const e=document.querySelector('[data-k='+k+']');if(e.textContent!==t)e.textContent=t;}}
  const n=!busy()&&near();document.querySelector('[data-k=act]').classList.toggle('hide',!n);$('bSkill').textContent='Habilidades'+(S.pts?` (${S.pts})`:'');}
}
function camera(dt){const sc=hero.root.scale.x;let tgt,yaw=yawCam,pitch=pitchCam,dist=camera.d||5.6;
 if(!started){yaw=Math.sin(time*.25)*.5+.2;pitch=.12;dist=3.4;tgt=V.set(P.x,.55,P.z);}
 else if(TR){const id=TR.s.id;yaw=id==='saco'?0:id==='flexao'?0:id==='medit'?.5:id==='barra'?PI+.45:PI+.65;pitch=id==='flexao'?.22:.13;dist=id==='barra'?4.6:id==='corda'?4.8:3.7;tgt=V.set(P.x+(id==='saco'?.5:0),id==='barra'?1:id==='flexao'?0:.45,P.z);}
 else{lookT-=dt;const sp=Math.hypot(P.vx,P.vz);if(sp>2&&lookT<=0&&!P.atk){const behind=Math.atan2(-P.vx,-P.vz),d=Math.atan2(Math.sin(behind-yawCam),Math.cos(behind-yawCam));if(Math.abs(d)<2.4)yawCam+=d*dt*.9;}
  tgt=V.set(P.x,P.y+1.15*sc,P.z);}
 if(SALA){yaw=0;pitch=.72;dist=9.6;tgt=V.set(SX+(P.x-SX)*.8,.5,P.z-1.4);}
 camT.lerp(tgt,1-Math.exp(-(TR?5:12)*dt));
 if(innerWidth<innerHeight)dist*=1.12;
 const dx=Math.sin(yaw)*Math.cos(pitch),dy=Math.sin(pitch),dz=Math.cos(yaw)*Math.cos(pitch);
 let free=dist;for(let d=.6;d<dist;d+=.25){const x=camT.x+dx*d,y=camT.y+dy*d,z=camT.z+dz*d;if(solids.some(s=>!s.off&&x>s.x0-.15&&x<s.x1+.15&&z>s.z0-.15&&z<s.z1+.15&&y<(s.cam??(s.mesh?s.y1:3))&&y>s.y0)){free=Math.max(1.4,d-.3);break;}}
 camD+=(free-camD)*(1-Math.exp(-(free<camD?18:3)*dt));
 shake=Math.max(0,shake-dt);const k=shake*.5;
 cam.position.set(camT.x+dx*camD+rnd(-k,k),camT.y+dy*camD+rnd(-k,k),camT.z+dz*camD);cam.lookAt(camT.x,camT.y-(TR?.45:0),camT.z);
 sun.position.set(P.x+10,24,P.z+12);sun.target.position.set(P.x,0,P.z);}
function loop(now){const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;update(dt);camera(dt);renderer.render(scene,cam);requestAnimationFrame(loop);}
applyGrowth();cam.position.set(0,2,10);
window.claude?.hot?.snapshot(()=>started?{S,pos:{x:P.x,y:P.y,z:P.z,hp:P.hp,en:P.en,yaw:P.yaw}}:{});
function kkSetup(){
 const h=makeKK({model:'mage',cute:true,c:CAST.nino});h.root.visible=false;heroes.push(h);
 const PURPLE=[215,340],GREEN=[75,175];
 const m=makeKK({model:'barb',c:CAST.bento,paint:[[190,250,0x5f8a3a]]});setBody(m,1.05,1,0);m.grow(.86,1.05,1.05,1);m.root.position.copy(mestreRigs[0].root.position);m.root.visible=false;mestreRigs[2]=m;
 for(const e of enemies){const n=e.name,key=/Davi/.test(n)?'rico':/Dudu|Brito/.test(n)?'brutao':/Leco|Sandro/.test(n)?'rico':/Caio/.test(n)?'caio':/Rico/.test(n)?'rico':/Brut/.test(n)?'brutao':/Ferr/.test(n)?'ferrao':n.replace('Gangue: ',''),c=CAST[key];
  const model={caio:'rogue',rico:'rogue',brutao:'barb',guard:'knight',ferrao:'barb'}[key]||'hood',arm=c.arm||(model==='rogue'?c.cloth:null);
  const t=makeKK({model,c,paint:arm?[[...GREEN,arm]]:null});setBody(t,e.o.scale*.98,1,0);t.grow(.86,1.05,1.05,1);t.root.visible=false;e.rigs[2]=t;}
 try{const v=localStorage.getItem('superacao-look4');look=v===null?4:+v;}catch(e){look=4;}
 if(!heroes[look])look=4;hero.root.visible=false;hero=heroes[look];hero.root.visible=true;applyGrowth();castLook();$('bLook').textContent=$('bLook2').textContent=lookName();}
const boot=async d=>{const bs=$('bStart'),label=bs.textContent;bs.textContent='Carregando…';bs.disabled=true;
 try{await kkLoad();kkSetup();}catch(err){console.error(err);toast('Modelos novos não carregaram; usando o visual anterior',3000);}
 bs.textContent=label;bs.disabled=false;if(d&&d.S)start(d);requestAnimationFrame(loop);window.kkDone=true;};
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data);
