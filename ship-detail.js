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
          <button class="detail-contact" type="button" id="openContract">CONTRATAR MISIÓN ↗</button>
        </div>
      </div>
    </article>
    <dialog class="contract-dialog" id="contractDialog" aria-labelledby="contractTitle">
      <form class="contract-form" id="contractForm">
        <div class="contract-header">
          <div>
            <p class="eyebrow">SOLICITUD DE CONTRATACIÓN</p>
            <h2 id="contractTitle">${escapeHtml(model)}</h2>
          </div>
          <button class="contract-close" type="button" id="closeContract" aria-label="Cerrar formulario">×</button>
        </div>
        <div class="contract-unit">
          <span>${escapeHtml(brand)} · ${escapeHtml(category)}</span>
          <strong>${Number(ship.price || 0).toLocaleString('es-ES')} €</strong>
        </div>
        <div class="contract-fields">
          <label>Nombre y apellidos<input name="name" autocomplete="name" required placeholder="Tu nombre"></label>
          <label>Correo electrónico<input name="email" type="email" autocomplete="email" required placeholder="nombre@empresa.com"></label>
          <label>Empresa / organismo<input name="company" autocomplete="organization" required placeholder="Nombre de la organización"></label>
          <label>Teléfono<input name="phone" type="tel" autocomplete="tel" placeholder="+34 600 000 000"></label>
          <label>Tipo de misión
            <select name="missionType" required>
              <option value="">Selecciona una opción</option>
              <option>Exploración</option>
              <option>Transporte de carga</option>
              <option>Transporte de tripulación</option>
              <option>Observación científica</option>
              <option>Estancia orbital</option>
              <option>Otro</option>
            </select>
          </label>
          <label>Fecha objetivo<input name="launchDate" type="date" required></label>
          <label>Destino / ruta<input name="destination" required placeholder="Ej. Órbita lunar"></label>
          <label>Presupuesto disponible (€)<input name="budget" type="number" min="0" step="1000" required placeholder="${Number(ship.price || 0)}"></label>
          <label class="contract-wide">Detalles de la misión<textarea name="details" rows="4" required placeholder="Tripulación, carga, duración, requisitos técnicos o cualquier dato relevante"></textarea></label>
          <label class="contract-consent contract-wide"><input name="consent" type="checkbox" required><span>Autorizo a ORBITA a utilizar estos datos para gestionar esta solicitud.</span></label>
        </div>
        <div class="contract-actions">
          <button class="contract-cancel" type="button" id="cancelContract">CANCELAR</button>
          <button class="contract-submit" type="submit">ENVIAR SOLICITUD ↗</button>
        </div>
      </form>
      <section class="contract-success" id="contractSuccess" hidden>
        <span class="contract-success-mark">✓</span>
        <p class="eyebrow">SOLICITUD PREPARADA</p>
        <h2>Misión registrada para revisión</h2>
        <p>Hemos preparado tu solicitud para el equipo de misión. Si no se abrió tu aplicación de correo, puedes enviarla directamente desde el enlace siguiente.</p>
        <a class="contract-submit" id="contractMailLink" href="mailto:hola@orbita-auto.example">ABRIR CORREO ↗</a>
        <button class="contract-cancel" type="button" id="successClose">CERRAR</button>
      </section>
    </dialog>`;

  setupContractForm(ship, brand, model);
}

function setupContractForm(ship, brand, model) {
  const dialog = document.querySelector('#contractDialog');
  const form = document.querySelector('#contractForm');
  const success = document.querySelector('#contractSuccess');
  const openButton = document.querySelector('#openContract');
  const closeButton = document.querySelector('#closeContract');
  const cancelButton = document.querySelector('#cancelContract');
  const successClose = document.querySelector('#successClose');
  const mailLink = document.querySelector('#contractMailLink');
  const dateInput = form.elements.launchDate;

  dateInput.min = new Date().toISOString().split('T')[0];

  function openContract() {
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  }

  function closeContract() {
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
  }

  openButton.addEventListener('click', openContract);
  closeButton.addEventListener('click', closeContract);
  cancelButton.addEventListener('click', closeContract);
  successClose.addEventListener('click', closeContract);
  dialog.addEventListener('click', event => {
    if (event.target === dialog) closeContract();
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const data = new FormData(form);
    const subject = `Solicitud de contratación: ${brand} ${model}`;
    const body = [
      `Unidad: ${brand} ${model}`,
      `Archivo: ${ship.id}`,
      `Referencia de valoración: ${Number(ship.price || 0).toLocaleString('es-ES')} €`,
      '',
      `Nombre: ${data.get('name')}`,
      `Correo: ${data.get('email')}`,
      `Empresa/organismo: ${data.get('company')}`,
      `Teléfono: ${data.get('phone') || 'No indicado'}`,
      `Tipo de misión: ${data.get('missionType')}`,
      `Fecha objetivo: ${data.get('launchDate')}`,
      `Destino/ruta: ${data.get('destination')}`,
      `Presupuesto disponible: ${data.get('budget')} €`,
      '',
      `Detalles:`,
      data.get('details')
    ].join('\n');

    const href = `mailto:hola@orbita-auto.example?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    mailLink.href = href;
    form.hidden = true;
    success.hidden = false;
    window.location.href = href;
  });
}

function renderUnavailable(message) {
  detailRoot.innerHTML = `<section class="detail-unavailable"><p class="eyebrow">ARCHIVO NO DISPONIBLE</p><h1>${escapeHtml(message)}</h1><p>Vuelve al catálogo y selecciona otra unidad.</p><a class="detail-contact" href="index.html#buscar">VOLVER AL CATÁLOGO ↗</a></section>`;
}

async function loadShip() {
  if (!shipId) {
    renderUnavailable('No se indicó una unidad.');
    return;
  }

  let ships = Array.isArray(window.ORBITA_SHIPS) ? window.ORBITA_SHIPS : [];
  if (apiUrl) {
    try {
      const response = await fetch(apiUrl, { headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error(`API Gateway respondió ${response.status}`);
      const data = await response.json();
      if (!Array.isArray(data)) throw new Error('La API no respondió con una lista de vehículos.');
      ships = data;
    } catch (error) {
      console.warn('No se pudo cargar la ficha desde AWS; se usará la colección local.', error);
    }
  }

  try {
    const ship = ships.find(item => String(item.id) === shipId) || (window.ORBITA_SHIPS || []).find(item => String(item.id) === shipId);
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
