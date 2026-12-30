import {
  AmbientLight, BufferGeometry, CatmullRomCurve3, Color, DirectionalLight,
  ExtrudeGeometry, Float32BufferAttribute, Group, HemisphereLight, Line,
  LineBasicMaterial, Mesh, MeshPhysicalMaterial, MeshStandardMaterial,
  PerspectiveCamera, Scene, Shape, Spherical, Vector3, WebGLRenderer
} from 'three';

const metal = new MeshStandardMaterial({ color: '#929b9b', metalness: 0.63, roughness: 0.46 });
const darkMetal = new MeshStandardMaterial({ color: '#424a4c', metalness: 0.64, roughness: 0.48 });
const lightMetal = new MeshStandardMaterial({ color: '#b6babb', metalness: 0.46, roughness: 0.54 });
const glass = new MeshPhysicalMaterial({ color: '#263537', metalness: 0.58, roughness: 0.22, clearcoat: 1 });
const ink = new LineBasicMaterial({ color: '#252d2f', transparent: true, opacity: 0.68 });

function loft(rings, material, offsetX = 0) {
  const sides = 16;
  const vertices = [];
  const faces = [];
  for (const [ring, [z, width, height, y]] of rings.entries()) {
    for (let i = 0; i < sides; i++) {
      const angle = i * 2 * Math.PI / sides;
      vertices.push(offsetX + Math.cos(angle) * width, y + Math.sin(angle) * height, z);
      if (ring >= rings.length - 1) continue;
      const a = ring * sides + i;
      const b = ring * sides + (i + 1) % sides;
      faces.push(a, b, a + sides, b, b + sides, a + sides);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  return new Mesh(geometry, material);
}

function plate(points, material, depth = 0.07) {
  const shape = new Shape();
  shape.moveTo(...points[0]);
  for (const point of points.slice(1)) shape.lineTo(...point);
  shape.closePath();
  return new Mesh(new ExtrudeGeometry(shape, { depth, bevelEnabled: false }), material);
}

function line(points, curved = false) {
  const path = points.map(point => new Vector3(...point));
  const geometry = new BufferGeometry().setFromPoints(curved ? new CatmullRomCurve3(path).getPoints(18) : path);
  return new Line(geometry, ink);
}

function createAirframe() {
  const aircraft = new Group();
  aircraft.add(
    loft([
      [-3.55, 0.02, 0.03, 0], [-3.05, 0.61, 0.22, 0], [-2.15, 1.04, 0.34, 0.03],
      [-0.45, 1.03, 0.43, 0.08], [0.65, 0.85, 0.41, 0.08], [1.35, 0.66, 0.38, 0.1],
      [2.08, 0.49, 0.33, 0.08], [2.7, 0.32, 0.25, 0.04], [3.56, 0.035, 0.055, -0.03], [3.61, 0.007, 0.01, -0.03]
    ], metal),
    loft([
      [0.79, 0.024, 0.014, 0.49], [1.07, 0.28, 0.12, 0.53], [1.52, 0.36, 0.25, 0.49],
      [1.94, 0.32, 0.21, 0.48], [2.26, 0.22, 0.088, 0.4], [2.43, 0.014, 0.012, 0.35]
    ], glass)
  );

  for (const side of [-1, 1]) {
    const nacelle = loft([
      [-3.49, 0.38, 0.26, -0.13], [-3.13, 0.48, 0.32, -0.1], [-2.25, 0.54, 0.34, -0.04],
      [-0.35, 0.55, 0.39, -0.03], [0.94, 0.47, 0.33, -0.08], [1.46, 0.25, 0.23, -0.1],
      [1.57, 0.015, 0.025, -0.11]
    ], metal, side * 0.66);
    const rearTrim = loft([
      [-3.77, 0.035, 0.035, -0.1], [-3.7, 0.32, 0.24, -0.11],
      [-3.55, 0.38, 0.26, -0.13], [-3.33, 0.42, 0.28, -0.12]
    ], darkMetal, side * 0.66);

    const wing = plate(
      [[0.7, 0.95], [1.27, 0.68], [3.65, -0.48], [3.56, -1.46], [1.37, -1.8], [0.71, -2.05]]
        .map(([x, z]) => [x * side, z]),
      lightMetal
    );
    wing.rotation.x = Math.PI / 2;
    wing.position.y = 0.065;
    const tailplane = plate(
      [[0.62, -1.85], [1.21, -1.99], [2.28, -2.62], [2.30, -3.14], [0.71, -3.08]]
        .map(([x, z]) => [x * side, z]),
      metal
    );
    tailplane.rotation.x = Math.PI / 2;
    tailplane.position.y = 0.04;

    const fin = plate([[-1.53, 0], [-2.65, 1.46], [-3.09, 1.45], [-3.17, 0.1], [-3.39, 0]], lightMetal, 0.095);
    const finMount = new Group();
    fin.rotation.y = -Math.PI / 2;
    finMount.position.set(side * 0.77, 0.22, 0);
    finMount.rotation.z = -side * 0.09;
    finMount.add(fin);

    aircraft.add(nacelle, rearTrim, wing, tailplane, finMount);
    aircraft.add(
      line([[1.05 * side, 0.071, -1.25], [2.42 * side, 0.071, -1.03], [3.58 * side, 0.071, -0.92]]),
      line([[1.24 * side, 0.071, 0.65], [1.49 * side, 0.071, -0.13], [1.66 * side, 0.071, -1.73]]),
      line([[0.37 * side, 0.29, 2.1], [0.61 * side, 0.35, 1.33], [0.86 * side, 0.37, 0.6], [0.96 * side, 0.31, -1.42]], true)
    );
  }
  return aircraft;
}

export function createAircraft(host) {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.65));
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.setAttribute('aria-hidden', 'true');

  const scene = new Scene();
  const camera = new PerspectiveCamera(33, 1, 0.1, 70);
  const aircraft = createAirframe();
  scene.add(aircraft, new AmbientLight(0xcbd7d0, 1.1), new HemisphereLight(0xf2f5ee, 0x48504c, 1.3));

  const key = new DirectionalLight(0xf4f3e8, 2.85);
  key.position.set(-3, 6, 3);
  const rim = new DirectionalLight(new Color('#d4e7a6'), 2.3);
  rim.position.set(4, 3, -6);
  scene.add(key, rim);

  const angles = [
    [0.76, 1.06, -0.09],
    [1.8, 0.68, 0.04],
    [2.76, 1.06, 0.11]
  ];
  const position = new Spherical(17.4, angles[0][1], angles[0][0]);
  let stage = 0;
  let orbit = 0;
  let tilt = 0;
  let bank = angles[0][2];
  let frame = 0;
  let distance = 17.4;
  let travel = 0;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function render() {
    frame = 0;
    const [heading, elevation, targetBank] = angles[stage];
    const drift = reducedMotion.matches ? 0 : (travel - 0.5) * 0.38;
    const theta = heading + orbit + drift;
    const phi = Math.max(0.28, Math.min(1.95, elevation + tilt));
    const isMoving = Math.abs(theta - position.theta) + Math.abs(phi - position.phi)
      + Math.abs(distance - position.radius) + Math.abs(targetBank - bank) > 0.002;
    const smoothing = reducedMotion.matches || !isMoving ? 1 : 0.12;
    position.theta += (theta - position.theta) * smoothing;
    position.phi += (phi - position.phi) * smoothing;
    position.radius += (distance - position.radius) * smoothing;
    bank += (targetBank - bank) * smoothing;
    aircraft.rotation.z = bank;
    camera.position.setFromSpherical(position);
    camera.lookAt(0, 0.05, 0);
    renderer.render(scene, camera);
    if (smoothing < 1) refresh();
  }

  function refresh() {
    if (!frame) frame = requestAnimationFrame(render);
  }

  const observer = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    distance = Math.max(12.7, 14.6 / camera.aspect);
    renderer.setSize(width, height, false);
    refresh();
  });
  host.append(renderer.domElement);
  observer.observe(host);

  return {
    track(progress) {
      if (travel === progress) return;
      travel = progress;
      if (!reducedMotion.matches) refresh();
    },
    show(index) {
      stage = index;
      orbit = 0;
      tilt = 0;
      refresh();
    },
    rotate(horizontal, vertical = 0) {
      orbit += horizontal;
      tilt = Math.max(-0.75, Math.min(0.75, tilt + vertical));
      refresh();
    }
  };
}
