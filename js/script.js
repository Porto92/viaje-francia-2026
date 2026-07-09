/* ============================================================
   ROADTRIP FRANCIA 2026 — script.js
   Lógica interactiva: mapas, checklist, presupuesto, galería
   ============================================================ */

/* ── Datos de la ruta ── */
const ROUTE_STOPS = [
  { name: 'Bilbao',              lat: 43.263,  lng: -2.935,  day: 1, type: 'start',   emoji: '🌆' },
  { name: 'Najac',               lat: 44.225,  lng: 1.976,   day: 1, type: 'village', emoji: '🏰' },
  { name: 'Belcastel',           lat: 44.396,  lng: 2.479,   day: 2, type: 'village', emoji: '🏯' },
  { name: 'Cordes-sur-Ciel',     lat: 44.072,  lng: 1.951,   day: 2, type: 'village', emoji: '⛪' },
  { name: 'Saint-Cirq-Lapopie',  lat: 44.469,  lng: 1.668,   day: 3, type: 'village', emoji: '🌄' },
  { name: 'Chemin de Halage',    lat: 44.454,  lng: 1.726,   day: 3, type: 'nature',  emoji: '🚶' },
  { name: 'Cajarc',              lat: 44.481,  lng: 1.840,   day: 3, type: 'village', emoji: '🏘️' },
  { name: 'Gouffre de Padirac',  lat: 44.855,  lng: 1.755,   day: 4, type: 'nature',  emoji: '🕳️' },
  { name: 'Carennac',            lat: 44.923,  lng: 1.729,   day: 4, type: 'village', emoji: '⛪' },
  { name: 'Loubressac',          lat: 44.893,  lng: 1.832,   day: 4, type: 'village', emoji: '🏰' },
  { name: 'Autoire',             lat: 44.867,  lng: 1.812,   day: 4, type: 'village', emoji: '🌿' },
  { name: 'Rocamadour',          lat: 44.799,  lng: 1.617,   day: 5, type: 'village', emoji: '⛪' },
  { name: 'Martel',              lat: 44.938,  lng: 1.620,   day: 6, type: 'village', emoji: '🛡️' },
  { name: 'Collonges-la-Rouge',  lat: 45.069,  lng: 1.658,   day: 6, type: 'village', emoji: '🔴' },
  { name: 'Curemonte',           lat: 45.104,  lng: 1.762,   day: 6, type: 'village', emoji: '🌾' },
  { name: 'Alojamiento (Lot)',   lat: 44.75,   lng: 1.72,    day: 0, type: 'home',    emoji: '🏡' },
];

/* Coordenadas del alojamiento base */
const ALOJ_COORD = { lat: 44.75, lng: 1.72 };

/* ── Colores por tipo de parada ── */
const STOP_COLORS = {
  start:   '#4A7B9D',
  village: '#5C6B3A',
  nature:  '#7A8F4E',
  home:    '#E8954A',
};

/* ── Color por día ── */
const DAY_COLORS = ['#5C6B3A','#4A7B9D','#7A8F4E','#9B6B3A','#8B4A9D','#D4843A','#3A7B8B'];

/* ============================================================
   NAVBAR — Scroll + Mobile toggle
   ============================================================ */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const toggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');

  // Sombra al hacer scroll
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    updateActiveNav();
  }, { passive: true });

  // Toggle mobile
  if (toggle) {
    toggle.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
  }

  // Cerrar menú al clicar un enlace
  if (navLinks) {
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => navLinks.classList.remove('open'));
    });
  }
}

/* Actualizar enlace activo en función del scroll */
function updateActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a');
  let current = '';

  sections.forEach(section => {
    const top = section.offsetTop - 100;
    if (window.scrollY >= top) current = section.id;
  });

  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === `#${current}`) link.classList.add('active');
  });
}

/* ============================================================
   SCROLL SUAVE + REVEAL ANIMATIONS
   ============================================================ */
function initScrollAnimations() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );

  document.querySelectorAll('.animate-in').forEach(el => observer.observe(el));
}

/* ============================================================
   MAPA GENERAL
   ============================================================ */
