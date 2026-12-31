import * as THREE from 'three';

const canvasScenes = [];
const defaultHull = '#d9e3e5';
const sceneStars = [];
const tempColor = new THREE.Color();

function makeSpaceship(shipData = {}, color = shipData.color || defaultHull, options = {}) {
  const ship = new THREE.Group();
  const category = shipData.category || 'Naves personales';
  const hullMaterial = new THREE.MeshStandardMaterial({ color, metalness: 0.82, roughness: 0.24 });
  const darkMaterial = new THREE.MeshStandardMaterial({ color: '#152634', metalness: 0.74, roughness: 0.32 });
  const panelMaterial = new THREE.MeshStandardMaterial({ color: '#24536a', metalness: 0.48, roughness: 0.3, emissive: '#102d48', emissiveIntensity: 0.4 });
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

  function finish() {
    ship.userData.hullParts = hullParts;
    ship.userData.baseScale = 1;
    addConfiguredModules(ship, shipData, options);
    return ship;
  }

  if (category === 'Cohetes reutilizables') {
    addMesh(new THREE.CylinderGeometry(0.49, 0.55, 3.7, 28, 1), hullMaterial, [0, 0.08, 0], [0, 0, 0], [1, 1, 1], true);
    addMesh(new THREE.SphereGeometry(0.5, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), hullMaterial, [0, 1.93, 0], [0, 0, 0], [1, 1, 1], true);
    addMesh(new THREE.CylinderGeometry(0.55, 0.58, 0.78, 28), darkMaterial, [0, -2.16, 0]);
    addMesh(new THREE.CylinderGeometry(0.57, 0.57, 0.08, 28), hullMaterial, [0, -1.71, 0], [0, 0, 0], [1, 1, 1], true);

    for (const y of [1.13, 0.24, -0.76, -1.62]) {
      addMesh(new THREE.TorusGeometry(0.505, 0.025, 6, 32), darkMaterial, [0, y, 0], [Math.PI / 2, 0, 0]);
    }

    for (const side of [-1, 1]) {
      addMesh(new THREE.BoxGeometry(0.12, 0.58, 0.08), darkMaterial, [side * 0.59, -1.48, 0]);
      addMesh(new THREE.BoxGeometry(0.08, 0.48, 0.12), darkMaterial, [0, -1.48, side * 0.59]);
    }

    for (const y of [0.46, 0.16, -0.14]) {
      for (const x of [-0.16, 0, 0.16]) {
        addMesh(new THREE.SphereGeometry(0.045, 10, 8), panelMaterial, [x, y, 0.494], [0, 0, 0], [1, 1, 0.38]);
      }
    }

    for (const x of [-0.3, 0, 0.3]) {
      for (const z of [-0.3, 0, 0.3]) {
        addMesh(new THREE.CylinderGeometry(0.072, 0.13, 0.27, 12, 1, true), darkMaterial, [x, -2.63, z]);
        addMesh(new THREE.CylinderGeometry(0.067, 0.09, 0.035, 12), engineMaterial, [x, -2.77, z]);
        addMesh(new THREE.ConeGeometry(0.085, 0.34, 10), engineMaterial, [x, -2.93, z], [Math.PI, 0, 0], [1, 1, 1]);
      }
    }

    for (const x of [-0.27, 0, 0.27]) {
      for (const y of [-1.98, -2.17, -2.36]) {
        addMesh(new THREE.CylinderGeometry(0.068, 0.095, 0.13, 12, 1, true), darkMaterial, [x, y, 0.51], [Math.PI / 2, 0, 0]);
        addMesh(new THREE.TorusGeometry(0.075, 0.014, 6, 16), engineMaterial, [x, y, 0.58]);
        addMesh(new THREE.CircleGeometry(0.052, 12), engineMaterial, [x, y, 0.581]);
      }
    }

    const rocketGlow = new THREE.PointLight('#55dfff', 3.4, 5);
    rocketGlow.position.set(0, -2.8, 0);
    ship.add(rocketGlow);
    return finish();
  }

  if (category === 'Satélites militares' || category === 'Satélites civiles') {
    const military = category === 'Satélites militares';
    const wingWidth = military ? 1.55 : 1.9;
    addMesh(new THREE.BoxGeometry(1.05, 0.96, 0.82), hullMaterial, [0, 0, 0], [0, 0, 0], [1, 1, 1], true);
    addMesh(new THREE.BoxGeometry(0.82, 0.72, 0.9), darkMaterial, [0, 0, 0.05]);
    addMesh(new THREE.BoxGeometry(0.68, 0.08, 0.92), accentMaterial, [0, 0.19, 0.52]);

    for (const side of [-1, 1]) {
      addMesh(new THREE.BoxGeometry(wingWidth, 0.92, 0.07), panelMaterial, [side * (0.55 + wingWidth / 2), 0, 0]);
      addMesh(new THREE.BoxGeometry(0.06, 0.96, 0.1), hullMaterial, [side * (0.55 + wingWidth / 2), 0, 0], [0, 0, 0], [1, 1, 1], true);
      for (let i = 1; i < 5; i += 1) {
        addMesh(new THREE.BoxGeometry(0.018, 0.84, 0.025), accentMaterial, [side * (0.55 + (wingWidth / 5) * i), 0, 0.045]);
      }
      addMesh(new THREE.BoxGeometry(wingWidth - 0.1, 0.018, 0.025), accentMaterial, [side * (0.55 + wingWidth / 2), 0, 0.045]);
    }

    addMesh(new THREE.CylinderGeometry(0.035, 0.035, 0.62, 8), darkMaterial, [-0.28, 0.76, 0]);
    if (military) {
      addMesh(new THREE.SphereGeometry(0.38, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), hullMaterial, [-0.28, 1.06, 0], [Math.PI / 2, 0, 0], [1, 1, 0.32], true);
      addMesh(new THREE.TorusGeometry(0.34, 0.025, 6, 24), accentMaterial, [-0.28, 1.06, 0.14]);
      addMesh(new THREE.CylinderGeometry(0.025, 0.025, 0.82, 8), darkMaterial, [0.28, 0.84, 0.06], [Math.PI / 2, 0, 0]);
      addMesh(new THREE.ConeGeometry(0.2, 0.28, 12), darkMaterial, [0.28, 1.25, 0.06]);
      addMesh(new THREE.BoxGeometry(0.12, 0.12, 0.96), darkMaterial, [0.48, 0, 0]);
    } else {
      addMesh(new THREE.CylinderGeometry(0.04, 0.04, 0.66, 10), darkMaterial, [0, -0.75, 0.04], [Math.PI / 2, 0, 0]);
      addMesh(new THREE.CylinderGeometry(0.16, 0.23, 0.12, 16), accentMaterial, [0, -0.75, 0.4], [Math.PI / 2, 0, 0]);
      addMesh(new THREE.SphereGeometry(0.23, 16, 10), panelMaterial, [0, -0.75, 0.48]);
      addMesh(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 8), darkMaterial, [0, 0.8, 0]);
      addMesh(new THREE.BoxGeometry(0.88, 0.1, 0.1), hullMaterial, [0, 1.02, 0], [0, 0, 0], [1, 1, 1], true);
    }

    return finish();
  }

  if (category === 'Naves deportivas') {
    addMesh(new THREE.CylinderGeometry(0.32, 0.42, 4.1, 14), hullMaterial, [-0.05, 0, 0], [0, 0, -Math.PI / 2], [1, 1, 1], true);
    addMesh(new THREE.ConeGeometry(0.42, 1.2, 14), hullMaterial, [2.55, 0, 0], [0, 0, -Math.PI / 2], [1, 1, 1], true);
    addMesh(new THREE.SphereGeometry(0.34, 18, 12), panelMaterial, [0.95, 0.14, 0], [0, 0, -0.08], [0.8, 0.52, 0.82]);
    for (const side of [-1, 1]) {
      const wing = new THREE.Shape();
      wing.moveTo(-1.7, side * 0.18);
      wing.lineTo(-0.2, side * 0.42);
      wing.lineTo(1.55, side * 0.16);
      wing.lineTo(0.12, side * 0.04);
      wing.closePath();
      addMesh(new THREE.ShapeGeometry(wing), hullMaterial, [-0.12, side * 0.38, side * 0.12], [0, 0, 0], [1, 1, 0.5], true);
      addMesh(new THREE.CylinderGeometry(0.14, 0.22, 0.65, 12, 1, true), darkMaterial, [-2.22, 0.08, side * 0.28], [0, 0, Math.PI / 2]);
      addMesh(new THREE.CylinderGeometry(0.1, 0.17, 0.08, 12), engineMaterial, [-2.6, 0.08, side * 0.28], [0, 0, Math.PI / 2]);
    }
    return finish();
  }

  if (category === 'Vehículos de exploración') {
    addMesh(new THREE.CylinderGeometry(0.42, 0.54, 4.1, 14), hullMaterial, [0.1, 0, 0], [0, 0, -Math.PI / 2], [1, 1, 1], true);
    addMesh(new THREE.ConeGeometry(0.46, 0.95, 14), hullMaterial, [2.55, 0, 0], [0, 0, -Math.PI / 2], [1, 1, 1], true);
    addMesh(new THREE.BoxGeometry(1.65, 0.85, 0.075), panelMaterial, [-0.25, 1.16, 0]);
    addMesh(new THREE.BoxGeometry(1.65, 0.85, 0.075), panelMaterial, [-0.25, -1.16, 0]);
    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i += 1) {
        addMesh(new THREE.BoxGeometry(0.025, 0.78, 0.025), accentMaterial, [-0.94 + i * 0.46, side * 1.16, 0.05]);
      }
    }
    addMesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 8), darkMaterial, [-1.25, 0.76, 0], [0, 0, 0]);
    addMesh(new THREE.SphereGeometry(0.4, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), hullMaterial, [-1.25, 1.2, 0], [0, 0, Math.PI], [1, 1, 0.25], true);
    addMesh(new THREE.SphereGeometry(0.32, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), accentMaterial, [-1.25, 1.2, 0.08], [0, 0, Math.PI], [1, 1, 0.25]);
    return finish();
  }

  if (category === 'Vehículos de carga') {
    addMesh(new THREE.CylinderGeometry(0.43, 0.62, 3.3, 12), hullMaterial, [1.2, 0, 0], [0, 0, -Math.PI / 2], [1, 1, 1], true);
    addMesh(new THREE.ConeGeometry(0.46, 0.85, 12), hullMaterial, [3.25, 0, 0], [0, 0, -Math.PI / 2], [1, 1, 1], true);
    for (const [x, y, z] of [[-0.65, 0.7, 0], [-0.65, -0.7, 0], [-1.75, 0, 0]]) {
      addMesh(new THREE.BoxGeometry(1.15, 1.05, 1.22), darkMaterial, [x, y, z]);
      addMesh(new THREE.BoxGeometry(0.88, 0.025, 1.24), hullMaterial, [x, y + 0.12, z], [0, 0, 0], [1, 1, 1], true);
      addMesh(new THREE.BoxGeometry(0.025, 0.88, 1.24), accentMaterial, [x + 0.15, y, z]);
    }
    addMesh(new THREE.CylinderGeometry(0.28, 0.38, 0.65, 12, 1, true), darkMaterial, [-2.45, 0, 0], [0, 0, Math.PI / 2]);
    return finish();
  }

  if (category === 'Naves de lujo' || category === 'Transportes interplanetarios') {
    const transport = category === 'Transportes interplanetarios';
    const bodyLength = transport ? 5.3 : 4.8;
    addMesh(new THREE.CylinderGeometry(transport ? 0.64 : 0.54, transport ? 0.82 : 0.72, bodyLength, 18), hullMaterial, [-0.1, 0, 0], [0, 0, -Math.PI / 2], [1, 1, 1], true);
    addMesh(new THREE.ConeGeometry(transport ? 0.66 : 0.55, 1.05, 18), hullMaterial, [transport ? 3.08 : 2.82, 0, 0], [0, 0, -Math.PI / 2], [1, 1, 1], true);
    addMesh(new THREE.BoxGeometry(transport ? 3.25 : 2.45, transport ? 0.72 : 0.52, transport ? 1.02 : 0.76), darkMaterial, [-0.35, 0, 0]);
    addMesh(new THREE.SphereGeometry(0.52, 18, 12), panelMaterial, [1.02, 0.15, 0], [0, 0, 0], [0.9, 0.58, 0.82]);
    for (const side of [-1, 1]) {
      for (let i = 0; i < (transport ? 6 : 5); i += 1) {
        addMesh(new THREE.SphereGeometry(0.075, 10, 8), accentMaterial, [0.8 - i * 0.55, side * (transport ? 0.49 : 0.38), 0.2], [0, 0, 0], [1, 0.75, 0.6]);
      }
      if (transport) {
        addMesh(new THREE.BoxGeometry(1.8, 0.16, 0.95), hullMaterial, [-0.8, side * 0.72, 0], [0, 0, side * 0.06], [1, 1, 1], true);
      } else {
        addMesh(new THREE.BoxGeometry(1.25, 0.08, 0.5), hullMaterial, [-0.55, side * 0.78, 0], [0, 0, side * 0.08], [1, 1, 1], true);
      }
    }
    for (const z of [-0.25, 0.25]) {
      addMesh(new THREE.CylinderGeometry(0.18, 0.25, 0.65, 12, 1, true), darkMaterial, [-2.9, 0, z], [0, 0, Math.PI / 2]);
    }
    return finish();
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
  return finish();
}

