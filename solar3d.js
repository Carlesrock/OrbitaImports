import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const container=document.querySelector('#spaceCanvas');
const universe=document.querySelector('.universe');
const loading=document.querySelector('#loadingState');
const errorPanel=document.querySelector('#webglError');
const tooltip=document.querySelector('#planetTooltip');
const planetPanel=document.querySelector('#planetPanel');
const nameplate=document.querySelector('#planetNameplate');
const planetSpecs=[
 {id:'mercury',name:'Mercurio',type:'PLANETA TERRESTRE',symbol:'☿',diameter:'4.879 km',distance:'57,9 M km',temperature:'167 °C',description:'Un mundo pequeño y antiguo, marcado por cráteres y extremos térmicos. Su superficie conserva algunas de las primeras huellas del sistema solar.',radius:.52,orbit:10,speed:.24,spin:.17,tilt:.03,base:'#958c82',kind:'rock'},
 {id:'venus',name:'Venus',type:'PLANETA TERRESTRE',symbol:'♀',diameter:'12.104 km',distance:'108,2 M km',temperature:'464 °C',description:'Un planeta envuelto en densas nubes de ácido sulfúrico. Bajo su atmósfera, un intenso efecto invernadero convierte la superficie en un paisaje abrasador.',radius:.9,orbit:15,speed:.18,spin:-.035,tilt:.05,base:'#d6a467',kind:'venus'},
 {id:'earth',name:'Tierra',type:'PLANETA TERRESTRE',symbol:'⊕',diameter:'12.742 km',distance:'149,6 M km',temperature:'15 °C',description:'Nuestro hogar: océanos líquidos, continentes cambiantes y una atmósfera capaz de sostener una extraordinaria diversidad de vida.',radius:.94,orbit:21,speed:.13,spin:.36,tilt:.41,kind:'earth'},
 {id:'mars',name:'Marte',type:'PLANETA TERRESTRE',symbol:'♂',diameter:'6.779 km',distance:'227,9 M km',temperature:'−65 °C',description:'El planeta rojo, con volcanes gigantes, antiguos cauces y casquetes polares. Su geología guarda pistas de un pasado más cálido y húmedo.',radius:.66,orbit:28,speed:.1,spin:.34,tilt:.44,base:'#bb6245',kind:'mars'},
 {id:'jupiter',name:'Júpiter',type:'GIGANTE GASEOSO',symbol:'♃',diameter:'139.820 km',distance:'778,6 M km',temperature:'−110 °C',description:'El coloso del sistema solar: bandas de nubes turbulentas, vientos poderosos y una tormenta gigantesca que lleva siglos activa.',radius:4.25,orbit:41,speed:.055,spin:.55,tilt:.055,base:'#c79d7c',kind:'jupiter'},
 {id:'saturn',name:'Saturno',type:'GIGANTE GASEOSO',symbol:'♄',diameter:'116.460 km',distance:'1.433,5 M km',temperature:'−140 °C',description:'Un gigante de gas rodeado por un sistema de anillos helados, rocosos y polvorientos que se extiende cientos de miles de kilómetros.',radius:3.6,orbit:56,speed:.041,spin:.48,tilt:.47,base:'#d9c497',kind:'saturn'},
 {id:'uranus',name:'Urano',type:'GIGANTE HELADO',symbol:'♅',diameter:'50.724 km',distance:'2.872,5 M km',temperature:'−195 °C',description:'Un mundo azul verdoso de metano que gira casi tumbado. Su eje extremo produce estaciones largas y muy distintas de las terrestres.',radius:2.1,orbit:70,speed:.03,spin:-.31,tilt:1.71,base:'#80c9ce',kind:'uranus'},
 {id:'neptune',name:'Neptuno',type:'GIGANTE HELADO',symbol:'♆',diameter:'49.244 km',distance:'4.495,1 M km',temperature:'−200 °C',description:'El planeta más lejano, de azul profundo y atmósfera dinámica. Sus vientos supersónicos recorren un mundo frío y oscuro.',radius:2.02,orbit:84,speed:.023,spin:.34,tilt:.49,base:'#4169d6',kind:'neptune'}
];
const spacecraftSpecs=[
 {id:'kepler-scout',name:'Kepler Scout',type:'SONDA DE EXPLORACIÓN',orbiter:'earth',orbitRadius:2.35,angularSpeed:.72,velocity:7.8,size:.42,sizeLabel:'NAVE LIGERA',variant:'scout',color:'#b8d5db',agency:'ORBITA Science',country:'Federación Terrestre (ficticia)',launchDate:'18/04/2048',status:'Misión científica activa',destination:'Órbita terrestre baja',description:'Sonda científica compacta que cartografía órbitas cercanas y transmite datos de navegación.'},
 {id:'selene-courier',name:'Selene Courier',type:'LANZADERA ORBITAL',orbiter:'earth',orbitRadius:3.3,angularSpeed:-.46,velocity:5.4,size:.57,sizeLabel:'NAVE MEDIANA',variant:'shuttle',color:'#d6e4e6',agency:'ORBITA Transit',country:'Federación Terrestre (ficticia)',launchDate:'02/09/2051',status:'En servicio',destination:'Estaciones orbitales de la Tierra',description:'Lanzadera reutilizable de transporte entre la Tierra y estaciones orbitales.'},
 {id:'luna-hauler',name:'Luna Hauler',type:'CARGUERO DE SUMINISTROS',orbiter:'earth',orbitRadius:4.15,angularSpeed:.28,velocity:3.2,size:.72,sizeLabel:'NAVE PESADA',variant:'freighter',color:'#c6a878',agency:'ORBITA Logistics',country:'Federación Terrestre (ficticia)',launchDate:'11/06/2053',status:'Ruta de suministros activa',destination:'Plataformas científicas lunares',description:'Carguero automatizado que abastece plataformas científicas y puestos orbitales.'},
 {id:'red-horizon',name:'Red Horizon',type:'EXPLORADOR PLANETARIO',orbiter:'mars',orbitRadius:1.9,angularSpeed:-.52,velocity:3.4,size:.48,sizeLabel:'NAVE LIGERA',variant:'scout',color:'#d48665',agency:'ORBITA Mars Lab',country:'Federación Terrestre (ficticia)',launchDate:'27/03/2055',status:'Cartografía en curso',destination:'Superficie y órbita de Marte',description:'Vehículo de prospección en órbita de Marte, equipado para cartografía y soporte a expediciones.'},
 {id:'areos-transfer',name:'Areos Transfer',type:'TRANSPORTE INTERPLANETARIO',orbiter:'mars',orbitRadius:2.65,angularSpeed:.32,velocity:2.6,size:.68,sizeLabel:'NAVE MEDIANA',variant:'shuttle',color:'#b6c6d0',agency:'ORBITA Transit',country:'Federación Terrestre (ficticia)',launchDate:'09/11/2057',status:'En servicio',destination:'Asentamientos marcianos',description:'Nave de enlace y carga ligera entre las estaciones marcianas y las rutas interiores.'},
 {id:'europa-surveyor',name:'Europa Surveyor',type:'SONDA CIENTÍFICA',orbiter:'jupiter',orbitRadius:7.25,angularSpeed:.19,velocity:13.7,size:.54,sizeLabel:'NAVE MEDIANA',variant:'probe',color:'#dfc69a',agency:'ORBITA Deep Space',country:'Federación Terrestre (ficticia)',launchDate:'14/02/2062',status:'Observación científica activa',destination:'Sistema de Júpiter',description:'Sonda de investigación que estudia el entorno de Júpiter con instrumentos de observación remota.'},
 {id:'titan-cartographer',name:'Titan Cartographer',type:'OBSERVATORIO ORBITAL',orbiter:'saturn',orbitRadius:6.25,angularSpeed:-.16,velocity:9.7,size:.58,sizeLabel:'NAVE MEDIANA',variant:'probe',color:'#bad0d0',agency:'ORBITA Deep Space',country:'Federación Terrestre (ficticia)',launchDate:'30/08/2066',status:'Análisis de datos activo',destination:'Anillos y lunas de Saturno',description:'Observatorio automatizado que analiza los anillos y las lunas de Saturno.'},
 {id:'helios-sail',name:'Helios Sail',type:'VELERO SOLAR',orbiter:'sun',orbitRadius:34,angularSpeed:.075,velocity:82,size:.64,sizeLabel:'NAVE EXPERIMENTAL',variant:'solar',color:'#94cee0',agency:'ORBITA Propulsion Lab',country:'Federación Terrestre (ficticia)',launchDate:'05/05/2070',status:'Demostración tecnológica activa',destination:'Espacio interplanetario',description:'Vehículo experimental de espacio profundo impulsado por una vela solar desplegable.'},
 {id:'astra-relay',name:'Astra Relay',type:'SATÉLITE DE COMUNICACIONES',orbiter:'earth',orbitRadius:5,angularSpeed:.31,velocity:2.3,size:.44,sizeLabel:'SATÉLITE LIGERO',variant:'probe',color:'#a9c5e0',agency:'ORBITA Networks',country:'Federación Terrestre (ficticia)',launchDate:'22/01/2072',status:'Retransmisión operativa',destination:'Red de comunicaciones terrestre y lunar',description:'Satélite ficticio de retransmisión que conecta observatorios y vehículos en tránsito.'},
 {id:'aurora-station',name:'Aurora Station',type:'ESTACIÓN ESPACIAL',orbiter:'earth',orbitRadius:5.8,angularSpeed:-.12,velocity:1.8,size:.82,sizeLabel:'ESTACIÓN MODULAR',variant:'station',color:'#c9d5d8',agency:'ORBITA Human Spaceflight',country:'Federación Terrestre (ficticia)',launchDate:'16/07/2075',status:'Estación habitada (simulada)',destination:'Órbita terrestre de investigación',description:'Estación modular ficticia para investigación en microgravedad y relevo de tripulaciones.'}
];