function initMainMap() {
  const mapEl = document.getElementById('map-main');
  if (!mapEl || typeof L === 'undefined') return;

  const map = L.map('map-main', {
    center: [44.6, 1.5],
    zoom: 8,
    zoomControl: true,
    scrollWheelZoom: false,
  });

  // Tiles elegantes (CartoDB Voyager)
  L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
    subdomains: 'abcd',
    maxZoom: 19
  }).addTo(map);

  // Dibujar ruta principal (Lot / Aveyron)
  const routeCoords = ROUTE_STOPS
    .filter(s => s.type !== 'start' && s.day > 0)
    .sort((a, b) => a.day - b.day || a.lat - b.lat)
    .map(s => [s.lat, s.lng]);

  L.polyline(routeCoords, {
    color: '#5C6B3A',
    weight: 3,
    opacity: 0.7,
    dashArray: '8, 4',
  }).addTo(map);

  // Añadir marcadores
  ROUTE_STOPS.forEach(stop => {
    if (stop.name === 'Alojamiento (Lot)') return; // lo añadimos aparte

    const color = STOP_COLORS[stop.type] || '#5C6B3A';
    const icon = L.divIcon({
      html: `<div style="
        background:${color};
        width:32px;height:32px;
        border-radius:50% 50% 50% 0;
        transform:rotate(-45deg);
        border:3px solid white;
        box-shadow:0 2px 8px rgba(0,0,0,0.25);
      "></div>`,
      className: '',
      iconSize: [32, 32],
      iconAnchor: [16, 32],
    });

    const marker = L.marker([stop.lat, stop.lng], { icon })
      .addTo(map)
      .bindPopup(`
        <div style="font-family:Poppins,sans-serif;min-width:160px">
          <div style="font-size:1.4rem;text-align:center;margin-bottom:0.4rem">${stop.emoji}</div>
          <strong style="font-size:0.95rem;color:#2C2820">${stop.name}</strong><br>
          <span style="font-size:0.75rem;color:#5C5040">Día ${stop.day}</span>
        </div>
      `, { maxWidth: 220 });
  });

  // Marcador alojamiento
  const homeIcon = L.divIcon({
    html: `<div style="background:#E8954A;width:36px;height:36px;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;font-size:18px;">🏡</div>`,
    className: '',
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  });

  L.marker([ALOJ_COORD.lat, ALOJ_COORD.lng], { icon: homeIcon })
    .addTo(map)
    .bindPopup('<strong style="font-family:Poppins,sans-serif">Centro de operaciones</strong><br><span style="font-size:0.75rem">Gîte du Lot</span>');
}

/* ============================================================
   MAPAS POR DÍA
   ============================================================ */
function initDayMaps() {
  if (typeof L === 'undefined') return;

  const dayMaps = [
    {
      id: 'map-day1',
      center: [44.0, -0.5],
      zoom: 6,
      stops: [
        { lat: 43.263, lng: -2.935, name: 'Bilbao', emoji: '🌆' },
        { lat: 44.225, lng: 1.976,  name: 'Najac',  emoji: '🏰' },
      ],
    },
    {
      id: 'map-day2',
      center: [44.2, 2.2],
      zoom: 9,
      stops: [
        { lat: 44.396, lng: 2.479, name: 'Belcastel',       emoji: '🏯' },
        { lat: 44.072, lng: 1.951, name: 'Cordes-sur-Ciel', emoji: '⛪' },
      ],
    },
    {
      id: 'map-day3',
      center: [44.47, 1.75],
      zoom: 10,
      stops: [
        { lat: 44.469, lng: 1.668, name: 'Saint-Cirq-Lapopie', emoji: '🌄' },
        { lat: 44.454, lng: 1.726, name: 'Chemin de Halage',   emoji: '🚶' },
        { lat: 44.481, lng: 1.840, name: 'Cajarc',             emoji: '🏘️' },
      ],
    },
    {
      id: 'map-day4',
      center: [44.87, 1.78],
      zoom: 10,
      stops: [
        { lat: 44.855, lng: 1.755, name: 'Gouffre de Padirac', emoji: '🕳️' },
        { lat: 44.923, lng: 1.729, name: 'Carennac',           emoji: '⛪' },
        { lat: 44.893, lng: 1.832, name: 'Loubressac',         emoji: '🏰' },
        { lat: 44.867, lng: 1.812, name: 'Autoire',            emoji: '🌿' },
      ],
    },
    {
      id: 'map-day5',
      center: [44.799, 1.617],
      zoom: 11,
      stops: [
        { lat: 44.799, lng: 1.617, name: 'Rocamadour', emoji: '⛪' },
      ],
    },
    {
      id: 'map-day6',
      center: [45.03, 1.64],
      zoom: 10,
      stops: [
        { lat: 44.938, lng: 1.620, name: 'Martel',             emoji: '🛡️' },
        { lat: 45.069, lng: 1.658, name: 'Collonges-la-Rouge', emoji: '🔴' },
        { lat: 45.104, lng: 1.762, name: 'Curemonte',          emoji: '🌾' },
      ],
    },
    {
      id: 'map-day7',
      center: [43.8, -0.5],
      zoom: 6,
      stops: [
        { lat: 44.75,  lng: 1.72,  name: 'Alojamiento Lot', emoji: '🏡' },
        { lat: 43.263, lng: -2.935, name: 'Bilbao',          emoji: '🌆' },
      ],
    },
  ];

  dayMaps.forEach((mapConfig, idx) => {
    const el = document.getElementById(mapConfig.id);
    if (!el) return;

    const dayMap = L.map(mapConfig.id, {
      center: mapConfig.center,
      zoom: mapConfig.zoom,
      zoomControl: false,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap &copy; CARTO',
      subdomains: 'abcd',
      maxZoom: 19,
    }).addTo(dayMap);

    const color = DAY_COLORS[idx] || '#5C6B3A';

    if (mapConfig.stops.length > 1) {
      L.polyline(mapConfig.stops.map(s => [s.lat, s.lng]), {
        color,
        weight: 3,
        opacity: 0.75,
        dashArray: '6, 3',
      }).addTo(dayMap);
    }

    mapConfig.stops.forEach(stop => {
      const icon = L.divIcon({
        html: `<div style="background:${color};width:28px;height:28px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:2px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.2);"></div>`,
        className: '',
        iconSize: [28, 28],
        iconAnchor: [14, 28],
      });
      L.marker([stop.lat, stop.lng], { icon })
        .addTo(dayMap)
        .bindTooltip(`${stop.emoji} ${stop.name}`, { permanent: false, direction: 'top' });
    });
  });
}

