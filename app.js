import * as THREE from 'three';

/* =============== THREE.JS BACKGROUND =============== */
const canvas = document.getElementById('three-canvas');
const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth/window.innerHeight, 0.1, 100);
camera.position.set(0,0,7);

scene.add(new THREE.AmbientLight(0xffd9b5, .6));
const p1 = new THREE.PointLight(0xffc673, 2.4, 30); p1.position.set(4,3,4); scene.add(p1);
const p2 = new THREE.PointLight(0xff6b95, 1.4, 30); p2.position.set(-4,-2,3); scene.add(p2);

/* Gold ring */
const ring = new THREE.Mesh(
  new THREE.TorusGeometry(1.6, .12, 32, 200),
  new THREE.MeshStandardMaterial({color:0xe6c068, metalness:1, roughness:.15, emissive:0x3a2408, emissiveIntensity:.4})
);
ring.rotation.x = .6; ring.position.set(0,0,-1);
scene.add(ring);

/* Diamond (octahedron) */
const diamond = new THREE.Mesh(
  new THREE.OctahedronGeometry(.35, 0),
  new THREE.MeshPhysicalMaterial({color:0xffffff, metalness:.2, roughness:.05, transmission:.6, thickness:.5, clearcoat:1, emissive:0xfff3c0, emissiveIntensity:.2})
);
diamond.position.set(0,1.6,-1);
scene.add(diamond);

/* Heart shape */
function heartShape(){
  const s = new THREE.Shape();
  s.moveTo(0,0);
  s.bezierCurveTo(0,0,-.5,.5,-1,.5);
  s.bezierCurveTo(-2.2,.5,-2.2,-1.2,-2.2,-1.2);
  s.bezierCurveTo(-2.2,-2,-1,-2.8,0,-3.6);
  s.bezierCurveTo(1,-2.8,2.2,-2,2.2,-1.2);
  s.bezierCurveTo(2.2,-1.2,2.2,.5,1,.5);
  s.bezierCurveTo(.5,.5,0,0,0,0);
  return s;
}
const heartGeo = new THREE.ExtrudeGeometry(heartShape(),{depth:.35,bevelEnabled:true,bevelSize:.1,bevelThickness:.1,bevelSegments:6,curveSegments:20});
heartGeo.center(); heartGeo.scale(.22,.22,.22);

const hearts = [];
for(let i=0;i<18;i++){
  const m = new THREE.Mesh(heartGeo, new THREE.MeshStandardMaterial({
    color: new THREE.Color().setHSL(.95+Math.random()*.05, .5, .5),
    metalness:.7, roughness:.25, emissive:0x3a0a18, emissiveIntensity:.4
  }));
  m.position.set((Math.random()-.5)*16,(Math.random()-.5)*10,(Math.random()-.5)*8-2);
  m.rotation.set(Math.random()*Math.PI,Math.random()*Math.PI,Math.PI);
  m.userData={sp:.002+Math.random()*.004, ph:Math.random()*Math.PI*2, baseY:m.position.y};
  scene.add(m); hearts.push(m);
}

/* Gold petals (small tori) */
const petals = [];
for(let i=0;i<14;i++){
  const m = new THREE.Mesh(
    new THREE.TorusGeometry(.15,.04,12,32),
    new THREE.MeshStandardMaterial({color:0xe6c068,metalness:1,roughness:.2,emissive:0x2a1a04,emissiveIntensity:.3})
  );
  m.position.set((Math.random()-.5)*14,(Math.random()-.5)*9,(Math.random()-.5)*6-1);
  m.userData={sp:.005+Math.random()*.01, ph:Math.random()*Math.PI*2, baseY:m.position.y};
  scene.add(m); petals.push(m);
}

/* Stars */
const starGeo = new THREE.BufferGeometry();
const positions = new Float32Array(900*3);
for(let i=0;i<900;i++){
  positions[i*3]=(Math.random()-.5)*45;
  positions[i*3+1]=(Math.random()-.5)*30;
  positions[i*3+2]=(Math.random()-.5)*30-5;
}
starGeo.setAttribute('position',new THREE.BufferAttribute(positions,3));
const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({color:0xf6e7d2,size:.04,transparent:true,opacity:.75}));
scene.add(stars);

const mouse={x:0,y:0,tx:0,ty:0};
window.addEventListener('mousemove',e=>{
  mouse.tx=(e.clientX/window.innerWidth)*2-1;
  mouse.ty=(e.clientY/window.innerHeight)*2-1;
});
window.addEventListener('resize',()=>{
  camera.aspect=window.innerWidth/window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth,window.innerHeight);
});

