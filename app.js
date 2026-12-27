import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js';

const designs = [
  { id:'aura', name:'AURA', title:'Aura / voile irisé', subtitle:'Polyuréthane translucide · imprimé lignes d’eau', material:'Voile irisé', color:0x93c9c0, accent:'#8dc9bd', pattern:'waves', seed:1 },
  { id:'sol', name:'SOL', title:'Sol / organza solaire', subtitle:'Organza technique · constellation dorée', material:'Organza solaire', color:0xdcb879, accent:'#dcb879', pattern:'stars', seed:2 },
  { id:'nube', name:'NUBE', title:'Nube / brume graphique', subtitle:'Nylon translucide · trame géométrique', material:'Nylon brume', color:0xb2add4, accent:'#aaa4cf', pattern:'grid', seed:3 }
];
const mount = document.querySelector('#scene-mount');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#dfe6df');
scene.fog = new THREE.Fog('#dfe6df', 9, 19);
const camera = new THREE.PerspectiveCamera(35, 1, .1, 60);
camera.position.set(0, 2.95, 9.4);
const renderer = new THREE.WebGLRenderer({ antialias:true, alpha:false, powerPreference:'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
mount.appendChild(renderer.domElement);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 1.48, 0);
controls.enableDamping = true;
controls.dampingFactor = .065;
controls.minDistance = 6.4;
controls.maxDistance = 13;
controls.minPolarAngle = .78;
controls.maxPolarAngle = 1.72;
controls.maxAzimuthAngle = .8;
controls.minAzimuthAngle = -.8;
controls.update();

scene.add(new THREE.HemisphereLight(0xf8fff5, 0x88978d, 2.1));
const key = new THREE.DirectionalLight(0xfff9e9, 3.2);
key.position.set(-3.5, 7, 5); key.castShadow = true; key.shadow.mapSize.set(1024,1024); key.shadow.camera.left=-7; key.shadow.camera.right=7; key.shadow.camera.top=7; key.shadow.camera.bottom=-5; key.shadow.bias=-.00035; scene.add(key);
const fill = new THREE.DirectionalLight(0xcce2e5, 1.8); fill.position.set(4,4,-3); scene.add(fill);
const rim = new THREE.PointLight(0xe6f4ec, 1.1, 12); rim.position.set(0,3.5,-2.5); scene.add(rim);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(200,200), new THREE.MeshStandardMaterial({color:0xdfe6df, roughness:.92}));
ground.rotation.x=-Math.PI/2; ground.position.y=-.045; ground.receiveShadow=true; scene.add(ground);
const floorDisc = new THREE.Mesh(new THREE.CircleGeometry(4.65,80), new THREE.MeshBasicMaterial({color:0xe9eee7, transparent:true, opacity:.5})); floorDisc.rotation.x=-Math.PI/2; floorDisc.position.y=-.035; scene.add(floorDisc);
const groundRing = new THREE.Mesh(new THREE.RingGeometry(3.65,3.67,100), new THREE.MeshBasicMaterial({color:0xc5d3c7, transparent:true, opacity:.55, side:THREE.DoubleSide})); groundRing.rotation.x=-Math.PI/2; groundRing.position.y=-.028; scene.add(groundRing);

