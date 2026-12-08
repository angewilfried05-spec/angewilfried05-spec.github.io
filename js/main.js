/* ═══════════════════════════════════════════════════════════════════
   PORTFOLIO WILFRIED GOURÉ — interactions & motion
   Vanilla JS uniquement, aucune dépendance. Les animations ne portent
   que sur transform / opacity. Tout respecte prefers-reduced-motion.
   ═══════════════════════════════════════════════════════════════════

   ┌─ RÉGLAGES ─────────────────────────────────────────────────────┐
   │ FORMSPREE_ID : votre ID formspree.io (ex. "xqkrgvyz").         │
   │   Tant qu'il est vide, le formulaire est masqué.               │
   │                                                                │
   │ EFFECTS : passez un effet à false pour le désactiver           │
   │   complètement (aucun impact sur le contenu, tout reste        │
   │   lisible et fonctionnel).                                     │
   └────────────────────────────────────────────────────────────────┘ */
'use strict';

const FORMSPREE_ID = "xbgyjnrw";

const EFFECTS = {
  loader: true,      // écran de chargement < 1 s avec le logo WG.
  canvas: true,      // réseau de fibres animé dans le hero
  rotator: true,     // texte rotatif sous le titre
  magnetic: true,    // boutons du hero attirés par le curseur
  tilt: true,        // inclinaison 3D des cartes projet (desktop)
  cursor: true,      // halo lumineux qui suit le curseur (desktop)
  webgl3d: true,     // scene 3D WebGL dans le hero (repli 2D si indisponible)
  parallax: true,    // léger décalage du fond du hero au scroll
  counters: true,    // compteurs animés sur les chiffres clés
  modal: true        // détail projet en modale (bouton « Détails »)
};

/* Réglages fins du canvas hero */
const CANVAS_CONFIG = {
  density: 24000,    // 1 nœud par X px² (plus grand = moins dense)
  densityMobile: 38000,
  maxNodes: 60,
  linkDist: 150,     // distance max de liaison entre nœuds (px)
  mouseDist: 170,    // rayon d'influence de la souris (px)
  pulseEvery: 900,   // un « photon » lancé toutes les X ms en moyenne
  speed: 0.18        // vitesse de dérive des nœuds
};

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(pointer: fine)').matches;
const isMobileWidth = () => innerWidth < 860;

/* ═══ Thème clair/sombre ═══════════════════════════════════════ */
const themeToggle = document.getElementById('themeToggle');
function setTheme(t, save) {
  document.documentElement.dataset.theme = t;
  if (save) localStorage.setItem('theme', t);
  if (themeToggle) {
    themeToggle.textContent = t === 'light' ? '🌙' : '☀️';
    themeToggle.setAttribute('aria-label', t === 'light' ? 'Passer au thème sombre' : 'Passer au thème clair');
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = t === 'light' ? '#f2f6fb' : '#050a13';
}
setTheme(document.documentElement.dataset.theme || 'dark', false);
if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    setTheme(document.documentElement.dataset.theme === 'light' ? 'dark' : 'light', true);
  });
}
matchMedia('(prefers-color-scheme: light)').addEventListener('change', e => {
  if (!localStorage.getItem('theme')) setTheme(e.matches ? 'light' : 'dark', false);
});

/* ═══ Écran de chargement ══════════════════════════════════════ */
const loader = document.getElementById('loader');
if (loader) {
  // affiché seulement à la première page de la session : les transitions
  // inter-pages (View Transitions) prennent le relais ensuite
  let alreadySeen = false;
  try {
    alreadySeen = !!sessionStorage.getItem('wg-loader-seen');
    sessionStorage.setItem('wg-loader-seen', '1');
  } catch (e) {}
  if (!EFFECTS.loader || reducedMotion || alreadySeen) {
    loader.remove();
  } else {
    const hide = () => {
      loader.classList.add('done');
      setTimeout(() => loader.remove(), 400);
    };
    // jamais plus de ~800 ms, jamais bloquant pour le contenu
    if (document.readyState === 'complete') setTimeout(hide, 350);
    else addEventListener('load', () => setTimeout(hide, 350));
    setTimeout(hide, 900); // garde-fou absolu
  }
}

/* ═══ Année courante ═══════════════════════════════════════════ */
document.getElementById('year').textContent = new Date().getFullYear();

