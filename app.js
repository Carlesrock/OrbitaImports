(() => {
  let ships = Array.isArray(window.ORBITA_SHIPS) ? [...window.ORBITA_SHIPS] : [];
  const apiUrl = String(window.ORBITA_API_URL || '').trim();
  const CART_KEY = 'orbita-cart-v1';
  const CONFIG_KEY = 'orbita-config-v1';
  const accessoryPrices = { shields: 640000, drone: 280000, lab: 1100000 };
  const optionPrices = {
    engine: { standard: 0, ion: 1400000, fusion: 4500000 },
    fuel: { '1': 0, '1.5': 1200000, '2': 2800000 },
    interior: { standard: 0, luxury: 800000, expedition: 1300000 },
    navigation: { standard: 0, quantum: 900000, tactical: 420000 },
    lighting: { standard: 0, aurora: 180000, stealth: 310000 }
  };
  const $ = selector => document.querySelector(selector);
  const shipById = id => ships.find(ship => ship.id === id);
  const money = value => `${Math.round(value).toLocaleString('es-ES')} CR`;
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);

  function readStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      console.error(`No se pudo leer ${key} del almacenamiento local.`, error);
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error(`No se pudo guardar ${key} en el almacenamiento local.`, error);
      toast('No se pudo guardar en este dispositivo. Revisa el espacio disponible.', true);
      return false;
    }
  }

  function toast(message, error = false) {
    const region = $('#toastRegion');
    const item = document.createElement('div');
    item.className = `toast${error ? ' error' : ''}`;
    item.textContent = message;
    region.append(item);
    window.setTimeout(() => item.remove(), 3400);
  }

  function normalizeOptions(raw, ship) {
    const options = raw && typeof raw === 'object' ? raw : {};
    const allowed = (name, fallback) => Object.hasOwn(optionPrices[name], options[name]) ? options[name] : fallback;
    const capacity = Math.max(2, Number(ship.capacity) || 2);
    const seats = Number(options.seats);
    return {
      color: /^#[\da-f]{6}$/i.test(options.color || '') ? options.color : (ship.color || '#d9e3e5'),
      engine: allowed('engine', 'standard'),
      fuel: allowed('fuel', '1'),
      interior: allowed('interior', 'standard'),
      seats: Number.isInteger(seats) && seats >= 2 && seats <= capacity ? seats : Math.min(2, capacity),
      navigation: allowed('navigation', 'standard'),
      lighting: allowed('lighting', 'standard'),
      accessories: Array.isArray(options.accessories) ? [...new Set(options.accessories.filter(id => Object.hasOwn(accessoryPrices, id)))] : []
    };
  }

  function configuredPrice(ship, options) {
    const baseSeats = Math.min(2, Math.max(2, Number(ship.capacity) || 2));
    const extraSeats = Math.max(0, options.seats - baseSeats) * 240000;
    return Number(ship.price) +
      Object.entries(optionPrices).reduce((sum, [name, prices]) => sum + prices[options[name]], 0) +
      extraSeats + options.accessories.reduce((sum, id) => sum + accessoryPrices[id], 0);
  }

  let cart = readStorage(CART_KEY, []);
  if (!Array.isArray(cart)) cart = [];
  cart = cart.filter(item => item && typeof item.shipId === 'string' && shipById(item.shipId)).map(item => {
    const ship = shipById(item.shipId);
    return { key: typeof item.key === 'string' ? item.key : `${item.shipId}-${Date.now()}-${Math.random()}`, shipId: ship.id, options: normalizeOptions(item.options, ship) };
  });
  let savedConfig = readStorage(CONFIG_KEY, null);
  let activePromo = '';
  let editingCartKey = null;
  let selectedShip = ships[0] || null;

  function saveCart() {
    updateCartView();
    writeStorage(CART_KEY, cart);
  }

  function optionsSummary(options, ship) {
    const capacityUnit = ship.category.startsWith('Satélites ') ? 'módulos' : 'asientos';
    const labels = [`Exterior ${options.color.toUpperCase()}`, `${options.seats} ${capacityUnit}`];
    if (options.engine !== 'standard') labels.push(options.engine === 'ion' ? 'Ion Drive' : 'Fusión Helios');
    if (options.fuel !== '1') labels.push(options.fuel === '1.5' ? 'Combustible 1.5×' : 'Combustible 2×');
    if (options.interior !== 'standard') labels.push(options.interior === 'luxury' ? 'Interior premium' : 'Interior expedición');
    if (options.navigation !== 'standard') labels.push(options.navigation === 'quantum' ? 'Navegación cuántica' : 'Navegación táctica');
    if (options.lighting !== 'standard') labels.push(options.lighting === 'aurora' ? 'Luz aurora' : 'Modo espectral');
    if (options.accessories.length) labels.push(`${options.accessories.length} accesorio(s)`);
    return labels.length ? labels.join(' · ') : 'Configuración estándar';
  }

  function renderCatalog(list = ships) {
    const grid = $('#shipGrid');
    $('#resultCount').textContent = `${list.length} NAVE${list.length === 1 ? '' : 'S'} EN FLOTA`;
    $('#emptyResults').hidden = list.length > 0;
    grid.innerHTML = list.map((ship, index) => `
      <article class="ship-card" style="animation-delay:${Math.min(index, 8) * 55}ms">
        <div class="ship-art"><span class="sector-tag">${escapeHtml(ship.category.toUpperCase())} · ${escapeHtml(ship.city.toUpperCase())}</span>${window.orbitaShipSvg(ship.category, ship.color)}<span class="ship-code">NX-${escapeHtml(ship.id.split('-').pop().toUpperCase())}</span></div>
        <div class="card-body"><div class="card-title"><div><small>${escapeHtml(ship.brand.toUpperCase())}</small><h3>${escapeHtml(ship.model)}</h3></div><span class="ship-speed">${Number(ship.maxSpeed).toLocaleString('es-ES')} km/s</span></div>
          <div class="ship-specs"><span>⟡ <b>${escapeHtml(ship.range)}</b></span><span>◉ <b>${escapeHtml(ship.passengers)}</b></span><span>↗ <b>${escapeHtml(ship.fuel)}</b></span><span>⌖ <b>${escapeHtml(ship.country)}</b></span></div>
          <div class="ship-card-foot"><div class="ship-card-price"><small>PRECIO DE NAVE</small><strong>${money(ship.price)}</strong></div><div class="ship-card-actions"><button type="button" data-action="view" data-ship="${escapeHtml(ship.id)}">VER NAVE</button><button type="button" data-action="configure" data-ship="${escapeHtml(ship.id)}">CONFIGURAR</button></div></div>
        </div>
      </article>`).join('');
  }

  function populateFilters() {
    const categories = [...new Set(ships.map(ship => ship.category))];
    const brands = [...new Set(ships.map(ship => ship.brand))];
    $('#filterCategory').length = 1;
    $('#filterManufacturer').length = 1;
    $('#filterCategory').innerHTML += categories.map(value => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`).join('');
    $('#filterManufacturer').innerHTML += brands.map(value => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`).join('');
  }

  function normalizeApiShip(item) {
    const category = String(item.category || 'Naves');
    const capacityText = String(item.passengers || item.capacity || 'Consultar capacidad');
    const capacityMatch = capacityText.normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/\b(\d+)\s*(?:tripulantes|pasajeros|unidades|modulos|instrumentos)\b/i);
    const localMatch = ships.find(ship => ship.id === String(item.id || ''));
    const numericCapacity = Number(item.capacityCount ?? (capacityMatch ? capacityMatch[1] : localMatch?.capacity ?? 2));
    return {
      ...localMatch,
      ...item,
      id: String(item.id || localMatch?.id || ''),
      brand: String(item.brand || item.manufacturer || localMatch?.brand || 'ORBITA'),
      model: String(item.model || item.name || localMatch?.model || 'Vehículo espacial'),
      year: Number(item.year || localMatch?.year || 2150),
      category,
      country: String(item.country || item.location || localMatch?.country || 'Órbita'),
      city: String(item.city || item.location || localMatch?.city || 'Base ORBITA'),
      price: Number(item.price ?? localMatch?.price ?? 0),
      maxSpeed: Number(item.maxSpeed ?? item.speed ?? localMatch?.maxSpeed ?? 0),
      range: String(item.range || localMatch?.range || 'Consultar autonomía'),
      fuel: String(item.fuel || localMatch?.fuel || 'Consultar propulsión'),
      capacity: Math.max(2, Math.min(32, Number.isFinite(numericCapacity) ? numericCapacity : 2)),
      passengers: capacityText,
      mission: String(item.mission || localMatch?.mission || 'Consulta con ORBITA para definir el perfil de misión.'),
      description: String(item.description || localMatch?.description || 'Vehículo espacial disponible para una misión configurable.'),
      color: /^#[\da-f]{6}$/i.test(item.color || '') ? item.color : (localMatch?.color || '#d9e3e5')
    };
  }

  async function loadApiCatalog() {
    const source = $('#catalogSource');
    if (!apiUrl) {
      source.textContent = 'CATÁLOGO LOCAL DE DEMOSTRACIÓN';
      return;
    }
    source.textContent = 'CONECTANDO CON API GATEWAY…';
    try {
      const response = await fetch(apiUrl, { headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error(`API Gateway respondió ${response.status}`);
      const data = await response.json();
      if (!Array.isArray(data)) throw new Error('La API debe responder con una lista de vehículos.');
      const apiShips = data.map(normalizeApiShip).filter(ship => ship.id && ship.model);
      if (!apiShips.length) throw new Error('La tabla no contiene vehículos disponibles.');
      ships = apiShips;
      cart = cart.filter(item => shipById(item.shipId)).map(item => ({ ...item, options: normalizeOptions(item.options, shipById(item.shipId)) }));
      selectedShip = shipById(selectedShip?.id) || ships[0];
      populateFilters();
      $('#configShip').innerHTML = ships.map(ship => `<option value="${escapeHtml(ship.id)}">${escapeHtml(ship.model)} · ${escapeHtml(ship.brand)}</option>`).join('');
      $('#configShip').value = selectedShip.id;
      renderCatalog();
      selectShip(selectedShip, { restore: savedConfig?.shipId === selectedShip.id });
      saveCart();
      applyFilters();
      source.textContent = `API GATEWAY · ${ships.length} UNIDADES DESDE DYNAMODB`;
    } catch (error) {
      console.error('No se pudo cargar el catálogo de AWS; se mantiene la colección local.', error);
      source.textContent = 'API NO DISPONIBLE · CATÁLOGO LOCAL ACTIVO';
    }
  }

  function applyFilters() {
    const category = $('#filterCategory').value;
    const manufacturer = $('#filterManufacturer').value;
    const maxPrice = Number($('#filterPrice').value);
    const minSpeed = Number($('#filterSpeed').value);
    const minCapacity = Number($('#filterCapacity').value);
    renderCatalog(ships.filter(ship =>
      (!category || ship.category === category) &&
      (!manufacturer || ship.brand === manufacturer) &&
      ship.price <= maxPrice &&
      ship.maxSpeed >= minSpeed &&
      ship.capacity >= minCapacity
    ));
  }

  function emitShip(ship, options) {
    document.dispatchEvent(new CustomEvent('orbita:ship-selected', { detail: { ship, options } }));
  }

  function emitColor(color) {
    document.dispatchEvent(new CustomEvent('orbita:ship-color', { detail: { color } }));
  }

  function emitConfiguration(ship, options) {
    document.dispatchEvent(new CustomEvent('orbita:ship-config', { detail: { ship, options } }));
  }

  function updateNameplates(ship) {
    if (!ship) return;
    $('#viewerManufacturer').textContent = ship.brand.toUpperCase();
    $('#viewerName').textContent = ship.model;
    $('#viewerClass').textContent = `${ship.category.toUpperCase()} · SERIE 2150`;
    $('#configShipLabel').textContent = ship.model.toUpperCase();
  }

  function updateSeatOptions(ship, preferred) {
    const seatSelect = $('#seatOptions');
    const satellite = ship.category.startsWith('Satélites ');
    $('#capacityLabel').textContent = satellite ? 'MÓDULOS DE CARGA' : 'ASIENTOS';
    const maxSeats = Math.max(2, Number(ship.capacity) || 2);
    const current = preferred || Math.min(2, maxSeats);
    seatSelect.innerHTML = Array.from({ length: Math.floor(maxSeats / 2) }, (_, index) => (index + 1) * 2)
      .map(count => `<option value="${count}">${count} ${satellite ? 'módulos' : 'asientos'}${count > 2 ? ` · +${((count - 2) * 240000).toLocaleString('es-ES')} CR` : ' · incluido'}</option>`).join('');
    if (![...seatSelect.options].some(option => Number(option.value) === current)) seatSelect.value = String(Math.min(2, maxSeats));
    else seatSelect.value = String(current);
  }

  function setConfigOptions(ship, options = null) {
    const normalized = normalizeOptions(options, ship);
    const form = $('#configForm');
    form.elements.engine.value = normalized.engine;
    form.elements.fuel.value = normalized.fuel;
    form.elements.interior.value = normalized.interior;
    form.elements.navigation.value = normalized.navigation;
    form.elements.lighting.value = normalized.lighting;
    updateSeatOptions(ship, normalized.seats);
    form.querySelectorAll('input[name="accessory"]').forEach(input => { input.checked = normalized.accessories.includes(input.value); });
    const colorInput = form.querySelector(`input[name="color"][value="${normalized.color}"]`);
    if (colorInput) colorInput.checked = true;
    else form.querySelector('input[name="color"]').checked = true;
    updateConfigPrice();
  }

  function getCurrentOptions() {
    const data = new FormData($('#configForm'));
    return normalizeOptions({
      color: data.get('color'),
      engine: data.get('engine'),
      fuel: data.get('fuel'),
      interior: data.get('interior'),
      seats: Number(data.get('seats')),
      navigation: data.get('navigation'),
      lighting: data.get('lighting'),
      accessories: data.getAll('accessory')
    }, selectedShip || ships[0]);
  }

  function updateConfigPrice() {
    if (!selectedShip) return;
    const options = getCurrentOptions();
    $('#configPrice').textContent = money(configuredPrice(selectedShip, options));
    emitConfiguration(selectedShip, options);
    emitColor(options.color);
  }

  function selectShip(ship, { restore = false } = {}) {
    if (!ship) return;
    selectedShip = ship;
    $('#configShip').value = ship.id;
    const config = restore && savedConfig && savedConfig.shipId === ship.id ? savedConfig.options : null;
    setConfigOptions(ship, config);
    updateNameplates(ship);
    $('#configSaveNote').textContent = 'Guarda tu diseño para añadirlo al carrito cuando quieras.';
    emitShip(ship, getCurrentOptions());
  }

  function addToCart(ship, options) {
    if (!ship) return;
    const normalized = normalizeOptions(options, ship);
    cart.push({ key: `${ship.id}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, shipId: ship.id, options: normalized });
    saveCart();
    toast(`${ship.model} se añadió al carrito.`);
  }

  function updateCartView() {
    const count = cart.length;
    $('#cartCount').textContent = String(count);
    $('#cartHeadingCount').textContent = `(${count})`;
    $('#cartItems').innerHTML = count ? cart.map(item => {
      const ship = shipById(item.shipId);
      return `<article class="cart-item"><div><div class="cart-item-title">${escapeHtml(ship.model)}</div><div class="cart-item-meta">${escapeHtml(optionsSummary(item.options, ship))}</div></div><div class="cart-item-actions"><strong>${money(configuredPrice(ship, item.options))}</strong><button class="cart-edit" type="button" data-edit="${escapeHtml(item.key)}">EDITAR</button><button class="cart-remove" type="button" data-remove="${escapeHtml(item.key)}" aria-label="Eliminar ${escapeHtml(ship.model)} del carrito">×</button></div></article>`;
    }).join('') : '<p class="cart-empty">Tu hangar está vacío. Elige una nave para empezar tu próxima misión.</p>';
    const subtotal = cart.reduce((sum, item) => sum + configuredPrice(shipById(item.shipId), item.options), 0);
    const discount = activePromo === 'ORBITA2150' ? Math.round(subtotal * 0.1) : activePromo === 'FIRSTFLIGHT' ? Math.round(subtotal * 0.05) : 0;
    $('#cartSubtotal').textContent = money(subtotal);
    $('#cartDiscount').textContent = `−${money(discount)}`;
    $('#discountRow').hidden = discount === 0;
    $('#cartTotal').textContent = money(subtotal - discount);
    $('#checkoutButton').disabled = count === 0;
  }

  function openDialog(dialog) {
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  }

  function closeDialog(dialog) {
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
  }

  function showShip(ship) {
    if (!ship) return;
    selectShip(ship, { restore: savedConfig?.shipId === ship.id });
    $('#shipDialogManufacturer').textContent = `${ship.brand.toUpperCase()} · ${ship.category.toUpperCase()}`;
    $('#shipDialogTitle').textContent = ship.model;
    $('#shipDialogDescription').textContent = ship.description;
    $('#shipDialogPrice').textContent = money(ship.price);
    $('#shipDialogSpecs').innerHTML = [
      ['VELOCIDAD MÁXIMA', `${Number(ship.maxSpeed).toLocaleString('es-ES')} km/s`],
      ['AUTONOMÍA', ship.range],
      ['CAPACIDAD', ship.passengers],
      ['PROPULSIÓN', ship.fuel]
    ].map(([label, value]) => `<div><span>${label}</span><strong>${escapeHtml(value)}</strong></div>`).join('');
    openDialog($('#shipDialog'));
  }

  populateFilters();
  $('#configShip').innerHTML = ships.map(ship => `<option value="${escapeHtml(ship.id)}">${escapeHtml(ship.model)} · ${escapeHtml(ship.brand)}</option>`).join('');
  renderCatalog();
  if (selectedShip) {
    selectShip(selectedShip, { restore: true });
    updateSeatOptions(selectedShip);
    updateConfigPrice();
  }
  saveCart();

  $('#filterForm').addEventListener('input', event => {
    if (event.target.id === 'filterPrice') $('#priceLabel').textContent = `${Math.round(Number(event.target.value) / 1000000)} M CR`;
    applyFilters();
  });
  $('#filterForm').addEventListener('change', applyFilters);
  $('#resetFilters').addEventListener('click', () => {
    $('#filterForm').reset();
    $('#priceLabel').textContent = '100 M CR';
    applyFilters();
  });

  $('#shipGrid').addEventListener('click', event => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const ship = shipById(button.dataset.ship);
    if (button.dataset.action === 'view') showShip(ship);
    if (button.dataset.action === 'configure') {
      selectShip(ship, { restore: savedConfig?.shipId === ship?.id });
      $('#configurador').scrollIntoView({ behavior: 'smooth' });
    }
  });

  $('#configShip').addEventListener('change', event => selectShip(shipById(event.target.value), { restore: savedConfig?.shipId === event.target.value }));
  $('#configForm').addEventListener('input', updateConfigPrice);
  $('#configForm').addEventListener('change', updateConfigPrice);
  $('#saveConfiguration').addEventListener('click', () => {
    const options = getCurrentOptions();
    savedConfig = { shipId: selectedShip.id, options };
    if (!writeStorage(CONFIG_KEY, savedConfig)) return;
    if (editingCartKey) {
      const item = cart.find(entry => entry.key === editingCartKey);
      if (item) {
        item.shipId = selectedShip.id;
        item.options = options;
        saveCart();
        toast(`${selectedShip.model}: configuración actualizada.`);
      }
      editingCartKey = null;
      $('#saveConfiguration').innerHTML = 'GUARDAR CONFIGURACIÓN <span>↗</span>';
    } else {
      addToCart(selectedShip, options);
    }
    $('#configSaveNote').textContent = 'Configuración guardada correctamente.';
  });
  $('#showroomConfigure').addEventListener('click', () => {
    selectShip(selectedShip);
    $('#configurador').scrollIntoView({ behavior: 'smooth' });
  });

  $('#openCart').addEventListener('click', () => { updateCartView(); openDialog($('#cartDialog')); });
  $('#closeCart').addEventListener('click', () => closeDialog($('#cartDialog')));
  $('#cartDialog').addEventListener('click', event => { if (event.target === $('#cartDialog')) closeDialog($('#cartDialog')); });
  $('#cartItems').addEventListener('click', event => {
    const editButton = event.target.closest('[data-edit]');
    if (editButton) {
      const item = cart.find(entry => entry.key === editButton.dataset.edit);
      const ship = item && shipById(item.shipId);
      if (!item || !ship) return;
      editingCartKey = item.key;
      closeDialog($('#cartDialog'));
      selectShip(ship);
      setConfigOptions(ship, item.options);
      $('#saveConfiguration').innerHTML = 'GUARDAR CAMBIOS <span>↗</span>';
      $('#configSaveNote').textContent = `Editando la configuración de ${ship.model}.`;
      $('#configurador').scrollIntoView({ behavior: 'smooth' });
      return;
    }
    const button = event.target.closest('[data-remove]');
    if (!button) return;
    cart = cart.filter(item => item.key !== button.dataset.remove);
    if (editingCartKey === button.dataset.remove) {
      editingCartKey = null;
      $('#saveConfiguration').innerHTML = 'GUARDAR CONFIGURACIÓN <span>↗</span>';
    }
    saveCart();
    if (!cart.length) activePromo = '';
  });
  $('#applyPromo').addEventListener('click', () => {
    const code = $('#promoCode').value.trim().toUpperCase();
    const message = $('#promoMessage');
    if (code === 'ORBITA2150' || code === 'FIRSTFLIGHT') {
      activePromo = code;
      message.textContent = code === 'ORBITA2150' ? 'Código válido · 10% de descuento aplicado.' : 'Código válido · 5% de descuento aplicado.';
      updateCartView();
    } else {
      activePromo = '';
      message.textContent = 'Código no reconocido. Prueba ORBITA2150 o FIRSTFLIGHT.';
      updateCartView();
      toast('El código promocional no es válido.', true);
    }
  });
  $('#checkoutButton').addEventListener('click', async () => {
    if (!cart.length) return;
    if (!apiUrl) {
      toast('No hay una API configurada para guardar la compra.', true);
      return;
    }

    const subtotal = cart.reduce(
      (sum, item) => sum + configuredPrice(shipById(item.shipId), item.options),
      0,
    );
    const discount =
      activePromo === 'ORBITA2150'
        ? Math.round(subtotal * 0.1)
        : activePromo === 'FIRSTFLIGHT'
          ? Math.round(subtotal * 0.05)
          : 0;
    const payload = {
      items: cart.map(item => {
        const ship = shipById(item.shipId);
        return {
          shipId: ship.id,
          brand: ship.brand,
          model: ship.model,
          category: ship.category,
          price: configuredPrice(ship, item.options),
          options: item.options
        };
      }),
      subtotal,
      discount,
      total: subtotal - discount,
      promoCode: activePromo
    };
    const checkoutButton = $('#checkoutButton');
    checkoutButton.disabled = true;
    checkoutButton.textContent = 'GUARDANDO COMPRA…';
    $('#cartItems').querySelectorAll('button').forEach(button => { button.disabled = true; });
    $('#promoCode').disabled = true;
    $('#applyPromo').disabled = true;

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || `API Gateway respondió ${response.status}`);
      }
      if (!result.reference) throw new Error('La API no devolvió la referencia de compra.');

      $('#orderReference').textContent = `REFERENCIA DE MISIÓN · ${result.reference}`;
      cart = [];
      activePromo = '';
      $('#promoCode').value = '';
      $('#promoMessage').textContent = '';
      saveCart();
      closeDialog($('#cartDialog'));
      openDialog($('#successDialog'));
    } catch (error) {
      console.error('No se pudo guardar la compra en DynamoDB.', error);
      toast('No se pudo guardar la compra. Tu carrito se mantiene; inténtalo de nuevo.', true);
    } finally {
      checkoutButton.innerHTML = 'FINALIZAR COMPRA SIMULADA <span>↗</span>';
      checkoutButton.disabled = cart.length === 0;
      $('#cartItems').querySelectorAll('button').forEach(button => { button.disabled = false; });
      $('#promoCode').disabled = false;
      $('#applyPromo').disabled = false;
    }
  });
  $('#finishPurchase').addEventListener('click', () => closeDialog($('#successDialog')));

  $('#closeShipDialog').addEventListener('click', () => closeDialog($('#shipDialog')));
  $('#shipDialog').addEventListener('click', event => { if (event.target === $('#shipDialog')) closeDialog($('#shipDialog')); });
  $('#shipDialogConfigure').addEventListener('click', () => {
    closeDialog($('#shipDialog'));
    selectShip(selectedShip, { restore: savedConfig?.shipId === selectedShip.id });
    $('#configurador').scrollIntoView({ behavior: 'smooth' });
  });
  $('#shipDialogAdd').addEventListener('click', () => {
    addToCart(selectedShip, getCurrentOptions());
    closeDialog($('#shipDialog'));
  });

  const menuToggle = $('#menuToggle');
  menuToggle.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') !== 'true';
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    $('#primaryNav').classList.toggle('is-open', open);
  });
  $('#primaryNav').addEventListener('click', event => {
    if (event.target.closest('a')) {
      $('#primaryNav').classList.remove('is-open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Abrir menú');
    }
  });

  document.addEventListener('orbita:3d-ready', () => {
    if (selectedShip) emitShip(selectedShip, getCurrentOptions());
  });
  loadApiCatalog();
})();
