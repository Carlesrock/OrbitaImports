import * as THREE from 'three';

const canvasScenes = [];
const defaultHull = '#d9e3e5';
const sceneStars = [];
const tempColor = new THREE.Color();

function makeSpaceship(color = defaultHull) {
  const ship = new THREE.Group();
  const hullMaterial = new THREE.MeshStandardMaterial({ color, metalness: 0.82, roughness: 0.24 });
  const darkMaterial = new THREE.MeshStandardMaterial({ color: '#152634', metalness: 0.74, roughness: 0.32 });
  const accentMaterial = new THREE.MeshStandardMaterial({ color: '#74eaff', emissive: '#26bce8', emissiveIntensity: 2.1, metalness: 0.35, roughness: 0.2 });
  const engineMaterial = new THREE.MeshStandardMaterial({ color: '#59dfff', emissive: '#168db4', emissiveIntensity: 2.4, transparent: true, opacity: 0.9 });
  const hullParts = [];

  function addMesh(geometry, material, position, rotation = [0, 0, 0], scale = [1, 1, 1], isHull = false) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...position);
    mesh.rotation.set(...rotation);
    mesh.scale.set(...scale);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    ship.add(mesh);
    if (isHull) hullParts.push(mesh);
    return mesh;
  }

  addMesh(new THREE.CylinderGeometry(0.48, 0.7, 3.6, 12, 1), hullMaterial, [-0.05, 0, 0], [0, 0, -Math.PI / 2], [1, 1, 1], true);
  addMesh(new THREE.ConeGeometry(0.55, 1.25, 12), hullMaterial, [2.28, 0, 0], [0, 0, -Math.PI / 2], [1, 1, 1], true);
  addMesh(new THREE.SphereGeometry(0.44, 20, 12), new THREE.MeshStandardMaterial({ color: '#79d9ee', emissive: '#1e7392', emissiveIntensity: 0.55, metalness: 0.65, roughness: 0.12 }), [0.85, 0.23, 0], [0, 0, -0.08], [0.73, 0.57, 0.88]);

  const wingShape = new THREE.Shape();
  wingShape.moveTo(-1.55, 0.19);
  wingShape.lineTo(-0.15, 0.45);
  wingShape.lineTo(1.05, 0.3);
  wingShape.lineTo(0.15, 0.08);
  wingShape.lineTo(-0.75, -0.02);
  wingShape.closePath();
  const wingGeometry = new THREE.ShapeGeometry(wingShape);
  const upperWing = addMesh(wingGeometry, hullMaterial, [-0.05, 0.45, 0.18], [0, 0, 0], [1, 1.05, 0.35], true);
  const lowerWing = addMesh(wingGeometry, hullMaterial, [-0.05, -0.45, -0.18], [0, 0, Math.PI], [1, 1.05, 0.35], true);
  upperWing.rotation.y = -0.08;
  lowerWing.rotation.y = 0.08;

  addMesh(new THREE.BoxGeometry(1.4, 0.11, 0.1), darkMaterial, [-0.5, 0, 0.42], [0, 0, -0.04], [1, 1, 1]);
  addMesh(new THREE.BoxGeometry(1.4, 0.11, 0.1), darkMaterial, [-0.5, 0, -0.42], [0, 0, 0.04], [1, 1, 1]);
  addMesh(new THREE.CylinderGeometry(0.38, 0.5, 0.78, 12, 1, true), darkMaterial, [-2.03, 0.04, 0], [0, 0, Math.PI / 2]);
  addMesh(new THREE.CylinderGeometry(0.25, 0.34, 0.16, 12), engineMaterial, [-2.48, 0.04, 0], [0, 0, Math.PI / 2]);
  addMesh(new THREE.CylinderGeometry(0.16, 0.23, 0.12, 10), engineMaterial, [-2.52, 0.04, 0.3], [0, 0, Math.PI / 2]);
  addMesh(new THREE.CylinderGeometry(0.16, 0.23, 0.12, 10), engineMaterial, [-2.52, 0.04, -0.3], [0, 0, Math.PI / 2]);

  for (const side of [-1, 1]) {
    addMesh(new THREE.SphereGeometry(0.075, 10, 8), accentMaterial, [0.2, side * 0.56, 0.2], [0, 0, 0], [1, 1, 0.65]);
    addMesh(new THREE.BoxGeometry(0.25, 0.035, 0.04), accentMaterial, [-1.22, side * 0.61, 0.12], [0, 0, 0]);
  }

  const beacon = new THREE.PointLight('#65dfff', 1.8, 3.8);
  beacon.position.set(-2.45, 0.04, 0);
  ship.add(beacon);
  ship.userData.hullParts = hullParts;
  ship.userData.baseScale = 1;
  return ship;
}