/* ═══ Nav : compacte au scroll + barre de progression ══════════ */
const nav = document.getElementById('nav');
const progress = document.getElementById('progress');
let scrollTicking = false;
function onScroll() {
  const y = scrollY;
  nav.classList.toggle('scrolled', y > 10);
  nav.classList.toggle('compact', y > 240);
  if (progress) {
    const h = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = 'scaleX(' + (h > 0 ? Math.min(y / h, 1) : 0) + ')';
  }
  if (EFFECTS.parallax && !reducedMotion && y < innerHeight) {
    const gb = document.querySelector('.hero .grid-bg');
    if (gb) gb.style.transform = 'translateY(' + y * 0.12 + 'px)';
  }
  scrollTicking = false;
}
addEventListener('scroll', () => {
  if (!scrollTicking) { scrollTicking = true; requestAnimationFrame(onScroll); }
}, { passive: true });
onScroll();

/* ═══ Menu mobile (accessible) ═════════════════════════════════ */
const burger = document.getElementById('burger');
const navLinks = document.getElementById('navLinks');
burger.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
});
navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  navLinks.classList.remove('open');
  burger.setAttribute('aria-expanded', 'false');
}));

/* ═══ Lien actif selon la page courante (site multi-pages) ═══ */
const navAnchors = navLinks.querySelectorAll('a');
const currentFile = location.pathname.split('/').pop() || 'index.html';
navAnchors.forEach(a => {
  if (a.getAttribute('href') === currentFile) a.classList.add('active');
});

/* ═══ Révélation au scroll (stagger) ═══════════════════════════ */
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      observer.unobserve(e.target);
    }
  });
}, { threshold: 0.1 });
document.querySelectorAll('.reveal').forEach(el => {
  const siblings = [...el.parentElement.children].filter(c => c.classList && c.classList.contains('reveal'));
  const idx = siblings.indexOf(el);
  if (idx > 0) el.style.setProperty('--d', Math.min(idx * 90, 450) + 'ms');
  observer.observe(el);
});

/* ═══ Compteurs animés (chiffres clés) ═════════════════════════ */
/* ne s'applique qu'aux valeurs numériques — les placeholders [X]
   restent affichés tels quels */
if (EFFECTS.counters && !reducedMotion) {
  const counterObserver = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      counterObserver.unobserve(en.target);
      const el = en.target;
      const m = el.textContent.trim().match(/^(\d+)(.*)$/);
      if (!m) return; // placeholder ou texte : pas d'animation
      const target = parseInt(m[1], 10), suffix = m[2] || '';
      const t0 = performance.now(), dur = 1200;
      (function tick(now) {
        const p = Math.min((now - t0) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('.stat .n').forEach(el => counterObserver.observe(el));
}

/* ═══ Titre : apparition mot par mot ═══════════════════════════ */
const heroTitle = document.querySelector('.hero h1');
if (heroTitle && !reducedMotion) {
  let wi = 0;
  const wrapWords = node => {
    [...node.childNodes].forEach(child => {
      if (child.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach(part => {
          if (!part.trim()) { frag.appendChild(document.createTextNode(part)); return; }
          const w = document.createElement('span');
          w.className = 'w';
          w.style.setProperty('--wi', wi++);
          w.textContent = part;
          frag.appendChild(w);
        });
        node.replaceChild(frag, child);
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        const w = document.createElement('span');
        w.className = 'w';
        w.style.setProperty('--wi', wi++);
        node.replaceChild(w, child);
        w.appendChild(child);
      }
    });
  };
  wrapWords(heroTitle);
}

/* ═══ Texte rotatif ════════════════════════════════════════════ */
const rotator = document.querySelector('.rotator');
if (rotator) {
  if (!EFFECTS.rotator) {
    rotator.innerHTML = '<span class="rot-item current">' + rotator.querySelector('.rot-item').textContent + '</span>';
  } else {
    const items = rotator.querySelectorAll('.rot-item');
    // dimensionner le conteneur sur la phrase la plus large,
    // mesuree via un element temoin hors-ecran (ne casse pas le flux)
    const gauge = document.createElement('span');
    gauge.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;';
    rotator.appendChild(gauge);
    let widest = 0;
    items.forEach(it => { gauge.textContent = it.textContent; widest = Math.max(widest, gauge.offsetWidth); });
    gauge.remove();
    rotator.style.minWidth = (widest + 4) + 'px';
    let ri = 0;
    setInterval(() => {
      if (document.hidden) return;
      const cur = items[ri];
      ri = (ri + 1) % items.length;
      const nxt = items[ri];
      cur.classList.remove('current');
      cur.classList.add('leaving');
      setTimeout(() => cur.classList.remove('leaving'), 500);
      nxt.classList.add('current');
    }, 2800);
  }
}

/* ═══ Spotlight sur les cartes ═════════════════════════════════ */
document.querySelectorAll('.spot').forEach(card => {
  let pending = null;
  card.addEventListener('pointermove', e => {
    if (pending) return;
    pending = requestAnimationFrame(() => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      pending = null;
    });
  });
});

/* ═══ Tilt 3D des cartes projet (desktop uniquement) ═══════════ */
if (EFFECTS.tilt && finePointer && !reducedMotion) {
  document.querySelectorAll('.project').forEach(card => {
    let raf = null;
    card.addEventListener('pointermove', e => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform =
          'translateY(-5px) rotateX(' + (-py * 4).toFixed(2) + 'deg) rotateY(' + (px * 4).toFixed(2) + 'deg)';
        raf = null;
      });
    });
    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });
}

