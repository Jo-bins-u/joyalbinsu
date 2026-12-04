import * as THREE from 'three';

/**
 * A 3D emblem for each project, rendered with Three.js:
 *   01 EventOps   — the EventOps logo (a "C" with a pulse line), in its blue gradient
 *   02 RAG bot    — a chat bubble with typing dots
 *   03 APKShield  — a shield with a check mark
 *   04 Dashboard  — a bar chart on a base
 * Extruded from flat 2D outlines like a printed logo, in each project's colour,
 * with faceted paper shading, fine ink edges, warm soft light and a real shadow.
 * Projects beyond four reuse the emblems in turn.
 *
 * The caller drives it every frame with `update()`: which project you're on
 * (a continuous index), where on screen it should sit, and scroll speed.
 */

export interface Sculpture {
  /**
   * @param f      continuous project index (0 = first project, 1.5 = halfway from 2nd to 3rd)
   * @param xFrac  horizontal position across the canvas, 0 (left) … 1 (right)
   * @param speed  scroll speed in px per frame (the emblem leans into it)
   * @param time   seconds, for idle motion
   */
  update(f: number, xFrac: number, speed: number, time: number): void;
  /** Which project's emblem is under this point (normalised device coords, -1…1), or -1. */
  hitTest(x: number, y: number): number;
  /** Spin emblem `index` one more full turn (with a little hop). `time` in seconds, as for update(). */
  spin(index: number, time: number): void;
  resize(width: number, height: number): void;
  render(): void;
  dispose(): void;
}

const PAPER_INK = new THREE.Color('#171411');

/**
 * EventOps logo outline: the logo's strokes redrawn smoothly at high resolution
 * (even weight, rounded ends) and traced into one clean outline (x, y pairs, scene units).
 */
