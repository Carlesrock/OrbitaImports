const worlds={
  cinder:{name:'Cinder',index:'DESTINO 01 // SECTOR LYRA',tag:'MUNDO 01 / VOLCÁNICO',summary:'Un mundo de roca fundida, volcanes activos y tormentas de ceniza. Su flota está preparada para minería y exploración térmica.',metrics:[['1.8 g','GRAVEDAD'],['680 °C','SUPERFICIE'],['VOLCÁNICO','BIOMA']],ships:[['Magma Skimmer','Explorador térmico · 2 plazas','€ 8,4 M'],['Basalt Hauler','Transporte minero · 18 t','€ 21,8 M'],['Ember Scout','Dron de reconocimiento · autónomo','€ 1,2 M']]},
  brick:{name:'Brick-9',index:'DESTINO 02 // SECTOR LYRA',tag:'MUNDO 02 / ARQUITECTURA MODULAR',summary:'Ciudades de bloques y paisajes ensamblables bajo un cielo rosa. Configura tu nave con módulos intercambiables, pieza a pieza.',metrics:[['1.0 g','GRAVEDAD'],['24 °C','SUPERFICIE'],['MODULAR','BIOMA']],ships:[['Brickhopper 4','Lanzadera modular · 4 plazas','€ 5,6 M'],['Snapline Cargo','Carga configurable · 32 t','€ 14,2 M'],['Studwing Surveyor','Cartografía aérea · autónomo','€ 2,1 M']]},
  arrakhis:{name:'Arrakhis',index:'DESTINO 03 // SECTOR LYRA',tag:'MUNDO 03 / DESIERTO PROFUNDO',summary:'Dunas profundas, vientos de arena y horizontes cobrizos. Vehículos ligeros con filtros avanzados y autonomía para rutas remotas.',metrics:[['0.8 g','GRAVEDAD'],['54 °C','SUPERFICIE'],['DESÉRTICO','BIOMA']],ships:[['Dune Skater','Explorador de dunas · 3 plazas','€ 7,9 M'],['Sirocco Lifter','Transporte de largo alcance · 12 t','€ 18,5 M'],['Kestrel Sandcat','Interceptor ligero · 2 plazas','€ 9,3 M']]},
  nacre:{name:'Nacre',index:'DESTINO 04 // SECTOR LYRA',tag:'MUNDO 04 / OCÉANO GLOBAL',summary:'Mares turquesa, islas flotantes y corrientes atmosféricas. Explora el planeta con lanzaderas anfibias y drones cartográficos.',metrics:[['0.9 g','GRAVEDAD'],['19 °C','SUPERFICIE'],['OCEÁNICO','BIOMA']],ships:[['Tideglass Shuttle','Lanzadera anfibia · 6 plazas','€ 6,8 M'],['Pelagic Atlas','Cartografía oceánica · autónomo','€ 3,4 M'],['Cloudreef Habitat','Módulo flotante · 10 plazas','€ 12,7 M']]}
};
const systemScreen=document.querySelector('#systemScreen');
const planetScreen=document.querySelector('#planetScreen');
const solarStage=document.querySelector('#solarStage');
let activeWorld='cinder',activeShip=0,changing=false;
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function renderWorld(key,shipIndex=0){
  const world=worlds[key];if(!world)return;
  activeWorld=key;activeShip=shipIndex;
  document.querySelector('#worldIndex').textContent=world.index;
  document.querySelector('#worldTitle').textContent=world.name;
  document.querySelector('#sceneTag').textContent=world.tag;
  document.querySelector('#worldSummary').textContent=world.summary;
  document.querySelector('#worldMetrics').innerHTML=world.metrics.map(([value,label])=>`<div class="planet-metric"><strong>${value}</strong><span>${label}</span></div>`).join('');
  document.querySelector('#planetScene').dataset.world=key;
  document.querySelector('#planetScene').style.setProperty('--world-glow',({cinder:'#ef764c',brick:'#e98176',arrakhis:'#ce965c',nacre:'#53ced1'})[key]);
  document.querySelector('#shipOptions').innerHTML=world.ships.map(([name,spec,price],index)=>`<button class="ship-option${index===shipIndex?' is-selected':''}" data-ship="${index}" aria-pressed="${index===shipIndex}"><span class="ship-option-icon">0${index+1}</span><span><strong class="ship-option-name">${name}</strong><small class="ship-option-spec">${spec}</small></span><b class="ship-option-price">${price}</b></button>`).join('');
  const chosen=world.ships[shipIndex];
  document.querySelector('#missionContact').href=`mailto:hola@orbita-auto.example?subject=${encodeURIComponent(`Consulta ${chosen[0]} en ${world.name}`)}`;
  document.querySelectorAll('.ship-option').forEach(button=>button.addEventListener('click',()=>selectShip(Number(button.dataset.ship))));
  document.querySelectorAll('.orbiting-ship').forEach(button=>button.classList.toggle('is-selected',Number(button.dataset.ship)===shipIndex));
}
function selectShip(index){
  if(index<0||index>2)return;
  renderWorld(activeWorld,index);
  const options=[...document.querySelectorAll('.ship-option')];
  options[index]?.scrollIntoView({block:'nearest',behavior:reducedMotion?'instant':'smooth'});
}
function openWorld(key,planet){
  if(changing||!worlds[key])return;
  changing=true;
  renderWorld(key,0);
  if(planet&&!reducedMotion){
    const stageRect=solarStage.getBoundingClientRect(),planetRect=planet.getBoundingClientRect();
    const x=((planetRect.left+planetRect.width/2-stageRect.left)/stageRect.width)*100;
    const y=((planetRect.top+planetRect.height/2-stageRect.top)/stageRect.height)*100;
    solarStage.style.setProperty('--zoom-origin',`${x}% ${y}%`);
    solarStage.style.transformOrigin=`${x}% ${y}%`;
    solarStage.style.transition='transform .72s cubic-bezier(.2,.74,.2,1), opacity .7s ease, filter .7s ease';
    requestAnimationFrame(()=>{solarStage.style.transform='translate(-50%,-50%) scale(3.6)';solarStage.style.opacity='0';solarStage.style.filter='blur(10px)'});
  }
  window.setTimeout(()=>{
    systemScreen.hidden=true;planetScreen.hidden=false;planetScreen.classList.remove('screen-return');
    window.scrollTo({top:0,behavior:'instant'});changing=false;
  },reducedMotion?40:720);
}
function closeWorld(){
  if(changing)return;
  planetScreen.hidden=true;systemScreen.hidden=false;
  solarStage.style.transition='';solarStage.style.transform='';solarStage.style.transformOrigin='';solarStage.style.opacity='';solarStage.style.filter='';
  window.scrollTo({top:0,behavior:reducedMotion?'instant':'smooth'});
}
document.querySelectorAll('[data-world]').forEach(control=>control.addEventListener('click',()=>{
  const planet=control.classList.contains('planet')?control:document.querySelector(`.planet[data-world="${control.dataset.world}"]`);
  openWorld(control.dataset.world,planet);
}));
document.querySelector('#returnMap').addEventListener('click',closeWorld);
document.querySelector('#closeDetail').addEventListener('click',closeWorld);
document.querySelectorAll('.orbiting-ship').forEach(ship=>ship.addEventListener('click',()=>selectShip(Number(ship.dataset.ship))));
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!planetScreen.hidden)closeWorld()});
