/**
 * ════════════════════════════════════════════════════
 *  SAMUEL OLADIPUPO · PREMIUM 3D PORTFOLIO
 *  script.js — Full 3D Scene Engine + Interactions
 *
 *  Architecture:
 *   1. Loader
 *   2. Custom Cursor
 *   3. Three.js World (persistent scene, camera rig)
 *      a. Lighting System
 *      b. Particle Field
 *      c. DNA / Helix Structure (centerpiece)
 *      d. Floating Geometric Objects
 *      e. Grid Plane (depth reference)
 *      f. Scroll-driven camera animation
 *   4. Navigation & Scrollspy
 *   5. GSAP Scroll-triggered Reveals
 *   6. Skill Bars
 *   7. Counter Animations
 *   8. Skills Orbs (data-driven)
 *   9. Project Filters & Toggle
 *  10. Glass Card 3D Tilt
 *  11. Hamburger menu
 * ════════════════════════════════════════════════════
 */

'use strict';

// ─────────────────────────────────────────────────
//  UTILITIES
// ─────────────────────────────────────────────────
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// ─────────────────────────────────────────────────
//  1. LOADER
// ─────────────────────────────────────────────────
(function initLoader() {
  const loader = document.getElementById('loader');
  const bar    = document.getElementById('loaderBar');
  const label  = document.getElementById('loaderLabel');

  const msgs = [
    'Initialising 3D Scene',
    'Loading Geometry',
    'Compiling Shaders',
    'Calibrating Camera',
    'Almost Ready'
  ];

  let progress = 0;
  let msgIdx   = 0;

  const tick = setInterval(() => {
    progress += Math.random() * 22 + 8;
    if (progress > 100) progress = 100;
    bar.style.width = progress + '%';

    const newIdx = Math.min(Math.floor(progress / 25), msgs.length - 1);
    if (newIdx !== msgIdx) {
      msgIdx = newIdx;
      label.innerHTML = msgs[msgIdx] + '<span class="ellipsis">...</span>';
    }

    if (progress >= 100) {
      clearInterval(tick);
      setTimeout(() => {
        loader.classList.add('hidden');
        // Trigger hero entrance after loader
        startHeroEntrance();
        animateCounters();
      }, 500);
    }
  }, 120);
})();

// ─────────────────────────────────────────────────
//  HERO ENTRANCE (CSS + JS)
// ─────────────────────────────────────────────────
function startHeroEntrance() {
  const targets = [
    '#heroContent .hero-eyebrow',
    '#heroContent .hero-name-first',
    '#heroContent .hero-name-last',
    '#heroContent .hero-roles',
    '#heroContent .hero-tagline',
    '#heroContent .hero-actions',
    '#heroContent .hero-metrics',
    '.hero-scroll-hint',
  ];
  // If GSAP available, use it; otherwise fall back to class toggle
  if (window.gsap) {
    gsap.fromTo(targets, {
      opacity: 0, y: 40,
    }, {
      opacity: 1, y: 0,
      duration: 0.9,
      ease: 'power3.out',
      stagger: 0.1,
    });
  } else {
    targets.forEach((sel, i) => {
      const el = document.querySelector(sel);
      if (!el) return;
      el.style.transition = `opacity 0.7s ${i * 0.08}s, transform 0.7s ${i * 0.08}s`;
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
  }
}

// Pre-hide hero items before entrance
document.querySelectorAll([
  '#heroContent .hero-eyebrow',
  '#heroContent .hero-name-first',
  '#heroContent .hero-name-last',
  '#heroContent .hero-roles',
  '#heroContent .hero-tagline',
  '#heroContent .hero-actions',
  '#heroContent .hero-metrics',
  '.hero-scroll-hint',
].join(',')).forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(40px)';
});


// ─────────────────────────────────────────────────
//  2. CUSTOM CURSOR
// ─────────────────────────────────────────────────
(function initCursor() {
  const dot  = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  if (!dot || !ring) return;

  // Real mouse position
  let mx = -100, my = -100;
  // Lagged ring position
  let rx = -100, ry = -100;

  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
    // Dot follows instantly
    dot.style.left = mx + 'px';
    dot.style.top  = my + 'px';
  });

  // Ring trails with lerp
  (function animateRing() {
    rx = lerp(rx, mx, 0.1);
    ry = lerp(ry, my, 0.1);
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    requestAnimationFrame(animateRing);
  })();

  // Hover expansion
  document.querySelectorAll('a, button, .skill-orb, .project-card').forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
  });
})();