const EVENTOPS_OUTLINE = [
  0.1586,0.9428,0.0866,0.9439,0.0062,0.9394,-0.0737,0.9287,-0.1356,0.9152,-0.2014,0.8949,-0.2604,0.8701,-0.306,0.8448,
  -0.3369,0.8234,-0.3611,0.8031,-0.4028,0.7592,-0.4219,0.7333,-0.4416,0.7012,-0.4584,0.6662,-0.4714,0.6308,-0.4821,0.5863,
  -0.486,0.5497,-0.5152,0.5159,-0.5428,0.4708,-0.6081,0.3435,-0.6682,0.2157,-0.6851,0.1847,-0.7082,0.1532,-0.7301,0.1352,
  -0.7554,0.1228,-0.7836,0.1138,-0.8162,0.107,-0.8561,0.1025,-0.9349,0.1014,-1.0912,0.1064,-1.1711,0.1014,-1.1903,0.0963,
  -1.2021,0.0907,-1.2234,0.0727,-1.2352,0.0541,-1.242,0.0293,-1.242,0.0118,-1.2398,-0.0006,-1.2319,-0.0197,-1.224,-0.031,
  -1.2128,-0.0422,-1.1993,-0.0512,-1.1858,-0.0569,-1.1694,-0.0603,-1.1014,-0.0563,-1.0513,-0.0563,-0.9231,-0.0614,-0.8392,-0.0591,
  -0.7982,-0.0546,-0.756,-0.0467,-0.7206,-0.0372,-0.6857,-0.0242,-0.6519,-0.0073,-0.6159,0.0175,-0.5839,0.0484,-0.5591,0.0805,
  -0.5259,0.1374,-0.4573,0.2822,-0.3994,0.3937,-0.3825,0.3661,-0.3594,0.3143,-0.3139,0.165,-0.27,0.0501,-0.3156,0.0344,
  -0.351,0.018,-0.3853,-0.0028,-0.4151,-0.0259,-0.4421,-0.0518,-0.4708,-0.0856,-0.4933,-0.1194,-0.5102,-0.1515,-0.5276,-0.1949,
  -0.5383,-0.2326,-0.5473,-0.2833,-0.5507,-0.3244,-0.5507,-0.3734,-0.5473,-0.4145,-0.54,-0.4596,-0.5271,-0.5091,-0.5113,-0.5519,
  -0.4944,-0.5874,-0.4703,-0.6285,-0.4477,-0.6601,-0.4179,-0.6961,-0.387,-0.7282,-0.3454,-0.7654,-0.3105,-0.7924,-0.2717,-0.8189,
  -0.2261,-0.8453,-0.1834,-0.8662,-0.1429,-0.8825,-0.0945,-0.8983,-0.0506,-0.909,0.0,-0.9174,0.0366,-0.9208,0.0849,-0.9219,
  0.1479,-0.9174,0.2132,-0.9062,0.2706,-0.891,0.3319,-0.8696,0.387,-0.8459,0.4511,-0.8127,0.513,-0.7744,0.5676,-0.7344,
  0.6244,-0.686,0.6744,-0.6358,0.7312,-0.5683,0.774,-0.5069,0.7999,-0.4635,0.8066,-0.4489,0.8106,-0.4342,0.8117,-0.4156,
  0.81,-0.4032,0.8044,-0.3863,0.7948,-0.3706,0.783,-0.3582,0.7717,-0.3503,0.7554,-0.343,0.7397,-0.3396,0.7222,-0.3396,
  0.7014,-0.3447,0.6879,-0.3514,0.6761,-0.3604,0.6643,-0.374,0.6266,-0.4353,0.5878,-0.4877,0.5552,-0.5255,0.513,-0.5677,
  0.4624,-0.6105,0.4101,-0.6477,0.3623,-0.6764,0.3094,-0.7029,0.2717,-0.7186,0.225,-0.735,0.1912,-0.7445,0.1429,-0.7541,
  0.0934,-0.7592,0.0574,-0.7592,0.027,-0.7569,-0.0163,-0.7502,-0.0799,-0.7327,-0.1215,-0.7158,-0.1682,-0.6916,-0.2194,-0.6578,
  -0.2661,-0.6189,-0.3026,-0.5812,-0.3358,-0.5373,-0.3578,-0.4979,-0.3746,-0.4522,-0.3853,-0.4016,-0.3881,-0.3734,-0.3887,-0.3351,
  -0.3848,-0.2923,-0.3724,-0.2427,-0.3555,-0.2056,-0.3341,-0.1746,-0.3144,-0.1538,-0.2998,-0.1414,-0.2801,-0.1284,-0.2582,-0.1177,
  -0.2233,-0.1059,-0.2064,-0.1031,-0.1727,-0.1954,-0.1479,-0.2805,-0.1333,-0.3233,-0.1119,-0.3723,-0.0889,-0.4123,-0.0563,-0.4556,
  -0.0377,-0.4742,-0.0152,-0.4911,0.0011,-0.5001,0.0208,-0.5074,0.0416,-0.5114,0.0652,-0.5114,0.0883,-0.5069,0.1125,-0.4973,
  0.1299,-0.4872,0.1519,-0.4703,0.1761,-0.446,0.1952,-0.4224,0.2149,-0.3914,0.2284,-0.3649,0.2419,-0.3306,0.2509,-0.3007,
  0.2739,-0.1853,0.2874,-0.1295,0.3527,0.0749,0.3909,0.2247,0.3994,0.2478,0.4118,0.2731,0.4342,0.3041,0.4697,0.2444,
  0.5383,0.0986,0.5664,0.0518,0.5889,0.0231,0.6148,-0.0023,0.6418,-0.022,0.6784,-0.0405,0.7234,-0.0552,0.7886,-0.0665,
  0.8567,-0.071,0.9968,-0.071,1.0395,-0.0732,1.0822,-0.0788,1.1447,-0.0957,1.1649,-0.0974,1.1897,-0.0924,1.1998,-0.0879,
  1.2144,-0.0777,1.2313,-0.0574,1.2375,-0.0445,1.242,-0.0253,1.242,-0.0079,1.2398,0.0045,1.2319,0.0237,1.2212,0.0383,
  1.2077,0.0501,1.1936,0.058,1.1509,0.0721,1.0974,0.0834,1.0333,0.0901,0.9799,0.0918,0.8696,0.0912,0.8162,0.0941,
  0.765,0.1019,0.7442,0.1081,0.7279,0.116,0.7088,0.1329,0.6885,0.1622,0.6081,0.33,0.5766,0.3835,0.5473,0.4241,
  0.5186,0.4522,0.5034,0.4629,0.4843,0.4725,0.4646,0.4787,0.45,0.481,0.4286,0.481,0.4089,0.4776,0.3904,0.4714,
  0.3662,0.459,0.3431,0.4421,0.3178,0.4179,0.3009,0.3982,0.2801,0.3689,0.2649,0.343,0.252,0.3159,0.2301,0.2534,
  0.1958,0.1166,0.1311,-0.0862,0.1187,-0.1352,0.0996,-0.236,0.0911,-0.2692,0.0743,-0.3103,0.0563,-0.3362,0.0366,-0.3058,
  0.0191,-0.2675,-0.0174,-0.1481,-0.0433,-0.0743,0.0023,-0.0636,0.0343,-0.0535,0.0731,-0.0372,0.0911,-0.0253,0.1063,-0.0084,
  0.1176,0.0163,0.1198,0.0287,0.1198,0.0451,0.1153,0.0648,0.1052,0.0839,0.0861,0.1031,0.0681,0.1126,0.0467,0.1177,
  0.0214,0.116,-0.0371,0.0941,-0.0804,0.0839,-0.1069,0.0805,-0.1569,0.2078,-0.1958,0.3368,-0.2087,0.3745,-0.2256,0.4151,
  -0.252,0.4652,-0.2734,0.4979,-0.2981,0.5288,-0.3229,0.5525,-0.3189,0.5733,-0.3111,0.5975,-0.2987,0.624,-0.288,0.6415,
  -0.2627,0.6724,-0.2379,0.6944,-0.1924,0.7226,-0.1502,0.7406,-0.0939,0.758,-0.0478,0.7682,0.0062,0.7761,0.0804,0.7811,
  0.1491,0.7806,0.2289,0.7727,0.306,0.7569,0.3701,0.7366,0.4359,0.7085,0.4905,0.6786,0.5512,0.6364,0.6058,0.5897,
  0.6199,0.5818,0.6356,0.5767,0.648,0.575,0.6694,0.5767,0.6851,0.5818,0.6998,0.5902,0.7149,0.6043,0.7234,0.6167,
  0.7307,0.6347,0.7329,0.6465,0.7329,0.6657,0.7273,0.6871,0.7194,0.7017,0.702,0.7214,0.6638,0.7547,0.6176,0.7896,
  0.5687,0.8211,0.5265,0.8448,0.4455,0.882,0.3988,0.8988,0.3499,0.9135,0.3049,0.9242,0.2548,0.9332,0.2109,0.9388,
];
/** The logo's own gradient, left to right. */
const EVENTOPS_FROM = new THREE.Color('#0b40a9');
const EVENTOPS_TO = new THREE.Color('#11dbf2');