function makeStars(scene, count = 620) {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = (Math.random() - 0.5) * 55;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 35;
    positions[i * 3 + 2] = -5 - Math.random() * 32;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({ color: '#bed7e8', size: 0.045, transparent: true, opacity: 0.75, sizeAttenuation: true });
  const stars = new THREE.Points(geometry, material);
  scene.add(stars);
  sceneStars.push(stars);
}

function buildScene(canvas, { hangar = false, interactive = false, scale = 1, transparent = false, stars = 520 } = {}) {
  const scene = new THREE.Scene();
  scene.background = transparent ? null : new THREE.Color(hangar ? '#08111c' : '#050b13');
  scene.fog = transparent ? null : new THREE.Fog(hangar ? '#08111c' : '#050b13', 17, 58);
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  camera.position.set(0, hangar ? 2.25 : 0.25, hangar ? 11.6 : 9.7);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: transparent, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.17;

  scene.add(new THREE.HemisphereLight('#d8efff', '#101725', 2.1));
  const keyLight = new THREE.DirectionalLight('#e4f6ff', 3.1);
  keyLight.position.set(4, 5, 7);
  scene.add(keyLight);
  const rimLight = new THREE.DirectionalLight('#63dfff', 2.8);
  rimLight.position.set(-4, 1.8, -3);
  scene.add(rimLight);
  const warmLight = new THREE.PointLight('#c8ff6a', 1.2, 9);
  warmLight.position.set(1, -3, 3);
  scene.add(warmLight);

  makeStars(scene, hangar ? Math.min(stars, 460) : stars);
  if (hangar) {
    const floor = new THREE.GridHelper(34, 44, '#286276', '#163143');
    floor.position.set(0, -2.35, -1.5);
    floor.material.transparent = true;
    floor.material.opacity = 0.42;
    scene.add(floor);
    for (const x of [-4.7, 4.7]) {
      const gantry = new THREE.Group();
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.035, 3.8, 0.06), new THREE.MeshBasicMaterial({ color: '#2c7181', transparent: true, opacity: 0.55 }));
      post.position.y = -0.2;
      gantry.add(post);
      const beam = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.025, 0.05), post.material);
      beam.position.set(x > 0 ? -0.94 : 0.94, 1.62, 0);
      gantry.add(beam);
      gantry.position.x = x;
      scene.add(gantry);
    }
  }

  const ship = makeSpaceship();
  ship.scale.setScalar(scale);
  ship.position.y = hangar ? 0.05 : -0.02;
  scene.add(ship);
  const state = { canvas, scene, camera, renderer, ship, hangar, interactive, baseScale: scale, dragging: false, lastX: 0, lastY: 0, pointerId: null, targetZoom: camera.position.z, targetPitch: 0, targetYaw: 0, autoYaw: 0, width: 0, height: 0 };
  canvasScenes.push(state);
  if (interactive) attachControls(state);
  resizeScene(state);
  return state;
}

function resizeScene(state) {
  const width = state.canvas.clientWidth;
  const height = state.canvas.clientHeight;
  if (!width || !height) return;
  state.width = width;
  state.height = height;
  state.camera.aspect = width / height;
  state.camera.updateProjectionMatrix();
  state.renderer.setSize(width, height, false);
}