// ─────────────────────────────────────────────────
//  3. THREE.JS WORLD ENGINE
// ─────────────────────────────────────────────────
(function initWorld() {
  if (typeof THREE === 'undefined') {
    console.warn('Three.js not loaded');
    return;
  }

  const canvas = document.getElementById('worldCanvas');

  // ── Renderer ──────────────────────────────────
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x000000, 0); // transparent background

  // ── Scene & Camera ────────────────────────────
  const scene  = new THREE.Scene();

  // Camera rig: parent for smooth lerp, child for orbital offsets
  const cameraRig = new THREE.Group();
  scene.add(cameraRig);

  const camera = new THREE.PerspectiveCamera(
    55,
    window.innerWidth / window.innerHeight,
    0.1, 1000
  );
  camera.position.set(0, 0, 22);
  cameraRig.add(camera);

  // ── 3a. Lighting System ───────────────────────
  // Soft ambient — fills the scene with a cold tint
  const ambientLight = new THREE.AmbientLight(0x0a1628, 3.5);
  scene.add(ambientLight);

  // Main directional key light (top-right, casting soft shadows)
  const keyLight = new THREE.DirectionalLight(0x00e5ff, 2.2);
  keyLight.position.set(12, 18, 10);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width  = 1024;
  keyLight.shadow.mapSize.height = 1024;
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far  = 80;
  keyLight.shadow.radius = 8;
  scene.add(keyLight);

  // Rim light — cool blue from back-left, creates depth separation
  const rimLight = new THREE.DirectionalLight(0x3b0fd4, 1.4);
  rimLight.position.set(-14, 6, -8);
  scene.add(rimLight);

  // Accent point light — neon cyan, follows camera slightly
  const pointLight = new THREE.PointLight(0x00e5ff, 2.5, 40);
  pointLight.position.set(0, 4, 10);
  scene.add(pointLight);

  // Warm fill (subtle amber to break monotony)
  const fillLight = new THREE.PointLight(0xf59e0b, 0.5, 30);
  fillLight.position.set(-8, -6, 5);
  scene.add(fillLight);

  // ── 3b. Particle Field ────────────────────────
  // Deep-background star-like particles for depth
  function buildParticleField(count, spread, size, opacity, color) {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * spread;
      pos[i * 3 + 1] = (Math.random() - 0.5) * spread * 0.6;
      pos[i * 3 + 2] = (Math.random() - 0.5) * spread * 0.5 - 10;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));

    const mat = new THREE.PointsMaterial({
      color,
      size,
      transparent: true,
      opacity,
      sizeAttenuation: true,
      depthWrite: false,
    });
    return new THREE.Points(geo, mat);
  }

  // Three depth layers: far, mid, near
  const farParticles  = buildParticleField(1200, 160, 0.08, 0.4, 0x1a3a5c);
  const midParticles  = buildParticleField(600,  90,  0.10, 0.5, 0x00e5ff);
  const nearParticles = buildParticleField(200,  50,  0.14, 0.6, 0xffffff);
  scene.add(farParticles, midParticles, nearParticles);

  // ── 3c. DNA Helix Centerpiece ─────────────────
  // The hero's visual identity: a rotating double helix
  // made from spheres and connecting lines

  const helixGroup = new THREE.Group();
  helixGroup.position.set(8, 0, 0); // offset to right — text on left
  scene.add(helixGroup);

  const strandMat1 = new THREE.MeshStandardMaterial({
    color: 0x00e5ff, roughness: 0.2, metalness: 0.8,
    emissive: 0x00e5ff, emissiveIntensity: 0.15,
  });
  const strandMat2 = new THREE.MeshStandardMaterial({
    color: 0x7c3aed, roughness: 0.2, metalness: 0.8,
    emissive: 0x7c3aed, emissiveIntensity: 0.15,
  });
  const connectorMat = new THREE.MeshStandardMaterial({
    color: 0xffffff, roughness: 0.5, metalness: 0.3,
    transparent: true, opacity: 0.25,
  });

  const sphereGeo    = new THREE.SphereGeometry(0.18, 12, 12);
  const cylinderGeo  = new THREE.CylinderGeometry(0.04, 0.04, 1, 6);
  const HELIX_TURNS  = 12;
  const HELIX_HEIGHT = 14;
  const HELIX_RADIUS = 1.4;

  for (let i = 0; i < HELIX_TURNS; i++) {
    const t = i / HELIX_TURNS;
    const y = (t - 0.5) * HELIX_HEIGHT;
    const angle1 = t * Math.PI * 2 * 3; // 3 full turns
    const angle2 = angle1 + Math.PI;

    // Strand 1 sphere
    const s1 = new THREE.Mesh(sphereGeo, strandMat1);
    s1.position.set(Math.cos(angle1) * HELIX_RADIUS, y, Math.sin(angle1) * HELIX_RADIUS);
    s1.castShadow = true;
    helixGroup.add(s1);

    // Strand 2 sphere
    const s2 = new THREE.Mesh(sphereGeo, strandMat2);
    s2.position.set(Math.cos(angle2) * HELIX_RADIUS, y, Math.sin(angle2) * HELIX_RADIUS);
    s2.castShadow = true;
    helixGroup.add(s2);

    // Connector between strands (every other step)
    if (i % 2 === 0) {
      const p1 = s1.position;
      const p2 = s2.position;

      // Calculate midpoint + rotation for cylinder
      const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
      const length = p1.distanceTo(p2);
      const cyl = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, length, 6),
        connectorMat
      );
      cyl.position.copy(mid);

      // Rotate cylinder to connect p1→p2
      const dir = new THREE.Vector3().subVectors(p2, p1).normalize();
      const up  = new THREE.Vector3(0, 1, 0);
      const quat = new THREE.Quaternion().setFromUnitVectors(up, dir);
      cyl.quaternion.copy(quat);

      helixGroup.add(cyl);
    }
  }

  // ── 3d. Floating Geometric Objects ────────────
  // These drift slowly and react to mouse

  const geoObjects = [];

  function addFloater(geometry, material, x, y, z, scale = 1) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.scale.setScalar(scale);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
    // Randomize rotation seed
    mesh.userData.rotSpeedX = (Math.random() - 0.5) * 0.003;
    mesh.userData.rotSpeedY = (Math.random() - 0.5) * 0.005;
    mesh.userData.floatSeed = Math.random() * Math.PI * 2;
    mesh.userData.floatAmp  = 0.3 + Math.random() * 0.4;
    mesh.userData.baseY     = y;
    geoObjects.push(mesh);
    return mesh;
  }

  // Wireframe icosahedron — top left background
  addFloater(
    new THREE.IcosahedronGeometry(2.2, 0),
    new THREE.MeshBasicMaterial({ color: 0x00e5ff, wireframe: true, transparent: true, opacity: 0.12 }),
    -16, 6, -8
  );

  // Torus — bottom right
  addFloater(
    new THREE.TorusGeometry(2, 0.06, 8, 48),
    new THREE.MeshStandardMaterial({ color: 0x7c3aed, wireframe: false, transparent: true, opacity: 0.25, emissive: 0x7c3aed, emissiveIntensity: 0.1 }),
    14, -7, -6
  );

  // Octahedron — mid left
  addFloater(
    new THREE.OctahedronGeometry(1.4, 0),
    new THREE.MeshStandardMaterial({ color: 0x00e5ff, roughness: 0.1, metalness: 0.9, transparent: true, opacity: 0.35, emissive: 0x00e5ff, emissiveIntensity: 0.05 }),
    -12, -2, -4, 1
  );

  // Small icosahedra scattered around
  const smallGeoColors = [0x00e5ff, 0x7c3aed, 0xf59e0b, 0x00e5ff];
  const smallPositions = [[-6, 8, -10], [16, 3, -12], [-14, -8, -6], [6, -9, -8]];
  smallPositions.forEach(([x, y, z], i) => {
    addFloater(
      new THREE.IcosahedronGeometry(0.55, 0),
      new THREE.MeshStandardMaterial({
        color: smallGeoColors[i], roughness: 0.3, metalness: 0.7,
        emissive: smallGeoColors[i], emissiveIntensity: 0.2,
        transparent: true, opacity: 0.7,
      }),
      x, y, z
    );
  });

  // ── 3e. Grid Plane ─────────────────────────────
  // Subtle receding grid — gives depth to "floor"
  const gridHelper = new THREE.GridHelper(80, 40, 0x0a1628, 0x0d1f3a);
  gridHelper.position.y = -10;
  gridHelper.material.opacity = 0.4;
  gridHelper.material.transparent = true;
  scene.add(gridHelper);

  // ── Mouse tracking ─────────────────────────────
  let mouseX = 0, mouseY = 0;
  let targetMouseX = 0, targetMouseY = 0;

  document.addEventListener('mousemove', e => {
    targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  // ── 3f. Scroll-driven Camera Positions ─────────
  /**
   * The camera rig travels through virtual 3D space as user scrolls.
   * Each section maps to a camera keyframe.
   * We lerp between them based on scroll progress.
   */
  const CAMERA_KEYFRAMES = [
    // [rig.x, rig.y, rig.z, camera.rotX, camera.rotY] — per section
    { x:  0,  y:  0, z:  0, rx:  0.00, ry:  0.00 },  // home
    { x: -3,  y:  2, z: -3, rx:  0.04, ry:  0.08 },  // about
    { x:  4,  y: -2, z: -6, rx: -0.04, ry: -0.06 },  // skills
    { x: -2,  y:  1, z: -4, rx:  0.02, ry:  0.04 },  // projects
    { x:  2,  y:  0, z: -2, rx:  0.00, ry: -0.04 },  // contact
  ];

  let currentKF = 0; // lerp target keyframe index
  let kfProgress = 0; // 0→1 blend within section

  // ── Resize handler ─────────────────────────────
  window.addEventListener('resize', () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  });

  // ── Main Render Loop ───────────────────────────
  let clock = 0;

  function renderLoop() {
    requestAnimationFrame(renderLoop);
    clock += 0.004;

    // Smooth mouse lerp
    mouseX = lerp(mouseX, targetMouseX, 0.05);
    mouseY = lerp(mouseY, targetMouseY, 0.05);

    // ── Rotate DNA helix
    helixGroup.rotation.y = clock * 0.35;

    // ── Float all geometric objects
    geoObjects.forEach(obj => {
      obj.rotation.x += obj.userData.rotSpeedX;
      obj.rotation.y += obj.userData.rotSpeedY;
      const floatY = Math.sin(clock * 0.8 + obj.userData.floatSeed) * obj.userData.floatAmp;
      obj.position.y = obj.userData.baseY + floatY;
    });

    // ── Slowly drift particle layers at different speeds (depth parallax)
    farParticles.rotation.y  = clock * 0.006;
    midParticles.rotation.y  = clock * 0.012;
    nearParticles.rotation.y = clock * 0.024;
    nearParticles.rotation.x = mouseY * 0.04;

    // ── Camera rig: scroll-driven position
    const kf0 = CAMERA_KEYFRAMES[clamp(currentKF, 0, CAMERA_KEYFRAMES.length - 1)];
    const kf1 = CAMERA_KEYFRAMES[clamp(currentKF + 1, 0, CAMERA_KEYFRAMES.length - 1)];

    const targetX = lerp(kf0.x, kf1.x, kfProgress);
    const targetY = lerp(kf0.y, kf1.y, kfProgress);
    const targetZ = lerp(kf0.z, kf1.z, kfProgress);

    cameraRig.position.x = lerp(cameraRig.position.x, targetX, 0.025);
    cameraRig.position.y = lerp(cameraRig.position.y, targetY, 0.025);
    cameraRig.position.z = lerp(cameraRig.position.z, targetZ, 0.025);

    // ── Mouse-based camera micro-rotation (parallax orbital feel)
    const targetRX = lerp(kf0.rx, kf1.rx, kfProgress) + mouseY * 0.025;
    const targetRY = lerp(kf0.ry, kf1.ry, kfProgress) + mouseX * 0.04;

    cameraRig.rotation.x = lerp(cameraRig.rotation.x, targetRX, 0.03);
    cameraRig.rotation.y = lerp(cameraRig.rotation.y, targetRY, 0.03);

    // ── Point light breathes gently
    pointLight.intensity = 2.2 + Math.sin(clock * 1.2) * 0.4;

    renderer.render(scene, camera);
  }

  renderLoop();

  // ── Scroll → update camera keyframe ───────────
  window.addEventListener('scroll', () => {
    const scrollY   = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress  = clamp(scrollY / docHeight, 0, 1);

    // Map global scroll progress to keyframe index + blend
    const totalKFs  = CAMERA_KEYFRAMES.length - 1;
    const kfFloat   = progress * totalKFs;
    currentKF       = Math.floor(kfFloat);
    kfProgress      = kfFloat - currentKF;
  });

})(); // end initWorld