/** The EventOps logo as a flat badge: crisp flat face, thin bevelled edge, its blue gradient. */
function eventOpsLogo(): THREE.Group {
  const points: THREE.Vector2[] = [];
  for (let i = 0; i < EVENTOPS_OUTLINE.length; i += 2) points.push(new THREE.Vector2(EVENTOPS_OUTLINE[i], EVENTOPS_OUTLINE[i + 1]));
  const geometry = new THREE.ExtrudeGeometry(new THREE.Shape(points), {
    depth: 0.1,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.014,
    bevelSegments: 2,
  });
  geometry.center();
  geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox!;
  const pos = geometry.getAttribute('position');
  const colors = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    c.copy(EVENTOPS_FROM).lerp(EVENTOPS_TO, (pos.getX(i) - min.x) / Math.max(1e-6, max.x - min.x));
    colors.set([c.r, c.g, c.b], i * 3);
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.0 }));
  mesh.castShadow = true;
  const group = new THREE.Group();
  group.add(mesh);
  return group;
}

/** Rounded rectangle outline, centred on (cx, cy). */
function roundedRect(path: THREE.Path, cx: number, cy: number, w: number, h: number, r: number) {
  const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - h / 2, y1 = cy + h / 2;
  path.moveTo(x0 + r, y1);
  path.lineTo(x1 - r, y1);
  path.quadraticCurveTo(x1, y1, x1, y1 - r);
  path.lineTo(x1, y0 + r);
  path.quadraticCurveTo(x1, y0, x1 - r, y0);
  path.lineTo(x0 + r, y0);
  path.quadraticCurveTo(x0, y0, x0, y0 + r);
  path.lineTo(x0, y1 - r);
  path.quadraticCurveTo(x0, y1, x0 + r, y1);
  return path;
}
const rectHole = (cx: number, cy: number, w: number, h: number, r = 0.05) => roundedRect(new THREE.Path(), cx, cy, w, h, r);
const circleHole = (cx: number, cy: number, r: number) => new THREE.Path().absarc(cx, cy, r, 0, Math.PI * 2, true);