/* ═══ Boutons magnétiques (hero, desktop) ══════════════════════ */
if (EFFECTS.magnetic && finePointer && !reducedMotion) {
  document.querySelectorAll('.hero .btn').forEach(btn => {
    btn.addEventListener('pointermove', e => {
      const r = btn.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      btn.style.transform = 'translate(' + dx * 0.14 + 'px,' + (dy * 0.22 - 2) + 'px)';
    });
    btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
  });
}

/* ═══ Curseur lumineux (desktop uniquement) ════════════════════ */
if (EFFECTS.cursor && finePointer && !reducedMotion) {
  const glow = document.createElement('div');
  const dot = document.createElement('div');
  glow.id = 'cursorGlow'; dot.id = 'cursorDot';
  document.body.append(glow, dot);
  let cx = -100, cy = -100, gx = -100, gy = -100, active = false;
  addEventListener('pointermove', e => {
    cx = e.clientX; cy = e.clientY;
    if (!active) { active = true; glow.classList.add('on'); dot.classList.add('on'); }
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => {
    active = false; glow.classList.remove('on'); dot.classList.remove('on');
  });
  let lx = -1, ly = -1;
  (function follow() {
    gx += (cx - gx) * 0.12;
    gy += (cy - gy) * 0.12;
    // pas de travail de compositing quand le curseur est immobile
    if (Math.abs(gx - lx) > 0.05 || Math.abs(gy - ly) > 0.05) {
      glow.style.transform = 'translate3d(' + (gx - 170) + 'px,' + (gy - 170) + 'px,0)';
      dot.style.transform = 'translate3d(' + (cx - 2.5) + 'px,' + (cy - 2.5) + 'px,0)';
      lx = gx; ly = gy;
    }
    requestAnimationFrame(follow);
  })();
}

/* ═══ Scene 3D WebGL du hero ═══════════════════════════════════
   Nuage de reseau en 3D : rotation lente, parallaxe a la souris,
   noeuds cyan/ambre scintillants relies par des liaisons.
   Zero librairie — WebGL brut, accelere GPU. Les distances sont
   calculees une seule fois (topologie fixe) : quasi zero cout CPU.
   Retourne false si WebGL est indisponible -> repli canvas 2D.   */
function initFiber3D(canvas) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, powerPreference: 'low-power' })
          || canvas.getContext('experimental-webgl');
  if (!gl) return false;
  const hero = canvas.parentElement;

  /* — shaders — */
  const VS = `
    attribute vec3 aPos;
    attribute float aPhase;
    attribute float aSize;
    attribute float aKind;
    uniform float uTime;
    uniform vec2 uRot;
    uniform vec2 uRes;
    uniform float uDpr;
    varying float vAlpha;
    varying float vKind;
    void main() {
      vec3 p = aPos;
      float t = uTime * 0.55 + aPhase;
      // oscillation douce propre a chaque noeud
      p += 0.07 * vec3(
        sin(t * 1.1 + aPhase),
        sin(t * 0.9 + aPhase * 1.7),
        sin(t * 1.3 + aPhase * 0.6));
      // rotation lente + parallaxe souris
      float ry = uTime * 0.06 + uRot.x;
      float rx = uRot.y + 0.18;
      float cy = cos(ry), sy = sin(ry);
      p = vec3(p.x * cy - p.z * sy, p.y, p.x * sy + p.z * cy);
      float cx = cos(rx), sx = sin(rx);
      p = vec3(p.x, p.y * cx - p.z * sx, p.y * sx + p.z * cx);
      float zc = p.z + 3.6;
      float f = 1.55;
      float aspect = uRes.x / max(uRes.y, 1.0);
      gl_Position = vec4(p.x * f / (zc * aspect), p.y * f / zc, 0.0, 1.0);
      gl_PointSize = aSize * uDpr * 26.0 / zc;
      // scintillement type signal
      vAlpha = 0.45 + 0.4 * sin(uTime * 1.6 + aPhase * 3.1);
      vKind = aKind;
    }`;
  const FS = `
    precision mediump float;
    varying float vAlpha;
    varying float vKind;
    uniform vec3 uColA;
    uniform vec3 uColB;
    uniform float uPoint;
    uniform float uLineAlpha;
    void main() {
      vec3 col = mix(uColA, uColB, vKind);
      float a = vAlpha;
      if (uPoint > 0.5) {
        vec2 d = gl_PointCoord - vec2(0.5);
        float r = length(d);
        if (r > 0.5) discard;
        a *= smoothstep(0.5, 0.05, r);
      } else {
        a = uLineAlpha;
      }
      gl_FragColor = vec4(col, a);
    }`;

  function shader(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn('shader:', gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  }
  const vs = shader(gl.VERTEX_SHADER, VS);
  const fs = shader(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) return false;
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
  gl.useProgram(prog);

  const A = {
    pos: gl.getAttribLocation(prog, 'aPos'),
    phase: gl.getAttribLocation(prog, 'aPhase'),
    size: gl.getAttribLocation(prog, 'aSize'),
    kind: gl.getAttribLocation(prog, 'aKind'),
  };
  const U = {
    time: gl.getUniformLocation(prog, 'uTime'),
    rot: gl.getUniformLocation(prog, 'uRot'),
    res: gl.getUniformLocation(prog, 'uRes'),
    dpr: gl.getUniformLocation(prog, 'uDpr'),
    colA: gl.getUniformLocation(prog, 'uColA'),
    colB: gl.getUniformLocation(prog, 'uColB'),
    point: gl.getUniformLocation(prog, 'uPoint'),
    lineAlpha: gl.getUniformLocation(prog, 'uLineAlpha'),
  };

  /* — geometrie : nuage de noeuds, topologie fixe — */
  const mobile = isMobileWidth();
  const N = mobile ? 70 : 130;
  const pos = new Float32Array(N * 3);
  const meta = new Float32Array(N * 3); // phase, size, kind
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (Math.random() * 2 - 1) * 1.55;
    pos[i * 3 + 1] = (Math.random() * 2 - 1) * 0.95;
    pos[i * 3 + 2] = (Math.random() * 2 - 1) * 1.1;
    meta[i * 3] = Math.random() * Math.PI * 2;      // phase
    meta[i * 3 + 1] = 0.6 + Math.random() * 1.1;    // taille
    meta[i * 3 + 2] = Math.random() < 0.16 ? 1 : 0; // 16% ambre
  }
  // liaisons calculees UNE fois (le nuage tourne rigidement)
  const pairs = [];
  const LINK = mobile ? 0.62 : 0.58;
  const perNode = new Array(N).fill(0);
  for (let i = 0; i < N; i++) {
    for (let j = i + 1; j < N; j++) {
      if (perNode[i] >= 4 || perNode[j] >= 4) continue;
      const dx = pos[i * 3] - pos[j * 3];
      const dy = pos[i * 3 + 1] - pos[j * 3 + 1];
      const dz = pos[i * 3 + 2] - pos[j * 3 + 2];
      if (dx * dx + dy * dy + dz * dz < LINK * LINK) {
        pairs.push(i, j);
        perNode[i]++; perNode[j]++;
      }
    }
  }

  const posBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
  gl.bufferData(gl.ARRAY_BUFFER, pos, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(A.pos);
  gl.vertexAttribPointer(A.pos, 3, gl.FLOAT, false, 0, 0);

  const metaBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, metaBuf);
  gl.bufferData(gl.ARRAY_BUFFER, meta, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(A.phase);
  gl.vertexAttribPointer(A.phase, 1, gl.FLOAT, false, 12, 0);
  gl.enableVertexAttribArray(A.size);
  gl.vertexAttribPointer(A.size, 1, gl.FLOAT, false, 12, 4);
  gl.enableVertexAttribArray(A.kind);
  gl.vertexAttribPointer(A.kind, 1, gl.FLOAT, false, 12, 8);

  const idxBuf = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(pairs), gl.STATIC_DRAW);

  /* — couleurs selon le theme — */
  function rgb255(v, fallback) {
    const m = v.split(',').map(x => parseFloat(x) / 255);
    return m.length === 3 && m.every(x => !isNaN(x)) ? m : fallback;
  }
  function readColors() {
    const cs = getComputedStyle(document.documentElement);
    const a = rgb255(cs.getPropertyValue('--accent-rgb'), [0.16, 0.88, 0.96]);
    const b = rgb255(cs.getPropertyValue('--accent2-rgb'), [0.94, 0.66, 0.2]);
    gl.uniform3f(U.colA, a[0], a[1], a[2]);
    gl.uniform3f(U.colB, b[0], b[1], b[2]);
    const light = document.documentElement.dataset.theme === 'light';
    gl.uniform1f(U.lineAlpha, light ? 0.16 : 0.13);
    // blending additif sur fond sombre, normal sur fond clair
    gl.blendFunc(gl.SRC_ALPHA, light ? gl.ONE_MINUS_SRC_ALPHA : gl.ONE);
  }
  new MutationObserver(readColors).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  gl.enable(gl.BLEND);
  gl.clearColor(0, 0, 0, 0);

  /* — interaction souris — */
  const rot = { x: 0, y: 0, tx: 0, ty: 0 };
  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    rot.tx = ((e.clientX - r.left) / r.width - 0.5) * 0.55;
    rot.ty = ((e.clientY - r.top) / r.height - 0.5) * 0.3;
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { rot.tx = 0; rot.ty = 0; });

  /* — boucle de rendu : 30 fps suffisent — */
  let running = false, rafId = null, frameNo = 0;
  let dpr = 1;
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    const w = hero.offsetWidth, h = hero.offsetHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(U.res, w, h);
    gl.uniform1f(U.dpr, dpr);
  }
  function frame(now) {
    if (!running) return;
    rafId = requestAnimationFrame(frame);
    if (++frameNo % 2 === 0) return; // ~30 fps
    rot.x += (rot.tx - rot.x) * 0.04;
    rot.y += (rot.ty - rot.y) * 0.04;
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(U.time, now / 1000);
    gl.uniform2f(U.rot, rot.x, rot.y);
    gl.uniform1f(U.point, 0);
    gl.drawElements(gl.LINES, pairs.length, gl.UNSIGNED_SHORT, 0);
    gl.uniform1f(U.point, 1);
    gl.drawArrays(gl.POINTS, 0, N);
  }
  function start() { if (!running) { running = true; rafId = requestAnimationFrame(frame); } }
  function stop() { running = false; if (rafId) cancelAnimationFrame(rafId); }

  new IntersectionObserver(en => {
    en[0].isIntersecting && !document.hidden ? start() : stop();
  }).observe(hero);
  document.addEventListener('visibilitychange', () => {
    document.hidden ? stop() : start();
  });
  let rt;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(resize, 150); }, { passive: true });

  resize();
  readColors();
  return true;
}