// ─────────────────────────────────────────────────
//  4. NAVIGATION — scrollspy & sticky state
// ─────────────────────────────────────────────────
(function initNav() {
  const navBar   = document.getElementById('navBar');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');
  const burger   = document.getElementById('navBurger');
  const navMenu  = document.getElementById('navLinks');

  // Scrollspy
  function updateActive() {
    const scrollY = window.scrollY;
    navBar.classList.toggle('scrolled', scrollY > 50);

    let current = '';
    sections.forEach(sec => {
      if (scrollY >= sec.offsetTop - 130) current = sec.id;
    });
    navLinks.forEach(a => {
      a.classList.toggle('active', a.dataset.section === current);
    });
  }
  window.addEventListener('scroll', updateActive);
  updateActive();

  // Hamburger
  burger.addEventListener('click', () => {
    burger.classList.toggle('open');
    navMenu.classList.toggle('open');
  });
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      burger.classList.remove('open');
      navMenu.classList.remove('open');
    });
  });
})();


// ─────────────────────────────────────────────────
//  5. GSAP SCROLL-TRIGGERED REVEALS
// ─────────────────────────────────────────────────
(function initScrollReveals() {
  if (window.gsap && window.ScrollTrigger) {
    // GSAP path
    gsap.registerPlugin(ScrollTrigger);

    gsap.utils.toArray('.reveal-item').forEach((el, i) => {
      gsap.fromTo(el,
        { opacity: 0, y: 36 },
        {
          opacity: 1, y: 0,
          duration: 0.75,
          ease: 'power3.out',
          delay: (i % 3) * 0.1,
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            toggleActions: 'play none none none',
          }
        }
      );
    });

    // Section headings pop in
    gsap.utils.toArray('.section-heading').forEach(el => {
      gsap.fromTo(el,
        { opacity: 0, x: -30 },
        {
          opacity: 1, x: 0,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 90%' }
        }
      );
    });

  } else {
    // Fallback: IntersectionObserver
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll('.reveal-item').forEach(el => io.observe(el));
  }
})();