const EXTRUDE: THREE.ExtrudeGeometryOptions = {
  depth: 0.42,
  bevelEnabled: true,
  bevelThickness: 0.07,
  bevelSize: 0.05,
  bevelSegments: 2,
  curveSegments: 14,
};

/** The 2D outline of each emblem. */
function emblemShapes(kind: number): THREE.Shape[] {
  switch (kind) {
    case 1: {
      // Chat bubble with a tail and three typing dots.
      const x0 = -1.05, x1 = 1.05, y0 = -0.6, y1 = 0.8, r = 0.36;
      const bubble = new THREE.Shape();
      bubble.moveTo(x0 + r, y1);
      bubble.lineTo(x1 - r, y1);
      bubble.quadraticCurveTo(x1, y1, x1, y1 - r);
      bubble.lineTo(x1, y0 + r);
      bubble.quadraticCurveTo(x1, y0, x1 - r, y0);
      bubble.lineTo(-0.2, y0);
      bubble.lineTo(-0.82, -1.12);
      bubble.lineTo(-0.52, y0);
      bubble.lineTo(x0 + r, y0);
      bubble.quadraticCurveTo(x0, y0, x0, y0 + r);
      bubble.lineTo(x0, y1 - r);
      bubble.quadraticCurveTo(x0, y1, x0 + r, y1);
      [-0.5, 0, 0.5].forEach((x) => bubble.holes.push(circleHole(x, 0.1, 0.14)));
      return [bubble];
    }
    case 2: {
      // Shield with a check mark cut through it.
      const shield = new THREE.Shape();
      shield.moveTo(0, 1.15);
      shield.bezierCurveTo(0.45, 1.0, 0.8, 0.98, 1.0, 0.94);
      shield.lineTo(1.0, 0.2);
      shield.bezierCurveTo(1.0, -0.45, 0.55, -0.85, 0, -1.2);
      shield.bezierCurveTo(-0.55, -0.85, -1.0, -0.45, -1.0, 0.2);
      shield.lineTo(-1.0, 0.94);
      shield.bezierCurveTo(-0.8, 0.98, -0.45, 1.0, 0, 1.15);
      const check = new THREE.Path();
      check.moveTo(-0.5, 0.12);
      check.lineTo(-0.12, -0.3);
      check.lineTo(0.55, 0.42);
      check.lineTo(0.4, 0.56);
      check.lineTo(-0.12, 0.0);
      check.lineTo(-0.36, 0.26);
      check.closePath();
      shield.holes.push(check);
      return [shield];
    }
    default:
      return [];
  }
}

/** Which 3D emblem stands for a project. */
export type EmblemKind = 'eventops' | 'chat' | 'shield' | 'chip' | 'chart';

/**
 * A microchip with a terminal prompt ">_" cut through it — for the embedded
 * Linux server: the chip body, four pins on every side, and the prompt.
 */