const countAround=48, countDown=18, total=countAround*(countDown+1);
const restHeight=1.62;
let windPower=34, windDirection=0, running=true, selected=0;
let simulationTime=0, toastTimer;
const figures=[];
const positionsForSeed=(theta,t,seed)=>{
  const y=2.48-restHeight*t;
  const profile = t<.18 ? .21+(t/.18)*.49 : t<.52 ? .70-.035*Math.sin((t-.18)/.34*Math.PI) : .67+.25*((t-.52)/.48);
  const wrinkle=.012*Math.sin(theta*9+seed)*Math.sin(t*19+seed*2)+.007*Math.cos(theta*15-t*11);
  return {y, r:profile+wrinkle};
};
function makePattern(type,seed){
  const c=document.createElement('canvas'); c.width=256; c.height=256;
  const x=c.getContext('2d'); x.clearRect(0,0,256,256);
  x.fillStyle='rgba(255,255,255,.16)'; x.fillRect(0,0,256,256);
  if(type==='waves'){
    x.strokeStyle='rgba(255,255,255,.67)'; x.lineWidth=2;
    for(let row=-1;row<9;row++) { x.beginPath(); for(let i=0;i<=32;i++){const xx=i*8, yy=row*34+Math.sin(i*.36+row*.62+seed)*7; i?x.lineTo(xx,yy):x.moveTo(xx,yy)} x.stroke(); }
    x.strokeStyle='rgba(49,115,111,.24)'; x.lineWidth=1; for(let row=0;row<7;row++){x.beginPath();for(let i=0;i<=32;i++){let xx=i*8,yy=row*38+17+Math.sin(i*.32+row)*5;i?x.lineTo(xx,yy):x.moveTo(xx,yy)}x.stroke()}
  } else if(type==='stars'){
    for(let y=20;y<280;y+=42)for(let xx=20+(Math.floor(y/42)%2)*20;xx<280;xx+=42){x.beginPath();x.arc(xx,y,2.2,0,Math.PI*2);x.fillStyle='rgba(255,250,220,.92)';x.fill();x.beginPath();x.arc(xx,y,6,0,Math.PI*2);x.strokeStyle='rgba(255,246,209,.26)';x.lineWidth=1;x.stroke()}
    x.strokeStyle='rgba(255,247,216,.29)';x.lineWidth=.7;for(let y=20;y<280;y+=84){x.beginPath();x.moveTo(0,y);x.lineTo(256,y);x.stroke()}
  } else {
    x.strokeStyle='rgba(255,255,255,.48)';x.lineWidth=1; for(let n=0;n<=256;n+=32){x.beginPath();x.moveTo(n,0);x.lineTo(n,256);x.stroke();x.beginPath();x.moveTo(0,n);x.lineTo(256,n);x.stroke()}
    x.strokeStyle='rgba(76,64,120,.34)';x.lineWidth=1.4;for(let yy=16;yy<256;yy+=64)for(let xx=16;xx<256;xx+=64){x.beginPath();x.moveTo(xx,yy-9);x.lineTo(xx+9,yy);x.lineTo(xx,yy+9);x.lineTo(xx-9,yy);x.closePath();x.stroke();x.fillStyle='rgba(255,255,255,.43)';x.fill()}
  }
  const tex=new THREE.CanvasTexture(c); tex.colorSpace=THREE.SRGBColorSpace; tex.wrapS=tex.wrapT=THREE.RepeatWrapping; tex.repeat.set(2.7,1.65); tex.anisotropy=4; return tex;
}
function addCylinderBetween(parent,a,b,r,material){
 const av=new THREE.Vector3(...a),bv=new THREE.Vector3(...b),d=new THREE.Vector3().subVectors(bv,av);
 const m=new THREE.Mesh(new THREE.CylinderGeometry(r*.82,r,d.length(),12),material);m.position.copy(av).add(bv).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());m.castShadow=true;parent.add(m);return m;
}
function mannequin(parent){
 const ceramic=new THREE.MeshStandardMaterial({color:0xe9e4d8,roughness:.43,metalness:.02});
 const points=[[.39,.78],[.45,.98],[.40,1.28],[.36,1.48],[.46,1.92],[.52,2.03],[.44,2.13],[.28,2.24],[.17,2.45],[.14,2.56]].map(([r,y])=>new THREE.Vector2(r,y));
 const body=new THREE.Mesh(new THREE.LatheGeometry(points,36),ceramic); body.castShadow=true; body.receiveShadow=true; parent.add(body);
 const neck=new THREE.Mesh(new THREE.CylinderGeometry(.135,.16,.25,24),ceramic);neck.position.y=2.59;neck.castShadow=true;parent.add(neck);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.205,32,24),ceramic);head.scale.set(.88,1.12,.9);head.position.y=2.88;head.castShadow=true;parent.add(head);
 addCylinderBetween(parent,[-.43,2.03,0],[-.56,1.78,.005],.095,ceramic);
 addCylinderBetween(parent,[-.56,1.78,.005],[-.66,1.28,.025],.082,ceramic);
 addCylinderBetween(parent,[.43,2.03,0],[.56,1.78,.005],.095,ceramic);
 addCylinderBetween(parent,[.56,1.78,.005],[.66,1.28,.025],.082,ceramic);
 const foot=new THREE.Mesh(new THREE.CylinderGeometry(.72,.79,.13,48),new THREE.MeshStandardMaterial({color:0xd1d8cd,roughness:.55,metalness:.12}));foot.position.y=.02;foot.castShadow=true;foot.receiveShadow=true;parent.add(foot);
 const footEdge=new THREE.Mesh(new THREE.TorusGeometry(.73,.012,8,64),new THREE.MeshStandardMaterial({color:0xf7f4e9,metalness:.35,roughness:.35}));footEdge.rotation.x=Math.PI/2;footEdge.position.y=.09;parent.add(footEdge);
}
function clothFor(design,parent){
 const geo=new THREE.BufferGeometry(), pos=new Float32Array(total*3), uv=new Float32Array(total*2), indices=[];
 const previous=new Float32Array(total*3), rest=new Float32Array(total*3), pinned=new Uint8Array(total);
 const idx=(i,j)=>j*countAround+((i+countAround)%countAround);
 for(let j=0;j<=countDown;j++)for(let i=0;i<countAround;i++){
  const id=idx(i,j),theta=i/countAround*Math.PI*2,t=j/countDown, shape=positionsForSeed(theta,t,design.seed), r=shape.r*(j===countDown?1.07:1);
  const flutter=.018*Math.sin(theta*4+design.seed)*Math.sin(t*10);
  const x=Math.cos(theta)*r,y=shape.y,z=Math.sin(theta)*r+flutter;
  pos[id*3]=previous[id*3]=rest[id*3]=x;pos[id*3+1]=previous[id*3+1]=rest[id*3+1]=y;pos[id*3+2]=previous[id*3+2]=rest[id*3+2]=z;
  uv[id*2]=i/countAround*2.7;uv[id*2+1]=1-t*1.65;
  if(j===0)pinned[id]=1;
 }
 for(let j=0;j<countDown;j++)for(let i=0;i<countAround;i++){
  const i2=(i+1)%countAround,a=idx(i,j),b=idx(i2,j),c=idx(i,j+1),d=idx(i2,j+1);
  const theta=((i+.5)/countAround)*Math.PI*2,t=(j+.5)/countDown;
  const side=Math.min(theta,Math.abs(theta-Math.PI),Math.PI*2-theta)<.16;
  const armOpening=side&&t>.22&&t<.63;
  if(!armOpening)indices.push(a,c,b,b,c,d);
 }
 geo.setIndex(indices);geo.setAttribute('position',new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage));geo.setAttribute('uv',new THREE.BufferAttribute(uv,THREE.StaticDrawUsage));
 const constraints=[];
 const connect=(a,b,stiffness=1)=>{let dx=rest[b*3]-rest[a*3],dy=rest[b*3+1]-rest[a*3+1],dz=rest[b*3+2]-rest[a*3+2];constraints.push([a,b,Math.hypot(dx,dy,dz),stiffness])};
 for(let j=0;j<=countDown;j++)for(let i=0;i<countAround;i++){
  const a=idx(i,j);connect(a,idx(i+1,j),.92);
  if(j<countDown){connect(a,idx(i,j+1),.9);connect(a,idx(i+1,j+1),.48);connect(a,idx(i-1,j+1),.48)}
  if(j<countDown-1)connect(a,idx(i,j+2),.26);
 }
 const tex=makePattern(design.pattern,design.seed);
 const material=new THREE.MeshPhysicalMaterial({color:design.color,map:tex,transparent:true,opacity:.66,roughness:.25,metalness:.08,clearcoat:.75,clearcoatRoughness:.16,side:THREE.DoubleSide,depthWrite:false,alphaTest:.005});
 const mesh=new THREE.Mesh(geo,material);mesh.castShadow=true;mesh.receiveShadow=true;mesh.renderOrder=2;parent.add(mesh);
 return {geo,mesh,pos,previous,rest,pinned,constraints,design,idx};
}
function makeFigure(design,index){
 const group=new THREE.Group();const x=[-2.05,0,2.05][index];group.position.x=x;scene.add(group);mannequin(group);
 const simulation=clothFor(design,group); figures.push({group,cloth:simulation,index});
}
designs.forEach(makeFigure);