// ─────────────────────────────────────────────────
//  6. SKILL BARS ANIMATION
// ─────────────────────────────────────────────────
(function initSkillBars() {
  const fills = document.querySelectorAll('.bar-fill');
  fills.forEach(el => {
    const w = el.getAttribute('data-w') || 0;
    el.style.setProperty('--target-w', w);
  });

  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.querySelectorAll('.bar-fill').forEach((fill, i) => {
        const w = fill.getAttribute('data-w') || 0;
        setTimeout(() => {
          fill.style.width = w + '%';
        }, i * 80);
      });
      io.unobserve(entry.target);
    });
  }, { threshold: 0.3 });

  document.querySelectorAll('.skills-column').forEach(el => io.observe(el));
})();


// ─────────────────────────────────────────────────
//  7. COUNTER ANIMATIONS (hero metrics)
// ─────────────────────────────────────────────────
function animateCounters() {
  document.querySelectorAll('.metric-val').forEach(el => {
    const target = parseInt(el.getAttribute('data-target'), 10);
    const start  = Date.now();
    const dur    = 1600;
    const easeOut = t => 1 - Math.pow(1 - t, 3);

    function tick() {
      const elapsed = Date.now() - start;
      const progress = clamp(elapsed / dur, 0, 1);
      el.textContent = Math.round(easeOut(progress) * target);
      if (progress < 1) requestAnimationFrame(tick);
    }
    tick();
  });
}


