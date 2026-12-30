const planetaryShips={
  cinder:[['Magma Skimmer','Explorador térmico · 2 plazas','€ 8,4 M'],['Basalt Hauler','Transporte minero · 18 t','€ 21,8 M'],['Ember Scout','Dron de reconocimiento · autónomo','€ 1,2 M']],
  brick:[['Brickhopper 4','Lanzadera modular · 4 plazas','€ 5,6 M'],['Snapline Cargo','Carga configurable · 32 t','€ 14,2 M'],['Studwing Surveyor','Cartografía aérea · autónomo','€ 2,1 M']],
  arrakhis:[['Dune Skater','Explorador de dunas · 3 plazas','€ 7,9 M'],['Sirocco Lifter','Transporte de largo alcance · 12 t','€ 18,5 M'],['Kestrel Sandcat','Interceptor ligero · 2 plazas','€ 9,3 M']],
  nacre:[['Tideglass Shuttle','Lanzadera anfibia · 6 plazas','€ 6,8 M'],['Pelagic Atlas','Cartografía oceánica · autónomo','€ 3,4 M'],['Cloudreef Habitat','Módulo flotante · 10 plazas','€ 12,7 M']]
};
document.querySelectorAll('.world-select').forEach(button=>button.addEventListener('click',()=>{
  const panel=button.nextElementSibling,open=panel.classList.toggle('is-open');
  button.setAttribute('aria-expanded',String(open));
  if(open&&!panel.dataset.loaded){
    const ships=planetaryShips[button.dataset.world]||[];
    panel.innerHTML=`<div class="ship-list">${ships.map(([name,detail,price])=>`<div class="mini-ship"><span><strong>${name}</strong><small>${detail}</small></span><b>${price}</b></div>`).join('')}</div>`;
    panel.dataset.loaded='true';
  }
  button.firstChild.textContent=open?'OCULTAR NAVES ':'VER NAVES ';
}));
document.querySelectorAll('.system-planet').forEach(planet=>planet.addEventListener('click',event=>{
  event.preventDefault();
  const target=document.querySelector(planet.getAttribute('href'));
  if(target)target.scrollIntoView({behavior:'smooth',block:'center'});
}));
