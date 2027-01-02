import * as THREE from 'three';

const canvas = document.querySelector('#issCanvas');
const dialog = document.querySelector('#issDialog');

function openDialog() {
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else dialog.setAttribute('open', '');
}

function closeDialog() {
  if (typeof dialog.close === 'function') dialog.close();
  else dialog.removeAttribute('open');
}

document.querySelector('#openISS').addEventListener('click', openDialog);
document.querySelector('#closeISS').addEventListener('click', closeDialog);
dialog.addEventListener('click', event => { if (event.target === dialog) closeDialog(); });

const scene = new THREE.Scene();
scene.background = new THREE.Color('#08111c');
const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
camera.position.set(0, 4.5, 10);
camera.lookAt(0, 0, 0);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;

scene.add(new THREE.HemisphereLight('#dbeeff', '#0c1721', 2.5));
const key = new THREE.DirectionalLight('#eafaff', 3.2);
key.position.set(5, 7, 7);
scene.add(key);

const iss = new THREE.Group();
const white = new THREE.MeshStandardMaterial({ color: '#d8e5e6', metalness: 0.7, roughness: 0.28 });
const dark = new THREE.MeshStandardMaterial({ color: '#203442', metalness: 0.6, roughness: 0.32 });
const blue = new THREE.MeshStandardMaterial({ color: '#3c7895', emissive: '#183f55', emissiveIntensity: 0.7, metalness: 0.5, roughness: 0.28 });
const cyan = new THREE.MeshStandardMaterial({ color: '#74eaff', emissive: '#3fb7d8', emissiveIntensity: 1.5 });

function mesh(geometry, material, position, rotation = [0, 0, 0]) {
  const item = new THREE.Mesh(geometry, material);
  item.position.set(...position);
  item.rotation.set(...rotation);
  iss.add(item);
  return item;
}

mesh(new THREE.CylinderGeometry(0.22, 0.22, 4.7, 18), white, [0, 0, 0], [0, 0, Math.PI / 2]);
mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.15, 16), dark, [-2.35, 0, 0], [0, 0, Math.PI / 2]);
mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.15, 16), dark, [2.35, 0, 0], [0, 0, Math.PI / 2]);

for (const x of [-1.25, -0.65, 0.65, 1.25]) {
  mesh(new THREE.BoxGeometry(0.42, 0.18, 0.42), dark, [x, 0.12, 0]);
  mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.35, 8), white, [x, 0.34, 0]);
  mesh(new THREE.SphereGeometry(0.09, 12, 8), cyan, [x, 0.54, 0]);
}

for (const side of [-1, 1]) {
  mesh(new THREE.BoxGeometry(5.8, 0.035, 0.9), blue, [0, side * 0.95, 0]);
  mesh(new THREE.BoxGeometry(5.8, 0.018, 0.018), cyan, [0, side * 0.95, 0.47]);
  for (let x = -2.5; x <= 2.5; x += 0.5) {
    mesh(new THREE.BoxGeometry(0.018, 0.025, 0.92), white, [x, side * 0.95, 0]);
  }
  mesh(new THREE.BoxGeometry(0.12, 1.75, 0.12), dark, [side * 2.75, side * 0.95, 0]);
}

for (const side of [-1, 1]) {
  mesh(new THREE.BoxGeometry(1.5, 0.035, 0.62), blue, [side * 3.7, 0.05, 0]);
  mesh(new THREE.BoxGeometry(0.018, 0.025, 0.64), cyan, [side * 3.7, 0.05, 0.32]);
}

scene.add(iss);

let dragging = false;
let pointerId = null;
let lastX = 0;
let targetYaw = 0;
let targetPitch = -0.05;
canvas.addEventListener('pointerdown', event => {
  dragging = true;
  pointerId = event.pointerId;
  lastX = event.clientX;
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener('pointermove', event => {
  if (!dragging || event.pointerId !== pointerId) return;
  targetYaw += (event.clientX - lastX) * 0.008;
  lastX = event.clientX;
});
canvas.addEventListener('pointerup', () => { dragging = false; });
canvas.addEventListener('pointercancel', () => { dragging = false; });

function resize() {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
}

window.addEventListener('resize', resize, { passive: true });
resize();

function animate() {
  requestAnimationFrame(animate);
  if (!dragging) targetYaw += 0.0018;
  iss.rotation.y += (targetYaw - iss.rotation.y) * 0.08;
  iss.rotation.x += (targetPitch - iss.rotation.x) * 0.08;
  renderer.render(scene, camera);
}
animate();

document.querySelectorAll('.station-card:not(.station-card-active)').forEach(card => {
  card.addEventListener('click', () => {
    const name = card.querySelector('b').textContent;
    openDialog();
    document.querySelector('#issTitle').textContent = `${name}: ficha próxima`;
  });
});