// ─────────────────────────────────────────────────
//  8. SKILL ORBS (data-driven injection)
// ─────────────────────────────────────────────────
(function buildSkillOrbs() {
  const SKILLS = [
    { icon: 'fab fa-python',    label: 'Python' },
    { icon: 'fas fa-brain',     label: 'Machine Learning' },
    { icon: 'fas fa-network-wired', label: 'Deep Learning' },
    { icon: 'fas fa-chart-bar', label: 'Power BI' },
    { icon: 'fas fa-table',     label: 'Pandas' },
    { icon: 'fas fa-superscript', label: 'NumPy' },
    { icon: 'fas fa-spider',    label: 'Web Scraping' },
    { icon: 'fas fa-server',    label: 'Django' },
    { icon: 'fas fa-flask',     label: 'Flask' },
    { icon: 'fas fa-code',      label: 'HTML & CSS' },
    { icon: 'fab fa-bootstrap', label: 'Bootstrap' },
    { icon: 'fas fa-database',  label: 'MySQL' },
    { icon: 'fas fa-leaf',      label: 'MongoDB' },
    { icon: 'fas fa-chart-pie', label: 'Matplotlib' },
    { icon: 'fas fa-palette',   label: 'Graphic Design' },
    { icon: 'fab fa-git-alt',   label: 'Git' },
    { icon: 'fas fa-plug',      label: 'REST APIs' },
    { icon: 'fas fa-project-diagram', label: 'TensorFlow' },
    { icon: 'fas fa-cogs',      label: 'Scikit-learn' },
    { icon: 'fas fa-chart-line',label: 'Seaborn' },
  ];

  const container = document.getElementById('skillsOrbs');
  if (!container) return;

  SKILLS.forEach((s, i) => {
    const orb = document.createElement('div');
    orb.className = 'skill-orb';
    orb.style.animationDelay = (i * 0.04) + 's';
    orb.innerHTML = `<i class="${s.icon}"></i>${s.label}`;
    container.appendChild(orb);
  });
})();