/* ═══ Canvas hero : réseau de fibres (repli 2D) ═══════════════════════════
   Nœuds en dérive lente reliés par des lignes ; des « photons »
   parcourent les liaisons — la lumière dans la fibre. La souris
   éclaire et attire doucement les nœuds proches.
   Mis en pause quand l'onglet est caché ou le hero hors écran.   */
(function fiberNetwork() {
  if (!EFFECTS.canvas || reducedMotion) return;
  const canvas = document.getElementById('fiberCanvas');
  if (!canvas) return;
  // scene 3D WebGL si disponible ; sinon le canvas 2D prend le relais
  if (EFFECTS.webgl3d && initFiber3D(canvas)) return;
  const ctx = canvas.getContext('2d');
  const hero = canvas.parentElement;

  let W = 0, H = 0, dpr = 1, nodes = [], pulses = [], running = false, raf = null;
  const mouse = { x: -9999, y: -9999 };

  function cssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }
  let colAccent = '41,224,245', colLine = '148,197,255';
  function readColors() {
    const rgb = cssVar('--accent-rgb');
    if (rgb) colAccent = rgb.replace(/\s/g, '');
  }
  readColors();

  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = hero.offsetWidth; H = hero.offsetHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    build();
  }

  function build() {
    const density = isMobileWidth() ? CANVAS_CONFIG.densityMobile : CANVAS_CONFIG.density;
    const count = Math.min(Math.floor(W * H / density), CANVAS_CONFIG.maxNodes);
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - 0.5) * CANVAS_CONFIG.speed,
      vy: (Math.random() - 0.5) * CANVAS_CONFIG.speed,
      r: 1 + Math.random() * 1.4
    }));
    pulses = [];
  }

  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });

  let lastPulse = 0;
  let frameNo = 0;
  function frame(now) {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    // une frame sur deux seulement : ~30 fps suffisent pour la derive lente
    if (++frameNo % 2 === 0) return;
    ctx.clearRect(0, 0, W, H);

    // dérive + attraction douce vers la souris
    for (const n of nodes) {
      n.x += n.vx; n.y += n.vy;
      if (n.x < -20) n.x = W + 20; if (n.x > W + 20) n.x = -20;
      if (n.y < -20) n.y = H + 20; if (n.y > H + 20) n.y = -20;
      const dxm = mouse.x - n.x, dym = mouse.y - n.y;
      const dm = Math.hypot(dxm, dym);
      if (dm < CANVAS_CONFIG.mouseDist && dm > 1) {
        const f = (1 - dm / CANVAS_CONFIG.mouseDist) * 0.06;
        n.x += dxm * f * 0.1; n.y += dym * f * 0.1;
      }
    }

    // liaisons — comparaison au carre, sqrt seulement si proche
    const ld = CANVAS_CONFIG.linkDist;
    const ld2 = ld * ld;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const d2 = dx * dx + dy * dy;
        if (d2 > ld2) continue;
        const d = Math.sqrt(d2);
        let alpha = (1 - d / ld) * 0.14;
        // la ligne s'illumine près de la souris
        const mx = (a.x + b.x) / 2 - mouse.x, my = (a.y + b.y) / 2 - mouse.y;
        const md = Math.hypot(mx, my);
        if (md < CANVAS_CONFIG.mouseDist) alpha += (1 - md / CANVAS_CONFIG.mouseDist) * 0.22;
        ctx.strokeStyle = 'rgba(' + colAccent + ',' + alpha.toFixed(3) + ')';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }

    // nœuds
    for (const n of nodes) {
      ctx.fillStyle = 'rgba(' + colAccent + ',.45)';
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
    }

    // photons : la lumière qui voyage dans la fibre
    if (now - lastPulse > CANVAS_CONFIG.pulseEvery && nodes.length > 2) {
      lastPulse = now + Math.random() * 500;
      const i = Math.floor(Math.random() * nodes.length);
      let best = -1, bestD = Infinity;
      for (let j = 0; j < nodes.length; j++) {
        if (j === i) continue;
        const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
        if (d < CANVAS_CONFIG.linkDist && d < bestD) { bestD = d; best = j; }
      }
      if (best >= 0) pulses.push({ a: i, b: best, t: 0 });
    }
    for (let k = pulses.length - 1; k >= 0; k--) {
      const p = pulses[k];
      p.t += 0.028;
      if (p.t >= 1) { pulses.splice(k, 1); continue; }
      const a = nodes[p.a], b = nodes[p.b];
      const x = a.x + (b.x - a.x) * p.t;
      const y = a.y + (b.y - a.y) * p.t;
      const fade = Math.sin(p.t * Math.PI);
      const grad = ctx.createRadialGradient(x, y, 0, x, y, 7);
      grad.addColorStop(0, 'rgba(' + colAccent + ',' + (0.9 * fade).toFixed(3) + ')');
      grad.addColorStop(1, 'rgba(' + colAccent + ',0)');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
    }

  }

  function start() { if (!running) { running = true; raf = requestAnimationFrame(frame); } }
  function stop() { running = false; if (raf) cancelAnimationFrame(raf); }

  // pause hors écran / onglet caché
  new IntersectionObserver(en => {
    en[0].isIntersecting && !document.hidden ? start() : stop();
  }).observe(hero);
  document.addEventListener('visibilitychange', () => {
    document.hidden ? stop() : start();
  });

  // recolorer au changement de thème
  new MutationObserver(readColors).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  let resizeTimer;
  addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 150);
  }, { passive: true });

  resize();
})();