// Fine, flowing air filaments make the direction and turbulence legible in the studio.
const filamentMaterial=new THREE.LineBasicMaterial({color:0xf7fff8,transparent:true,opacity:.30});
const filaments=[];
for(let i=0;i<18;i++){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3));const line=new THREE.Line(g,filamentMaterial);scene.add(line);filaments.push({line,phase:i*.61,y:.42+(i%6)*.47,z:-1.7+(i%5)*.8,length:.22+(i%4)*.09})}
function updateFilaments(time){
 const p=windPower/80;
 filaments.forEach((f,i)=>{const attr=f.line.geometry.attributes.position.array;const drift=(time*(.45+p*1.7)+f.phase)%9-4.5;const ca=Math.cos(windDirection),sa=Math.sin(windDirection);const wave=Math.sin(time*2.1+f.phase)*.09;
  attr[0]=drift*ca-f.z*sa;attr[1]=f.y+wave;attr[2]=drift*sa+f.z*ca;
  attr[3]=(drift+f.length)*ca-f.z*sa;attr[4]=f.y+wave+Math.sin(f.phase)*.025;attr[5]=(drift+f.length)*sa+f.z*ca;f.line.geometry.attributes.position.needsUpdate=true;
 });
}
function simulate(cloth,dt,time){
 const {pos,previous,rest,pinned,constraints,geo,idx}=cloth;
 const p=windPower/80, step=Math.min(dt,.025), damping=.986;
 const wx=Math.cos(windDirection), wz=Math.sin(windDirection);
 for(let id=0;id<total;id++){
  const k=id*3;
  if(pinned[id]){pos[k]=rest[k];pos[k+1]=rest[k+1];pos[k+2]=rest[k+2];previous[k]=pos[k];previous[k+1]=pos[k+1];previous[k+2]=pos[k+2];continue}
  const x=pos[k],y=pos[k+1],z=pos[k+2],vx=(x-previous[k])*damping,vy=(y-previous[k+1])*damping,vz=(z-previous[k+2])*damping;
  previous[k]=x;previous[k+1]=y;previous[k+2]=z;
  const theta=Math.atan2(z,x), gust=1+Math.sin(time*2.15+theta*2+cloth.design.seed)*.23+Math.sin(time*.73+theta*5)*.11;
  const flutter=Math.sin(time*4.3+theta*7+y*2+cloth.design.seed)*.16;
  const force=(.12+p*1.12)*gust;
  pos[k]=x+vx+wx*force*step*step*18;
  pos[k+1]=y+vy-.26*step*step*18+flutter*p*step*step*8;
  pos[k+2]=z+vz+wz*force*step*step*18+Math.sin(theta*3+time*3)*p*step*step*5;
 }
 for(let iteration=0;iteration<5;iteration++){
  for(let q=0;q<constraints.length;q++){
   const [a,b,length,stiff]=constraints[q],a3=a*3,b3=b*3;
   const dx=pos[b3]-pos[a3],dy=pos[b3+1]-pos[a3+1],dz=pos[b3+2]-pos[a3+2],d=Math.sqrt(dx*dx+dy*dy+dz*dz)||.0001;
   const correction=(d-length)/d*stiff;
   const wa=pinned[a]?0:1,wb=pinned[b]?0:1,sum=wa+wb;if(!sum)continue;
   const ca=correction*wa/sum,cb=correction*wb/sum;
   pos[a3]+=dx*ca;pos[a3+1]+=dy*ca;pos[a3+2]+=dz*ca;pos[b3]-=dx*cb;pos[b3+1]-=dy*cb;pos[b3+2]-=dz*cb;
  }
  // A soft collision shell keeps the translucent cloth from clipping through the mannequin.
  for(let j=2;j<=countDown;j++)for(let i=0;i<countAround;i++){
   const id=idx(i,j),k=id*3,y=pos[k+1],r=Math.hypot(pos[k],pos[k+2]);
   const bodyR=y>2.25?.19:y>2.02?.35:y>1.85?.44:y>1.42?.35:y>.95?.42:.37;
   const minR=bodyR+.065;if(r<minR){const scale=minR/(r||.0001);pos[k]*=scale;pos[k+2]*=scale}
  }
 }
 geo.attributes.position.needsUpdate=true;geo.computeVertexNormals();
}