const clock = new THREE.Clock();
function animate(){
  const t = clock.getElapsedTime();
  mouse.x += (mouse.tx-mouse.x)*.05;
  mouse.y += (mouse.ty-mouse.y)*.05;

  ring.rotation.z = t*.2;
  ring.rotation.y = Math.sin(t*.4)*.3;
  diamond.rotation.y = t*1.2;
  diamond.rotation.x = t*.8;
  diamond.position.y = 1.6 + Math.sin(t*1.5)*.15;

  hearts.forEach(h=>{
    h.rotation.y += h.userData.sp;
    h.position.y = h.userData.baseY + Math.sin(t*.6+h.userData.ph)*.4;
  });
  petals.forEach(p=>{
    p.rotation.x += p.userData.sp;
    p.rotation.y += p.userData.sp*.6;
    p.position.y = p.userData.baseY + Math.cos(t*.5+p.userData.ph)*.5;
  });

  stars.rotation.y = t*.02;
  camera.position.x += (mouse.x*1.2 - camera.position.x)*.04;
  camera.position.y += (-mouse.y*.7 - camera.position.y)*.04;
  camera.lookAt(0,0,0);
  renderer.render(scene,camera);
  requestAnimationFrame(animate);
}
animate();

/* =============== CURSOR =============== */
const cur = document.querySelector('.cursor');
const dot = document.querySelector('.cursor-dot');
window.addEventListener('mousemove',e=>{
  cur.style.left=e.clientX+'px';cur.style.top=e.clientY+'px';
  dot.style.left=e.clientX+'px';dot.style.top=e.clientY+'px';
});
document.querySelectorAll('button,a,input,select,textarea,.dots li,.envelope').forEach(el=>{
  el.addEventListener('mouseenter',()=>{cur.style.width='56px';cur.style.height='56px';});
  el.addEventListener('mouseleave',()=>{cur.style.width='36px';cur.style.height='36px';});
});

/* =============== DECK NAV =============== */
const pages=[...document.querySelectorAll('.page')];
const total=pages.length;
document.getElementById('pageTotal').textContent=total;
const dotsEl=document.getElementById('dots');
const progressBar=document.getElementById('progressBar');
const pageNumEl=document.getElementById('pageNum');
pages.forEach((_,i)=>{
  const li=document.createElement('li');
  li.addEventListener('click',()=>goTo(i));
  dotsEl.appendChild(li);
});
const dotsLis=[...dotsEl.children];
let current=0,busy=false;

function spawnBurst(x,y){
  const layer=document.getElementById('burstLayer');
  const emojis=['💖','✨','🌹','💍','⭐','💐'];
  for(let i=0;i<12;i++){
    const s=document.createElement('span');
    s.className='burst';
    s.textContent=emojis[Math.floor(Math.random()*emojis.length)];
    s.style.left=(x+(Math.random()-.5)*120)+'px';
    s.style.top=(y+(Math.random()-.5)*60)+'px';
    s.style.setProperty('--dx',((Math.random()-.5)*160)+'px');
    s.style.animationDelay=(Math.random()*.2)+'s';
    layer.appendChild(s);
    setTimeout(()=>s.remove(),1600);
  }
}

function goTo(idx){
  if(busy||idx===current||idx<0||idx>=total)return;
  busy=true;
  const prev=pages[current],next=pages[idx];
  prev.classList.add('leaving');
  prev.classList.remove('active');
  setTimeout(()=>{
    prev.classList.remove('leaving');
    next.classList.add('active');
    current=idx;
    pageNumEl.textContent=current+1;
    progressBar.style.width=((current+1)/total*100)+'%';
    dotsLis.forEach((d,i)=>d.classList.toggle('active',i===current));
    spawnBurst(window.innerWidth/2, window.innerHeight*.4);
    busy=false;
  },700);
}

pages[0].classList.add('active');
dotsLis[0].classList.add('active');
progressBar.style.width=(1/total*100)+'%';

document.getElementById('nextBtn').addEventListener('click',()=>goTo(current+1));
document.getElementById('prevBtn').addEventListener('click',()=>goTo(current-1));
document.getElementById('replayBtn').addEventListener('click',()=>{goTo(0);setTimeout(openEnvelope,800);});

window.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key===' ')goTo(current+1);
  if(e.key==='ArrowRight')goTo(current-1);
});
let tStartX=0;
window.addEventListener('touchstart',e=>{tStartX=e.touches[0].clientX});
window.addEventListener('touchend',e=>{
  const dx=e.changedTouches[0].clientX-tStartX;
  if(Math.abs(dx)>60){dx<0?goTo(current+1):goTo(current-1);}
});
let wheelLock=false;
window.addEventListener('wheel',e=>{
  if(wheelLock)return;
  const inner=pages[current].querySelector('.page-inner');
  if(inner&&inner.scrollHeight>inner.clientHeight+10)return;
  wheelLock=true;
  if(e.deltaY>0)goTo(current+1);else goTo(current-1);
  setTimeout(()=>wheelLock=false,1000);
},{passive:true});