/* ═══ Filtres + pagination des projets ════════════════════════
   PAGE_SIZE cartes par page. Le filtre s'applique d'abord, la
   pagination ensuite sur l'ensemble filtré. Changer de filtre
   ramène à la page 1. Le séparateur « Autres projets » ne
   s'affiche que si un de ses projets est visible.             */
const PROJECTS_PAGE_SIZE = 6;

const filterBtns = document.querySelectorAll('.filter-btn');
const projectCards = [...document.querySelectorAll('.project[data-cat]')];
const autresTitle = document.querySelector('.autres-title');
const pagination = document.getElementById('pagination');
// les projets situés après le séparateur « Autres projets »
const autresCards = autresTitle
  ? projectCards.filter(c => autresTitle.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING)
  : [];

let currentFilter = 'all';
let currentPage = 1;

function matchingCards() {
  return projectCards.filter(c =>
    currentFilter === 'all' || (c.dataset.cat || '').split(/\s+/).includes(currentFilter));
}

function renderProjects(animate) {
  const matching = matchingCards();
  const pages = Math.max(1, Math.ceil(matching.length / PROJECTS_PAGE_SIZE));
  currentPage = Math.min(Math.max(1, currentPage), pages);
  const slice = matching.slice((currentPage - 1) * PROJECTS_PAGE_SIZE, currentPage * PROJECTS_PAGE_SIZE);

  projectCards.forEach(card => {
    const show = slice.includes(card);
    card.style.display = show ? '' : 'none';
    if (show) {
      card.classList.add('visible'); // ne pas rester caché par reveal
      if (animate && !reducedMotion) {
        card.classList.remove('filtering-in');
        void card.offsetWidth; // relance l'animation
        card.classList.add('filtering-in');
        setTimeout(() => card.classList.remove('filtering-in'), 450);
      }
    }
  });

  // séparateur visible seulement si un projet « autre » est affiché
  if (autresTitle) {
    autresTitle.style.display = slice.some(c => autresCards.includes(c)) ? '' : 'none';
  }

  // contrôles de pagination
  if (!pagination) return;
  if (pages <= 1) {
    pagination.hidden = true;
    pagination.innerHTML = '';
    return;
  }
  pagination.hidden = false;
  pagination.innerHTML = '';
  const mk = (label, page, opts) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'page-btn' + (opts && opts.active ? ' active' : '');
    b.innerHTML = label;
    if (opts && opts.disabled) b.disabled = true;
    if (opts && opts.active) b.setAttribute('aria-current', 'page');
    if (opts && opts.ariaLabel) b.setAttribute('aria-label', opts.ariaLabel);
    b.addEventListener('click', () => {
      currentPage = page;
      renderProjects(true);
      document.querySelector('#projets').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    });
    pagination.appendChild(b);
  };
  mk('←', currentPage - 1, { disabled: currentPage === 1, ariaLabel: 'Page précédente' });
  for (let p = 1; p <= pages; p++) {
    mk(String(p), p, { active: p === currentPage, ariaLabel: 'Page ' + p });
  }
  mk('→', currentPage + 1, { disabled: currentPage === pages, ariaLabel: 'Page suivante' });
}

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    currentPage = 1;
    renderProjects(true);
  });
});