function addConfiguredModules(ship, shipData, options) {
  const accessories = Array.isArray(options.accessories) ? options.accessories : [];
  const hasLighting = options.lighting === 'aurora' || options.lighting === 'stealth';
  const hasNavigation = options.navigation === 'tactical' || options.navigation === 'quantum';
  const hasEngineUpgrade = options.engine === 'ion' || options.engine === 'fusion';
  if (!accessories.length && !hasLighting && !hasNavigation && !hasEngineUpgrade) return;

  const bounds = new THREE.Box3().setFromObject(ship);
  const size = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  const category = shipData.category || '';
  const vertical = category === 'Cohetes reutilizables';
  const major = Math.max(size.x, size.y, size.z);
  const modules = new THREE.Group();
  modules.name = 'configured-modifications';
  ship.add(modules);

  function add(geometry, material, position, rotation = [0, 0, 0]) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...position);
    mesh.rotation.set(...rotation);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    modules.add(mesh);
    return mesh;
  }

  if (accessories.includes('shields')) {
    const armor = new THREE.MeshStandardMaterial({ color: '#8799a0', metalness: 0.88, roughness: 0.32 });
    const armorEdge = new THREE.MeshStandardMaterial({ color: '#d9ff55', metalness: 0.48, roughness: 0.28, emissive: '#668020', emissiveIntensity: 0.38 });
    const thickness = Math.max(0.035, major * 0.012);
    if (vertical) {
      for (const side of [-1, 1]) {
        for (const level of [-0.28, 0.08, 0.4]) {
          add(new THREE.BoxGeometry(thickness, size.y * 0.12, size.z * 0.48), armor,
            [center.x + side * size.x * 0.42, center.y + size.y * level, center.z + size.z * 0.24]);
        }
      }
    } else {
      for (const side of [-1, 1]) {
        for (const along of [-0.25, 0.25]) {
          add(new THREE.BoxGeometry(size.x * 0.29, thickness, size.z * 0.76), armor,
            [center.x + size.x * along, center.y + side * size.y * 0.34, center.z]);
        }
      }
    }
    add(new THREE.BoxGeometry(Math.max(0.14, size.x * 0.12), thickness * 0.6, thickness * 0.6), armorEdge,
      [center.x, bounds.max.y + thickness * 0.42, center.z + size.z * 0.2]);
  }

  if (accessories.includes('drone')) {
    const droneSize = THREE.MathUtils.clamp(major * 0.085, 0.18, 0.48);
    const drone = new THREE.Group();
    const droneHull = new THREE.MeshStandardMaterial({ color: '#b7cbd0', metalness: 0.72, roughness: 0.28 });
    const droneLight = new THREE.MeshBasicMaterial({ color: '#82f5ff' });
    const body = new THREE.Mesh(new THREE.SphereGeometry(droneSize * 0.28, 12, 8), droneHull);
    drone.add(body);
    for (const side of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(droneSize * 0.82, droneSize * 0.07, droneSize * 0.16), droneHull);
      wing.position.x = side * droneSize * 0.42;
      drone.add(wing);
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(droneSize * 0.09, 8, 6), droneLight);
      beacon.position.set(side * droneSize * 0.82, droneSize * 0.05, 0);
      drone.add(beacon);
    }
    drone.position.set(
      vertical ? bounds.max.x + droneSize * 0.48 : center.x - size.x * 0.18,
      vertical ? center.y + size.y * 0.08 : bounds.max.y + droneSize * 0.38,
      center.z + size.z * 0.42
    );
    modules.add(drone);
  }

  if (accessories.includes('lab')) {
    const moduleWidth = THREE.MathUtils.clamp(major * 0.2, 0.36, 0.95);
    const moduleHeight = moduleWidth * 0.58;
    const labHull = new THREE.MeshStandardMaterial({ color: '#728b98', metalness: 0.72, roughness: 0.34 });
    const labGlass = new THREE.MeshStandardMaterial({ color: '#6edbff', emissive: '#147ca4', emissiveIntensity: 1.15, metalness: 0.35, roughness: 0.18 });
    const labPosition = vertical
      ? [bounds.min.x - moduleWidth * 0.42, center.y - size.y * 0.08, center.z]
      : [center.x + size.x * 0.08, bounds.min.y - moduleHeight * 0.22, center.z];
    add(new THREE.BoxGeometry(moduleWidth, moduleHeight, moduleWidth * 0.82), labHull, labPosition);
    add(new THREE.BoxGeometry(moduleWidth * 0.52, moduleHeight * 0.28, moduleWidth * 0.84), labGlass,
      [labPosition[0], labPosition[1] + moduleHeight * 0.12, labPosition[2] + moduleWidth * 0.025]);
    add(new THREE.CylinderGeometry(moduleWidth * 0.018, moduleWidth * 0.018, moduleHeight * 0.82, 6), labHull,
      [labPosition[0] + moduleWidth * 0.34, labPosition[1] + moduleHeight * 0.83, labPosition[2]]);
  }

  if (hasNavigation) {
    const mastHeight = THREE.MathUtils.clamp(size.y * 0.2, 0.28, 0.72);
    const navigationMaterial = new THREE.MeshStandardMaterial({
      color: options.navigation === 'tactical' ? '#d9ff55' : '#74dfff',
      emissive: options.navigation === 'tactical' ? '#6d8d1d' : '#176a91',
      emissiveIntensity: 0.9,
      metalness: 0.62,
      roughness: 0.28
    });
    const mastBase = bounds.max.y;
    add(new THREE.CylinderGeometry(0.025, 0.04, mastHeight, 8), navigationMaterial,
      [center.x, mastBase + mastHeight * 0.5, center.z]);
    add(new THREE.CylinderGeometry(mastHeight * 0.24, mastHeight * 0.32, 0.055, 14), navigationMaterial,
      [center.x, mastBase + mastHeight * 0.96, center.z]);
    add(new THREE.TorusGeometry(mastHeight * 0.31, 0.014, 5, 24), navigationMaterial,
      [center.x, mastBase + mastHeight * 0.96, center.z], [Math.PI / 2, 0, 0]);
  }

  if (hasLighting) {
    const color = options.lighting === 'aurora' ? '#62f2dc' : '#a58aff';
    const stripMaterial = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: options.lighting === 'aurora' ? 0.95 : 0.68 });
    const strip = Math.max(0.025, major * 0.009);
    if (vertical) {
      for (const side of [-1, 1]) {
        add(new THREE.BoxGeometry(strip, size.y * 0.42, strip), stripMaterial,
          [center.x + side * size.x * 0.38, center.y, bounds.max.z + strip * 0.2]);
      }
    } else {
      for (const side of [-1, 1]) {
        add(new THREE.BoxGeometry(size.x * 0.58, strip, strip), stripMaterial,
          [center.x, center.y + side * size.y * 0.18, bounds.max.z + strip * 0.25]);
      }
    }
    const glow = new THREE.PointLight(color, options.lighting === 'aurora' ? 0.8 : 0.32, major * 2.4);
    glow.position.set(center.x, center.y, bounds.max.z + major * 0.12);
    modules.add(glow);
  }

  if (hasEngineUpgrade) {
    const ion = options.engine === 'ion';
    const engineUpgrade = new THREE.MeshStandardMaterial({
      color: ion ? '#79e5ff' : '#ffd17c',
      emissive: ion ? '#188bb5' : '#b95521',
      emissiveIntensity: ion ? 1.7 : 1.3,
      metalness: 0.55,
      roughness: 0.24
    });
    const radius = Math.max(0.12, Math.min(size.y, size.z) * 0.34);
    if (vertical) {
      add(new THREE.TorusGeometry(radius, radius * 0.09, 6, 28), engineUpgrade,
        [center.x, bounds.min.y + radius * 0.18, center.z], [Math.PI / 2, 0, 0]);
    } else {
      add(new THREE.TorusGeometry(radius, radius * 0.09, 6, 28), engineUpgrade,
        [bounds.min.x - radius * 0.12, center.y, center.z], [0, Math.PI / 2, 0]);
    }
  }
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