let renderer,scene,camera,controls,raycaster,mouse,shipMarkers,motionArrow;
let sun, sunLight, sunGlow, starPoints;
let focused=null,flight=null,returnFlight=null,pointerDown=null,elapsed=0,dataRefresh=0,markerUpdateElapsed=0,followTargetBlend=0,simulationSpeed=1,selectedSpacecraft=null,followedSpacecraft=null,followView='rear';
const planetObjects=new Map(),orbitObjects=new Map(),spacecraftObjects=new Map(),spacecraftByMarker=[],clock=new THREE.Clock();
const homePosition=new THREE.Vector3(0,83,166),homeTarget=new THREE.Vector3(0,0,0);
const markerPosition=new THREE.Vector3(),markerProjection=new THREE.Vector3(),followForward=new THREE.Vector3(),followUp=new THREE.Vector3(0,1,0),followRight=new THREE.Vector3(),followDesired=new THREE.Vector3(),followWorldPosition=new THREE.Vector3(),followMovement=new THREE.Vector3();

function seeded(seed){let value=seed>>>0;return()=>{value=(value*1664525+1013904223)>>>0;return value/4294967296}}
function colorShift(hex,amount){const c=new THREE.Color(hex);c.offsetHSL(0,0,amount);return `#${c.getHexString()}`}
function makePlanetTexture(spec){
 const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=1024;const ctx=canvas.getContext('2d');const random=seeded(spec.id.split('').reduce((n,c)=>n+c.charCodeAt(0),11));
 const base=spec.base||'#5294a0';const bg=ctx.createLinearGradient(0,0,0,1024);bg.addColorStop(0,colorShift(base,.12));bg.addColorStop(.48,base);bg.addColorStop(1,colorShift(base,-.15));ctx.fillStyle=bg;ctx.fillRect(0,0,2048,1024);
 if(spec.kind==='sun'){
  const plasma=ctx.createRadialGradient(1024,512,35,1024,512,1100);plasma.addColorStop(0,'#ffec99');plasma.addColorStop(.38,'#ffb83d');plasma.addColorStop(1,'#e94d1f');ctx.fillStyle=plasma;ctx.fillRect(0,0,2048,1024);for(let i=0;i<42000;i++){const x=random()*2048,y=random()*1024,r=.5+random()*5;ctx.globalAlpha=.04+random()*.2;ctx.fillStyle=random()>.5?'#fff5b1':'#b83415';ctx.beginPath();ctx.ellipse(x,y,r*2,r,random()*Math.PI,0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1;
 }else if(spec.kind==='jupiter'||spec.kind==='saturn'||spec.kind==='uranus'||spec.kind==='neptune'){
  const palettes=spec.kind==='jupiter'?['#ecd0a7','#b9876c','#e4c49e','#9f6b58','#e8d2b2','#b98370','#d4aa8d']:spec.kind==='saturn'?['#edd9ad','#c5a77c','#e4c99b','#b89a73','#e9d8b6']:spec.kind==='uranus'?['#b5e3df','#78bec4','#a5d9d9','#67aeb8']:['#7294e2','#4567c5','#6d8ddd','#3154af','#809ee7'];
  let y=0;while(y<1024){const h=10+random()*54;let variation=(random()-.5)*25;const col=palettes[Math.floor(random()*palettes.length)];ctx.fillStyle=colorShift(col,variation/100);ctx.fillRect(0,y,2048,h);if(random()>.35){ctx.globalAlpha=.35;ctx.fillStyle=colorShift(col,(random()-.5)*.24);ctx.fillRect(0,y+h*.38,2048,h*.18);ctx.globalAlpha=1}y+=h}
  for(let i=0;i<320;i++){const y=random()*1024,x=random()*2048,w=50+random()*600;ctx.globalAlpha=.07+random()*.12;ctx.strokeStyle=palettes[Math.floor(random()*palettes.length)];ctx.lineWidth=1+random()*5;ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x+w*.3,y+(random()-.5)*50,x+w*.7,y+(random()-.5)*50,x+w,y+(random()-.5)*22);ctx.stroke()}ctx.globalAlpha=1;
  if(spec.kind==='jupiter'){ctx.save();ctx.translate(1420,550);ctx.rotate(-.08);const spot=ctx.createRadialGradient(0,0,7,0,0,83);spot.addColorStop(0,'#a94e37');spot.addColorStop(.72,'#b96b4a');spot.addColorStop(1,'#c38b6a00');ctx.fillStyle=spot;ctx.beginPath();ctx.ellipse(0,0,97,46,0,0,Math.PI*2);ctx.fill();ctx.restore()}
 }else if(spec.kind==='earth'){
  const land='#739968',high='#a8ad7b';ctx.fillStyle='#7798aa';ctx.fillRect(0,0,2048,1024);
  const continents=[[[110,220],[180,140],[300,130],[420,195],[390,270],[340,300],[300,410],[250,470],[205,390],[165,345]],[[390,505],[480,485],[560,540],[600,640],[550,800],[490,875],[445,790],[423,685]],[[900,220],[1005,160],[1110,185],[1180,255],[1152,330],[1088,340],[1050,405],[980,360],[940,290]],[[1040,375],[1160,350],[1260,410],[1290,540],[1220,690],[1130,770],[1070,660],[1025,530]],[[1220,190],[1400,130],[1600,180],[1790,275],[1740,380],[1570,390],[1490,480],[1350,420],[1270,325]],[[1490,620],[1650,585],[1780,650],[1720,780],[1580,840],[1470,760]],[[1820,240],[1905,300],[1880,430],[1800,390]]];
  for(const poly of continents){ctx.beginPath();poly.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=land;ctx.fill();ctx.strokeStyle=high;ctx.lineWidth=11;ctx.globalAlpha=.35;ctx.stroke();ctx.globalAlpha=1}
  for(let i=0;i<34;i++){ctx.globalAlpha=.22;ctx.fillStyle='#edf5ee';ctx.beginPath();const x=random()*2048,y=random()*1024;ctx.ellipse(x,y,30+random()*160,6+random()*22,random()*.3,0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1;
 }else if(spec.kind==='venus'){
  for(let i=0;i<90;i++){ctx.globalAlpha=.08+random()*.12;ctx.strokeStyle=i%2?'#fff0c1':'#9e6945';ctx.lineWidth=9+random()*22;ctx.beginPath();let x=random()*2048,y=random()*1024;ctx.moveTo(x,y);ctx.bezierCurveTo(x+200,y-150,x-220,y+170,x+400,y+random()*100);ctx.stroke()}ctx.globalAlpha=1;
 }else{
  // Fine, seeded surface mottling gives each rocky world a distinct high-resolution map.
  for(let i=0;i<28000;i++){const x=random()*2048,y=random()*1024,r=.5+random()*4;ctx.globalAlpha=.04+random()*.17;ctx.fillStyle=random()>.5?'#fff3d4':'#161923';ctx.beginPath();ctx.ellipse(x,y,r*2,r,random()*Math.PI,0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1;
  const count=spec.kind==='mercury'?550:spec.kind==='mars'?190:110;
  for(let i=0;i<count;i++){const x=random()*2048,y=random()*1024,r=2+random()*(spec.kind==='mercury'?30:18);const g=ctx.createRadialGradient(x-r*.25,y-r*.25,r*.12,x,y,r);g.addColorStop(0,'#18172068');g.addColorStop(.7,'#1b172052');g.addColorStop(.86,'#fff0c129');g.addColorStop(1,'#24202a00');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
 }
 // Subtle cloudy filaments soften transitions between terrain and atmospheric bands.
 if(['earth','mars','jupiter','saturn','uranus','neptune'].includes(spec.kind)){ctx.globalAlpha=spec.kind==='earth'?.16:.11;for(let i=0;i<170;i++){const y=random()*1024,x=random()*2048;ctx.strokeStyle='#f8f6e8';ctx.lineWidth=1+random()*5;ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x+100,y-10,x+170,y+8,x+280,y+(random()-.5)*24);ctx.stroke()}ctx.globalAlpha=1}
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=renderer.capabilities.getMaxAnisotropy();return texture;
}
function makeRingTexture(){const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=64;const ctx=canvas.getContext('2d');const gradient=ctx.createLinearGradient(0,0,1024,0);['#7c6347','#e7d8b4','#aa8c68','#f1e2bb','#786044','#d2c19a'].forEach((c,i)=>gradient.addColorStop(i/5,c));ctx.fillStyle=gradient;ctx.fillRect(0,0,1024,64);const rand=seeded(131);for(let i=0;i<1600;i++){ctx.globalAlpha=rand()*.32;ctx.fillStyle=rand()>.5?'#fff1c8':'#3e2e20';ctx.fillRect(rand()*1024,0,1+rand()*2,64)}ctx.globalAlpha=1;const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;return map}
function makeGlowTexture(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),g=x.createRadialGradient(128,128,4,128,128,128);g.addColorStop(0,'rgba(255,244,183,.8)');g.addColorStop(.14,'rgba(255,173,68,.4)');g.addColorStop(.45,'rgba(255,112,38,.11)');g.addColorStop(1,'rgba(255,96,23,0)');x.fillStyle=g;x.fillRect(0,0,256,256);return new THREE.CanvasTexture(c)}
function makeStars(){const count=15000,positions=new Float32Array(count*3),colors=new Float32Array(count*3),sizes=new Float32Array(count),rand=seeded(2025);for(let i=0;i<count;i++){const radius=160+rand()*350,theta=rand()*Math.PI*2,phi=Math.acos(2*rand()-1);positions[i*3]=radius*Math.sin(phi)*Math.cos(theta);positions[i*3+1]=radius*Math.cos(phi);positions[i*3+2]=radius*Math.sin(phi)*Math.sin(theta);const tint=rand();const color=new THREE.Color(tint>.96?'#d7f0ff':tint>.9?'#ffe9c2':'#a9bad1');colors[i*3]=color.r;colors[i*3+1]=color.g;colors[i*3+2]=color.b;sizes[i]=.6+rand()*1.7}const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));geometry.setAttribute('size',new THREE.BufferAttribute(sizes,1));const material=new THREE.PointsMaterial({size:.85,sizeAttenuation:true,vertexColors:true,transparent:true,opacity:.8,depthWrite:false,blending:THREE.AdditiveBlending});return new THREE.Points(geometry,material)}
function makeOrbit(radius){const points=[];for(let i=0;i<=360;i++){const a=i/360*Math.PI*2;points.push(new THREE.Vector3(Math.cos(a)*radius,0,Math.sin(a)*radius))}const geometry=new THREE.BufferGeometry().setFromPoints(points);const material=new THREE.LineBasicMaterial({color:'#8298ac',transparent:true,opacity:.14,depthWrite:false});const line=new THREE.LineLoop(geometry,material);line.userData.baseOpacity=.14;return line}
function makeSpacecraftModel(spec){
 const root=new THREE.Group(),hull=new THREE.MeshStandardMaterial({color:spec.color,metalness:.78,roughness:.3}),dark=new THREE.MeshStandardMaterial({color:'#263946',metalness:.65,roughness:.38}),glass=new THREE.MeshStandardMaterial({color:'#68dfff',emissive:'#145b72',emissiveIntensity:.7,metalness:.55,roughness:.16}),engine=new THREE.MeshBasicMaterial({color:'#89eaff'}),red=new THREE.MeshBasicMaterial({color:'#ff6d68'}),blue=new THREE.MeshBasicMaterial({color:'#70caff'});
 const exhaust=[];
 const add=(geometry,material,position,rotation=[0,0,0],scale=[1,1,1])=>{const mesh=new THREE.Mesh(geometry,material);mesh.position.set(...position);mesh.rotation.set(...rotation);mesh.scale.set(...scale);mesh.castShadow=true;root.add(mesh);return mesh};
 add(new THREE.CylinderGeometry(.13,.17,.72,10),hull,[0,0,-.02],[Math.PI/2,0,0]);
 add(new THREE.ConeGeometry(.15,.3,10),hull,[0,0,.49],[Math.PI/2,0,0]);
 add(new THREE.SphereGeometry(.12,12,8),glass,[0,.09,.19],[0,0,0],[.85,.7,.95]);
 if(spec.variant==='freighter'){
  add(new THREE.BoxGeometry(.52,.38,.38),dark,[0,0,-.24]);
  for(const x of [-1,1]){add(new THREE.BoxGeometry(.11,.72,.44),hull,[x*.36,0,-.05]);add(new THREE.BoxGeometry(.08,.14,.12),glass,[x*.36,0,.01]);}
 }else if(spec.variant==='shuttle'){
  for(const side of [-1,1]){add(new THREE.BoxGeometry(.76,.07,.29),hull,[side*.43,-.04,-.09],[0,0,side*.08]);add(new THREE.BoxGeometry(.18,.05,.34),dark,[side*.83,-.04,-.3],[0,0,side*.08]);}
  add(new THREE.BoxGeometry(.1,.4,.32),hull,[0,.22,-.28]);
 }else if(spec.variant==='station'){
  add(new THREE.CylinderGeometry(.13,.13,.8,10),hull,[0,0,-.04],[Math.PI/2,0,0]);
  add(new THREE.CylinderGeometry(.19,.19,.3,10),dark,[0,0,.13],[Math.PI/2,0,0]);
  add(new THREE.CylinderGeometry(.16,.16,.28,10),dark,[0,0,-.36],[Math.PI/2,0,0]);
  for(const side of [-1,1]){
   add(new THREE.BoxGeometry(1.05,.035,.43),new THREE.MeshStandardMaterial({color:'#315e78',metalness:.3,roughness:.45}),[side*.72,0,-.08]);
   add(new THREE.BoxGeometry(.035,.07,.5),dark,[side*.72,0,-.08]);
   add(new THREE.CylinderGeometry(.035,.035,.43,8),hull,[side*.16,.28,-.04],[0,0,Math.PI/2]);
   add(new THREE.SphereGeometry(.055,8,6),glass,[side*.18,.28,-.04]);
  }
 }else if(spec.variant==='probe'){
  add(new THREE.BoxGeometry(.38,.34,.34),dark,[0,0,-.2]);
  for(const side of [-1,1]){add(new THREE.BoxGeometry(.68,.46,.025),new THREE.MeshStandardMaterial({color:'#315e78',metalness:.3,roughness:.45}),[side*.58,0,-.05]);for(let i=0;i<4;i++)add(new THREE.BoxGeometry(.015,.42,.015),engine,[side*(.34+i*.16),0,-.025]);}
  add(new THREE.CylinderGeometry(.03,.03,.48,8),dark,[0,.36,-.18]);
  add(new THREE.SphereGeometry(.19,12,8),hull,[0,.57,-.18],[0,0,0],[1,.45,1]);
 }else if(spec.variant==='solar'){
  const sail=new THREE.MeshStandardMaterial({color:'#b8dcb9',emissive:'#24472e',emissiveIntensity:.35,transparent:true,opacity:.7,side:THREE.DoubleSide,metalness:.2,roughness:.55});
  add(new THREE.BoxGeometry(1.7,.025,1.42),sail,[0,.02,-.16],[.24,0,.15],[1,1,1]);
  for(const side of [-1,1])add(new THREE.BoxGeometry(.035,.035,1.48),dark,[side*.83,.04,-.16],[.24,0,.15]);
  add(new THREE.CylinderGeometry(.02,.02,.72,8),dark,[0,.39,-.2]);
  add(new THREE.SphereGeometry(.19,12,8),hull,[0,.73,-.2],[0,0,0],[1,.42,1]);
 }else{
  for(const side of [-1,1]){add(new THREE.BoxGeometry(.42,.055,.24),hull,[side*.3,-.03,-.08],[0,0,side*.1]);add(new THREE.BoxGeometry(.08,.04,.16),dark,[side*.58,-.03,-.22],[0,0,side*.1]);}
 }
 const engineCount=spec.variant==='freighter'?3:spec.variant==='shuttle'?2:1;
 for(let i=0;i<engineCount;i++){const x=(i-(engineCount-1)/2)*.13;add(new THREE.CylinderGeometry(.045,.065,.12,8),dark,[x,0,-.45],[Math.PI/2,0,0]);const plume=add(new THREE.ConeGeometry(.045,.34,8),engine,[x,0,-.66],[-Math.PI/2,0,0]);plume.material=engine.clone();plume.material.transparent=true;plume.material.opacity=.58;plume.material.depthWrite=false;exhaust.push(plume)}
 for(const side of [-1,1])add(new THREE.SphereGeometry(.035,8,6),side<0?red:blue,[side*.18,.1,-.02]);
 const beacon=new THREE.PointLight('#78dcff',.7,2.4);beacon.position.set(0,0,-.45);root.add(beacon);
 const selectionHalo=new THREE.Group(),haloMaterial=new THREE.MeshBasicMaterial({color:'#8ceaff',transparent:true,opacity:.78,depthWrite:false});
 const haloRing=new THREE.Mesh(new THREE.TorusGeometry(.78,.014,6,56),haloMaterial),haloTiltedRing=new THREE.Mesh(new THREE.TorusGeometry(.92,.01,6,56),haloMaterial);
 haloRing.raycast=()=>{};haloTiltedRing.raycast=()=>{};haloTiltedRing.rotation.x=Math.PI/2.7;selectionHalo.add(haloRing,haloTiltedRing);selectionHalo.visible=false;root.add(selectionHalo);
 root.scale.setScalar(spec.size);root.userData.exhaust=exhaust;root.userData.shipId=spec.id;root.userData.selectionHalo=selectionHalo;
 root.traverse(object=>{if(object.isMesh)object.userData.shipId=spec.id});
 return root;
}
function makeSpacecraft(){
 const positions=new Float32Array(spacecraftSpecs.length*3),colors=new Float32Array(spacecraftSpecs.length*3);
 for(const spec of spacecraftSpecs){
  const parent=spec.orbiter==='sun'?scene:planetObjects.get(spec.orbiter)?.pivot;
  if(!parent)continue;
  const orbitRoot=new THREE.Group();if(spec.orbiter!=='sun')orbitRoot.position.x=planetObjects.get(spec.orbiter).spec.orbit;parent.add(orbitRoot);
  const orbitPath=makeOrbit(spec.orbitRadius);orbitPath.material.color.set(spec.orbiter==='sun'?'#d9b866':'#70d9ee');orbitPath.material.opacity=0;orbitPath.visible=false;orbitPath.userData.baseOpacity=.3;orbitRoot.add(orbitPath);
  const orbitalPivot=new THREE.Group();orbitalPivot.rotation.y=seeded(spec.id.split('').reduce((sum,char)=>sum+char.charCodeAt(0),0))()*Math.PI*2;orbitRoot.add(orbitalPivot);
  const model=makeSpacecraftModel(spec);model.position.x=spec.orbitRadius;model.rotation.y=spec.angularSpeed>=0?Math.PI:0;orbitalPivot.add(model);
  const markerIndex=spacecraftByMarker.length;spacecraftByMarker.push(spec.id);const color=new THREE.Color('#a9f4ff');colors.set([color.r,color.g,color.b],markerIndex*3);
  const marker=document.createElement('button');marker.type='button';marker.className='spacecraft-marker';marker.setAttribute('aria-label',`Seleccionar nave ${spec.name}`);marker.title=spec.name;marker.addEventListener('pointerdown',event=>{event.stopPropagation();selectSpacecraft(spec)});marker.addEventListener('click',event=>{event.stopPropagation();if(event.detail===0)selectSpacecraft(spec)});
  document.querySelector('#spacecraftMarkers').append(marker);
  const record={spec,orbitRoot,orbitalPivot,model,orbitPath,baseOrbitColor:orbitPath.material.color.clone(),marker,markerIndex,visibleOrbit:false};spacecraftObjects.set(spec.id,record);
 }
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(positions,3).setUsage(THREE.DynamicDrawUsage));geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));
 shipMarkers=new THREE.Points(geometry,new THREE.PointsMaterial({size:6,sizeAttenuation:false,vertexColors:true,transparent:true,opacity:.92,blending:THREE.AdditiveBlending,depthWrite:false}));
 shipMarkers.frustumCulled=false;shipMarkers.renderOrder=2;scene.add(shipMarkers);
 updateSpacecraftMarkers();
}
function updateSpacecraftMarkers(){if(!shipMarkers)return;scene.updateMatrixWorld(true);const positions=shipMarkers.geometry.attributes.position;for(const record of spacecraftObjects.values()){record.model.getWorldPosition(markerPosition);positions.setXYZ(record.markerIndex,markerPosition.x,markerPosition.y,markerPosition.z)}positions.needsUpdate=true}
function updateSpacecraftMarkerButtons(){for(const record of spacecraftObjects.values()){record.model.getWorldPosition(markerProjection);markerProjection.project(camera);const visible=markerProjection.z>=-1&&markerProjection.z<=1&&Math.abs(markerProjection.x)<=1.05&&Math.abs(markerProjection.y)<=1.05;record.marker.hidden=!visible;if(visible){record.marker.style.left=`${(markerProjection.x+1)*.5*container.clientWidth}px`;record.marker.style.top=`${(1-markerProjection.y)*.5*container.clientHeight}px`}}}
function makePlanet(spec){const pivot=new THREE.Group();pivot.rotation.y=Math.random()*Math.PI*2;scene.add(pivot);const planetAnchor=new THREE.Group();planetAnchor.position.x=spec.orbit;pivot.add(planetAnchor);const bodyGroup=new THREE.Group();bodyGroup.rotation.z=spec.tilt;planetAnchor.add(bodyGroup);const texture=makePlanetTexture(spec);const material=new THREE.MeshStandardMaterial({map:texture,roughness:spec.kind==='earth'?.92:.82,metalness:0});const mesh=new THREE.Mesh(new THREE.SphereGeometry(spec.radius,96,72),material);mesh.userData.planetId=spec.id;bodyGroup.add(mesh);
 const atmosphereColor=spec.id==='earth'?'#65b9ff':spec.kind==='venus'?'#e6b066':spec.kind==='neptune'?'#5e8cff':'#d7b384';const atmosphere=new THREE.Mesh(new THREE.SphereGeometry(spec.radius*1.045,64,48),new THREE.MeshBasicMaterial({color:atmosphereColor,transparent:true,opacity:.13,side:THREE.BackSide,blending:THREE.AdditiveBlending,depthWrite:false}));mesh.add(atmosphere);
 if(spec.id==='earth'){const cloudTexture=makeCloudTexture();const clouds=new THREE.Mesh(new THREE.SphereGeometry(spec.radius*1.012,80,56),new THREE.MeshStandardMaterial({map:cloudTexture,transparent:true,opacity:.32,depthWrite:false,roughness:1}));mesh.add(clouds);mesh.userData.clouds=clouds}
 if(spec.id==='saturn'){const ringTexture=makeRingTexture();const ringMaterial=new THREE.MeshStandardMaterial({map:ringTexture,side:THREE.DoubleSide,transparent:true,opacity:.92,roughness:1,metalness:0});const rings=new THREE.Mesh(new THREE.RingGeometry(spec.radius*1.27,spec.radius*2.25,160),ringMaterial);rings.rotation.x=Math.PI/2.35;bodyGroup.add(rings);mesh.userData.rings=rings}
 const orbit=makeOrbit(spec.orbit);scene.add(orbit);orbitObjects.set(spec.id,orbit);planetObjects.set(spec.id,{spec,pivot,bodyGroup,mesh,atmosphere});return {spec,mesh};}