// ─────────────────────────────────────────────────
//  9. PROJECT FILTERS & TOGGLE
// ─────────────────────────────────────────────────
(function initProjects() {
  // Filter pills
  const pills = document.querySelectorAll('.filter-pill');
  const cards = document.querySelectorAll('.project-card');

  pills.forEach(pill => {
    pill.addEventListener('click', () => {
      pills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');

      const filter = pill.dataset.filter;

      cards.forEach(card => {
        const cat = card.dataset.cat;
        const isExtra = card.classList.contains('extra-project');
        const matches = filter === 'all' || cat === filter;

        if (isExtra) {
          // Only show extras that match when 'show-all' is active
          const grid = document.getElementById('projectsGrid');
          if (grid.classList.contains('show-all')) {
            card.style.display = matches ? '' : 'none';
          }
        } else {
          card.style.display = matches ? '' : 'none';
        }
      });
    });
  });

  // Show more / less
  const toggleBtn = document.getElementById('toggleProjects');
  const grid      = document.getElementById('projectsGrid');

  toggleBtn.addEventListener('click', () => {
    const open = grid.classList.toggle('show-all');
    toggleBtn.innerHTML = open
      ? 'Show Less <i class="fas fa-chevron-up"></i>'
      : 'Show More <i class="fas fa-chevron-down"></i>';

    // Re-apply current filter to newly visible extras
    const activeFilter = document.querySelector('.filter-pill.active')?.dataset.filter || 'all';
    if (open && activeFilter !== 'all') {
      grid.querySelectorAll('.project-card.extra-project').forEach(card => {
        card.style.display = card.dataset.cat === activeFilter ? '' : 'none';
      });
    }
  });
})();


// ─────────────────────────────────────────────────
//  10. GLASS CARD 3D TILT
// ─────────────────────────────────────────────────
(function initTiltCards() {
  document.querySelectorAll('.glass-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const cx   = rect.left + rect.width  / 2;
      const cy   = rect.top  + rect.height / 2;
      const dx   = (e.clientX - cx) / (rect.width  / 2);
      const dy   = (e.clientY - cy) / (rect.height / 2);
      const rotY =  dx * 12;
      const rotX = -dy * 8;

      card.style.transform =
        `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale3d(1.02,1.02,1.02)`;
      card.style.boxShadow =
        `${-dx*16}px ${dy*12}px 60px rgba(0,0,0,0.5), 0 0 40px rgba(0,229,255,0.1)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.boxShadow = '';
    });
  });
})();


// ─────────────────────────────────────────────────
//  11. PROJECT CARD SUBTLE TILT
// ─────────────────────────────────────────────────
(function initProjectTilt() {
  document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width  - 0.5;
      const y = (e.clientY - rect.top)  / rect.height - 0.5;
      card.style.transform =
        `translateY(-8px) perspective(800px) rotateY(${x*6}deg) rotateX(${-y*4}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();


// ─────────────────────────────────────────────────
//  12. FOOTER YEAR
// ─────────────────────────────────────────────────
document.getElementById('footerYear').textContent = new Date().getFullYear();


// ─────────────────────────────────────────────────
//  13. SMOOTH ANCHOR SCROLLING
// ─────────────────────────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});