function configurationKey(ship, options = {}) {
  return `${ship.id || ''}:${JSON.stringify(options)}`;
}

function buildScene(canvas, { hangar = false, interactive = false, scale = 1, transparent = false, stars = 520, shipData = window.ORBITA_SHIPS?.[0] } = {}) {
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

  const initialShip = shipData || {};
  const shipOptions = {};
  const ship = makeSpaceship(initialShip, initialShip.color || defaultHull, shipOptions);
  ship.scale.setScalar(scale);
  ship.position.y = hangar ? 0.05 : -0.02;
  scene.add(ship);
  const state = { canvas, scene, camera, renderer, ship, shipData: initialShip, shipOptions, configKey: configurationKey(initialShip, shipOptions), hangar, interactive, baseScale: scale, dragging: false, lastX: 0, lastY: 0, pointerId: null, targetZoom: camera.position.z, targetPitch: 0, targetYaw: 0, autoYaw: 0, width: 0, height: 0 };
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

function disposeShip(ship) {
  const geometries = new Set();
  const materials = new Set();
  ship.traverse(object => {
    if (!object.isMesh) return;
    geometries.add(object.geometry);
    if (Array.isArray(object.material)) object.material.forEach(material => materials.add(material));
    else materials.add(object.material);
  });
  geometries.forEach(geometry => geometry.dispose());
  materials.forEach(material => material.dispose());
}

function setSelectedShip(ship, options = {}) {
  if (!ship) return;
  const shipOptions = options || {};
  canvasScenes.forEach(state => {
    state.scene.remove(state.ship);
    disposeShip(state.ship);
    state.ship = makeSpaceship(ship, shipOptions.color || ship.color || defaultHull, shipOptions);
    state.ship.scale.setScalar(state.hangar ? 1.08 : state.baseScale);
    state.ship.position.y = state.hangar ? 0.05 : -0.02;
    state.scene.add(state.ship);
    state.shipData = ship;
    state.shipOptions = shipOptions;
    state.configKey = configurationKey(ship, shipOptions);
    state.targetYaw = 0;
    state.targetPitch = ship.category === 'Cohetes reutilizables' ? -0.62 : 0;
    state.autoYaw = 0;
  });
}

function setShipConfiguration(ship, options = {}) {
  if (!ship) return;
  const shipOptions = options || {};
  const nextConfigKey = configurationKey(ship, shipOptions);
  canvasScenes.forEach(state => {
    if (state.shipData?.id !== ship.id || state.configKey === nextConfigKey) return;

    const previousShip = state.ship;
    const rotation = previousShip.rotation.clone();
    const position = previousShip.position.clone();
    const nextShip = makeSpaceship(ship, shipOptions.color || ship.color || defaultHull, shipOptions);
    nextShip.scale.setScalar(state.hangar ? 1.08 : state.baseScale);
    nextShip.rotation.copy(rotation);
    nextShip.position.copy(position);

    state.scene.remove(previousShip);
    disposeShip(previousShip);
    state.scene.add(nextShip);
    state.ship = nextShip;
    state.shipOptions = shipOptions;
    state.configKey = nextConfigKey;
  });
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
  document.addEventListener('orbita:ship-config', event => setShipConfiguration(event.detail.ship, event.detail.options));
  document.addEventListener('orbita:ship-color', event => setShipColor(event.detail.color));
  animate();
  document.dispatchEvent(new Event('orbita:3d-ready'));
} catch (error) {
  console.error('No se pudo iniciar el visor espacial 3D.', error);
  document.dispatchEvent(new CustomEvent('orbita:3d-error', { detail: { message: 'El visor 3D no está disponible en este dispositivo.' } }));
}