function makeCloudTexture(){const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=1024;const ctx=canvas.getContext('2d'),rand=seeded(82);ctx.clearRect(0,0,2048,1024);for(let i=0;i<900;i++){const x=rand()*2048,y=rand()*1024,w=25+rand()*170,h=2+rand()*12;const g=ctx.createRadialGradient(x,y,1,x,y,w);g.addColorStop(0,`rgba(255,255,255,${.16+rand()*.22})`);g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(x,y,w,h,rand()*.2,0,Math.PI*2);ctx.fill()}const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;return texture}
function addSun(){const glowMap=makeGlowTexture();sunGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowMap,color:'#ffd88b',transparent:true,opacity:.76,blending:THREE.AdditiveBlending,depthWrite:false}));sunGlow.scale.set(30,30,1);scene.add(sunGlow);const texture=makePlanetTexture({id:'sun',kind:'sun',base:'#ff9d38'});sun=new THREE.Mesh(new THREE.SphereGeometry(5.2,96,72),new THREE.MeshStandardMaterial({map:texture,emissive:'#ff8a2a',emissiveMap:texture,emissiveIntensity:2.7,roughness:1}));scene.add(sun);const core=new THREE.Mesh(new THREE.SphereGeometry(5.24,64,48),new THREE.MeshBasicMaterial({color:'#fff0bd',transparent:true,opacity:.12,side:THREE.BackSide,blending:THREE.AdditiveBlending}));sun.add(core);sunLight=new THREE.PointLight('#fff0d6',1800,0,1.35);scene.add(sunLight)}
function materialSetOpacity(object,opacity){object.traverse(child=>{if(!child.material)return;const materials=Array.isArray(child.material)?child.material:[child.material];materials.forEach(material=>{if(material.userData.baseOpacity===undefined)material.userData.baseOpacity=material.opacity??1;material.transparent=true;material.opacity=material.userData.baseOpacity*opacity;material.depthWrite=opacity>.9})})}
function showPlanet(spec){document.querySelector('#planetIndex').textContent=`PLANETA ${String(planetSpecs.indexOf(spec)+1).padStart(2,'0')} / 08`;document.querySelector('#planetType').textContent=spec.type;document.querySelector('#planetName').textContent=spec.name;document.querySelector('#planetSymbol').textContent=spec.symbol;document.querySelector('#planetDescription').textContent=spec.description;document.querySelector('#planetDiameter').textContent=spec.diameter;document.querySelector('#planetDistance').textContent=spec.distance;document.querySelector('#planetTemperature').textContent=spec.temperature;document.querySelector('#nameplateName').textContent=spec.name.toUpperCase();planetPanel.hidden=false;nameplate.hidden=false;requestAnimationFrame(()=>{planetPanel.classList.add('is-visible');nameplate.classList.add('is-visible')});document.querySelectorAll('.planet-strip button').forEach(button=>button.classList.toggle('is-current',button.dataset.planet===spec.id))}
function formatMillionKm(distance){return `${(distance/1000000).toLocaleString('es-ES',{maximumFractionDigits:1})} M km`}
function refreshSpacecraftData(){
 if(!selectedSpacecraft)return;
 const record=spacecraftObjects.get(selectedSpacecraft),earth=planetObjects.get('earth');if(!record||!earth)return;
 scene.updateMatrixWorld(true);record.model.getWorldPosition(followWorldPosition);earth.mesh.getWorldPosition(markerPosition);
 const kmPerUnit=149600000/planetSpecs.find(spec=>spec.id==='earth').orbit;
 document.querySelector('#shipVelocity').textContent=`${(record.spec.velocity*simulationSpeed).toLocaleString('es-ES',{minimumFractionDigits:1,maximumFractionDigits:1})} km/s`;
 document.querySelector('#shipEarthDistance').textContent=formatMillionKm(followWorldPosition.distanceTo(markerPosition)*kmPerUnit);
 document.querySelector('#shipSunDistance').textContent=formatMillionKm(followWorldPosition.length()*kmPerUnit);
}
function highlightSpacecraft(id){
 for(const record of spacecraftObjects.values()){
  const active=record.spec.id===id;record.model.userData.selectionHalo.visible=active;
  record.marker.classList.toggle('is-selected',active);
  record.orbitPath.material.color.copy(active?new THREE.Color('#d9ff55'):record.baseOrbitColor);
  record.orbitPath.material.opacity=record.visibleOrbit?(active ? .82 : .3):0;
 }
 if(motionArrow)motionArrow.visible=Boolean(id);
}
function showSpacecraft(spec){
 const record=spacecraftObjects.get(spec.id);if(!record)return;
 selectedSpacecraft=spec.id;
 document.querySelector('#shipIndex').textContent=`OBJETO ${String(spacecraftSpecs.indexOf(spec)+1).padStart(2,'0')} / ${String(spacecraftSpecs.length).padStart(2,'0')}`;
 document.querySelector('#shipType').textContent=spec.type;document.querySelector('#shipName').textContent=spec.name;document.querySelector('#shipDescription').textContent=spec.description;
 document.querySelector('#shipAgency').textContent=spec.agency;document.querySelector('#shipCountry').textContent=spec.country;document.querySelector('#shipLaunchDate').textContent=spec.launchDate;document.querySelector('#shipMissionState').textContent=spec.status;document.querySelector('#shipDestination').textContent=spec.destination;
 document.querySelector('#shipOrbitTarget').textContent=spec.orbiter==='sun'?'Sol':planetSpecs.find(planet=>planet.id===spec.orbiter)?.name||'Órbita solar';document.querySelector('#shipSizeLabel').textContent=spec.sizeLabel;
 document.querySelector('#spacecraftSelect').value=spec.id;setSpacecraftOrbit(spec.id,true);highlightSpacecraft(spec.id);planetPanel.hidden=true;
 document.querySelector('#toggleShipOrbit').innerHTML='OCULTAR ÓRBITA <span>◉</span>';
 const panel=document.querySelector('#shipPanel');panel.hidden=false;requestAnimationFrame(()=>panel.classList.add('is-visible'));refreshSpacecraftData();
}
function selectSpacecraft(spec){if(flight)return;showSpacecraft(spec);startFollowSpacecraft(spec.id)}
function setSpacecraftOrbit(id,visible){const record=spacecraftObjects.get(id);if(!record)return;record.visibleOrbit=visible;record.orbitPath.visible=visible;record.orbitPath.material.opacity=visible?(id===selectedSpacecraft ? .82 : .3):0;const button=document.querySelector('#toggleShipOrbit');if(selectedSpacecraft===id)button.innerHTML=visible?'OCULTAR ÓRBITA <span>◉</span>':'MOSTRAR ÓRBITA <span>○</span>'}
function hideSpacecraftPanel(){const panel=document.querySelector('#shipPanel');panel.classList.remove('is-visible');window.setTimeout(()=>{if(!selectedSpacecraft)panel.hidden=true},380)}
function restoreSolarSystemVisuals(){
 for(const entry of planetObjects.values()){materialSetOpacity(entry.bodyGroup,1);entry.mesh.material.opacity=1;entry.mesh.material.transparent=false;entry.mesh.material.depthWrite=true;entry.atmosphere.material.opacity=.13}
 for(const orbit of orbitObjects.values())orbit.material.opacity=orbit.userData.baseOpacity;
 sun.material.opacity=1;sun.material.transparent=false;sunGlow.material.opacity=.76;sunLight.intensity=1800;
}
function updateCameraModeButtons(){document.querySelectorAll('[data-follow-view]').forEach(button=>button.classList.toggle('is-active',button.dataset.followView===followView))}
function updateMotionArrow(){
 const record=spacecraftObjects.get(selectedSpacecraft);if(!record||!motionArrow)return;
 record.model.getWorldPosition(followWorldPosition);record.model.getWorldDirection(followForward).normalize();
 motionArrow.position.copy(followWorldPosition).addScaledVector(followForward,record.spec.size*1.25);motionArrow.setDirection(followForward);motionArrow.setLength(record.spec.size*2.4,record.spec.size*.7,record.spec.size*.4);
}
function startFollowSpacecraft(id){
 const record=spacecraftObjects.get(id);if(!record||flight)return;
 returnFlight=null;
 if(focused)restoreSolarSystemVisuals();
 focused=null;followedSpacecraft=id;followView='rear';followTargetBlend=0;controls.enabled=true;controls.enableDamping=true;controls.enablePan=false;
 controls.minDistance=Math.max(1.2,record.spec.size*3);controls.maxDistance=Math.max(60,camera.position.distanceTo(controls.target)+2);
 universe.classList.add('is-focused');planetPanel.classList.remove('is-visible');planetPanel.hidden=true;nameplate.classList.remove('is-visible');nameplate.hidden=true;
 document.querySelectorAll('.planet-strip button').forEach(button=>button.classList.remove('is-current'));
 document.querySelector('#followShip').classList.add('is-active');document.querySelector('#followShip').setAttribute('aria-pressed','true');document.querySelector('#followShip').innerHTML='VIAJAR CON LA NAVE <span>●</span>';document.querySelector('#leaveFollow').disabled=false;
 document.querySelector('#cameraReadout').textContent=`CAM 03 · ${record.spec.name.toUpperCase()}`;updateCameraModeButtons();
}
function stopFollowingSpacecraft(){
 if(!followedSpacecraft)return;
 followedSpacecraft=null;controls.enabled=false;returnFlight={time:0,duration:1.55,startPosition:camera.position.clone(),startTarget:controls.target.clone()};
 document.querySelector('#followShip').classList.remove('is-active');document.querySelector('#followShip').setAttribute('aria-pressed','false');document.querySelector('#followShip').innerHTML='VIAJAR CON LA NAVE <span>↗</span>';document.querySelector('#leaveFollow').disabled=true;
 document.querySelector('#cameraReadout').textContent='CAM 01 · SISTEMA COMPLETO';universe.classList.remove('is-focused');
}
function toggleFollowSpacecraft(){if(!selectedSpacecraft||flight)return;if(followedSpacecraft===selectedSpacecraft)stopFollowingSpacecraft();else startFollowSpacecraft(selectedSpacecraft)}
function setFollowView(view){
 if(!selectedSpacecraft)return;
 if(!followedSpacecraft)startFollowSpacecraft(selectedSpacecraft);
 if(view==='free'){followView='free';updateCameraModeButtons();return}
 followView=view;updateCameraModeButtons();
}
function closeSpacecraftInfo(){
 if(followedSpacecraft)stopFollowingSpacecraft();
 if(selectedSpacecraft){const record=spacecraftObjects.get(selectedSpacecraft);if(record)record.orbitPath.material.color.copy(record.baseOrbitColor)}
 selectedSpacecraft=null;highlightSpacecraft(null);hideSpacecraftPanel();
}
function moveToPlanet(spec){if(flight)return;const object=planetObjects.get(spec.id);if(!object)return;if(selectedSpacecraft)highlightSpacecraft(null);selectedSpacecraft=null;followedSpacecraft=null;returnFlight=null;if(motionArrow)motionArrow.visible=false;hideSpacecraftPanel();focused=spec.id;controls.enabled=false;universe.classList.add('is-focused');document.querySelector('#cameraReadout').textContent=`CAM 02 · ${spec.name.toUpperCase()}`;const startTarget=controls.target.clone(),startCamera=camera.position.clone();object.pivot.updateMatrixWorld(true);const startPlanet=object.mesh.getWorldPosition(new THREE.Vector3());const direction=startCamera.clone().sub(startPlanet).normalize();const destDistance=Math.max(spec.radius*2.8,spec.radius+1.4);flight={mode:'in',time:0,duration:1.9,startCamera,startTarget,direction,destDistance,spec};showPlanet(spec)}
function returnToSystem(){if(!focused||flight?.mode==='out')return;selectedSpacecraft=null;followedSpacecraft=null;hideSpacecraftPanel();planetPanel.classList.remove('is-visible');nameplate.classList.remove('is-visible');controls.enabled=false;const startTarget=controls.target.clone(),startCamera=camera.position.clone();flight={mode:'out',time:0,duration:1.65,startCamera,startTarget,direction:null,destDistance:0,spec:planetSpecs.find(p=>p.id===focused)};universe.classList.remove('is-focused');document.querySelector('#cameraReadout').textContent='CAM 01 · SISTEMA COMPLETO'}
function easeInOut(value){return value<.5?4*value*value*value:1-Math.pow(-2*value+2,3)/2}
function updateFlight(delta){if(!flight)return;flight.time=Math.min(1,flight.time+delta/flight.duration);const progress=easeInOut(flight.time);const object=planetObjects.get(flight.spec.id);object.pivot.updateMatrixWorld(true);const planetPosition=object.mesh.getWorldPosition(new THREE.Vector3());const fade=flight.mode==='in'?1-progress:progress;
 for(const [id,entry]of planetObjects){const opacity=id===flight.spec.id?1:fade;materialSetOpacity(entry.bodyGroup,opacity);entry.mesh.material.opacity=opacity;entry.mesh.material.transparent=opacity<1;entry.mesh.material.depthWrite=opacity>.95;entry.atmosphere.material.opacity=.13*opacity}
 for(const [id,orbit]of orbitObjects){orbit.material.opacity=(orbit.userData.baseOpacity||.14)*fade}
 sun.material.opacity=fade;sun.material.transparent=fade<1;sun.material.depthWrite=fade>.95;sunGlow.material.opacity=.76*fade;sunLight.intensity=1800*fade;
 if(flight.mode==='in'){const destination=planetPosition.clone().addScaledVector(flight.direction,flight.destDistance);camera.position.copy(flight.startCamera).lerp(destination,progress);controls.target.copy(flight.startTarget).lerp(planetPosition,progress)}else{camera.position.copy(flight.startCamera).lerp(homePosition,progress);controls.target.copy(flight.startTarget).lerp(homeTarget,progress)}
 if(flight.time>=1){if(flight.mode==='in'){focused=flight.spec.id;controls.target.copy(planetPosition);controls.minDistance=flight.spec.radius*1.25;controls.maxDistance=flight.spec.radius*12;controls.enableRotate=true;controls.enableZoom=true;controls.enablePan=false;controls.enabled=true;materialSetOpacity(object.bodyGroup,1)}else{focused=null;controls.target.copy(homeTarget);controls.minDistance=6;controls.maxDistance=280;controls.enabled=true;planetPanel.hidden=true;nameplate.hidden=true;for(const entry of planetObjects.values()){materialSetOpacity(entry.bodyGroup,1);entry.mesh.material.opacity=1;entry.mesh.material.transparent=false;entry.mesh.material.depthWrite=true;entry.atmosphere.material.opacity=.13}for(const orbit of orbitObjects.values())orbit.material.opacity=orbit.userData.baseOpacity;sun.material.opacity=1;sun.material.transparent=false;sunGlow.material.opacity=.76;sunLight.intensity=1800}flight=null;controls.update()}}