/* ============================================================
   MAPA ALOJAMIENTO
   ============================================================ */
function initAlojamientoMap() {
  const el = document.getElementById('map-alojamiento');
  if (!el || typeof L === 'undefined') return;

  const map = L.map('map-alojamiento', {
    center: [ALOJ_COORD.lat, ALOJ_COORD.lng],
    zoom: 10,
    zoomControl: false,
    scrollWheelZoom: false,
  });

  L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; OpenStreetMap &copy; CARTO',
    subdomains: 'abcd',
    maxZoom: 19,
  }).addTo(map);

  const homeIcon = L.divIcon({
    html: `<div style="background:#E8954A;width:36px;height:36px;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;font-size:18px;line-height:36px;text-align:center;">🏡</div>`,
    className: '',
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  });

  L.marker([ALOJ_COORD.lat, ALOJ_COORD.lng], { icon: homeIcon })
    .addTo(map)
    .bindPopup('<strong>Gîte de France — Centro base</strong><br>Lot, Occitanie')
    .openPopup();
}

/* ============================================================
   PRESUPUESTO — Calculadora interactiva
   ============================================================ */
function initBudgetCalculator() {
  const inputs = document.querySelectorAll('.budget-input');
  const totalEl = document.getElementById('budget-total');
  const perPersonEl = document.getElementById('budget-per-person');

  function calcTotal() {
    let total = 0;
    inputs.forEach(input => {
      const val = parseFloat(input.value) || 0;
      total += val;
    });
    if (totalEl) totalEl.textContent = `${total.toFixed(0)} €`;
    if (perPersonEl) perPersonEl.textContent = `${(total / 2).toFixed(0)} € por persona`;

    // Guardar en localStorage
    const values = {};
    inputs.forEach(input => { values[input.dataset.key] = input.value; });
    localStorage.setItem('viaje_budget', JSON.stringify(values));
  }

  // Restaurar valores guardados
  const saved = localStorage.getItem('viaje_budget');
  if (saved) {
    try {
      const values = JSON.parse(saved);
      inputs.forEach(input => {
        if (values[input.dataset.key] !== undefined) {
          input.value = values[input.dataset.key];
        }
      });
    } catch (e) { /* ignore */ }
  }

  inputs.forEach(input => {
    input.addEventListener('input', calcTotal);
  });

  calcTotal(); // inicial
}

/* ============================================================
   CHECKLIST — LocalStorage
   ============================================================ */
function initChecklist() {
  const items = document.querySelectorAll('.check-item');
  const STORAGE_KEY = 'viaje_checklist';
  let saved = {};

  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch (e) { saved = {}; }

  // Restaurar estado
  items.forEach(item => {
    const id = item.dataset.id;
    if (id && saved[id]) {
      item.classList.add('checked');
    }
  });

  items.forEach(item => {
    item.addEventListener('click', () => {
      item.classList.toggle('checked');
      const id = item.dataset.id;
      if (id) {
        saved[id] = item.classList.contains('checked');
        localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
      }
      updateProgress();
    });
  });

  function updateProgress() {
    const total = items.length;
    const checked = document.querySelectorAll('.check-item.checked').length;
    const pct = total > 0 ? Math.round((checked / total) * 100) : 0;

    const fill = document.getElementById('progress-fill');
    const text = document.getElementById('progress-text');

    if (fill) fill.style.width = `${pct}%`;
    if (text) text.textContent = `${checked} de ${total} completados (${pct}%)`;
  }

  updateProgress();
}