// état initial : page 1, tous projets
renderProjects(false);

/* ═══ Modale détail projet ═════════════════════════════════════ */
if (EFFECTS.modal) {
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML =
    '<div class="modal-box" role="dialog" aria-modal="true" aria-label="Détail du projet">' +
    '<button class="modal-close" aria-label="Fermer">✕</button>' +
    '<div class="modal-content"></div></div>';
  document.body.appendChild(backdrop);
  const modalContent = backdrop.querySelector('.modal-content');
  const closeBtn = backdrop.querySelector('.modal-close');
  let lastFocus = null;

  function openModal(card) {
    const clone = document.createElement('div');
    const tag = card.querySelector('.tag-line');
    const h3 = card.querySelector('h3');
    const desc = card.querySelector('p');
    const feats = card.querySelector('ul.feats');
    const result = card.querySelector('.result');
    const chips = card.querySelector('.chips');
    if (tag) clone.appendChild(tag.cloneNode(true));
    if (h3) clone.appendChild(h3.cloneNode(true));
    if (desc) clone.appendChild(desc.cloneNode(true));
    if (feats) clone.appendChild(feats.cloneNode(true));
    if (result) clone.appendChild(result.cloneNode(true));
    if (chips) clone.appendChild(chips.cloneNode(true));
    modalContent.innerHTML = '';
    modalContent.appendChild(clone);
    lastFocus = document.activeElement;
    backdrop.classList.add('open');
    document.body.classList.add('modal-open');
    closeBtn.focus();
  }
  function closeModal() {
    backdrop.classList.remove('open');
    document.body.classList.remove('modal-open');
    if (lastFocus) lastFocus.focus();
  }
  closeBtn.addEventListener('click', closeModal);
  backdrop.addEventListener('click', e => { if (e.target === backdrop) closeModal(); });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && backdrop.classList.contains('open')) closeModal();
  });

  projectCards.forEach(card => {
    const actions = card.querySelector('.proj-actions');
    if (!actions) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn-details';
    b.textContent = '⊕ Détails';
    b.addEventListener('click', () => openModal(card));
    actions.appendChild(b);
  });
}