function attachControls(state) {
  const canvas = state.canvas;
  canvas.addEventListener('pointerdown', event => {
    state.dragging = true;
    state.pointerId = event.pointerId;
    state.lastX = event.clientX;
    state.lastY = event.clientY;
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    if (!state.dragging || event.pointerId !== state.pointerId) return;
    const deltaX = event.clientX - state.lastX;
    const deltaY = event.clientY - state.lastY;
    state.targetYaw += deltaX * 0.009;
    state.targetPitch = THREE.MathUtils.clamp(state.targetPitch + deltaY * 0.006, -0.9, 0.9);
    state.lastX = event.clientX;
    state.lastY = event.clientY;
  });
  const release = event => {
    if (event.pointerId === state.pointerId) state.dragging = false;
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('wheel', event => {
    event.preventDefault();
    state.targetZoom = THREE.MathUtils.clamp(state.targetZoom + event.deltaY * 0.008, 6, 17);
  }, { passive: false });
  canvas.addEventListener('dblclick', () => { state.targetZoom = state.hangar ? 11.6 : 9.7; });
}

function setShipColor(color) {
  if (!/^#[\da-f]{6}$/i.test(color || '')) return;
  tempColor.set(color);
  canvasScenes.forEach(state => {
    state.ship.userData.hullParts.forEach(mesh => mesh.material.color.copy(tempColor));
  });
}

function setSelectedShip(ship, options = {}) {
  if (!ship) return;
  canvasScenes.forEach(state => {
    state.ship.scale.setScalar(state.hangar ? 1.08 : state.baseScale);
    state.ship.rotation.set(0, 0, 0);
    state.targetYaw = 0;
    state.targetPitch = 0;
    state.autoYaw = 0;
  });
  setShipColor(options.color || ship.color || defaultHull);
}

function animate() {
  requestAnimationFrame(animate);
  const now = performance.now() * 0.001;
  canvasScenes.forEach((state, index) => {
    if (!state.canvas.clientWidth || !state.canvas.clientHeight) return;
    if (!state.width || !state.height) resizeScene(state);
    if (!state.width || !state.height) return;
    if (!state.dragging) state.autoYaw += index === 0 ? 0.0011 : 0.00055;
    state.ship.rotation.y += (state.autoYaw + state.targetYaw - state.ship.rotation.y) * 0.08;
    state.ship.rotation.x += (state.targetPitch - state.ship.rotation.x) * 0.08;
    state.ship.position.y = (state.hangar ? 0.05 : -0.02) + Math.sin(now * 0.8 + index) * 0.075;
    state.camera.position.z += (state.targetZoom - state.camera.position.z) * 0.08;
    state.camera.lookAt(0, 0, 0);
    state.renderer.render(state.scene, state.camera);
  });
  sceneStars.forEach((stars, index) => { stars.rotation.y += index % 2 ? -0.00015 : 0.00012; });
}

try {
  buildScene(document.querySelector('#heroCanvas'), { scale: 1.12, stars: 680 });
  buildScene(document.querySelector('#viewerCanvas'), { hangar: true, interactive: true, scale: 1.08, stars: 430 });
  buildScene(document.querySelector('#configCanvas'), { interactive: true, scale: 0.74, transparent: true, stars: 260 });
  buildScene(document.querySelector('#detailCanvas'), { hangar: true, interactive: true, scale: 1.04, stars: 360 });
  const resizeObserver = new ResizeObserver(() => canvasScenes.forEach(resizeScene));
  canvasScenes.forEach(state => resizeObserver.observe(state.canvas.parentElement));
  window.addEventListener('resize', () => canvasScenes.forEach(resizeScene), { passive: true });
  document.addEventListener('orbita:ship-selected', event => setSelectedShip(event.detail.ship, event.detail.options));
  document.addEventListener('orbita:ship-color', event => setShipColor(event.detail.color));
  animate();
  document.dispatchEvent(new Event('orbita:3d-ready'));
} catch (error) {
  console.error('No se pudo iniciar el visor espacial 3D.', error);
  document.dispatchEvent(new CustomEvent('orbita:3d-error', { detail: { message: 'El visor 3D no está disponible en este dispositivo.' } }));
}