const resize=()=>{const w=mount.clientWidth,h=mount.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()};
new ResizeObserver(resize).observe(mount);resize();
const clock=new THREE.Clock();
function animate(){requestAnimationFrame(animate);const dt=clock.getDelta();if(running){simulationTime+=dt;for(const fig of figures)simulate(fig.cloth,dt,simulationTime)}updateFilaments(simulationTime);controls.update();renderer.render(scene,camera)}animate();

const range=document.querySelector('#wind-range');
function windDescription(v){return v<8?'Air calme':v<28?'Brise légère':v<50?'Brise modérée':v<68?'Vent soutenu':'Rafales fortes'}
function updateWindUI(){const value=Number(range.value);windPower=value;document.querySelector('#speed-readout').textContent=value;document.querySelector('#stage-wind').innerHTML=`${value} <small>km/h</small>`;document.querySelector('#wind-label').textContent=windDescription(value);range.style.background=`linear-gradient(to right,#8aaf91 0%,#8aaf91 ${value/80*100}%,#dce2da ${value/80*100}%,#dce2da 100%)`;document.querySelectorAll('.wind-bars i').forEach((bar,i)=>bar.style.opacity=i<Math.max(1,Math.round(value/80*7))?'.95':'.3')}
range.addEventListener('input',updateWindUI);updateWindUI();
document.querySelectorAll('[data-direction]').forEach(btn=>btn.addEventListener('click',()=>{windDirection+=Number(btn.dataset.direction)*Math.PI/4;const labels=['OUEST','S.-OUEST','SUD','S.-EST','EST','N.-EST','NORD','N.-OUEST'];const index=((Math.round(windDirection/(Math.PI/4))%8)+8)%8;document.querySelector('#direction-name').textContent=labels[index];document.querySelector('.wind-direction-icon').style.transform=`rotate(${45-index*45}deg)`}));
function selectDesign(index){selected=index;figures.forEach((fig,i)=>{const active=i===index;fig.group.scale.setScalar(active?1.045:.86);fig.group.position.x=[-2.05,0,2.05][i]+(active&&i===0?-.05:active&&i===2?.05:0)});document.querySelectorAll('.swatch-card,.model-tab').forEach((el,i)=>el.classList.toggle('active',i===index));document.querySelector('#caption-title').textContent=designs[index].title;document.querySelector('#caption-description').textContent=designs[index].subtitle}
const swatches=document.querySelector('#swatch-list'),picker=document.querySelector('#model-picker');
designs.forEach((d,i)=>{
 const card=document.createElement('button');card.className='swatch-card'+(i===0?' active':'');card.style.setProperty('--swatch',`#${d.color.toString(16).padStart(6,'0')}`);
 const motif=d.pattern==='waves'?'repeating-linear-gradient(160deg,transparent 0 5px,#ffffffaa 6px 7px,transparent 8px 12px)':d.pattern==='stars'?'radial-gradient(circle,#fff4c9 1px,transparent 2px)': 'repeating-linear-gradient(45deg,transparent 0 6px,#ffffff88 7px 8px,transparent 9px 14px)';card.style.setProperty('--pattern',motif);card.innerHTML=`<span class="swatch-preview"></span><span><span class="swatch-name">${d.name}</span><span class="swatch-meta">${d.material}</span></span><span class="swatch-number">0${i+1}</span>`;card.addEventListener('click',()=>selectDesign(i));swatches.append(card);
 const tab=document.createElement('button');tab.className='model-tab'+(i===0?' active':'');tab.style.setProperty('--swatch',`#${d.color.toString(16).padStart(6,'0')}`);tab.innerHTML=`<span class="model-tab-top"><span>0${i+1} / 03</span><i class="tab-color"></i></span><strong>${d.name}</strong><small>${d.material}</small>`;tab.addEventListener('click',()=>selectDesign(i));picker.append(tab);
});
selectDesign(0);
const playButton=document.querySelector('#play-button');playButton.addEventListener('click',()=>{running=!running;playButton.querySelector('.play-icon').textContent=running?'Ⅱ':'▶';document.querySelector('#play-label').textContent=running?'Pause':'Reprendre';playButton.setAttribute('aria-label',running?'Mettre la simulation en pause':'Reprendre la simulation')});
function showToast(message){const toast=document.querySelector('#toast');toast.textContent=message;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),2100)}
document.querySelector('#reset-button').addEventListener('click',()=>{windDirection=0;range.value=34;updateWindUI();document.querySelector('#direction-name').textContent='OUEST';document.querySelector('.wind-direction-icon').style.transform='rotate(-25deg)';camera.position.set(0,2.95,9.4);controls.target.set(0,1.48,0);controls.update();figures.forEach(fig=>{const c=fig.cloth;c.pos.set(c.rest);c.previous.set(c.rest)});running=true;playButton.querySelector('.play-icon').textContent='Ⅱ';document.querySelector('#play-label').textContent='Pause';showToast('Scène réinitialisée')});
document.querySelector('#help-button').addEventListener('click',()=>showToast('Glissez pour orbiter · réglez le vent · choisissez une matière'));
