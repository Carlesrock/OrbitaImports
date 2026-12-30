const detailRoot = document.querySelector('#shipDetail');
const apiUrl = window.ORBITA_API_URL || '';
const shipId = new URLSearchParams(window.location.search).get('id');

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);
}

function renderShip(ship) {
  const category = ship.category || 'Naves';
  const brand = ship.brand || 'ORBITA INDUSTRIES';
  const model = ship.model || 'Unidad espacial';
  const specs = [
    ['CLASE', category],
    ['AÑO DE SERVICIO', ship.year || '—'],
    ['AUTONOMÍA / ÓRBITA', ship.range || ship.km || 'Configurable'],
    ['PROPULSIÓN', ship.fuel || 'Tecnología avanzada'],
    ['CAPACIDAD', ship.capacity || 'Consultar especificaciones'],
    ['UBICACIÓN', [ship.city, ship.country].filter(Boolean).join(' · ') || 'Base ORBITA']
  ];

  document.title = `${model} — ORBITA`;
  detailRoot.innerHTML = `
    <article class="ship-detail">
      <div class="detail-visual">
        <span class="sector-tag">${escapeHtml(category.toUpperCase())} · ARCHIVO ${escapeHtml(ship.id)}</span>
        ${window.orbitaShipSvg(category, ship.color)}
        <span class="detail-coordinate">ARCHIVO DE MISIÓN // ${escapeHtml(ship.year || '2026')}</span>
      </div>
      <div class="detail-information">
        <p class="eyebrow"><i></i> FICHA TÉCNICA DE MISIÓN</p>
        <p class="detail-manufacturer">${escapeHtml(brand)}</p>
        <h1>${escapeHtml(model)}</h1>
        <p class="detail-description">${escapeHtml(ship.description || 'Unidad espacial disponible para misiones de exploración, transporte y operaciones orbitales.')}</p>
        <div class="detail-specs">
          ${specs.map(([label, value]) => `<div><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>`).join('')}
        </div>
        <div class="detail-mission"><span>PERFIL DE MISIÓN</span><p>${escapeHtml(ship.mission || 'Consulta con el equipo ORBITA para definir el perfil y disponibilidad de la unidad.')}</p></div>
        <div class="detail-price-row">
          <div><small>VALORACIÓN DE MISIÓN</small><strong>${Number(ship.price || 0).toLocaleString('es-ES')} €</strong></div>
          <a class="detail-contact" href="mailto:hola@orbita-auto.example?subject=${encodeURIComponent(`Consulta ${brand} ${model}`)}">CONTACTAR MISIÓN ↗</a>
        </div>
      </div>
    </article>`;
}

function renderUnavailable(message) {
  detailRoot.innerHTML = `<section class="detail-unavailable"><p class="eyebrow">ARCHIVO NO DISPONIBLE</p><h1>${escapeHtml(message)}</h1><p>Vuelve al catálogo y selecciona otra unidad.</p><a class="detail-contact" href="index.html#buscar">VOLVER AL CATÁLOGO ↗</a></section>`;
}

async function loadShip() {
  if (!shipId) {
    renderUnavailable('No se indicó una unidad.');
    return;
  }

  try {
    let ships = window.ORBITA_SHIPS;
    if (apiUrl) {
      const response = await fetch(apiUrl);
      if (!response.ok) throw new Error(`API ${response.status}`);
      ships = await response.json();
    }

    const ship = ships.find(item => String(item.id) === shipId);
    if (!ship) {
      renderUnavailable('No encontramos esa unidad.');
      return;
    }
    renderShip(ship);
  } catch (error) {
    console.error('No se pudo cargar la ficha de misión.', error);
    renderUnavailable('No se pudieron cargar los datos.');
  }
}

loadShip();