function chipShape(): THREE.Shape {
  const body = roundedRect(new THREE.Shape(), 0, 0, 1.8, 1.8, 0.24) as THREE.Shape;
  // ">" chevron, drawn as a thick outline.
  const chevron = new THREE.Path();
  chevron.moveTo(-0.62, 0.42);
  chevron.lineTo(-0.06, 0.06);
  chevron.lineTo(-0.62, -0.3);
  chevron.lineTo(-0.62, -0.08);
  chevron.lineTo(-0.34, 0.06);
  chevron.lineTo(-0.62, 0.2);
  chevron.closePath();
  body.holes.push(chevron);
  // "_" cursor.
  body.holes.push(rectHole(0.34, -0.3, 0.56, 0.15, 0.03));
  return body;
}

function makeShape(kind: EmblemKind, color: THREE.Color): THREE.Group {
  const group = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({ color, roughness: 0.72, metalness: 0.02, flatShading: true });
  const edgeMaterial = new THREE.LineBasicMaterial({ color: PAPER_INK, transparent: true, opacity: 0.5 });

  const add = (geometry: THREE.BufferGeometry, position?: THREE.Vector3) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    if (position) mesh.position.copy(position);
    group.add(mesh);
    const lines = new THREE.LineSegments(new THREE.EdgesGeometry(geometry, 28), edgeMaterial);
    if (position) lines.position.copy(position);
    group.add(lines);
  };

  if (kind === 'eventops') {
    // The real EventOps logo, in its own colours.
    group.add(eventOpsLogo());
    group.scale.setScalar(1.1);
  } else if (kind === 'chip') {
    const geometry = new THREE.ExtrudeGeometry(chipShape(), EXTRUDE);
    geometry.center();
    add(geometry);
    // Pins: four per side, sticking out of the body's edges.
    const pinMaterial = new THREE.MeshStandardMaterial({ color: '#b9b0a3', roughness: 0.35, metalness: 0.6, flatShading: true });
    const reach = 0.9 + 0.17; // body half-size + half the pin's length
    [-0.6, -0.2, 0.2, 0.6].forEach((t) => {
      [
        [t, reach, 0.16, 0.34],
        [t, -reach, 0.16, 0.34],
        [reach, t, 0.34, 0.16],
        [-reach, t, 0.34, 0.16],
      ].forEach(([x, y, w, h]) => {
        const pin = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.14), pinMaterial);
        pin.position.set(x, y, 0);
        pin.castShadow = true;
        group.add(pin);
      });
    });
    group.scale.setScalar(0.92);
  } else if (kind === 'chart') {
    // Bar chart on a base.
    const heights = [0.9, 1.5, 2.1];
    heights.forEach((h, i) => add(new THREE.BoxGeometry(0.5, h, 0.5), new THREE.Vector3((i - 1) * 0.62, h / 2 - 0.95, 0)));
    add(new THREE.BoxGeometry(2.1, 0.16, 0.8), new THREE.Vector3(0, -1.03, 0));
  } else {
    emblemShapes(kind === 'chat' ? 1 : 2).forEach((shape) => {
      const geometry = new THREE.ExtrudeGeometry(shape, EXTRUDE);
      geometry.center();
      add(geometry);
    });
  }
  return group;
}