/* ============================================================
   LIGHTBOX — Galería
   ============================================================ */
function initLightbox() {
  const lightbox = document.getElementById('lightbox');
  const lbContent = document.getElementById('lb-content');
  const lbCaption = document.getElementById('lb-caption');
  const lbClose = document.getElementById('lb-close');

  if (!lightbox) return;

  document.querySelectorAll('.gallery-item').forEach(item => {
    item.addEventListener('click', () => {
      const inner = item.querySelector('.gallery-item-inner');
      const emoji = inner?.dataset.emoji || '🌄';
      const caption = item.querySelector('.gallery-overlay span')?.textContent || '';

      // Extraer URL de imagen de fondo si existe
      const bgStyle = inner?.style.background || '';
      const urlMatch = bgStyle.match(/url\(['"]?([^'")\s]+)['"]?\)/);

      if (lbContent) {
        if (urlMatch) {
          // Mostrar imagen real en el lightbox
          lbContent.innerHTML = '';
          lbContent.style.backgroundImage = `url('${urlMatch[1]}')`;
          lbContent.style.backgroundSize = 'contain';
          lbContent.style.backgroundRepeat = 'no-repeat';
          lbContent.style.backgroundPosition = 'center';
          lbContent.style.backgroundColor = '#111';
          lbContent.textContent = '';
        } else {
          lbContent.style.backgroundImage = '';
          lbContent.style.backgroundColor = '';
          lbContent.textContent = emoji;
        }
      }
      if (lbCaption) lbCaption.textContent = caption;

      lightbox.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
  });

  function closeLightbox() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  if (lbClose) lbClose.addEventListener('click', closeLightbox);

  lightbox.addEventListener('click', e => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeLightbox();
  });
}

/* ============================================================
   SMOOTH SCROLL para el botón "Comenzar viaje"
   ============================================================ */
function initHeroButton() {
  const btn = document.getElementById('btn-start');
  if (btn) {
    btn.addEventListener('click', () => {
      document.getElementById('indice')?.scrollIntoView({ behavior: 'smooth' });
    });
  }
}

/* ============================================================
   ÍNDICE — Scroll a días
   ============================================================ */
function initIndexCards() {
  document.querySelectorAll('.day-card[data-target]').forEach(card => {
    card.addEventListener('click', () => {
      const target = document.getElementById(card.dataset.target);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

/* ============================================================
   FECHA DE GENERACIÓN en el footer
   ============================================================ */
function setGenerationDate() {
  const el = document.getElementById('gen-date');
  if (el) {
    const now = new Date();
    el.textContent = now.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
  }
}

/* ============================================================
   MINI MAPA DE PORTADA (Francia)
   ============================================================ */
function initHeroMap() {
  const el = document.getElementById('map-hero');
  if (!el || typeof L === 'undefined') return;

  const map = L.map('map-hero', {
    center: [46.5, 2.3],
    zoom: 4,
    zoomControl: false,
    attributionControl: false,
    scrollWheelZoom: false,
    dragging: false,
    touchZoom: false,
    doubleClickZoom: false,
    keyboard: false,
  });

  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    subdomains: 'abcd',
    maxZoom: 8,
  }).addTo(map);

  // Punto destacado de la región
  const regionIcon = L.divIcon({
    html: `<div style="background:#a8c068;width:10px;height:10px;border-radius:50%;border:2px solid white;box-shadow:0 0 8px rgba(168,192,104,0.8);"></div>`,
    className: '',
    iconSize: [10, 10],
    iconAnchor: [5, 5],
  });

  L.marker([44.7, 1.7], { icon: regionIcon }).addTo(map);
}

/* ============================================================
   PEAJES — Calculadora de peajes (toggle info)
   ============================================================ */
function initTollInfo() {
  document.querySelectorAll('.toll-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.target);
      if (target) target.classList.toggle('hidden');
      btn.textContent = target?.classList.contains('hidden') ? 'Ver detalle' : 'Ocultar';
    });
  });
}

/* ============================================================
   INIT GENERAL
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initScrollAnimations();
  initHeroButton();
  initIndexCards();
  setGenerationDate();
  initBudgetCalculator();
  initChecklist();
  initLightbox();
  initTollInfo();

  // Mapas (Leaflet puede tardar un momento en cargarse)
  setTimeout(() => {
    initMainMap();
    initDayMaps();
    initAlojamientoMap();
    initHeroMap();
  }, 300);
});