/* =============== ENVELOPE OPEN =============== */
const envelope=document.getElementById('envelope');
const envPage=pages[0];
function openEnvelope(){
  envelope.classList.add('open');
  setTimeout(()=>envPage.classList.add('opened'),900);
  spawnBurst(window.innerWidth/2, window.innerHeight/2);
}
envelope.addEventListener('click',openEnvelope);
document.getElementById('openEnv').addEventListener('click',(e)=>{
  e.stopPropagation();
  if(!envelope.classList.contains('open')) openEnvelope();
  else goTo(1);
});
setTimeout(()=>{ if(!envelope.classList.contains('open')) openEnvelope(); }, 2200);

/* =============== COUNTDOWN =============== */
const targetDate = new Date('2026-06-26T21:00:00+03:00').getTime();
function tickCountdown(){
  const diff = targetDate - Date.now();
  if(diff<=0){
    document.getElementById('cd-d').textContent='0';
    document.getElementById('cd-h').textContent='0';
    document.getElementById('cd-m').textContent='0';
    document.getElementById('cd-s').textContent='0';
    return;
  }
  const d=Math.floor(diff/86400000);
  const h=Math.floor((diff%86400000)/3600000);
  const m=Math.floor((diff%3600000)/60000);
  const s=Math.floor((diff%60000)/1000);
  document.getElementById('cd-d').textContent=d;
  document.getElementById('cd-h').textContent=h;
  document.getElementById('cd-m').textContent=m;
  document.getElementById('cd-s').textContent=s;
}
tickCountdown(); setInterval(tickCountdown,1000);

/* =============== RSVP via WhatsApp =============== */
document.getElementById('rsvpBtn').addEventListener('click',()=>{
  const name=document.getElementById('rsvpName').value.trim();
  const status=document.getElementById('rsvpStatus').value;
  const count=document.getElementById('rsvpCount').value||'0';
  const msg=document.getElementById('rsvpMsg').value.trim();
  if(!name||!status){ alert('فضلاً أكمِل الاسم وحالة الحضور'); return; }
  const text=`🌹 تأكيد حضور حفل زفاف عصام و ابتسام\n\n👤 الاسم: ${name}\n📅 الحالة: ${status}\n👥 عدد المرافقين: ${count}\n💌 رسالة: ${msg||'—'}\n\nمع كل المحبة 💐`;
  const phone='966500000000';
  window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`,'_blank');
});

/* =============== SHARE =============== */
document.getElementById('shareBtn').addEventListener('click',async()=>{
  const shareData={title:'دعوة زفاف عصام و ابتسام',text:'يَتشرّفُ العَروسانِ بِدَعوتِكُم لِحَفلِ الزّفاف يوم 26 / 06 / 2026 💍',url:location.href};
  if(navigator.share){ try{ await navigator.share(shareData); }catch(e){} }
  else {
    const wa=`https://wa.me/?text=${encodeURIComponent(shareData.text+'\n'+shareData.url)}`;
    window.open(wa,'_blank');
  }
});

/* =============== MUSIC =============== */
let audioCtx, musicOn=false, musicTimer;
const musicBtn=document.getElementById('musicBtn');
const notes=[392.00,440.00,523.25,587.33,523.25,440.00,392.00];
function playNote(freq,dur=1){
  const o=audioCtx.createOscillator(),g=audioCtx.createGain();
  o.type='sine'; o.frequency.value=freq;
  g.gain.setValueAtTime(0,audioCtx.currentTime);
  g.gain.linearRampToValueAtTime(.07,audioCtx.currentTime+.06);
  g.gain.exponentialRampToValueAtTime(.0001,audioCtx.currentTime+dur);
  o.connect(g).connect(audioCtx.destination);
  o.start(); o.stop(audioCtx.currentTime+dur);
}
musicBtn.addEventListener('click',()=>{
  if(!audioCtx) audioCtx=new (window.AudioContext||window.webkitAudioContext)();
  musicOn=!musicOn;
  musicBtn.classList.toggle('playing',musicOn);
  if(musicOn){
    let i=0;
    const loop=()=>{ if(!musicOn) return; playNote(notes[i%notes.length],1.2); i++; musicTimer=setTimeout(loop,720); };
    loop();
  } else clearTimeout(musicTimer);
});

/* clicks burst */
window.addEventListener('click',e=>{
  if(e.target.closest('button')||e.target.closest('a')||e.target.closest('input')||e.target.closest('select')||e.target.closest('textarea'))return;
  spawnBurst(e.clientX,e.clientY);
});