export function createSculpture(canvas: HTMLCanvasElement, emblems: { kind: EmblemKind; color: string }[]): Sculpture {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0.4, 10);
  camera.lookAt(0, 0, 0);

  // Warm paper-studio lighting.
  scene.add(new THREE.HemisphereLight(0xfff6e8, 0xcfc0a8, 1.15));
  const key = new THREE.DirectionalLight(0xffffff, 1.9);
  key.position.set(-3.5, 5, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -4;
  key.shadow.camera.right = 4;
  key.shadow.camera.top = 4;
  key.shadow.camera.bottom = -4;
  key.shadow.radius = 6;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffe2c8, 0.6);
  rim.position.set(4, -1, -3);
  scene.add(rim);

  // The rig moves across the screen; the sculptures turn inside it.
  const rig = new THREE.Group();
  scene.add(rig);
  const shapes = emblems.map(({ kind, color }) => {
    const s = makeShape(kind, new THREE.Color(color));
    const holder = new THREE.Group();
    holder.add(s);
    rig.add(holder);
    return holder;
  });
  const baseScales = shapes.map((h) => h.children[0].scale.clone());

  // Soft contact shadow on an invisible floor under the sculpture.
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShadowMaterial({ opacity: 0.16 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.55;
  floor.receiveShadow = true;
  rig.add(floor);

  let visibleWidth = 1;
  // Click-to-spin: each emblem animates from its current extra turn to a target, a full turn per click.
  const SPIN_SECONDS = 1.1;
  const spins = shapes.map(() => ({ from: 0, to: 0, start: -1 }));
  const spinAngle = (i: number, time: number) => {
    const s = spins[i];
    if (s.start < 0) return { angle: s.to, hop: 0 };
    const t = Math.min(1, (time - s.start) / SPIN_SECONDS);
    // Ease out with a soft overshoot, so it settles like a coin.
    const c1 = 1.2, c3 = c1 + 1;
    const e = 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    return { angle: s.from + (s.to - s.from) * e, hop: Math.sin(Math.PI * t) * 0.35 };
  };
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let sizeFactor = 1;

  return {
    update(f, xFrac, speed, time) {
      // Lean into the scroll: faster scrolling turns the emblem further, then it settles back.
      const lean = Math.max(-0.9, Math.min(0.9, speed * 0.02));
      rig.position.x = (xFrac - 0.5) * visibleWidth;
      rig.position.y = Math.sin(time * 0.9) * 0.08;

      shapes.forEach((holder, i) => {
        // Each project's sculpture grows in as you reach it and spins away as you leave.
        const w = Math.max(0, 1 - Math.abs(f - i) * 1.7);
        const e = 1 - Math.pow(1 - w, 3);
        holder.visible = e > 0.001;
        holder.scale.setScalar(Math.max(0.001, e) * sizeFactor);
        const inner = holder.children[0];
        inner.scale.copy(baseScales[i]);
        // Mostly facing you so the emblem reads; sways gently, leans into fast scrolling,
        // and spins away as the next project takes over.
        // The EventOps logo has thin strokes, so it faces you more squarely to stay legible.
        const isLogo = emblems[i]?.kind === 'eventops';
        const spun = spinAngle(i, time);
        holder.position.y = spun.hop;
        holder.rotation.y = (isLogo ? -0.08 : -0.35) + Math.sin(time * 0.7 + i) * (isLogo ? 0.16 : 0.28) + lean + (f - i) * 2.4 + spun.angle;
        holder.rotation.x = (isLogo ? 0.05 : 0.12) + Math.sin(time * 0.5 + i * 2) * 0.06 + (f - i) * 0.5;
        holder.rotation.z = (f - i) * -0.4;
      });
    },
    hitTest(x, y) {
      pointer.set(x, y);
      raycaster.setFromCamera(pointer, camera);
      for (let i = 0; i < shapes.length; i++) {
        const holder = shapes[i];
        if (!holder.visible || holder.scale.x < 0.35) continue;
        if (raycaster.intersectObject(holder, true).some((hit) => (hit.object as THREE.Mesh).isMesh)) return i;
      }
      return -1;
    },
    spin(index, time) {
      const s = spins[index];
      if (!s) return;
      const current = spinAngle(index, time).angle;
      s.from = current;
      s.to = Math.max(s.to, current) + Math.PI * 2;
      s.start = time;
    },
    resize(width, height) {
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(1, height);
      camera.updateProjectionMatrix();
      const visibleHeight = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
      visibleWidth = visibleHeight * camera.aspect;
      // Smaller on narrow screens.
      sizeFactor = width < 700 ? 0.62 : 1;
    },
    render() {
      renderer.render(scene, camera);
    },
    dispose() {
      scene.traverse((obj) => {
        const m = obj as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose();
      });
      renderer.dispose();
    },
  };
}
