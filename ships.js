window.ORBITA_SHIPS = [
  {
    id: 'or-pioneer-x1',
    brand: 'ORBITA',
    model: 'Pioneer X1',
    year: 2026,
    category: 'Naves',
    country: 'Orbital',
    city: 'Sector Europa',
    price: 14800000,
    range: '12.000 km',
    fuel: 'Propulsión iónica',
    capacity: '4 tripulantes',
    mission: 'Exploración y transporte entre estaciones orbitales.',
    description: 'Nave de exploración de largo alcance, diseñada para misiones ágiles entre estaciones y puestos orbitales.',
    color: '#d9ff55'
  },
  {
    id: 'lx-starling-r3',
    brand: 'LUNEX',
    model: 'Starling R3',
    year: 2025,
    category: 'Cohetes',
    country: 'Lunar',
    city: 'Base Serenitatis',
    price: 6800000,
    range: 'Órbita lunar',
    fuel: 'Hidrógeno líquido',
    capacity: '18.000 kg de carga',
    mission: 'Lanzamiento de carga y suministros a órbita lunar.',
    description: 'Lanzador reutilizable de dos etapas preparado para desplegar carga y módulos de suministro en la órbita lunar.',
    color: '#91a9b0'
  },
  {
    id: 'nv-habitat-9',
    brand: 'NOVAFORGE',
    model: 'Habitat IX',
    year: 2024,
    category: 'Hábitats',
    country: 'Orbital',
    city: 'Órbita baja',
    price: 23200000,
    range: '12 tripulantes',
    fuel: 'Panel solar',
    capacity: '12 tripulantes',
    mission: 'Estancia científica de larga duración en órbita baja.',
    description: 'Hábitat modular con sistemas de soporte vital y energía solar para expediciones científicas de larga duración.',
    color: '#a4b9ad'
  },
  {
    id: 'cr-observer-s7',
    brand: 'CYGNUS',
    model: 'Observer S7',
    year: 2026,
    category: 'Satélites',
    country: 'Deep space',
    city: 'Red EUREKA',
    price: 4200000,
    range: 'Alta resolución',
    fuel: 'Eléctrico',
    capacity: '1.200 kg de carga útil',
    mission: 'Observación remota y transmisión de datos científicos.',
    description: 'Plataforma de observación de alta resolución con comunicaciones de largo alcance y carga útil configurable.',
    color: '#789ca8'
  },
  {
    id: 'ae-pathfinder',
    brand: 'AETHRA',
    model: 'Pathfinder II',
    year: 2025,
    category: 'Naves',
    country: 'Marciano',
    city: 'Ruta Ares',
    price: 31800000,
    range: '450.000 km',
    fuel: 'Fusión híbrida',
    capacity: '6 tripulantes',
    mission: 'Transporte de tripulación y carga en rutas interplanetarias.',
    description: 'Vehículo interplanetario de gran autonomía con espacio para tripulación, carga y equipo de misión.',
    color: '#c5b89a'
  },
  {
    id: 'ki-horizon-s',
    brand: 'KIMERA',
    model: 'Horizon S',
    year: 2023,
    category: 'Satélites',
    country: 'Orbital',
    city: 'Órbita polar',
    price: 8900000,
    range: 'Cartografía global',
    fuel: 'Xenón',
    capacity: '860 kg de carga útil',
    mission: 'Cartografía orbital y monitorización de sistemas planetarios.',
    description: 'Satélite de cartografía equipado para observar grandes superficies y realizar seguimiento orbital continuado.',
    color: '#8799a3'
  }
];

window.orbitaShipSvg = function (category, color) {
  const tint = /^#[\da-f]{6}$/i.test(color || '') ? color : '#81918c';
  const isRocket = category === 'Cohetes';
  const isHabitat = category === 'Hábitats';
  const isSatellite = category === 'Satélites';

  if (isRocket) return `<svg viewBox="0 0 420 190" aria-hidden="true"><g transform="rotate(-18 210 95)"><path fill="${tint}" d="M210 18c44 38 55 87 31 126H179c-24-39-13-88 31-126z"/><path fill="#dce7e4" d="M210 18c20 18 33 40 38 64h-76c5-24 18-46 38-64z"/><path fill="#07131c" d="M188 82h44v22h-44z"/><circle cx="210" cy="93" r="7" fill="#d9ff55"/><path fill="#667c7e" d="M179 117l-38 27 52-9zm62 0l38 27-52-9z"/><path fill="#d9ff55" d="M198 144h24l-12 30z"/></g></svg>`;
  if (isHabitat) return `<svg viewBox="0 0 420 190" aria-hidden="true"><g fill="${tint}" stroke="#07131c" stroke-width="3"><rect x="62" y="66" width="296" height="92" rx="46"/><rect x="105" y="48" width="210" height="128" rx="52" fill="#c4d0cb"/><rect x="145" y="60" width="130" height="104" rx="44" fill="#8eaaa9"/></g><g fill="#07131c"><rect x="128" y="82" width="164" height="12" rx="6"/><circle cx="155" cy="120" r="14"/><circle cx="265" cy="120" r="14"/><circle cx="210" cy="120" r="14"/></g><path d="M210 48V18M210 18h82" fill="none" stroke="#d9ff55" stroke-width="3"/><circle cx="292" cy="18" r="7" fill="#d9ff55"/></svg>`;
  if (isSatellite) return `<svg viewBox="0 0 420 190" aria-hidden="true"><g transform="rotate(-8 210 95)"><rect x="178" y="55" width="64" height="82" rx="12" fill="${tint}" stroke="#07131c" stroke-width="3"/><path d="M178 78H66l-25 20 25 20h112zm64 0h112l25 20-25 20H242z" fill="#789ca8" stroke="#07131c" stroke-width="3"/><g stroke="#d9ff55" stroke-width="2" opacity=".7"><path d="M72 78v40M98 78v40M124 78v40M150 78v40M270 78v40M296 78v40M322 78v40M348 78v40"/></g><circle cx="210" cy="96" r="18" fill="#07131c"/><circle cx="210" cy="96" r="7" fill="#d9ff55"/><path d="M210 137v24M210 161h34" fill="none" stroke="#d9ff55" stroke-width="3"/></g></svg>`;
  return `<svg viewBox="0 0 420 190" aria-hidden="true"><g transform="rotate(-12 210 95)"><path fill="${tint}" d="M82 120l58-44 48-29 70-5 70 42-54 38-86 25z"/><path fill="#dce7e4" d="M188 47l45-22 43 10-18 13-70 11zm130 11l28 15-51 15z"/><path fill="#07131c" d="M194 70l51-13 32 16-24 18-66 5z"/><circle cx="220" cy="78" r="8" fill="#d9ff55"/><path fill="#778b8c" d="M152 99l-66 47 82-21zm136 20l66 43-86-22z"/><path fill="#d9ff55" d="M130 142l-36 20 49-8zm174 8l44 17-56-3z"/></g></svg>`;
};