/* ═══ Bouton CV : affiché seulement si /cv.pdf existe ══════════ */
const cvBtn = document.getElementById('cvBtn');
if (cvBtn) {
  fetch('cv.pdf', { method: 'HEAD' })
    .then(r => { if (r.ok) cvBtn.hidden = false; })
    .catch(() => { /* fichier absent : le bouton reste masqué */ });
}

/* ═══ Formulaire de contact (Formspree AJAX) ═══════════════════ */
const form = document.getElementById('contactForm');
const formStatus = document.getElementById('formStatus');
if (form && formStatus) {
  if (!FORMSPREE_ID) {
    form.classList.add('hidden-form');
  } else {
    form.action = 'https://formspree.io/f/' + FORMSPREE_ID;
    form.addEventListener('submit', async e => {
      e.preventDefault();
      formStatus.className = 'form-status';

      if (form._gotcha && form._gotcha.value) return;

      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const message = form.message.value.trim();
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!name || !emailOk || message.length < 10) {
        formStatus.classList.add('err');
        formStatus.textContent = !emailOk && email
          ? 'Vérifiez votre adresse email.'
          : 'Remplissez tous les champs (message de 10 caractères minimum).';
        return;
      }

      const btn = document.getElementById('submitBtn');
      const original = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<span class="spinner"></span> Envoi en cours…';
      try {
        const res = await fetch(form.action, {
          method: 'POST',
          body: new FormData(form),
          headers: { 'Accept': 'application/json' }
        });
        if (res.ok) {
          formStatus.classList.add('ok');
          formStatus.textContent = 'Message envoyé — merci ! Je vous réponds au plus vite.';
          btn.innerHTML = '✓ Envoyé';
          form.reset();
          setTimeout(() => { btn.innerHTML = original; }, 3500);
        } else {
          throw new Error('HTTP ' + res.status);
        }
      } catch (err) {
        formStatus.classList.add('err');
        formStatus.textContent = 'Échec de l\'envoi. Réessayez ou écrivez directement à goure_wilfried@live.fr.';
        btn.innerHTML = original;
      } finally {
        btn.disabled = false;
      }
    });
  }
}

