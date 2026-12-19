/* Poincare Conjecture 3D — standalone Three.js r147 demonstration. */
(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const app = $('app');
  const canvas = $('scene');
  const presets = [
    { title: 'Loop di Bola', message: 'Di bola, loop bisa menyusut menjadi titik.', slider: 'SUSUTKAN LOOP', min: 'UTUH', max: 'TITIK' },
    { title: 'Loop di Donat', message: 'Analogi 2D: lubang membuat loop tersangkut.', slider: 'SUSUTKAN LOOP', min: 'UTUH', max: 'TITIK' },
    { title: 'Ricci Flow Menghaluskan', message: 'Intuisi Ricci flow: kelengkungan menyebar seperti panas.', slider: 'WAKTU RICCI FLOW', min: 'KASAR', max: 'LEBIH RATA' },
    { title: 'Melihat S3', message: 'S3 hidup di 4D; ini proyeksinya di ruang kita.', slider: 'IRISAN S3', min: 'KECIL', max: 'LEBAR' },
    { title: 'Bedah Perelman', message: 'Singularitas dibedah agar flow bisa lanjut.', slider: 'PENYEMPITAN LEHER', min: 'MULAI', max: 'SURGERY' }
  ];
  const palette = { cyan: 0x76e8df, aqua: 0x37bdb5, gold: 0xffd17a, red: 0xff7384, pale: 0xc5eee2, deep: 0x0d2630 };
  let renderer, scene, camera, root, surface, surfaceBase, wire, loopA, loopB, tubeA, tubeB, fibers = [], fiberTubes = [], surgeryParts = [], starField;
  let active = 0, target = 0, current = 0, playing = false, loopMode = false, presenter = false, timerOn = false;
  let timerRemaining = 75, timerLast = 0, lastFrame = performance.now(), frameCount = 0, fpsStamp = lastFrame, fps = 0;
  let dragging = false, moved = false, pointerX = 0, pointerY = 0, cameraYaw = -.45, cameraPitch = .18, cameraRadius = 6.1;
  let cameraNowYaw = -.45, cameraNowPitch = .18, cameraNowRadius = 6.1;
  let qualityScale = 1, reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tempV = new THREE.Vector3();

  try {
    if (!window.THREE || !canvas.getContext('webgl2') && !canvas.getContext('webgl')) throw new Error('WebGL tidak tersedia');
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, .1, 80);
    scene.add(new THREE.HemisphereLight(0xbcebed, 0x07131c, .78));
    const key = new THREE.DirectionalLight(0x8ef0e4, 1.65); key.position.set(4, 5, 5); scene.add(key);
    const rim = new THREE.PointLight(0x1babc0, 28, 11); rim.position.set(-4, 1.5, -2); scene.add(rim);
    const warm = new THREE.PointLight(0xe6aa64, 12, 9); warm.position.set(2, -3, 3); scene.add(warm);
    root = new THREE.Group(); root.position.y = .15; scene.add(root);
    cameraRadius = cameraNowRadius = initialCameraDistance();
    createStars();
    buildPreset(0);
  } catch (error) {
    $('errorScreen').hidden = false;
    $('scienceButton').addEventListener('click', openScience);
    $('errorScienceButton').addEventListener('click', openScience);
    console.error('WebGL gagal dibuat:', error);
    return;
  }

  function createStars() {
    const points = [];
    for (let i = 0; i < 500; i++) points.push((Math.random() - .5) * 24, (Math.random() - .5) * 15, -2 - Math.random() * 13);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
    starField = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0x82bcb8, size: .012, transparent: true, opacity: .38, depthWrite: false })); scene.add(starField);
  }
  function initialCameraDistance() {
    const aspect = window.innerWidth / window.innerHeight;
    return aspect < 1.15 ? Math.min(8.2, 6.1 * (1 + (1.15 - aspect) * .72)) : 6.1;
  }

  function material(color, extra = {}) {
    return new THREE.MeshPhysicalMaterial({ color, roughness: .31, metalness: .19, clearcoat: .48, clearcoatRoughness: .32, ...extra });
  }
  function lineMaterial(color, opacity = 1) { return new THREE.LineBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: false }); }
  function addLine(color, count = 180, opacity = 1) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3).setUsage(THREE.DynamicDrawUsage));
    const line = new THREE.Line(geo, lineMaterial(color, opacity)); line.frustumCulled = false; root.add(line); return line;
  }
  function addTube(color, radius = .018) {
    const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(.001, 0, 0), new THREE.Vector3(0, .001, 0)], true), 12, radius, 6, true);
    const mesh = addMesh(geo, new THREE.MeshBasicMaterial({ color, toneMapped: false, depthWrite: false }));
    return mesh;
  }
  function setTube(mesh, count, pointAt, radius = .018) {
    const points = [];
    for (let i = 0; i < count; i++) { const p = pointAt(i / count); points.push(new THREE.Vector3(p[0], p[1], p[2])); }
    const curve = new THREE.CatmullRomCurve3(points, true, 'centripetal');
    const old = mesh.geometry; mesh.geometry = new THREE.TubeGeometry(curve, count, radius, 6, true); old.dispose();
  }
  function setLine(line, count, pointAt) {
    const attr = line.geometry.attributes.position;
    for (let i = 0; i < count; i++) { const p = pointAt(i / (count - 1)); attr.setXYZ(i, p[0], p[1], p[2]); }
    attr.needsUpdate = true; line.geometry.computeBoundingSphere();
  }
  function addMesh(geo, mat, group = root) { const mesh = new THREE.Mesh(geo, mat); group.add(mesh); return mesh; }
  function addWire(geo) {
    const overlay = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x8be6dc, wireframe: true, transparent: true, opacity: .09, depthWrite: false }));
    overlay.scale.setScalar(1.001); root.add(overlay); return overlay;
  }
  function clearRoot() {
    const geos = new Set(), mats = new Set();
    root.traverse((o) => { if (o.geometry) geos.add(o.geometry); if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => mats.add(m)); });
    for (const g of geos) g.dispose(); for (const m of mats) m.dispose(); root.clear();
    surface = surfaceBase = wire = loopA = loopB = tubeA = tubeB = null; fibers = []; fiberTubes = []; surgeryParts = [];
  }
  function buildPreset(index) {
    active = index; current = target = 0; playing = false; clearRoot();
    root.rotation.set(0, 0, 0);
    setMode(false);
    const data = presets[index];
    $('presetTitle').textContent = data.title; $('presetMessage').textContent = data.message;
    $('stepLabel').textContent = `${String(index + 1).padStart(2, '0')} / 05 · INTUISI TOPOLOGI`;
    $('sliderLabel').textContent = data.slider; $('sliderMin').textContent = data.min; $('sliderMax').textContent = data.max;
    $('mainSlider').value = 0; $('mainSlider').setAttribute('aria-label', data.slider.toLowerCase());
    document.querySelectorAll('.preset-button').forEach((b, i) => b.classList.toggle('active', i === index));
    updateReadout(); updatePlayback(); updatePresenter();
    if (index === 0) buildSphere(); else if (index === 1) buildTorus(); else if (index === 2) buildRicci(); else if (index === 3) buildS3(); else buildSurgery();
    applyVisuals();
  }

  function buildSphere() {
    const geo = new THREE.SphereGeometry(1.42, 88, 64); surfaceBase = geo.attributes.position.array.slice();
    surface = addMesh(geo, material(palette.deep)); wire = addWire(geo);
    loopA = addLine(palette.gold, 180); tubeA = addTube(palette.gold, .02);
    const point = addMesh(new THREE.SphereGeometry(.045, 20, 16), material(palette.gold, { emissive: 0x613c0c, emissiveIntensity: .5 })); point.name = 'loop-point';
    addHalo();
  }
  function buildTorus() {
    const geo = new THREE.TorusGeometry(1.02, .39, 40, 120); surface = addMesh(geo, material(palette.deep)); wire = addWire(geo);
    loopA = addLine(palette.gold, 180); loopB = addLine(palette.red, 220); tubeA = addTube(palette.gold, .02); tubeB = addTube(palette.red, .022);
    addHalo();
  }
  function buildRicci() {
    const geo = new THREE.SphereGeometry(1.45, 96, 72); surfaceBase = geo.attributes.position.array.slice();
    surface = addMesh(geo, material(palette.deep)); wire = addWire(geo); addHalo();
  }
  function buildS3() {
    const shellGeo = new THREE.SphereGeometry(1.72, 36, 26);
    const shell = addMesh(shellGeo, new THREE.MeshPhysicalMaterial({ color: 0x60c9c3, roughness: .48, metalness: .08, transparent: true, opacity: .045, side: THREE.DoubleSide, depthWrite: false }));
    const shellWire = addWire(shellGeo); shellWire.material.opacity = .045;
    for (let i = 0; i < 7; i++) { fibers.push(addLine(i === 3 ? palette.gold : (i % 2 ? palette.cyan : palette.aqua), 200, i === 3 ? 1 : .92)); fiberTubes.push(i === 3 ? addTube(palette.gold, .018) : null); }
    addHalo();
  }
  function buildSurgery() {
    const geo = new THREE.SphereGeometry(1.42, 96, 72); surfaceBase = geo.attributes.position.array.slice();
    surface = addMesh(geo, material(palette.deep)); wire = addWire(geo);
    for (const sign of [-1, 1]) {
      const group = new THREE.Group(); root.add(group);
      const ball = addMesh(new THREE.SphereGeometry(.86, 64, 48), material(palette.deep), group);
      ball.position.y = sign * .53;
      const cap = addMesh(new THREE.SphereGeometry(.16, 36, 24), material(palette.pale, { roughness: .24, emissive: 0x164749, emissiveIntensity: .18 }), group);
      cap.position.y = -sign * .34; cap.scale.set(1, .28, 1);
      surgeryParts.push({ group, ball, cap, sign });
    }
    addHalo();
  }
  function addHalo() {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.84, .008, 6, 160), new THREE.MeshBasicMaterial({ color: 0x3a8e8a, transparent: true, opacity: .16 }));
    ring.rotation.x = Math.PI / 2.8; ring.position.y = -.12; root.add(ring);
  }

  function sphereLoopPoint(t, shrink, radius = 1.42) {
    const theta = .98 * (1 - shrink) + .012;
    const a = Math.PI * 2 * t;
    const raisedRadius = radius + .018;
    return [raisedRadius * Math.sin(theta) * Math.cos(a), raisedRadius * Math.cos(theta), raisedRadius * Math.sin(theta) * Math.sin(a)];
  }
  function torusContractiblePoint(t, shrink) {
    const a = .015 + (1 - shrink) * Math.PI * 2 * t;
    const major = .55, minor = .408;
    return [(1.02 + minor * Math.cos(a)) * Math.cos(major), (1.02 + minor * Math.cos(a)) * Math.sin(major), minor * Math.sin(a)];
  }
  function hopfProjectedPoint(t, eta, phi) {
    const a = t * Math.PI * 2, aa = a + phi / 2, bb = a - phi / 2;
    const x = Math.cos(eta) * Math.cos(aa), y = Math.cos(eta) * Math.sin(aa), z = Math.sin(eta) * Math.cos(bb), w = Math.sin(eta) * Math.sin(bb);
    const d = Math.max(.14, 1 - w);
    return [x / d, z / d, y / d];
  }
  function applyVisuals() {
    $('mainSlider').value = Math.round(target * 100);
    $('sliderOutput').value = `${Math.round(target * 100)}%`;
    if (active === 0 && loopA) { setLine(loopA, 180, (t) => sphereLoopPoint(t, current)); setTube(tubeA, 180, (t) => sphereLoopPoint(t, current), .02); }
    if (active === 1 && loopA && loopB) {
      setLine(loopA, 180, (t) => torusContractiblePoint(t, current));
      setLine(loopB, 220, (t) => [1.43 * Math.cos(t * 2 * Math.PI), 1.43 * Math.sin(t * 2 * Math.PI), 0]);
      setTube(tubeA, 180, (t) => torusContractiblePoint(t, current), .02);
      setTube(tubeB, 220, (t) => [1.43 * Math.cos(t * 2 * Math.PI), 1.43 * Math.sin(t * 2 * Math.PI), 0], .022);
    }
    if ((active === 2 || active === 4) && surface) deformSurface(active === 2 ? .07 * (1 - current) : .012 * (1 - Math.min(current * 1.4, 1)), active === 4 ? .8 * (1 - current) : 0);
    if (active === 3) {
      const span = 1.02 + current * .42;
      fibers.forEach((line, i) => {
        const row = Math.floor(i / 4), col = i % 4;
        const eta = .28 + row * .39 + current * .2;
        const phi = col * Math.PI / 2 + row * .24;
        setLine(line, 200, (t) => { const p = hopfProjectedPoint(t, eta, phi); return [p[0] * span * .92, p[1] * span * .92, p[2] * span * .92]; });
        if (fiberTubes[i]) setTube(fiberTubes[i], 200, (t) => { const p = hopfProjectedPoint(t, eta, phi); return [p[0] * span * .92, p[1] * span * .92, p[2] * span * .92]; }, .018);
      });
    }
    if (active === 4) {
      const waist = .62 - current * .52;
      surgeryParts.forEach(({ group, ball, cap, sign }) => {
        const reveal = THREE.MathUtils.smoothstep(current, .52, .78);
        group.visible = current > .5;
        group.position.x = sign * reveal * .76;
        group.position.y = sign * reveal * .05;
        group.scale.setScalar(.5 + reveal * .5);
        cap.visible = current > .68;
      });
      // Dumbbell cross-section uses a smooth pinched sphere until the schematic cut.
      if (surface) { surface.visible = current < .67; if (wire) wire.visible = current < .67; deformSurface(.11, waist); }
    }
    updateReadout();
  }
  function deformSurface(roughness, waist) {
    if (!surface || !surfaceBase) return;
    const attr = surface.geometry.attributes.position;
    const original = surfaceBase;
    for (let i = 0; i < original.length; i += 3) {
      const x = original[i], y = original[i + 1], z = original[i + 2];
      const len = Math.sqrt(x*x + y*y + z*z) || 1;
      const nx = x / len, ny = y / len, nz = z / len;
      let bump = 1 + roughness * (Math.sin(nx * 7.5 + nz * 4) * Math.cos(ny * 8) + .34 * Math.sin(nz * 12 + ny * 3) * Math.cos(nx * 5));
      if (waist) bump *= 1 - waist * Math.exp(-(ny * ny) / .035);
      attr.setXYZ(i / 3, nx * len * bump, ny * len * bump, nz * len * bump);
    }
    attr.needsUpdate = true; surface.geometry.computeVertexNormals();
  }
  function setProgress(value) { target = THREE.MathUtils.clamp(value, 0, 1); $('mainSlider').value = String(Math.round(target * 100)); $('sliderOutput').value = `${Math.round(target * 100)}%`; }

  function updateReadout() {
    let trapped = active === 1 && target > .4;
    $('statusDot').classList.toggle('trapped', trapped);
    $('statusValue').textContent = trapped ? 'TERSANGKUT' : 'BISA MENYUSUT';
    if (active === 1) $('statusDetail').textContent = trapped ? 'Loop merah · tak kontraktil' : 'Loop emas · kontraktil';
    else if (active === 4) { $('statusValue').textContent = target > .68 ? 'FLOW DILANJUTKAN' : 'LEHER MENYEMPIT'; $('statusDetail').textContent = 'Skema surgery · ilustratif'; }
    else if (active === 3) { $('statusValue').textContent = 'PROYEKSI 4D → 3D'; $('statusDetail').textContent = 'Serat lingkaran · ilustrasi'; }
    else if (active === 2) { $('statusValue').textContent = 'PERMUKAAN MERATA'; $('statusDetail').textContent = 'Ricci flow · intuisi visual'; }
    else $('statusDetail').textContent = 'Loop emas · kontraktil';
    const metric = active === 2 ? Math.round(100 * (1 - target * .9)) : active === 4 ? Math.round(100 - target * 62) : active === 3 ? Math.round(48 + target * 24) : active === 1 ? 36 : 12;
    $('metricLabel').textContent = active === 3 ? 'Irisan relatif' : active === 1 || active === 0 ? 'Loop relatif' : 'Kekasaran relatif';
    $('metricValue').textContent = `${metric}%`; $('metricBar').style.width = `${metric}%`;
  }
  function updatePlayback() { $('playLabel').textContent = playing ? 'Jeda animasi' : 'Putar animasi'; $('playButton').querySelector('.play-icon').textContent = playing ? 'Ⅱ' : '▶'; $('presenterPlay').textContent = playing ? 'Ⅱ' : '▶'; }
  function updatePresenter() { $('presenterIndex').textContent = `${String(active + 1).padStart(2, '0')} / 05`; $('presenterName').textContent = presets[active].title; $('presenterMessage').textContent = presets[active].message; }
  function togglePlay() { playing = !playing; updatePlayback(); }
  function nextPreset() { buildPreset((active + 1) % presets.length); }
  function resetPreset() { cameraYaw = cameraNowYaw = -.45; cameraPitch = cameraNowPitch = .18; cameraRadius = cameraNowRadius = initialCameraDistance(); buildPreset(0); }
  function togglePresenter() { presenter = !presenter; app.classList.toggle('presenter', presenter); $('presenterButton').innerHTML = `${presenter ? 'KELUAR PRESENTER' : 'MODE PRESENTER'} <kbd>P</kbd>`; }
  function openScience() { $('modalBackdrop').hidden = false; $('modalClose').focus(); }
  function closeScience() { $('modalBackdrop').hidden = true; }
  function toggleTimer() {
    timerOn = !timerOn; timerRemaining = 75; timerLast = performance.now();
    $('timerChip').classList.toggle('visible', timerOn); $('timerChip').classList.remove('urgent'); updateTimerText();
  }
  function updateTimerText() { const sec = Math.max(0, Math.ceil(timerRemaining)); $('timerValue').textContent = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`; $('timerChip').classList.toggle('urgent', sec <= 10); }
  function toggleFullscreen() { if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {}); else document.exitFullscreen?.(); }

  document.querySelectorAll('.preset-button').forEach((b) => b.addEventListener('click', () => buildPreset(Number(b.dataset.preset))));
  $('mainSlider').addEventListener('input', (e) => { setProgress(Number(e.target.value) / 100); applyVisuals(); });
  $('playButton').addEventListener('click', togglePlay); $('presenterPlay').addEventListener('click', togglePlay);
  $('repeatButton').addEventListener('click', () => { setProgress(0); playing = false; updatePlayback(); applyVisuals(); });
  $('presenterPrev').addEventListener('click', () => { setProgress(0); playing = false; updatePlayback(); applyVisuals(); });
  $('nextButton').addEventListener('click', nextPreset); $('presenterNext').addEventListener('click', nextPreset); $('panicButton').addEventListener('click', resetPreset);
  $('rotateMode').addEventListener('click', () => setMode(false)); $('loopMode').addEventListener('click', () => setMode(true));
  $('presenterButton').addEventListener('click', togglePresenter); $('scienceButton').addEventListener('click', openScience); $('errorScienceButton').addEventListener('click', openScience);
  $('modalClose').addEventListener('click', closeScience); $('modalBackdrop').addEventListener('click', (e) => { if (e.target === $('modalBackdrop')) closeScience(); });
  $('mobileSheetToggle').addEventListener('click', () => app.classList.toggle('mobile-collapsed'));
  function setMode(value) { loopMode = value; $('rotateMode').classList.toggle('active', !value); $('loopMode').classList.toggle('active', value); $('rotateMode').setAttribute('aria-pressed', String(!value)); $('loopMode').setAttribute('aria-pressed', String(value)); $('sceneHint').innerHTML = `<span class="hint-dot"></span> ${value ? 'GESER VERTIKAL UNTUK MENGUBAH LOOP' : 'SERET UNTUK MEMUTAR'}`; }

  canvas.addEventListener('pointerdown', (e) => { dragging = true; moved = false; pointerX = e.clientX; pointerY = e.clientY; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - pointerX, dy = e.clientY - pointerY; pointerX = e.clientX; pointerY = e.clientY;
    if (Math.abs(dx) + Math.abs(dy) > 2) moved = true;
    if (loopMode && (active === 0 || active === 1 || active === 2)) setProgress(target - dy * .0045);
    else { cameraYaw += dx * .006; cameraPitch = THREE.MathUtils.clamp(cameraPitch + dy * .004, -1.05, 1.05); }
  });
  canvas.addEventListener('pointerup', () => { dragging = false; });
  canvas.addEventListener('pointercancel', () => { dragging = false; });
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); cameraRadius = THREE.MathUtils.clamp(cameraRadius + e.deltaY * .004, 3.6, 10); }, { passive: false });
  canvas.addEventListener('click', () => { if (!moved) $('statusDetail').textContent = active === 1 ? 'Emas: kontraktil · merah: tersangkut' : 'Loop emas · kontraktil'; });
  window.addEventListener('keydown', (e) => {
    if (e.target.matches('input:not([type="range"]),textarea,select') && e.key !== 'Escape') return;
    if (e.key === 'Escape') { if (!$('modalBackdrop').hidden) closeScience(); else if (presenter) togglePresenter(); return; }
    const k = e.key.toLowerCase();
    if ('12345'.includes(k) && k.length === 1) buildPreset(Number(k) - 1);
    else if (k === 'n') nextPreset(); else if (k === ' ') { e.preventDefault(); togglePlay(); }
    else if (k === 'r') { setProgress(0); playing = false; updatePlayback(); applyVisuals(); }
    else if (k === 'p') togglePresenter(); else if (k === 'f') toggleFullscreen(); else if (k === 't') toggleTimer();
    else if (k === 's') openScience(); else if (k === '0') resetPreset();
  });
  window.addEventListener('resize', () => { if (!renderer) return; camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight, false); if (camera.aspect < 1.15) { cameraRadius = Math.max(cameraRadius, Math.min(8.2, 6.1 * (1 + (1.15 - camera.aspect) * .72))); } });

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(.05, (now - lastFrame) / 1000); lastFrame = now;
    frameCount++;
    if (now - fpsStamp >= 700) { fps = Math.round(frameCount * 1000 / (now - fpsStamp)); $('fpsValue').textContent = String(fps); frameCount = 0; fpsStamp = now;
      if (fps > 0 && fps < 38 && qualityScale > .7) { qualityScale = .68; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2) * qualityScale); renderer.setSize(innerWidth, innerHeight, false); }
    }
    if (playing) {
      target = Math.min(1, target + dt * (reducedMotion ? .045 : active === 4 ? .16 : .24));
      if (target >= 1) { playing = false; updatePlayback(); }
    }
    current += (target - current) * Math.min(1, dt * (reducedMotion ? 1.5 : 4.2));
    if (Math.abs(target - current) > .001) applyVisuals();
    if (active === 0 && root.getObjectByName('loop-point')) { const p = sphereLoopPoint(0, current); root.getObjectByName('loop-point').position.set(...p); root.getObjectByName('loop-point').scale.setScalar(.35 + (1 - current) * .65); }
    if (active === 4 && surface && surface.visible) { /* deformSurface is updated during eased progress */ }
    if (active === 3) root.rotation.y += (cameraYaw - root.rotation.y) * dt * 1.8;
    if (!dragging && !presenter && !reducedMotion && active !== 3) root.rotation.y += dt * .055;
    cameraNowYaw += (cameraYaw - cameraNowYaw) * Math.min(1, dt * 8); cameraNowPitch += (cameraPitch - cameraNowPitch) * Math.min(1, dt * 8); cameraNowRadius += (cameraRadius - cameraNowRadius) * Math.min(1, dt * 8);
    const cp = Math.cos(cameraNowPitch); camera.position.set(Math.sin(cameraNowYaw) * cameraNowRadius * cp, Math.sin(cameraNowPitch) * cameraNowRadius, Math.cos(cameraNowYaw) * cameraNowRadius * cp); camera.lookAt(0, 0, 0);
    if (starField) starField.rotation.y += dt * .002;
    if (timerOn) { timerRemaining = Math.max(0, timerRemaining - (now - timerLast) / 1000); timerLast = now; updateTimerText(); if (timerRemaining <= 0) timerOn = false; }
    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);
  // Initialize visible control state and keep the reduced-motion preference live.
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change', (e) => { reducedMotion = e.matches; if (reducedMotion) { playing = false; updatePlayback(); } });
})();
