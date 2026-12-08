/**
 * Sarnath & Emperor Ashoka — 9-Phase Procedural Three.js Architectural Tribute
 * Zero external 3D assets (.glb/.obj) or external audio files required.
 */

(function () {
  'use strict';

  /* 1. PHASE METADATA & HOTSPOT HISTORICAL DATA */
  const PHASES = [
    {
      title: 'Sacred Blueprint on the Architect\'s Desk',
      caption: 'Top-down view of the illuminated architectural scroll mapping Dhamek Stupa mandalas and Ashokan pillar proportions.',
      range: [0.0, 0.11],
      target: 0.04,
    },
    {
      title: '3D Wireframe Grid & Foundation Plinths',
      caption: 'Blueprint geometry lifts off the desk into glowing structural wireframes and stepped stone foundation plinths.',
      range: [0.11, 0.22],
      target: 0.165,
    },
    {
      title: 'Dhamek Stupa Base & Carved Stone Drum',
      caption: 'Cylindrical stone blocks assemble ring-by-ring with eight cardinal niches and Gupta geometric relief bands.',
      range: [0.22, 0.33],
      target: 0.275,
    },
    {
      title: 'Upper Hemispherical Brick Dome',
      caption: 'Terracotta brick courses rise into the iconic 43.6-meter cylindrical dome bathed in warm sandstone light.',
      range: [0.33, 0.44],
      target: 0.385,
    },
    {
      title: 'Ashoka Pillar & Four-Lion Capital',
      caption: 'Polished Chunar sandstone shaft rises beside the stupa, crowned by the fluted lotus bell, lions, and Dharmachakra.',
      range: [0.44, 0.55],
      target: 0.495,
    },
    {
      title: 'Monastic Courtyard, Vedika & Bodhi Grove',
      caption: 'Sacred circumambulation paths, stone vedika railings, cardinal toranas, Bodhi canopy, and Deer Park materialize.',
      range: [0.55, 0.66],
      target: 0.605,
    },
    {
      title: 'Golden Hour, Diyas & Incense Light',
      caption: 'Raking golden-hour sunlight sweeps across Sarnath as oil lamps ignite and luminous incense particles drift skyward.',
      range: [0.66, 0.77],
      target: 0.715,
    },
    {
      title: 'Monumental State & Interactive Hotspots',
      caption: 'Click any glowing monument pin on the 3D sanctuary to inspect its Mauryan and Gupta historical significance.',
      range: [0.77, 0.88],
      target: 0.825,
    },
    {
      title: '360° Sarnath Sanctuary Showcase',
      caption: 'Hold the orbit button or drag across the canvas to admire the completed cradle of Dhamma from every angle.',
      range: [0.88, 1.0],
      target: 0.95,
    },
  ];

  const HOTSPOTS = {
    dhamek: {
      era: 'c. 249 BCE – 500 CE · Core Sanctuary',
      title: 'Dhamek Stupa',
      desc: 'Marking the sacred site where the Buddha delivered his first sermon (Dhammacakkappavattana Sutta). Originally built in brick by Emperor Ashoka and enlarged with carved Gupta stone veneers rising 43.6 meters.',
      worldPos: [0, 6.2, 0],
    },
    pillar: {
      era: 'c. 250 BCE · Mauryan Empire',
      title: 'Ashoka Lion Capital Pillar',
      desc: 'Carved from mirror-polished Chunar sandstone and inscribed with Ashoka\'s Schism Edict. Its four back-to-back lions and 24-spoke Dharmachakra became the National Emblem of India on 26 January 1950.',
      worldPos: [4.9, 5.2, 2.9],
    },
    courtyard: {
      era: 'Mauryan – Kushana – Gupta Eras',
      title: 'Vedika Railings & Chaukhandi Heritage',
      desc: 'Stone railings (vedika), torana gateways, and brick monastic courtyards framed the circumambulation (pradakshina) path, linking Sarnath\'s stupas from Chaukhandi to Mulagandha Kuti Vihara.',
      worldPos: [-5.2, 1.4, 4.4],
    },
    deerpark: {
      era: '5th Century BCE · Isipatana',
      title: 'Deer Park (Isipatana) & Bodhi Grove',
      desc: 'Known in Pali as Migadaya ("Deer Park"), this peaceful grove sheltered gentle deer and hosted the founding of the Buddhist Sangha beneath shaded Bodhi canopies.',
      worldPos: [-4.6, 2.3, -4.1],
    },
  };

  /* 2. DOM REFERENCES & IMAGE FALLBACK HANDLING */
  const stageEl = document.getElementById('stage-3d');
  const webglContainer = document.getElementById('webgl-container');
  const webglFallback = document.getElementById('webgl-fallback');
  const progressBar = document.getElementById('scroll-progress-bar');
  const heroOverlay = document.getElementById('hero-overlay');
  const phaseBadge = document.getElementById('phase-badge');
  const phasePercent = document.getElementById('phase-percent');
  const phaseTitle = document.getElementById('phase-title');
  const phaseCaption = document.getElementById('phase-caption');
  const phasePills = Array.from(document.querySelectorAll('.phase-pill'));
  const hotspotsLayer = document.getElementById('hotspots-layer');
  const hotspotPins = Array.from(document.querySelectorAll('.hotspot-pin'));
  const hotspotCard = document.getElementById('hotspot-card');
  const hotspotEra = document.getElementById('hotspot-era');
  const hotspotTitle = document.getElementById('hotspot-title');
  const hotspotDesc = document.getElementById('hotspot-desc');
  const hotspotClose = document.getElementById('hotspot-close');
  const beginJourneyBtn = document.getElementById('begin-journey-btn');
  const holdAdvanceBtn = document.getElementById('hold-advance-btn');
  const holdBtnLabel = document.getElementById('hold-btn-label');
  const autoRotateBtn = document.getElementById('autorotate-btn');
  const resetCamBtn = document.getElementById('reset-cam-btn');
  const audioToggleBtn = document.getElementById('audio-toggle-btn');
  const audioIcon = document.getElementById('audio-icon');

  // Offline / broken image resilience for secondary Wikimedia photo & primary photo
  function setupImageFallbacks() {
    const stupaImg = document.getElementById('stupa-commons-img');
    if (stupaImg) {
      stupaImg.addEventListener('error', function () {
        const svgFallback =
          'data:image/svg+xml;charset=UTF-8,' +
          encodeURIComponent(
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">' +
              '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">' +
              '<stop offset="0%" stop-color="#1e293b"/><stop offset="100%" stop-color="#d4a353"/></linearGradient></defs>' +
              '<rect width="400" height="300" fill="url(#sky)"/>' +
              '<rect x="135" y="135" width="130" height="125" rx="6" fill="#c28e54"/>' +
              '<path d="M135 138 C135 65, 265 65, 265 138 Z" fill="#b45309"/>' +
              '<rect x="120" y="245" width="160" height="24" fill="#92400e"/>' +
              '<text x="200" y="290" fill="#fef3c7" font-family="Georgia, serif" font-size="14" text-anchor="middle">Dhamek Stupa · Sarnath</text>' +
              '</svg>'
          );
        if (stupaImg.src !== svgFallback) {
          stupaImg.src = svgFallback;
        }
      });
    }

    const primaryImg = document.getElementById('tribute-primary-img');
    if (primaryImg) {
      primaryImg.addEventListener('error', function () {
        primaryImg.alt = 'Lion Capital of Emperor Ashoka illustration';
      });
    }
  }
  setupImageFallbacks();

  /* 3. SYNTHESIZED WEB AUDIO API (TEMPLE SINGING-BOWL DRONE & PHASE CHIMES) */
  const soundEngine = {
    ctx: null,
    masterGain: null,
    enabled: false,
    oscillators: [],

    toggle() {
      if (!this.enabled) {
        this.start();
      } else {
        this.stop();
      }
      return this.enabled;
    },

    start() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      if (!this.ctx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.0001;
        this.masterGain.connect(this.ctx.destination);

        // Warm 136.1 Hz Om-harmonic drone + fifth + octave
        const freqs = [136.1, 204.15, 272.2];
        const gains = [0.06, 0.035, 0.02];

        freqs.forEach((f, idx) => {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = idx === 0 ? 'sine' : 'triangle';
          osc.frequency.value = f;
          g.gain.value = gains[idx];
          osc.connect(g);
          g.connect(this.masterGain);
          osc.start();
          this.oscillators.push(osc);
        });
      }

      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.55, now, 0.4);
      this.enabled = true;
      this.playChime(544.4);
    },

    stop() {
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(0.0001, now, 0.25);
      }
      this.enabled = false;
    },

    playChime(freq) {
      if (!this.enabled || !this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(0.08, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 1.65);
    },
  };

  audioToggleBtn.addEventListener('click', () => {
    const active = soundEngine.toggle();
    audioToggleBtn.setAttribute('aria-pressed', String(active));
    audioIcon.textContent = active ? '🔊' : '🔇';
    audioToggleBtn.querySelector('.btn-label').textContent = active ? 'Sound On' : 'Sound Off';
  });

  /* 4. GUARD FOR THREE.JS AVAILABILITY */
  if (typeof window.THREE === 'undefined') {
    webglFallback.hidden = false;
    return;
  }

  /* 5. PROCEDURAL CANVAS TEXTURES (NO EXTERNAL IMAGES NEEDED IN 3D) */
  function createWoodTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#4a2e1b';
    ctx.fillRect(0, 0, 512, 512);

    for (let y = 0; y < 512; y += 2) {
      const wave = Math.sin(y * 0.045) * 14 + Math.cos(y * 0.015) * 8;
      ctx.strokeStyle = y % 6 === 0 ? 'rgba(24, 12, 6, 0.28)' : 'rgba(130, 82, 46, 0.16)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(170, y + wave, 340, y - wave, 512, y);
      ctx.stroke();
    }

    // Plank seams
    ctx.strokeStyle = 'rgba(15, 8, 4, 0.45)';
    ctx.lineWidth = 2;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(0, i * 128);
      ctx.lineTo(512, i * 128);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
  }

  function createBlueprintTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');

    // Deep cyanotype-indigo parchment ground
    const grad = ctx.createRadialGradient(512, 512, 40, 512, 512, 560);
    grad.addColorStop(0, '#102d4c');
    grad.addColorStop(1, '#08182b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 1024);

    // Subtle technical grid
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.lineWidth = 1;
    for (let p = 0; p <= 1024; p += 32) {
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, 1024);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(1024, p);
      ctx.stroke();
    }

    // Outer double parchment border
    ctx.strokeStyle = 'rgba(212, 163, 83, 0.85)';
    ctx.lineWidth = 4;
    ctx.strokeRect(28, 28, 968, 968);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(42, 42, 940, 940);

    // Sacred Stupa Concentric Mandala Circles
    const cx = 512;
    const cy = 512;
    const radii = [70, 125, 185, 245, 315, 375];
    radii.forEach((r, idx) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = idx % 2 === 0 ? 'rgba(245, 196, 107, 0.8)' : 'rgba(56, 189, 248, 0.65)';
      ctx.lineWidth = idx === 2 ? 3 : 1.6;
      if (idx === 4) ctx.setLineDash([8, 6]);
      else ctx.setLineDash([]);
      ctx.stroke();
    });
    ctx.setLineDash([]);

    // 8 Cardinal & Intercardinal Axes + Vedika Gateways
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * 45, cy + Math.sin(ang) * 45);
      ctx.lineTo(cx + Math.cos(ang) * 400, cy + Math.sin(ang) * 400);
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(245, 196, 107, 0.55)' : 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    // Square Courtyard Blueprint Plan
    ctx.strokeStyle = 'rgba(245, 196, 107, 0.72)';
    ctx.lineWidth = 2.2;
    ctx.strokeRect(cx - 295, cy - 295, 590, 590);

    // Ashoka Pillar Footprint Callout (bottom-right quadrant)
    const px = 710;
    const py = 650;
    ctx.beginPath();
    ctx.arc(px, py, 38, 0, Math.PI * 2);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(px, py, 16, 0, Math.PI * 2);
    ctx.stroke();

    // 24-Spoke Dharmachakra Center Emblem
    for (let s = 0; s < 24; s++) {
      const a = (s * Math.PI * 2) / 24;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * 70, cy + Math.sin(a) * 70);
      ctx.strokeStyle = 'rgba(253, 230, 138, 0.65)';
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }

    // Technical Typography on Blueprint
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillText('SARNATH SANCTUARY — ISIPATANA MASTER PLAN', 66, 86);
    ctx.fillStyle = '#7dd3fc';
    ctx.font = '15px monospace';
    ctx.fillText('DHAMEK STUPA: Ø 28.3M · H 43.6M  |  ASHOKA PILLAR: CHUNAR SANDSTONE', 66, 114);
    ctx.fillText('PILLAR ELEVATION & LION CAPITAL', 605, 712);
    ctx.fillText('PRADAKSHINA PATHA (NORTH)', 388, 195);
    ctx.fillText('SCALE 1:250 · MAURYA–GUPTA TRADITION', 66, 956);

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;
    return tex;
  }

  function createSandstoneTexture(baseHex, veinHex, bands) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle stone grain speckles
    for (let i = 0; i < 3500; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const alpha = Math.random() * 0.18;
      ctx.fillStyle = i % 2 === 0 ? `rgba(255,245,220,${alpha})` : `rgba(60,35,15,${alpha})`;
      ctx.fillRect(x, y, 2, 2);
    }

    if (bands) {
      // Carved Gupta geometric band motif
      ctx.strokeStyle = veinHex;
      ctx.lineWidth = 3;
      for (let y = 64; y < 512; y += 128) {
        ctx.strokeRect(0, y, 512, 64);
        for (let x = 0; x < 512; x += 64) {
          ctx.beginPath();
          ctx.arc(x + 32, y + 32, 20, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + 64, y + 64);
          ctx.stroke();
        }
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 1);
    return tex;
  }

  function createBrickTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#9b4a26';
    ctx.fillRect(0, 0, 512, 512);

    const rows = 16;
    const cols = 8;
    const rowH = 512 / rows;
    const colW = 512 / cols;

    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (colW / 2);
      for (let c = -1; c <= cols; c++) {
        const shade = 135 + Math.floor(Math.random() * 40);
        const green = 62 + Math.floor(Math.random() * 24);
        const blue = 34 + Math.floor(Math.random() * 18);
        ctx.fillStyle = `rgb(${shade}, ${green}, ${blue})`;
        ctx.fillRect(c * colW + offset + 2, r * rowH + 2, colW - 4, rowH - 4);
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 2);
    return tex;
  }

  function createCourtyardTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#a89070';
    ctx.fillRect(0, 0, 512, 512);

    const step = 64;
    for (let y = 0; y < 512; y += step) {
      for (let x = 0; x < 512; x += step) {
        const delta = Math.floor(Math.random() * 22) - 11;
        ctx.fillStyle = `rgb(${176 + delta}, ${151 + delta}, ${116 + delta})`;
        ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 6);
    return tex;
  }

  function createGlowSprite() {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255, 240, 190, 1)');
    grad.addColorStop(0.35, 'rgba(245, 178, 70, 0.75)');
    grad.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(canvas);
  }

  /* 6. THREE.JS SCENE, RENDERER & LIGHTING SETUP */
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0c1528');
  scene.fog = new THREE.FogExp2('#0c1528', 0.012);

  const camera = new THREE.PerspectiveCamera(
    45,
    webglContainer.clientWidth / Math.max(1, webglContainer.clientHeight),
    0.1,
    180
  );

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  } catch (err) {
    webglFallback.hidden = false;
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(webglContainer.clientWidth, webglContainer.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  webglContainer.appendChild(renderer.domElement);

  // Lights
  const hemiLight = new THREE.HemisphereLight('#93c5fd', '#291d12', 0.75);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight('#fff1d6', 1.45);
  sunLight.position.set(14, 22, 12);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 65;
  sunLight.shadow.camera.left = -18;
  sunLight.shadow.camera.right = 18;
  sunLight.shadow.camera.top = 18;
  sunLight.shadow.camera.bottom = -18;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  const rimLight = new THREE.DirectionalLight('#38bdf8', 0.45);
  rimLight.position.set(-14, 10, -14);
  scene.add(rimLight);

  const monumentGlowLight = new THREE.PointLight('#fbbf24', 0, 26, 1.5);
  monumentGlowLight.position.set(0, 4.5, 0);
  scene.add(monumentGlowLight);

  /* 7. PROCEDURAL 3D ARCHITECTURAL ASSEMBLIES */
  const woodTex = createWoodTexture();
  const blueprintTex = createBlueprintTexture();
  const sandstoneTex = createSandstoneTexture('#d6b482', 'rgba(92, 56, 24, 0.55)', false);
  const reliefTex = createSandstoneTexture('#c99d66', 'rgba(84, 46, 18, 0.72)', true);
  const brickTex = createBrickTexture();
  const courtyardTex = createCourtyardTexture();
  const glowSprite = createGlowSprite();

  // --- Phase 1: Wooden Desk & Blueprint Scroll ---
  const deskGroup = new THREE.Group();
  scene.add(deskGroup);

  const deskMat = new THREE.MeshStandardMaterial({
    map: woodTex,
    roughness: 0.65,
    metalness: 0.08,
    transparent: true,
    opacity: 1,
  });
  const deskMesh = new THREE.Mesh(new THREE.BoxGeometry(26, 0.6, 20), deskMat);
  deskMesh.position.y = -0.35;
  deskMesh.receiveShadow = true;
  deskGroup.add(deskMesh);

  // Brass desk trim & drafting compass prop
  const brassMat = new THREE.MeshStandardMaterial({
    color: '#d4a353',
    roughness: 0.28,
    metalness: 0.85,
    transparent: true,
    opacity: 1,
  });
  const compassRing = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.06, 10, 32), brassMat);
  compassRing.rotation.x = Math.PI / 2;
  compassRing.position.set(-7.2, 0.06, 5.2);
  deskGroup.add(compassRing);

  const rulerProp = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.08, 0.45), brassMat);
  rulerProp.position.set(6.8, 0.04, 5.6);
  rulerProp.rotation.y = -0.22;
  deskGroup.add(rulerProp);

  // Illuminated Blueprint Scroll Plane
  const blueprintMat = new THREE.MeshStandardMaterial({
    map: blueprintTex,
    emissive: new THREE.Color('#0c4a6e'),
    emissiveIntensity: 0.32,
    roughness: 0.55,
    transparent: true,
    opacity: 1,
  });
  const blueprintPlane = new THREE.Mesh(new THREE.PlaneGeometry(13.2, 13.2), blueprintMat);
  blueprintPlane.rotation.x = -Math.PI / 2;
  blueprintPlane.position.y = 0.015;
  blueprintPlane.receiveShadow = true;
  deskGroup.add(blueprintPlane);

  // Scroll wooden dowels at left/right edges
  const scrollRollGeo = new THREE.CylinderGeometry(0.18, 0.18, 13.8, 16);
  const scrollLeft = new THREE.Mesh(scrollRollGeo, brassMat);
  scrollLeft.rotation.x = Math.PI / 2;
  scrollLeft.position.set(-6.7, 0.16, 0);
  deskGroup.add(scrollLeft);

  const scrollRight = new THREE.Mesh(scrollRollGeo, brassMat);
  scrollRight.rotation.x = Math.PI / 2;
  scrollRight.position.set(6.7, 0.16, 0);
  deskGroup.add(scrollRight);

  // --- Phase 2: Glowing 3D Wireframe Grid & Foundation Plinths ---
  const wireframeGroup = new THREE.Group();
  scene.add(wireframeGroup);

  const wireMat = new THREE.LineBasicMaterial({
    color: '#38bdf8',
    transparent: true,
    opacity: 0,
  });

  // Concentric glowing wireframe rings + cylinder guides
  [3.6, 3.0, 2.3].forEach((r, idx) => {
    const cylGeo = new THREE.CylinderGeometry(r, r, 1.5 + idx * 1.4, 24, 2, true);
    const edges = new THREE.EdgesGeometry(cylGeo);
    const wire = new THREE.LineSegments(edges, wireMat);
    wire.position.y = (1.5 + idx * 1.4) / 2;
    wireframeGroup.add(wire);
  });

  // Foundation Plinths
  const foundationGroup = new THREE.Group();
  scene.add(foundationGroup);

  const plinthMat = new THREE.MeshStandardMaterial({
    map: sandstoneTex,
    roughness: 0.78,
    metalness: 0.05,
  });

  const plinthBase = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.48, 8.6), plinthMat);
  plinthBase.position.y = 0.24;
  plinthBase.castShadow = true;
  plinthBase.receiveShadow = true;
  foundationGroup.add(plinthBase);

  const plinthRing = new THREE.Mesh(new THREE.CylinderGeometry(3.75, 3.95, 0.55, 40), plinthMat);
  plinthRing.position.y = 0.75;
  plinthRing.castShadow = true;
  plinthRing.receiveShadow = true;
  foundationGroup.add(plinthRing);

  // --- Phase 3: Dhamek Stupa Lower Drum & Block-by-Block Relief Bands ---
  const drumGroup = new THREE.Group();
  scene.add(drumGroup);

  const drumMat = new THREE.MeshStandardMaterial({
    map: reliefTex,
    roughness: 0.72,
    metalness: 0.06,
  });

  // 8-segmented lower carved stone blocks + central core
  const drumCore = new THREE.Mesh(new THREE.CylinderGeometry(3.15, 3.35, 2.4, 36), drumMat);
  drumCore.position.y = 2.2;
  drumCore.castShadow = true;
  drumCore.receiveShadow = true;
  drumGroup.add(drumCore);

  const drumBlocks = [];
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4;
    const blockGroup = new THREE.Group();
    const block = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.15, 0.55), drumMat);
    block.castShadow = true;
    block.receiveShadow = true;
    blockGroup.add(block);

    // Carved arched niche recess accent
    const niche = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 1.15, 0.14),
      new THREE.MeshStandardMaterial({ color: '#784821', roughness: 0.85 })
    );
    niche.position.z = 0.24;
    blockGroup.add(niche);

    blockGroup.position.set(Math.sin(ang) * 3.12, 2.15, Math.cos(ang) * 3.12);
    blockGroup.rotation.y = ang;
    drumGroup.add(blockGroup);
    drumBlocks.push(blockGroup);
  }

  // Carved Stone Cornice Molding
  const cornice = new THREE.Mesh(new THREE.TorusGeometry(3.22, 0.16, 12, 48), drumMat);
  cornice.rotation.x = Math.PI / 2;
  cornice.position.y = 3.42;
  drumGroup.add(cornice);

  // --- Phase 4: Upper Hemispherical Brick Dome of Dhamek Stupa ---
  const domeGroup = new THREE.Group();
  scene.add(domeGroup);

  const brickMat = new THREE.MeshStandardMaterial({
    map: brickTex,
    roughness: 0.8,
    metalness: 0.04,
  });

  const upperCylinder = new THREE.Mesh(new THREE.CylinderGeometry(2.75, 2.95, 2.75, 40), brickMat);
  upperCylinder.position.y = 4.78;
  upperCylinder.castShadow = true;
  upperCylinder.receiveShadow = true;
  domeGroup.add(upperCylinder);

  const upperDome = new THREE.Mesh(
    new THREE.SphereGeometry(2.75, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.5),
    brickMat
  );
  upperDome.position.y = 6.12;
  upperDome.castShadow = true;
  upperDome.receiveShadow = true;
  domeGroup.add(upperDome);

  // Subtle crowning Harmika plinth at summit
  const harmika = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.35, 0.95), drumMat);
  harmika.position.y = 8.85;
  harmika.castShadow = true;
  domeGroup.add(harmika);

  // --- Phase 5: Ashoka Pillar & Four-Lion Capital ---
  const pillarGroup = new THREE.Group();
  pillarGroup.position.set(4.9, 0, 2.9);
  scene.add(pillarGroup);

  const chunarMat = new THREE.MeshStandardMaterial({
    color: '#d9b584',
    map: sandstoneTex,
    roughness: 0.24, // Mirror-polished Mauryan sandstone sheen
    metalness: 0.14,
  });

  const goldAccentMat = new THREE.MeshStandardMaterial({
    color: '#e6b85c',
    roughness: 0.3,
    metalness: 0.72,
  });

  // Stepped pillar pedestal
  const pillarBase = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.98, 0.45, 24), plinthMat);
  pillarBase.position.y = 0.22;
  pillarBase.castShadow = true;
  pillarGroup.add(pillarBase);

  // Tapered monolithic shaft
  const pillarShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.46, 4.1, 28), chunarMat);
  pillarShaft.position.y = 2.5;
  pillarShaft.castShadow = true;
  pillarGroup.add(pillarShaft);

  // Fluted Bell Lotus Capital (LatheGeometry)
  const bellPoints = [
    new THREE.Vector2(0.34, 0),
    new THREE.Vector2(0.56, 0.12),
    new THREE.Vector2(0.62, 0.34),
    new THREE.Vector2(0.42, 0.56),
    new THREE.Vector2(0.36, 0.65),
  ];
  const bellCapital = new THREE.Mesh(new THREE.LatheGeometry(bellPoints, 24), chunarMat);
  bellCapital.position.y = 4.52;
  bellCapital.castShadow = true;
  pillarGroup.add(bellCapital);

  // Circular Abacus Drum
  const abacus = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.28, 28), goldAccentMat);
  abacus.position.y = 5.26;
  abacus.castShadow = true;
  pillarGroup.add(abacus);

  // 4 Stylized Lion Capital Silhouettes facing Cardinal Directions
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const lion = new THREE.Group();
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.48, 12), goldAccentMat);
    torso.position.y = 0.24;
    const mane = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), goldAccentMat);
    mane.position.set(0, 0.52, 0.04);
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.16), goldAccentMat);
    snout.position.set(0, 0.5, 0.17);
    lion.add(torso, mane, snout);
    lion.position.set(Math.sin(a) * 0.22, 5.4, Math.cos(a) * 0.22);
    lion.rotation.y = a;
    pillarGroup.add(lion);
  }

  // Crowning 24-Spoke Dharmachakra Halo
  const chakraGroup = new THREE.Group();
  chakraGroup.position.set(0, 6.28, 0);
  const chakraRim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 10, 32), goldAccentMat);
  chakraGroup.add(chakraRim);
  for (let s = 0; s < 12; s++) {
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.82, 6), goldAccentMat);
    spoke.rotation.z = (s * Math.PI) / 12;
    chakraGroup.add(spoke);
  }
  pillarGroup.add(chakraGroup);

  // --- Phase 6: Monastic Courtyard, Vedika Railings, Pathways & Bodhi Tree ---
  const courtyardGroup = new THREE.Group();
  scene.add(courtyardGroup);

  const groundPlane = new THREE.Mesh(
    new THREE.CircleGeometry(10.5, 56),
    new THREE.MeshStandardMaterial({ map: courtyardTex, roughness: 0.88 })
  );
  groundPlane.rotation.x = -Math.PI / 2;
  groundPlane.position.y = 0.025;
  groundPlane.receiveShadow = true;
  courtyardGroup.add(groundPlane);

  // Perimeter Stone Vedika Railings with 4 Cardinal Openings
  const vedikaRadius = 7.4;
  const railingMat = new THREE.MeshStandardMaterial({ map: sandstoneTex, roughness: 0.78 });
  for (let i = 0; i < 36; i++) {
    const ang = (i * Math.PI * 2) / 36;
    // Leave openings at N, S, E, W gateways
    const modQuarter = ((ang % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2);
    if (modQuarter < 0.18 || modQuarter > Math.PI / 2 - 0.18) continue;

    const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.95, 0.18), railingMat);
    post.position.set(Math.cos(ang) * vedikaRadius, 0.48, Math.sin(ang) * vedikaRadius);
    post.rotation.y = -ang;
    post.castShadow = true;
    courtyardGroup.add(post);
  }

  // 4 Cardinal Torana Archways
  for (let g = 0; g < 4; g++) {
    const ang = (g * Math.PI) / 2;
    const torana = new THREE.Group();
    const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.2, 0.24), railingMat);
    p1.position.set(-0.75, 1.1, 0);
    const p2 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.2, 0.24), railingMat);
    p2.position.set(0.75, 1.1, 0);
    const beam = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.22, 0.28), railingMat);
    beam.position.set(0, 2.15, 0);
    torana.add(p1, p2, beam);
    torana.position.set(Math.sin(ang) * vedikaRadius, 0, Math.cos(ang) * vedikaRadius);
    torana.rotation.y = ang;
    courtyardGroup.add(torana);
  }

  // Sacred Bodhi Tree Canopy (Back-Left of Courtyard)
  const bodhiTree = new THREE.Group();
  bodhiTree.position.set(-4.8, 0, -4.4);
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#5c4033', roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: '#2f6b3c', roughness: 0.78 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.42, 2.6, 10), trunkMat);
  trunk.position.y = 1.3;
  trunk.castShadow = true;
  bodhiTree.add(trunk);

  const foliageOffsets = [
    [0, 3.1, 0, 1.45],
    [-0.95, 2.75, 0.55, 1.05],
    [0.95, 2.8, -0.5, 1.1],
    [0.2, 3.55, 0.6, 1.0],
    [-0.4, 3.45, -0.7, 0.95],
  ];
  foliageOffsets.forEach(([x, y, z, r]) => {
    const canopy = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), leafMat);
    canopy.position.set(x, y, z);
    canopy.castShadow = true;
    bodhiTree.add(canopy);
  });
  courtyardGroup.add(bodhiTree);

  // Stylized Deer Silhouettes (Isipatana / Deer Park)
  function createDeer(x, z, rotY) {
    const deer = new THREE.Group();
    const deerMat = new THREE.MeshStandardMaterial({ color: '#b47b44', roughness: 0.75 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.62), deerMat);
    body.position.y = 0.42;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.34, 8), deerMat);
    neck.position.set(0, 0.64, 0.24);
    neck.rotation.x = 0.25;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.22), deerMat);
    head.position.set(0, 0.8, 0.34);
    deer.add(body, neck, head);
    for (const lx of [-0.1, 0.1]) {
      for (const lz of [-0.22, 0.22]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.025, 0.4, 6), deerMat);
        leg.position.set(lx, 0.2, lz);
        deer.add(leg);
      }
    }
    deer.position.set(x, 0.02, z);
    deer.rotation.y = rotY;
    return deer;
  }
  courtyardGroup.add(createDeer(-3.5, -2.5, 0.8), createDeer(-5.9, -2.1, -0.5));

  // --- Phase 7: Oil Lamps (Diyas) & Floating Golden Incense Particles ---
  const diyasGroup = new THREE.Group();
  scene.add(diyasGroup);
  const diyaFlames = [];
  const diyaMat = new THREE.MeshStandardMaterial({ color: '#9a3412', roughness: 0.7 });
  const flameMat = new THREE.MeshBasicMaterial({ color: '#fde047', transparent: true, opacity: 0 });

  for (let d = 0; d < 12; d++) {
    const a = (d * Math.PI * 2) / 12;
    const r = 4.65;
    const lamp = new THREE.Group();
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.1, 0.1, 12), diyaMat);
    bowl.position.y = 0.06;
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 8), flameMat);
    flame.position.y = 0.2;
    lamp.add(bowl, flame);
    lamp.position.set(Math.cos(a) * r, 0.02, Math.sin(a) * r);
    diyasGroup.add(lamp);
    diyaFlames.push(flame);
  }

  // Floating Golden Dust / Incense Light Particles
  const particleCount = 220;
  const particlePositions = new Float32Array(particleCount * 3);
  const particleSpeeds = new Float32Array(particleCount);
  for (let i = 0; i < particleCount; i++) {
    const r = 1.5 + Math.random() * 8.5;
    const a = Math.random() * Math.PI * 2;
    particlePositions[i * 3] = Math.cos(a) * r;
    particlePositions[i * 3 + 1] = 0.4 + Math.random() * 9.5;
    particlePositions[i * 3 + 2] = Math.sin(a) * r;
    particleSpeeds[i] = 0.35 + Math.random() * 0.75;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  const particleMat = new THREE.PointsMaterial({
    map: glowSprite,
    size: 0.34,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  /* 8. STATE MACHINE & SMOOTH INTERPOLATION HELPERS */
  let targetProgress = 0;
  let currentProgress = 0;
  let currentPhaseIndex = 0;
  let manualOrbitOffset = 0;
  let isAutoRotating = false;
  let isHoldingAdvance = false;
  let isPointerDragging = false;
  let lastPointerX = 0;
  let selectedHotspotKey = null;

  function clamp01(val) {
    return Math.max(0, Math.min(1, val));
  }

  function smoothStep(edge0, edge1, x) {
    const t = clamp01((x - edge0) / (edge1 - edge0));
    return t * t * (3 - 2 * t);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function computeScrollProgress() {
    const rect = stageEl.getBoundingClientRect();
    const scrollable = stageEl.offsetHeight - window.innerHeight;
    if (scrollable <= 0) return 0;
    return clamp01(-rect.top / scrollable);
  }

  function scrollToProgress(p) {
    const scrollable = stageEl.offsetHeight - window.innerHeight;
    const targetY = stageEl.offsetTop + clamp01(p) * scrollable;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  }

  window.addEventListener(
    'scroll',
    () => {
      targetProgress = computeScrollProgress();
      if (progressBar) {
        progressBar.style.width = `${Math.round(targetProgress * 100)}%`;
      }
    },
    { passive: true }
  );

  // Phase indicator pill clicks
  phasePills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const idx = Number(pill.dataset.phase);
      if (!Number.isNaN(idx) && PHASES[idx]) {
        scrollToProgress(PHASES[idx].target);
      }
    });
  });

  beginJourneyBtn.addEventListener('click', () => {
    scrollToProgress(PHASES[1].target);
  });

  // Hold-to-Advance / Hold-to-Orbit Button (mouse + touch)
  function startHold(e) {
    e.preventDefault();
    isHoldingAdvance = true;
    holdAdvanceBtn.classList.add('is-holding');
  }
  function stopHold() {
    isHoldingAdvance = false;
    holdAdvanceBtn.classList.remove('is-holding');
  }
  holdAdvanceBtn.addEventListener('mousedown', startHold);
  holdAdvanceBtn.addEventListener('touchstart', startHold, { passive: false });
  window.addEventListener('mouseup', stopHold);
  window.addEventListener('touchend', stopHold);
  window.addEventListener('touchcancel', stopHold);

  // Auto-Rotate Toggle
  autoRotateBtn.addEventListener('click', () => {
    isAutoRotating = !isAutoRotating;
    autoRotateBtn.setAttribute('aria-pressed', String(isAutoRotating));
  });

  // Reset View
  resetCamBtn.addEventListener('click', () => {
    manualOrbitOffset = 0;
    isAutoRotating = false;
    autoRotateBtn.setAttribute('aria-pressed', 'false');
    closeHotspotCard();
    if (currentProgress > 0.92) {
      scrollToProgress(0.84);
    }
  });

  // Drag on Canvas to Orbit Horizontally
  webglContainer.addEventListener('pointerdown', (e) => {
    isPointerDragging = true;
    lastPointerX = e.clientX;
  });
  window.addEventListener('pointermove', (e) => {
    if (!isPointerDragging) return;
    const dx = e.clientX - lastPointerX;
    lastPointerX = e.clientX;
    manualOrbitOffset -= dx * 0.006;
  });
  window.addEventListener('pointerup', () => {
    isPointerDragging = false;
  });

  // Hotspots Click Logic
  function openHotspotCard(key) {
    const info = HOTSPOTS[key];
    if (!info) return;
    selectedHotspotKey = key;
    hotspotEra.textContent = info.era;
    hotspotTitle.textContent = info.title;
    hotspotDesc.textContent = info.desc;
    hotspotCard.hidden = false;
    hotspotPins.forEach((pin) => {
      pin.classList.toggle('selected', pin.dataset.hotspot === key);
    });
  }

  function closeHotspotCard() {
    selectedHotspotKey = null;
    hotspotCard.hidden = true;
    hotspotPins.forEach((pin) => pin.classList.remove('selected'));
  }

  hotspotPins.forEach((pin) => {
    pin.addEventListener('click', (e) => {
      e.stopPropagation();
      const key = pin.dataset.hotspot;
      if (selectedHotspotKey === key) {
        closeHotspotCard();
      } else {
        openHotspotCard(key);
      }
    });
  });

  hotspotClose.addEventListener('click', closeHotspotCard);

  /* 9. RESIZE HANDLER */
  function handleResize() {
    const w = webglContainer.clientWidth;
    const h = Math.max(1, webglContainer.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', handleResize);

  /* 10. MAIN ANIMATION LOOP (SINGLE CONTINUOUS CAMERA + 9 ASSEMBLY PHASES) */
  const clock = new THREE.Clock();
  const tempProj = new THREE.Vector3();
  const lookTarget = new THREE.Vector3();

  function updateUIForProgress(p) {
    const pct = Math.round(p * 100);
    phasePercent.textContent = `${pct}%`;

    // Fade Hero Overlay once user starts assembling
    heroOverlay.classList.toggle('is-hidden', p > 0.075);

    // Determine active phase (0..8)
    let activeIdx = 0;
    for (let i = 0; i < PHASES.length; i++) {
      if (p >= PHASES[i].range[0]) {
        activeIdx = i;
      }
    }

    if (activeIdx !== currentPhaseIndex) {
      currentPhaseIndex = activeIdx;
      const chimeFreqs = [392.0, 440.0, 493.88, 523.25, 587.33, 659.25, 698.46, 783.99, 880.0];
      soundEngine.playChime(chimeFreqs[activeIdx] || 523.25);
    }

    const meta = PHASES[activeIdx];
    phaseBadge.textContent = `Phase ${activeIdx + 1} / 9`;
    phaseTitle.textContent = meta.title;
    phaseCaption.textContent = meta.caption;

    phasePills.forEach((pill, i) => {
      pill.classList.toggle('active', i === activeIdx);
    });

    holdBtnLabel.textContent = p >= 0.88 ? 'Hold to Accelerate Orbit' : 'Hold to Orbit / Advance';
  }

  function updateHotspotsVisibility(p) {
    const showHotspots = p >= 0.74;
    hotspotsLayer.classList.toggle('visible', showHotspots);

    if (!showHotspots) {
      if (!hotspotCard.hidden) closeHotspotCard();
      return;
    }

    const w = webglContainer.clientWidth;
    const h = webglContainer.clientHeight;

    hotspotPins.forEach((pin) => {
      const data = HOTSPOTS[pin.dataset.hotspot];
      if (!data) return;

      tempProj.set(data.worldPos[0], data.worldPos[1], data.worldPos[2]).project(camera);
      const isBehind = tempProj.z > 1;
      const x = (tempProj.x * 0.5 + 0.5) * w;
      const y = (-tempProj.y * 0.5 + 0.5) * h;

      pin.style.left = `${x}px`;
      pin.style.top = `${y}px`;
      pin.style.opacity = isBehind ? '0' : '1';
    });
  }

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.getElapsedTime();

    // Hold button: advance scroll during Phases 1-8, accelerate 360° orbit in Phase 9
    if (isHoldingAdvance) {
      if (targetProgress < 0.94) {
        const scrollable = stageEl.offsetHeight - window.innerHeight;
        window.scrollBy(0, scrollable * dt * 0.14);
      } else {
        manualOrbitOffset += dt * 1.15;
      }
    }

    if (isAutoRotating) {
      manualOrbitOffset += dt * 0.38;
    }

    // Smooth damped progress
    currentProgress = lerp(currentProgress, targetProgress, 0.085);
    const p = currentProgress;

    // --- Phase 1 & Fade Out of Desk in Phase 9 ---
    const deskFade = 1 - smoothStep(0.84, 0.96, p);
    deskGroup.visible = deskFade > 0.01;
    deskMat.opacity = deskFade;
    blueprintMat.opacity = deskFade;
    brassMat.opacity = deskFade;
    blueprintMat.emissiveIntensity = 0.28 + Math.sin(elapsed * 1.8) * 0.08;

    // --- Phase 2: 3D Wireframe & Foundation Plinths (11%-22%) ---
    const tWire = smoothStep(0.09, 0.2, p) * (1 - smoothStep(0.32, 0.48, p));
    wireMat.opacity = tWire * 0.72;
    wireframeGroup.scale.y = Math.max(0.001, smoothStep(0.09, 0.22, p));

    const tFound = smoothStep(0.11, 0.22, p);
    foundationGroup.visible = tFound > 0.005;
    foundationGroup.scale.set(1, Math.max(0.001, tFound), 1);
    foundationGroup.position.y = lerp(-0.6, 0, tFound);

    // --- Phase 3: Dhamek Stupa Lower Drum & Relief Blocks (22%-33%) ---
    const tDrum = smoothStep(0.22, 0.33, p);
    drumGroup.visible = tDrum > 0.005;
    drumCore.scale.y = Math.max(0.001, tDrum);
    drumCore.position.y = 1.0 + 1.2 * tDrum;
    cornice.scale.setScalar(tDrum);

    drumBlocks.forEach((blk, idx) => {
      const localT = smoothStep(0.22 + idx * 0.01, 0.28 + idx * 0.008, p);
      blk.scale.setScalar(Math.max(0.001, localT));
      blk.position.y = lerp(4.2, 2.15, localT);
    });

    // --- Phase 4: Upper Brick Dome (33%-44%) ---
    const tDome = smoothStep(0.33, 0.44, p);
    domeGroup.visible = tDome > 0.005;
    domeGroup.scale.set(1, Math.max(0.001, tDome), 1);
    domeGroup.position.y = lerp(2.5, 0, tDome);

    // --- Phase 5: Ashoka Pillar & Lion Capital (44%-55%) ---
    const tPillar = smoothStep(0.44, 0.55, p);
    pillarGroup.visible = tPillar > 0.005;
    pillarGroup.scale.set(1, Math.max(0.001, tPillar), 1);
    pillarGroup.position.y = lerp(-1.5, 0, tPillar);
    chakraGroup.rotation.y = elapsed * 0.55;

    // --- Phase 6: Monastic Courtyard, Vedika & Bodhi Tree (55%-66%) ---
    const tCourt = smoothStep(0.55, 0.66, p);
    courtyardGroup.visible = tCourt > 0.005;
    courtyardGroup.scale.set(tCourt, Math.max(0.001, tCourt), tCourt);

    // --- Phase 7: Golden Hour Lighting, Diyas & Floating Incense Particles (66%-77%) ---
    const tGolden = smoothStep(0.66, 0.77, p);
    sunLight.color.setRGB(
      lerp(1.0, 1.0, tGolden),
      lerp(0.95, 0.76, tGolden),
      lerp(0.84, 0.44, tGolden)
    );
    sunLight.intensity = lerp(1.35, 2.15, tGolden);
    sunLight.position.set(
      lerp(14, 22, tGolden),
      lerp(22, 11, tGolden),
      lerp(12, 10, tGolden)
    );
    hemiLight.intensity = lerp(0.75, 0.95, tGolden);
    monumentGlowLight.intensity = tGolden * (1.2 + Math.sin(elapsed * 4.2) * 0.2);

    // Warm horizon tint in late phases
    const skyR = lerp(0.047, 0.14, tGolden);
    const skyG = lerp(0.082, 0.095, tGolden);
    const skyB = lerp(0.157, 0.145, tGolden);
    scene.background.setRGB(skyR, skyG, skyB);
    scene.fog.color.setRGB(skyR, skyG, skyB);

    diyasGroup.visible = tGolden > 0.02;
    flameMat.opacity = tGolden;
    diyaFlames.forEach((fl, idx) => {
      const flicker = 0.85 + Math.sin(elapsed * 9 + idx * 1.3) * 0.2;
      fl.scale.set(1, flicker * tGolden, 1);
    });

    particleMat.opacity = tGolden * 0.85;
    if (tGolden > 0.01) {
      const posArr = particleGeo.attributes.position.array;
      for (let i = 0; i < particleCount; i++) {
        posArr[i * 3 + 1] += dt * particleSpeeds[i];
        if (posArr[i * 3 + 1] > 10.2) {
          posArr[i * 3 + 1] = 0.4;
        }
      }
      particleGeo.attributes.position.needsUpdate = true;
    }

    // --- Continuous Single-Camera 360° Orbital Path ---
    const azimuth = p * Math.PI * 2 + manualOrbitOffset;
    const polar = lerp(0.06, 1.15, smoothStep(0.0, 0.42, p)); // Top-down -> 3/4 monumental elevation
    const baseRadius = lerp(15.2, 17.8, smoothStep(0.0, 0.75, p));
    const finalRadius = lerp(baseRadius, 21.8, smoothStep(0.88, 1.0, p));

    camera.position.x = Math.sin(polar) * Math.sin(azimuth) * finalRadius;
    camera.position.y = Math.cos(polar) * finalRadius + lerp(0.5, 2.2, smoothStep(0.2, 0.9, p));
    camera.position.z = Math.sin(polar) * Math.cos(azimuth) * finalRadius;

    lookTarget.set(0, lerp(0.1, 3.3, smoothStep(0.1, 0.65, p)), 0);
    camera.lookAt(lookTarget);

    updateUIForProgress(p);
    updateHotspotsVisibility(p);

    renderer.render(scene, camera);
  }

  updateUIForProgress(0);
  animate();
})();