/* ═══ Couche « live » : données réelles en direct ════════════════
   Tout est en dégradation gracieuse : si une source ne répond pas,
   l'élément reste simplement masqué — rien ne casse.             */
(function liveLayer() {
  /* — Horloge d'Abidjan (GMT+0, pas de changement d'heure) — */
  const clock = document.getElementById('clock');
  if (clock) {
    const fmt = new Intl.DateTimeFormat('fr-FR', {
      hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Abidjan'
    });
    const tick = () => { clock.textContent = 'Abidjan ' + fmt.format(new Date()); };
    tick();
    setInterval(tick, 30000);
  }

  /* — Salutation pour les visiteurs qui reviennent — */
  try {
    if (localStorage.getItem('wg-visited')) {
      const r = document.getElementById('returning');
      if (r) r.hidden = false;
    } else {
      localStorage.setItem('wg-visited', new Date().toISOString());
    }
  } catch (e) { /* navigation privée : pas de persistance, tant pis */ }

  /* — Statistiques GitHub publiques en direct (cache session 5 min) — */
  const GH_USER = 'angewilfried05-spec';
  function cachedFetch(url, key, ttl) {
    try {
      const hit = JSON.parse(sessionStorage.getItem(key) || 'null');
      if (hit && Date.now() - hit.t < ttl) return Promise.resolve(hit.d);
    } catch (e) {}
    return fetch(url).then(r => {
      if (!r.ok) throw r.status;
      return r.json().then(d => {
        try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), d })); } catch (e) {}
        return d;
      });
    });
  }
  cachedFetch('https://api.github.com/users/' + GH_USER, 'wg-gh-user', 5 * 60 * 1000)
    .then(u => {
      const repos = document.getElementById('liveRepos');
      const followers = document.getElementById('liveFollowers');
      if (repos && typeof u.public_repos === 'number') {
        repos.querySelector('.live-v').textContent = u.public_repos;
        repos.hidden = false;
      }
      if (followers && typeof u.followers === 'number') {
        followers.querySelector('.live-v').textContent = u.followers;
        followers.hidden = false;
      }
    })
    .catch(() => { /* API inaccessible ou limite atteinte : lignes masquées */ });

  /* — Dernière mise à jour réelle du site (dernier commit public) — */
  const lu = document.getElementById('lastUpdate');
  if (lu) {
    cachedFetch('https://api.github.com/repos/' + GH_USER + '/' + GH_USER + '.github.io/commits?per_page=1', 'wg-gh-commit', 30 * 60 * 1000)
      .then(commits => {
        if (!commits.length) return;
        const d = new Date(commits[0].commit.committer.date);
        const fmt = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
        lu.textContent = 'Site mis à jour le ' + fmt.format(d) + ' — contenu en direct de GitHub';
        lu.hidden = false;
      })
      .catch(() => {});
  }
})();

