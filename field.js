/* The hero: a worksheet in 3D. Its cells rise into a chart, follow the pointer,
   and settle back into a flat sheet as the page scrolls. */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

export function startField(host) {
  const small = innerWidth < 780;
  const COLS = small ? 30 : 66, ROWS = small ? 26 : 42, COUNT = COLS * ROWS, STEP = 0.7;

  // Throws when WebGL is missing; the caller then keeps the plain page.
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));
  host.append(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xffffff, 20, 44);
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  const sky = new THREE.HemisphereLight(0xffffff, 0x8fa89a, 2.1);
  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.position.set(-8, 14, 9);
  scene.add(sky, sun);

  const box = new THREE.BoxGeometry(0.54, 1, 0.54);
  box.translate(0, 0.5, 0);
  const cells = new THREE.InstancedMesh(box, new THREE.MeshStandardMaterial({ roughness: 0.62 }), COUNT);
  cells.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  cells.frustumCulled = false;
  scene.add(cells);

  const low = new THREE.Color(), high = new THREE.Color(), tint = new THREE.Color();
  function readTheme() {
    const dark = document.documentElement.dataset.theme === 'dark';
    low.set(dark ? '#17231d' : '#e4ece6');
    high.set(dark ? '#3fd081' : '#0f8a48');
    scene.fog.color.set(dark ? '#0c1210' : '#f7f9f7');
    sky.intensity = dark ? 1.5 : 2.1;
  }
  readTheme();
  document.addEventListener('themechange', readTheme);

  const heights = new Float32Array(COUNT).fill(0.05);
  const pointer = new THREE.Vector2(9, 9), hit = new THREE.Vector3(0, 0, 999), spot = new THREE.Vector3(0, 0, 999);
  const ray = new THREE.Raycaster(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.6);
  addEventListener('pointermove', e => {
    const r = host.getBoundingClientRect();
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
  }, { passive: true });

  let scroll = 0, goal = 0;
  const onScroll = () => { goal = Math.min(1, Math.max(0, scrollY / Math.max(1, host.offsetHeight))); };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(host);
  resize();

  const m = new THREE.Matrix4();
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const born = performance.now();
  let last = born, running = false, frame = 0;

  function draw(now) {
    if (!running) return;
    frame = requestAnimationFrame(draw);
    const dt = Math.min(0.05, (now - last) / 1000), t = (now - born) / 1000;
    last = now;
    scroll += (goal - scroll) * (1 - Math.exp(-7 * dt));

    // Low, chart-level view at the top of the page; straight down on a flat sheet once scrolled.
    const k = smooth(0, 0.9, scroll);
    camera.position.set((small ? 0 : -3) + Math.sin(t * 0.13) * 0.7, 9.5 + k * 17, 19 - k * 13);
    camera.lookAt(0, small ? 1.5 : 2.4 - k * 2.4, -2 + k);

    ray.setFromCamera(pointer, camera);
    if (ray.ray.intersectPlane(ground, hit)) spot.lerp(hit, 1 - Math.exp(-9 * dt));

    const ease = 1 - Math.exp(-6 * dt);
    for (let i = 0; i < COUNT; i++) {
      const c = i % COLS, r = (i / COLS) | 0;
      const x = (c - COLS / 2 + 0.5) * STEP, z = (r - ROWS / 2) * STEP - 3;
      const wave = 0.5 + 0.5 * Math.sin(x * 0.34 + t * 0.55) * Math.cos(z * 0.42 - t * 0.38);
      const jitter = 0.5 + 0.5 * Math.sin(c * 12.99 + r * 78.23 + t * 0.4);
      const rise = smooth(0, 1.4, t * 1.5 - (c / COLS) * 1.6);      // fills from the left, like a drag-fill
      const lane = small ? 0.65 : 0.22 + 0.78 * smooth(-13, 9, x);   // stay low behind the text
      let h = (wave * wave * (2.2 + jitter * 2.6) + jitter * 0.5) * rise * lane * (1 - k);
      const d2 = (x - spot.x) ** 2 + (z - spot.z) ** 2;
      h += Math.exp(-d2 / 5) * 2 * (1 - k);
      heights[i] += (0.05 + h - heights[i]) * ease;
      const y = heights[i];
      m.makeScale(1, y, 1).setPosition(x, 0, z);
      cells.setMatrixAt(i, m);
      cells.setColorAt(i, tint.copy(low).lerp(high, smooth(0.4, 3.4, y)));
    }
    cells.instanceMatrix.needsUpdate = true;
    cells.instanceColor.needsUpdate = true;
    renderer.render(scene, camera);
  }

  let visible = true;
  const update = () => {
    const run = visible && !document.hidden;
    if (run === running) return;
    running = run;
    if (run) { last = performance.now(); frame = requestAnimationFrame(draw); } else cancelAnimationFrame(frame);
  };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; update(); }).observe(host);
  document.addEventListener('visibilitychange', update);
  update();
  host.classList.add('on');
}