function updateFollowCamera(delta){
 const record=spacecraftObjects.get(followedSpacecraft);if(!record)return;
 record.model.getWorldPosition(followWorldPosition);
 if(followView==='free'){
  followMovement.copy(followWorldPosition).sub(controls.target);camera.position.add(followMovement);controls.target.copy(followWorldPosition);
 }else{
  record.model.getWorldDirection(followForward).normalize();
  const distance=Math.max(2.8,record.spec.size*5.8);
  if(followView==='side'){
   followRight.crossVectors(followForward,followUp).normalize();if(followRight.lengthSq()<.01)followRight.set(1,0,0);
   followDesired.copy(followWorldPosition).addScaledVector(followRight,distance).addScaledVector(followUp,distance*.2);
  }else if(followView==='top'){
   followDesired.copy(followWorldPosition).addScaledVector(followUp,distance*1.65).addScaledVector(followForward,-distance*.18);
  }else{
   followDesired.copy(followWorldPosition).addScaledVector(followForward,-distance).addScaledVector(followUp,distance*.36);
  }
  followTargetBlend=Math.min(1,followTargetBlend+delta/1.25);
  const targetBlend=followTargetBlend===1?1:1-Math.exp(-delta*5.5);
  const cameraBlend=1-Math.exp(-delta*(4.5+simulationSpeed*1.5));
  controls.target.lerp(followWorldPosition,targetBlend);camera.position.lerp(followDesired,cameraBlend);
 }
 if(controls.maxDistance>60&&camera.position.distanceTo(controls.target)<48)controls.maxDistance=60;
}
function updateReturnFlight(delta){
 if(!returnFlight)return;
 returnFlight.time=Math.min(1,returnFlight.time+delta/returnFlight.duration);const progress=easeInOut(returnFlight.time);
 camera.position.copy(returnFlight.startPosition).lerp(homePosition,progress);controls.target.copy(returnFlight.startTarget).lerp(homeTarget,progress);camera.lookAt(controls.target);
 if(returnFlight.time>=1){returnFlight=null;controls.enabled=true;controls.minDistance=8;controls.maxDistance=280;controls.target.copy(homeTarget);camera.position.copy(homePosition);controls.update()}
}
function onResize(){if(!renderer||!camera)return;const width=container.clientWidth,height=container.clientHeight;camera.aspect=width/height;const portrait=width<height;camera.fov=portrait?62:42;if(!focused&&!flight&&!followedSpacecraft&&!returnFlight){homePosition.set(0,portrait?145:83,portrait?290:166);camera.position.copy(homePosition);controls?.target.copy(homeTarget)}camera.updateProjectionMatrix();renderer.setSize(width,height);renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2))}
function fail(message){loading.classList.add('is-loaded');errorPanel.hidden=false;errorPanel.textContent=message}
function pointerRay(event){const rect=renderer.domElement.getBoundingClientRect();mouse.x=((event.clientX-rect.left)/rect.width)*2-1;mouse.y=-((event.clientY-rect.top)/rect.height)*2+1;raycaster.setFromCamera(mouse,camera);return rect}
function spacecraftHit(){const modelHit=raycaster.intersectObjects([...spacecraftObjects.values()].map(record=>record.model),true)[0];const markerHit=shipMarkers?raycaster.intersectObject(shipMarkers,false)[0]:null;if(markerHit&&(!modelHit||markerHit.distance<=modelHit.distance)){return spacecraftSpecs.find(spec=>spec.id===spacecraftByMarker[markerHit.index])||null}if(!modelHit)return null;let object=modelHit.object;while(object&&!object.userData.shipId)object=object.parent;return object?spacecraftSpecs.find(spec=>spec.id===object.userData.shipId)||null:null}
function positionTooltip(event,rect,spec){tooltip.innerHTML=`<strong>${spec.name}</strong><small>${spec.type} · ${spec.velocity.toLocaleString('es-ES')} km/s · ${spec.orbiter==='sun'?'Órbita solar':`Órbita de ${planetSpecs.find(planet=>planet.id===spec.orbiter)?.name||''}`}</small>`;tooltip.classList.add('ship-orbit-tooltip');tooltip.style.display='block';tooltip.style.left=`${event.clientX-rect.left+15}px`;tooltip.style.top=`${event.clientY-rect.top+15}px`}
function init(){
 try{
  renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.setSize(container.clientWidth,container.clientHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;container.appendChild(renderer.domElement);
  scene=new THREE.Scene();scene.background=new THREE.Color('#03060d');scene.fog=new THREE.FogExp2('#03060d',.00055);camera=new THREE.PerspectiveCamera(42,container.clientWidth/container.clientHeight,.1,900);camera.position.copy(homePosition);
  controls=new OrbitControls(camera,renderer.domElement);controls.target.copy(homeTarget);controls.enableDamping=true;controls.dampingFactor=.055;controls.enablePan=false;controls.minDistance=8;controls.maxDistance=280;controls.rotateSpeed=.48;controls.zoomSpeed=.7;controls.addEventListener('start',()=>{if(followedSpacecraft){followView='free';updateCameraModeButtons()}});controls.update();
  raycaster=new THREE.Raycaster();raycaster.params.Points.threshold=.8;mouse=new THREE.Vector2();scene.add(new THREE.AmbientLight('#a9c2db',.22));scene.add(new THREE.HemisphereLight('#a1c9ea','#221d25',.18));starPoints=makeStars();scene.add(starPoints);addSun();
  const selectable=[];for(const spec of planetSpecs){const object=makePlanet(spec);selectable.push(object.mesh)}makeSpacecraft();
  motionArrow=new THREE.ArrowHelper(new THREE.Vector3(0,0,1),new THREE.Vector3(),1,'#d9ff55',.3,.16);motionArrow.visible=false;scene.add(motionArrow);
  const spacecraftSelect=document.querySelector('#spacecraftSelect');for(const spec of spacecraftSpecs){const option=document.createElement('option');option.value=spec.id;option.textContent=spec.name;spacecraftSelect.append(option)}
  let down=null,dragMoved=false;
  renderer.domElement.addEventListener('pointerdown',event=>{down={x:event.clientX,y:event.clientY};dragMoved=false});
  renderer.domElement.addEventListener('pointermove',event=>{
   if(down&&Math.hypot(event.clientX-down.x,event.clientY-down.y)>6)dragMoved=true;
   if(flight){tooltip.style.display='none';return}
   const rect=pointerRay(event),ship=spacecraftHit();
   if(ship){positionTooltip(event,rect,ship);renderer.domElement.style.cursor='pointer';return}
   tooltip.classList.remove('ship-orbit-tooltip');
   if(focused){tooltip.style.display='none';renderer.domElement.style.cursor='grab';return}
   const hit=raycaster.intersectObjects(selectable,false)[0];
   if(hit){const spec=planetSpecs.find(p=>p.id===hit.object.userData.planetId);tooltip.innerHTML=`<strong>${spec.name}</strong><small>${spec.type} · ${spec.distance} del Sol</small>`;tooltip.style.display='block';tooltip.style.left=`${event.clientX-rect.left+15}px`;tooltip.style.top=`${event.clientY-rect.top+15}px`;renderer.domElement.style.cursor='pointer'}
   else{tooltip.style.display='none';renderer.domElement.style.cursor='grab'}
  });
  renderer.domElement.addEventListener('pointerup',event=>{
   if(!down)return;const wasDrag=dragMoved;down=null;if(wasDrag||flight)return;pointerRay(event);
   const ship=spacecraftHit();if(ship){selectSpacecraft(ship);return}
   if(focused)return;
   const hit=raycaster.intersectObjects(selectable,false)[0];if(hit){const spec=planetSpecs.find(p=>p.id===hit.object.userData.planetId);moveToPlanet(spec)}
  });
  renderer.domElement.addEventListener('pointerleave',()=>{down=null;tooltip.style.display='none'});
  document.querySelectorAll('.planet-strip button').forEach(button=>button.addEventListener('click',()=>{const spec=planetSpecs.find(p=>p.id===button.dataset.planet);if(spec){if(focused===spec.id)return;if(focused){returnToSystem();setTimeout(()=>moveToPlanet(spec),1750)}else moveToPlanet(spec)}}));
  document.querySelector('#returnSolar').addEventListener('click',returnToSystem);
  document.querySelector('#followShip').addEventListener('click',toggleFollowSpacecraft);
  document.querySelector('#leaveFollow').addEventListener('click',stopFollowingSpacecraft);
  document.querySelector('#spacecraftSelect').addEventListener('change',event=>{const spec=spacecraftSpecs.find(item=>item.id===event.target.value);if(spec)selectSpacecraft(spec)});
  document.querySelectorAll('[data-follow-view]').forEach(button=>button.addEventListener('click',()=>setFollowView(button.dataset.followView)));
  document.querySelector('#toggleShipOrbit').addEventListener('click',()=>{if(selectedSpacecraft){const record=spacecraftObjects.get(selectedSpacecraft);setSpacecraftOrbit(selectedSpacecraft,!record.visibleOrbit)}});
  document.querySelector('#closeShipPanel').addEventListener('click',closeSpacecraftInfo);
  document.querySelector('#simulationSpeed').addEventListener('input',event=>{simulationSpeed=Number(event.target.value);document.querySelector('#speedValue').textContent=simulationSpeed===0?'PAUSA':`${simulationSpeed.toFixed(1).replace('.',',')}×`;refreshSpacecraftData()});
  window.addEventListener('keydown',event=>{if(event.key==='Escape'&&followedSpacecraft)stopFollowingSpacecraft();else if(event.key==='Escape'&&focused)returnToSystem();else if(event.key==='Escape'&&selectedSpacecraft)closeSpacecraftInfo()});
  window.addEventListener('resize',onResize);loading.classList.add('is-loaded');animate()
 }catch(error){console.error(error);fail('No se pudo iniciar WebGL. Prueba a abrir la aplicación en un navegador con aceleración gráfica activada.')}
}
function animate(){
 requestAnimationFrame(animate);const delta=Math.min(clock.getDelta(),.05);const simDelta=delta*simulationSpeed;elapsed+=simDelta;
 for(const {spec,pivot,mesh}of planetObjects.values()){pivot.rotation.y+=spec.speed*simDelta;mesh.rotation.y+=spec.spin*simDelta;if(mesh.userData.clouds)mesh.userData.clouds.rotation.y+=spec.spin*1.22*simDelta;if(mesh.userData.rings)mesh.userData.rings.rotation.z+=spec.spin*.13*simDelta}
 for(const {spec,orbitalPivot,model}of spacecraftObjects.values()){orbitalPivot.rotation.y+=spec.angularSpeed*simDelta;model.rotation.y=spec.angularSpeed>=0?Math.PI:0;const pulse=.85+Math.sin(elapsed*8+spec.size*13)*.28;for(const flame of model.userData.exhaust){flame.scale.y=pulse;flame.material.opacity=.42+Math.sin(elapsed*7+spec.size*5)*.16}}
 updateSpacecraftMarkers();updateMotionArrow();
 sun.rotation.y+=.035*simDelta;if(starPoints)starPoints.rotation.y+=.0015*simDelta;
 if(flight){updateFlight(delta)}
 else if(focused){const obj=planetObjects.get(focused);obj.pivot.updateMatrixWorld(true);const position=obj.mesh.getWorldPosition(new THREE.Vector3());const movement=position.clone().sub(controls.target);controls.target.copy(position);camera.position.add(movement)}
 else if(followedSpacecraft)updateFollowCamera(delta);
 else if(returnFlight)updateReturnFlight(delta);
 controls.update();dataRefresh+=delta;if(dataRefresh>=.25){refreshSpacecraftData();dataRefresh=0}markerUpdateElapsed+=delta;if(markerUpdateElapsed>=.05){updateSpacecraftMarkerButtons();markerUpdateElapsed=0}renderer.render(scene,camera)
}
init();
onResize();
