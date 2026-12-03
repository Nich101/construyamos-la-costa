// Construyamos la Costa · Canelones entre arroyos
// Diseñado por NiCh
// Stickers ilustrados (Doodle Art) con anclaje matemático de alta precisión

document.addEventListener('DOMContentLoaded', () => {
  // Estado de la aplicación
  let map;
  let activeTileLayer;
  let currentMapStyle = 'satellite'; // Siempre empieza en Satélite Real
  let placedMarkers = []; // Inicia 100% VACÍO, sin íconos previos
  let activeFilterCat = 'all';
  let placingMarkerType = null;
  let isAdminMode = true; // Modo Administrador por defecto
  let activePlacementSize = 48; // Tamaño activo para nuevos stickers (S, M, L, XL)
  let soundEnabled = true;
  let labelsAlwaysVisible = false; // Control de visualización de etiquetas

  // Audio sintetizado Web Audio API (efectos de sonido lúdicos sin archivos externos)
  let audioCtx = null;
  function playPopSound(freq = 520, duration = 0.08) {
    if (!soundEnabled) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.5, audioCtx.currentTime + duration);
      gain.gain.setValueAtTime(0.18, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) {}
  }

  // Proveedores de mapa base temáticos (100% libres de API key y sin marcas de agua)
  const TILE_PROVIDERS = {
    illustrated: () => L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      crossOrigin: true,
      attribution: '© OpenStreetMap contributors · Diseñado por NiCh'
    }),
    callejero_antiguo: () => L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      crossOrigin: true,
      attribution: '© OpenStreetMap contributors · Diseñado por NiCh'
    }),
    pirate: () => L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      crossOrigin: true,
      attribution: '© OpenStreetMap · Diseñado por NiCh'
    }),
    satellite: () => L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19,
      crossOrigin: true,
      attribution: '© Esri, Maxar · Diseñado por NiCh'
    }),
    topo: () => L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19,
      crossOrigin: true,
      attribution: '© Esri, HERE, Garmin · Diseñado por NiCh'
    })
  };

  // Límites para abarcar toda la costa de Canelones y las playas del Río Santa Lucía
  const CANELONES_BOUNDS = L.latLngBounds(
    [-34.98, -56.55], // Sudoeste (Río de la Plata y desembocadura del Río Santa Lucía)
    [-34.20, -55.30]  // Noreste (San Ramón, Jaureguiberry y Solís Grande)
  );

  // 1. Inicialización del Mapa
  function initMap() {
    // SIN NINGÚN POLÍGONO EN EL MAPA (Lienzo 100% limpio y despejado)
    map = L.map('map', {
      center: [-34.77, -55.70],
      zoom: 11,
      minZoom: 9,
      maxZoom: 19,
      maxBounds: CANELONES_BOUNDS,
      maxBoundsViscosity: 0.8,
      zoomControl: false
    });

    // Control de zoom
    L.control.zoom({ position: 'topleft' }).addTo(map);

    // Cargar mapa base inicial: siempre Satélite Real
    setMapStyle('satellite', true);

    // Manejo de zoom para evitar colisiones de etiquetas cuando se aleja el mapa
    updateZoomCompactMode();
    map.on('zoomend', updateZoomCompactMode);

    // Configurar eventos de arrastrar y soltar
    setupMapEvents();

    // Cargar autoguardado previo si existe
    loadAutoSave();
  }

  // Al alejar el mapa (zoom < 14), oculta etiquetas de texto para evitar el empastado visto en la captura
  function updateZoomCompactMode() {
    const mapEl = document.getElementById('map');
    if (!mapEl) return;
    if (labelsAlwaysVisible) {
      mapEl.classList.remove('zoom-compact-mode');
    } else if (map.getZoom() < 14) {
      mapEl.classList.add('zoom-compact-mode');
    } else {
      mapEl.classList.remove('zoom-compact-mode');
    }
  }

  // 2. Alternar entre Estilos y Temáticas de Mapa Base
  function setMapStyle(style, silent = false) {
    if (!TILE_PROVIDERS[style]) return;
    currentMapStyle = style;

    if (activeTileLayer) {
      map.removeLayer(activeTileLayer);
    }
    activeTileLayer = TILE_PROVIDERS[style]();
    activeTileLayer.addTo(map);
    activeTileLayer.bringToBack();

    const container = document.getElementById('mapCanvasArea');
    if (container) {
      container.className = 'map-canvas-area map-style-' + style;
    }

    const select = document.getElementById('selectBasemap');
    if (select && select.value !== style) {
      select.value = style;
    }

    const styleNames = {
      illustrated: 'Cómic Costero Ilustrado 🎨',
      callejero_antiguo: 'Callejero de Época (Plano Retro) 🏛️',
      pirate: 'Mapa Pirata del Tesoro 🏴‍☠️',
      satellite: 'Satélite Real de Alta Resolución 🛰️',
      topo: 'Topográfico & Relieve 🧭'
    };
    if (!silent) {
      showToast(`Fondo: ${styleNames[style] || style}`, '🗺️');
    }
  }

  // 3. Renderizar Inventario Vertical de Stickers Ilustrados
  function renderDockInventory() {
    const grid = document.getElementById('dockInventory');
    if (!grid) return;
    grid.innerHTML = '';

    const searchInput = document.getElementById('dockSearchInput');
    const searchTerm = searchInput ? searchInput.value.toLowerCase().trim() : '';

    const filtered = MARKER_CATALOG.filter(m => {
      const matchCat = (activeFilterCat === 'all' || m.categoria === activeFilterCat || (Array.isArray(m.categorias) && m.categorias.includes(activeFilterCat)));
      const matchSearch = (!searchTerm || 
        m.titulo.toLowerCase().includes(searchTerm) || 
        m.badgeLabel.toLowerCase().includes(searchTerm) || 
        m.descripcion.toLowerCase().includes(searchTerm)
      );
      return matchCat && matchSearch;
    });

    filtered.forEach(m => {
      const card = document.createElement('div');
      card.className = 'game-item-card';
      card.draggable = true;
      card.dataset.markerType = m.type;

      card.innerHTML = `
        <div class="game-item-avatar">
          <svg viewBox="0 0 32 32">
            ${m.svgContent}
          </svg>
        </div>
        <div class="game-item-name">${m.titulo}</div>
        <div class="game-item-tag">${m.badgeLabel}</div>
        <div class="game-drag-badge">✋ Arrastrar</div>
      `;

      card.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', m.type);
        e.dataTransfer.effectAllowed = 'copy';
        playPopSound(440, 0.05);
      });

      card.addEventListener('click', () => {
        placingMarkerType = m.type;
        playPopSound(500, 0.06);
        const msg = (window.innerWidth <= 768) ?
          `Tocá en la playa o calle para colocar "${m.titulo}"` :
          `Hacé clic en la playa o calle para colocar "${m.titulo}"`;
        showToast(msg, '🎯');
        document.getElementById('map').style.cursor = 'crosshair';

        // En pantallas móviles, colapsar suavemente el inventario para dejar ver todo el mapa
        if (window.innerWidth <= 768) {
          collapseDockMobile();
        }
      });

      grid.appendChild(card);
    });
  }

  // 4. Configurar eventos de colocación (Drag & Drop y Clic)
  function setupMapEvents() {
    const mapDiv = document.getElementById('map');

    mapDiv.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
    });

    mapDiv.addEventListener('drop', (e) => {
      e.preventDefault();
      if (!isAdminMode) return;

      const markerType = e.dataTransfer.getData('text/plain');
      if (!markerType) return;

      const rect = mapDiv.getBoundingClientRect();
      const containerPoint = L.point(e.clientX - rect.left, e.clientY - rect.top);
      const latlng = map.containerPointToLatLng(containerPoint);

      createPlacedMarker(markerType, latlng, { size: activePlacementSize });
    });

    map.on('click', (e) => {
      if (placingMarkerType && isAdminMode) {
        createPlacedMarker(placingMarkerType, e.latlng, { size: activePlacementSize });
        placingMarkerType = null;
        mapDiv.style.cursor = '';
      }
    });
  }

  // 5. Crear Marcador en el Mapa con Anclaje Fijo a la Coordenada Real
  function createPlacedMarker(type, latlng, customProps = {}) {
    const def = MARKER_CATALOG.find(m => m.type === type);
    if (!def) return;

    const id = 'marker_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
    const size = customProps.size || def.defaultSize || activePlacementSize;
    const title = customProps.title || def.titulo;
    const badge = customProps.badge !== undefined ? customProps.badge : def.badgeLabel;
    const notes = customProps.notes || '';

    // Generar sticker con anclaje exacto en la base de la ilustración
    const divIcon = createDoodleStickerIcon(def, size, badge);

    const marker = L.marker([latlng.lat, latlng.lng], {
      icon: divIcon,
      draggable: isAdminMode,
      zIndexOffset: 1000
    });

    const markerData = {
      id,
      type,
      title,
      badge,
      notes,
      size,
      lat: latlng.lat,
      lng: latlng.lng,
      leafletMarker: marker,
      def
    };

    marker.on('dragend', (e) => {
      const newPos = e.target.getLatLng();
      markerData.lat = newPos.lat;
      markerData.lng = newPos.lng;
      playPopSound(560, 0.07);
      saveAutoSave();
    });

    marker.on('click', () => {
      playPopSound(600, 0.08);
      showMarkerInPlaceCard(markerData);
    });

    marker.addTo(map);
    placedMarkers.push(markerData);

    playPopSound(720, 0.1);
    updatePlacedCount();
    renderPlacedList();
    saveAutoSave();

    showToast(`"${def.titulo}" colocado en el mapa`, '🎨');
    return markerData;
  }

  // Generador de ícono con anclaje en el centro inferior de la ilustración [size/2, size]
  function createDoodleStickerIcon(def, size, badge) {
    const totalHeight = size + 16;
    return L.divIcon({
      className: 'leaflet-doodle-sticker',
      html: createStickerIconSVG(def, { size, label: badge, showLabel: true }),
      iconSize: [size, totalHeight],
      iconAnchor: [size / 2, size] // ¡Ancla exactamente en el pie del sticker!
    });
  }

  // 6. Tarjeta Flotante In-Place con controles de tamaño y eliminación
  function showMarkerInPlaceCard(m) {
    const content = `
      <div style="min-width: 220px;">
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
          <div style="width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
            <svg viewBox="0 0 32 32" style="width: 32px; height: 32px;">${m.def.svgContent}</svg>
          </div>
          <div>
            <div style="font-family: var(--font-game); font-size: 0.95rem; font-weight: 700; color: #1e293b; line-height: 1.1;">
              ${m.title}
            </div>
            <div style="font-size: 0.68rem; font-weight: 800; color: #0284c7;">
              ${m.badge}
            </div>
          </div>
        </div>

        <p style="font-size: 0.75rem; color: #475569; margin-bottom: 8px; line-height: 1.25;">
          ${m.notes || m.def.descripcion}
        </p>

        ${isAdminMode ? `
        <div style="display: flex; align-items: center; justify-content: space-between; padding-top: 6px; border-top: 1.5px dashed #cbd5e1;">
          <div style="display: flex; align-items: center; gap: 4px;">
            <span style="font-size: 0.7rem; font-weight: 800; color: #64748b;">Tamaño:</span>
            <button class="game-btn" style="padding: 2px 7px; font-size: 0.75rem;" onclick="window.resizePlacedMarker('${m.id}', -6)">-</button>
            <span style="font-size: 0.75rem; font-weight: 800; color: #0284c7;">${m.size}px</span>
            <button class="game-btn" style="padding: 2px 7px; font-size: 0.75rem;" onclick="window.resizePlacedMarker('${m.id}', +6)">+</button>
          </div>
          <button class="game-btn game-btn-danger" style="padding: 2px 8px; font-size: 0.7rem;" onclick="window.deletePlacedMarker('${m.id}')">
            🗑️
          </button>
        </div>
        ` : ''}
      </div>
    `;

    L.popup({ className: 'game-marker-card-popup', offset: [0, -m.size] })
      .setLatLng([m.lat, m.lng])
      .setContent(content)
      .openOn(map);
  }

  // Funciones de redimensionamiento y borrado
  window.resizePlacedMarker = function(markerId, delta) {
    const m = placedMarkers.find(item => item.id === markerId);
    if (!m) return;
    const newSize = Math.max(26, Math.min(88, m.size + delta));
    m.size = newSize;
    m.leafletMarker.setIcon(createDoodleStickerIcon(m.def, m.size, m.badge));
    playPopSound(500 + delta * 20, 0.05);
    renderPlacedList();
    saveAutoSave();
    showMarkerInPlaceCard(m);
  };

  window.deletePlacedMarker = function(markerId) {
    const idx = placedMarkers.findIndex(m => m.id === markerId);
    if (idx !== -1) {
      map.closePopup();
      map.removeLayer(placedMarkers[idx].leafletMarker);
      placedMarkers.splice(idx, 1);
      playPopSound(320, 0.09);
      updatePlacedCount();
      renderPlacedList();
      saveAutoSave();
      showToast('Elemento eliminado', '🗑️');
    }
  };

  // 7. Lista de Elementos en el Cajón Inferior del Dock
  function renderPlacedList() {
    const list = document.getElementById('dockPlacedList');
    if (!list) return;
    list.innerHTML = '';

    if (placedMarkers.length === 0) {
      list.innerHTML = `
        <div style="text-align: center; padding: 1.5rem 0.5rem; color: #94a3b8; font-size: 0.75rem;">
          <div style="font-size: 1.6rem; margin-bottom: 0.2rem;">🏖️</div>
          El mapa está vacío.<br>Tomá stickers de la caja y arrastralos al mapa.
        </div>
      `;
      return;
    }

    placedMarkers.forEach(m => {
      const item = document.createElement('div');
      item.className = 'placed-mini-item';
      item.innerHTML = `
        <div style="display: flex; align-items: center; gap: 6px; overflow: hidden;">
          <div style="width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
            <svg viewBox="0 0 32 32" style="width: 20px; height: 20px;">${m.def.svgContent}</svg>
          </div>
          <span style="font-family: var(--font-game); font-size: 0.75rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
            ${m.title} (${m.size}px)
          </span>
        </div>
        <div style="display: flex; gap: 3px;">
          <button class="game-btn" style="padding: 1px 5px; font-size: 0.7rem;" title="Reducir" onclick="window.resizePlacedMarker('${m.id}', -6)">-</button>
          <button class="game-btn" style="padding: 1px 5px; font-size: 0.7rem;" title="Aumentar" onclick="window.resizePlacedMarker('${m.id}', +6)">+</button>
          <button class="game-btn" style="padding: 1px 5px; font-size: 0.65rem;" title="Enfocar" onclick="window.focusPlacedMarker('${m.id}')">🎯</button>
        </div>
      `;
      list.appendChild(item);
    });
  }

  window.focusPlacedMarker = function(markerId) {
    const m = placedMarkers.find(item => item.id === markerId);
    if (!m) return;
    map.setView([m.lat, m.lng], 16, { animate: true });
    showMarkerInPlaceCard(m);
  };

  function updatePlacedCount() {
    const count = placedMarkers.length;
    const badge = document.getElementById('placedCountBadge');
    const label = document.getElementById('placedCount');
    if (badge) badge.textContent = count;
    if (label) label.textContent = count;
  }

  // 8. Barra Inferior de Balnearios y Playas de Canelones agrupados por Municipio (41 balnearios)
  // Coordenadas centradas con precisión sobre la franja costera real
  const MUNICIPIO_CENTERS = {
    all: { lat: -34.780, lng: -55.720, zoom: 11 },
    'La Floresta': { lat: -34.780, lng: -55.550, zoom: 12 },
    'Atlántida': { lat: -34.773, lng: -55.770, zoom: 13 },
    'Salinas': { lat: -34.786, lng: -55.845, zoom: 13 },
    'Parque del Plata': { lat: -34.763, lng: -55.706, zoom: 14 },
    'Ciudad de la Costa': { lat: -34.843, lng: -55.965, zoom: 12 },
    'Paso Carrasco': { lat: -34.862, lng: -56.042, zoom: 14 },
    'Playas del Río': { lat: -34.470, lng: -56.300, zoom: 10 }
  };

  let activeMunicipioFilter = 'all';
  let activeBalnearioName = '';

  function focusBalneario(b) {
    if (!b) return;
    activeBalnearioName = b.nombre;
    map.setView([b.lat, b.lng], 15, { animate: true });
    playPopSound(480, 0.06);
    showToast(`Vista de ${b.nombre} (Mun. ${b.municipio})`, '📍');
  }

  function renderBalneariosBar(highlightBeachSelect = false) {
    const bar = document.getElementById('gameBalneariosBar');
    if (!bar) return;
    bar.innerHTML = '';

    const listToRender = COSTA_LAYERS.balnearios.filter(b => {
      if (activeMunicipioFilter === 'all') return true;
      if (activeMunicipioFilter === 'Playas del Río') return b.zona === 'Playas del Río';
      return b.municipio === activeMunicipioFilter;
    });

    // Construir opciones del desplegable de Playas / Balnearios (agrupadas por municipio si está en "Todos")
    let beachOptionsHTML = `<option value="" ${!activeBalnearioName ? 'selected' : ''}>🏖️ Elegir playa (${listToRender.length})...</option>`;
    if (activeMunicipioFilter === 'all') {
      const grouped = {};
      listToRender.forEach(b => {
        const grp = b.zona === 'Playas del Río' ? `Playas del Río · ${b.municipio}` : `Mun. ${b.municipio}`;
        if (!grouped[grp]) grouped[grp] = [];
        grouped[grp].push(b);
      });
      Object.entries(grouped).forEach(([grpLabel, items]) => {
        beachOptionsHTML += `<optgroup label="${grpLabel}">`;
        items.forEach(b => {
          const sel = activeBalnearioName === b.nombre ? 'selected' : '';
          beachOptionsHTML += `<option value="${b.nombre}" ${sel}>${b.nombre}</option>`;
        });
        beachOptionsHTML += `</optgroup>`;
      });
    } else {
      listToRender.forEach(b => {
        const sel = activeBalnearioName === b.nombre ? 'selected' : '';
        beachOptionsHTML += `<option value="${b.nombre}" ${sel}>🏖️ ${b.nombre}</option>`;
      });
    }

    // Cabezal con los dos desplegables claros: Municipio -> Playa / Balneario
    const header = document.createElement('div');
    header.className = 'balnearios-bar-header';
    header.innerHTML = `
      <div class="balnearios-select-group">
        <span class="balnearios-bar-label">🏛️ Municipio:</span>
        <select id="selectMunicipio" class="balneario-mun-select" aria-label="Elegir municipio" title="Filtrar balnearios por municipio">
          <option value="all" ${activeMunicipioFilter === 'all' ? 'selected' : ''}>🏛️ Todos (41)</option>
          <option value="La Floresta" ${activeMunicipioFilter === 'La Floresta' ? 'selected' : ''}>🏛️ La Floresta (17)</option>
          <option value="Atlántida" ${activeMunicipioFilter === 'Atlántida' ? 'selected' : ''}>🏛️ Atlántida (4)</option>
          <option value="Salinas" ${activeMunicipioFilter === 'Salinas' ? 'selected' : ''}>🏛️ Salinas (5)</option>
          <option value="Parque del Plata" ${activeMunicipioFilter === 'Parque del Plata' ? 'selected' : ''}>🏛️ Parque del Plata (2)</option>
          <option value="Ciudad de la Costa" ${activeMunicipioFilter === 'Ciudad de la Costa' ? 'selected' : ''}>🏛️ Ciudad de la Costa (8)</option>
          <option value="Paso Carrasco" ${activeMunicipioFilter === 'Paso Carrasco' ? 'selected' : ''}>🏛️ Paso Carrasco (1)</option>
          <option value="Playas del Río" ${activeMunicipioFilter === 'Playas del Río' ? 'selected' : ''}>🌊 Playas del Río (4)</option>
        </select>
      </div>
      <div class="balnearios-select-group">
        <span class="balnearios-bar-label">🏖️ Playa:</span>
        <select id="selectBalneario" class="balneario-beach-select ${highlightBeachSelect ? 'select-pulse-hint' : ''}" aria-label="Elegir playa o balneario" title="Elegí el balneario o playa para volar en el mapa">
          ${beachOptionsHTML}
        </select>
      </div>
    `;
    bar.appendChild(header);

    // Contenedor de botones rápidos (visible en pantallas de escritorio amplias)
    const pillsWrap = document.createElement('div');
    pillsWrap.className = 'balnearios-pills-wrap';
    pillsWrap.id = 'balneariosPillsWrap';

    let lastMunicipio = '';
    listToRender.forEach(b => {
      if (activeMunicipioFilter === 'all' && b.municipio !== lastMunicipio) {
        lastMunicipio = b.municipio;
        const tag = document.createElement('span');
        tag.className = 'mun-divider-badge';
        tag.textContent = `🏛️ ${b.municipio}`;
        pillsWrap.appendChild(tag);
      }

      const pill = document.createElement('button');
      pill.className = `balneario-game-pill ${activeBalnearioName === b.nombre ? 'active' : ''}`;
      pill.textContent = b.nombre;
      pill.title = `${b.nombre} (${b.km}) · Mun. ${b.municipio} - ${b.desc}`;
      pill.addEventListener('click', () => {
        focusBalneario(b);
        const selBeach = document.getElementById('selectBalneario');
        if (selBeach) selBeach.value = b.nombre;
        pillsWrap.querySelectorAll('.balneario-game-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
      });
      pillsWrap.appendChild(pill);
    });

    bar.appendChild(pillsWrap);

    const selMun = document.getElementById('selectMunicipio');
    if (selMun) {
      selMun.addEventListener('change', (e) => {
        activeMunicipioFilter = e.target.value;
        activeBalnearioName = '';
        playPopSound(520, 0.05);
        renderBalneariosBar(true);
        if (MUNICIPIO_CENTERS[activeMunicipioFilter]) {
          const c = MUNICIPIO_CENTERS[activeMunicipioFilter];
          map.setView([c.lat, c.lng], c.zoom, { animate: true });
          showToast(`Municipio: ${activeMunicipioFilter === 'all' ? 'Todos los Balnearios' : activeMunicipioFilter} · Elegí una playa`, '🏛️');
        }
      });
    }

    const selBeach = document.getElementById('selectBalneario');
    if (selBeach) {
      selBeach.addEventListener('change', (e) => {
        const chosenName = e.target.value;
        if (!chosenName) return;
        const found = COSTA_LAYERS.balnearios.find(b => b.nombre === chosenName);
        if (found) {
          focusBalneario(found);
          pillsWrap.querySelectorAll('.balneario-game-pill').forEach(p => {
            p.classList.toggle('active', p.textContent === found.nombre);
          });
        }
      });
    }
  }

  // 10. Alternar Etiquetas Siempre / Compactas
  const btnToggleLabels = document.getElementById('btnToggleLabels');
  if (btnToggleLabels) {
    btnToggleLabels.addEventListener('click', () => {
      labelsAlwaysVisible = !labelsAlwaysVisible;
      btnToggleLabels.innerHTML = labelsAlwaysVisible ? '🏷️ Etiquetas: On' : '🏷️ Etiquetas: Auto';
      updateZoomCompactMode();
      showToast(labelsAlwaysVisible ? 'Etiquetas siempre visibles' : 'Etiquetas compactas en vista general', '🏷️');
    });
  }

  // 11. Sonido Sí/No
  const btnSound = document.getElementById('btnToggleSound');
  if (btnSound) {
    btnSound.addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      btnSound.textContent = soundEnabled ? '🔊' : '🔇';
      showToast(soundEnabled ? 'Sonidos activados' : 'Sonidos desactivados', '🎵');
    });
  }

  // 12. Vaciar Mapa
  const btnClear = document.getElementById('btnClearMap');
  if (btnClear) {
    btnClear.addEventListener('click', () => {
      if (placedMarkers.length === 0) return;
      if (confirm('¿Vaciar todo el mapa?')) {
        map.closePopup();
        placedMarkers.forEach(m => map.removeLayer(m.leafletMarker));
        placedMarkers = [];
        updatePlacedCount();
        renderPlacedList();
        saveAutoSave();
        showToast('Mapa vaciado', '🗑️');
      }
    });
  }

  // 13. Selector de Tamaño Previo (S, M, L, XL)
  document.querySelectorAll('.size-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.size-chip').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activePlacementSize = parseInt(btn.dataset.size, 10);
      playPopSound(520, 0.04);
    });
  });

  // 14. Selector de Estilos de Fondo de Mapa Base
  const selectBasemap = document.getElementById('selectBasemap');
  if (selectBasemap) {
    selectBasemap.addEventListener('change', (e) => {
      setMapStyle(e.target.value);
      playPopSound(540, 0.05);
    });
  }

  // 14.5 Selector de Tema Visual: siempre enciende por defecto en Estética Simple y Clara
  function initTheme() {
    localStorage.removeItem('construyamos_costa_theme');
    const defaultTheme = 'clean';
    document.body.setAttribute('data-theme', defaultTheme);
    const selectTheme = document.getElementById('selectTheme');
    if (selectTheme) {
      selectTheme.value = defaultTheme;
      selectTheme.addEventListener('change', (e) => {
        const theme = e.target.value;
        document.body.setAttribute('data-theme', theme);
        playPopSound(660, 0.06);
        const themeNames = {
          clean: 'Estética Simple y Clara ✨',
          gaming: 'Gaming (Lúdico) 🎮',
          canelones: 'Institucional Canelones 🌿',
          dark: 'Modo Oscuro 🌙'
        };
        showToast(`Tema: ${themeNames[theme] || theme}`, '🎨');
      });
    }
  }

  // 15. Búsqueda y Filtros de Categoría
  const searchInput = document.getElementById('dockSearchInput');
  if (searchInput) searchInput.addEventListener('input', renderDockInventory);

  document.querySelectorAll('.dock-cat-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.dock-cat-chip').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilterCat = btn.dataset.cat;
      playPopSound(460, 0.04);
      renderDockInventory();
    });
  });

  // Autoguardado en LocalStorage
  function saveAutoSave() {
    try {
      const data = {
        marcadores: placedMarkers.map(m => ({
          type: m.type,
          title: m.title,
          badge: m.badge,
          notes: m.notes,
          size: m.size,
          lat: m.lat,
          lng: m.lng
        }))
      };
      localStorage.setItem('costa_floresta_game_v2', JSON.stringify(data));
    } catch (e) {}
  }

  function loadAutoSave() {
    try {
      const saved = localStorage.getItem('costa_floresta_game_v2');
      if (saved) {
        const data = JSON.parse(saved);
        if (data.marcadores && data.marcadores.length > 0) {
          data.marcadores.forEach(pm => {
            createPlacedMarker(pm.type, { lat: pm.lat, lng: pm.lng }, {
              title: pm.title,
              badge: pm.badge,
              notes: pm.notes,
              size: pm.size
            });
          });
        }
      }
    } catch (e) {}
  }

  function showToast(text, icon = '✨') {
    const t = document.getElementById('toastNotice');
    if (!t) return;
    document.getElementById('toastIcon').textContent = icon;
    document.getElementById('toastText').textContent = text;
    t.classList.add('show');
    clearTimeout(window._toastTimeout);
    window._toastTimeout = setTimeout(() => {
      t.classList.remove('show');
    }, 2800);
  }

  // 16. Control de Cajón Desplegable en Móviles (Bottom Drawer Sheet)
  function collapseDockMobile() {
    const dock = document.getElementById('gameDock');
    const btn = document.getElementById('btnToggleDockMobile');
    if (dock) dock.classList.remove('dock-expanded');
    if (btn) btn.textContent = '▲ Fichas';
  }

  function expandDockMobile() {
    const dock = document.getElementById('gameDock');
    const btn = document.getElementById('btnToggleDockMobile');
    if (dock) dock.classList.add('dock-expanded');
    if (btn) btn.textContent = '▼ Ocultar';
    playPopSound(500, 0.05);
  }

  function setupMobileDock() {
    const btn = document.getElementById('btnToggleDockMobile');
    const handle = document.getElementById('dockMobileHandle');
    const dock = document.getElementById('gameDock');

    if (btn) {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (dock && dock.classList.contains('dock-expanded')) {
          collapseDockMobile();
        } else {
          expandDockMobile();
        }
      });
    }

    if (handle) {
      handle.addEventListener('click', () => {
        if (dock && dock.classList.contains('dock-expanded')) {
          collapseDockMobile();
        } else {
          expandDockMobile();
        }
      });
    }
  }

  // 17. Pantalla de Bienvenida con Instructivo de Uso Rápido
  function setupWelcomeModal() {
    const modal = document.getElementById('welcomeModal');
    const btnStart = document.getElementById('btnStartBuilding');
    const btnClose = document.getElementById('btnCloseHelp');
    const btnHelp = document.getElementById('btnOpenHelp');

    function openModal() {
      if (modal) modal.classList.add('show');
      playPopSound(560, 0.06);
    }

    function closeModal() {
      if (modal) modal.classList.remove('show');
      playPopSound(720, 0.08);
      try {
        localStorage.setItem('construyamos_costa_welcome_seen', 'true');
      } catch (e) {}
    }

    if (btnStart) btnStart.addEventListener('click', closeModal);
    if (btnClose) btnClose.addEventListener('click', closeModal);
    if (btnHelp) btnHelp.addEventListener('click', openModal);

    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
      });
    }

    // Mostrar automáticamente en la primera visita
    try {
      const hasSeen = localStorage.getItem('construyamos_costa_welcome_seen');
      if (!hasSeen) {
        setTimeout(openModal, 450);
      }
    } catch (e) {}
  }

  // 18. Exportación y Guardado de Mapas en KML / KMZ (Google Earth, QGIS, GPS)
  function generateKML() {
    const escapeXML = (str) => {
      if (!str) return '';
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
    };

    let placemarksKML = '';
    placedMarkers.forEach(m => {
      const title = escapeXML(m.title || m.type);
      const badge = escapeXML(m.badge || '');
      const notes = escapeXML(m.notes || '');
      const lat = m.lat;
      const lng = m.lng;

      placemarksKML += `
      <Placemark>
        <name>${title}</name>
        <description><![CDATA[
          <div style="font-family: sans-serif; font-size: 13px; line-height: 1.4;">
            <h2 style="margin: 0 0 6px 0; color: #0284c7;">${title}</h2>
            ${badge ? `<p><b>Categoría / Uso:</b> ${badge}</p>` : ''}
            ${notes ? `<p><b>Notas / Equipamiento:</b> ${notes}</p>` : ''}
            <p><b>Coordenadas GPS:</b> ${lat.toFixed(5)}, ${lng.toFixed(5)}</p>
            <hr style="border: 0; border-top: 1px solid #ccc; margin: 8px 0;"/>
            <small style="color: #666;">Construido en Construyamos la Costa (Canelones entre arroyos) · Diseñado por NiCh</small>
          </div>
        ]]></description>
        <Point>
          <coordinates>${lng},${lat},0</coordinates>
        </Point>
      </Placemark>`;
    });

    let balneariosKML = '';
    if (COSTA_LAYERS && COSTA_LAYERS.balnearios) {
      COSTA_LAYERS.balnearios.forEach(b => {
        balneariosKML += `
      <Placemark>
        <name>${escapeXML(b.nombre)}</name>
        <description><![CDATA[
          <div style="font-family: sans-serif; font-size: 13px;">
            <b>Balneario / Playa:</b> ${escapeXML(b.nombre)}<br/>
            <b>Municipio:</b> ${escapeXML(b.municipio)}<br/>
            <b>Ubicación:</b> ${escapeXML(b.km)} (${escapeXML(b.zona)})<br/>
            <p>${escapeXML(b.desc)}</p>
            <small>Canelones entre arroyos · Diseñado por NiCh</small>
          </div>
        ]]></description>
        <Point>
          <coordinates>${b.lng},${b.lat},0</coordinates>
        </Point>
      </Placemark>`;
      });
    }

    return `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>Construyamos la Costa - Canelones</name>
    <description>Mapa costero construido con Construyamos la Costa (Canelones entre arroyos). Diseñado por NiCh.</description>
    <Folder>
      <name>Stickers y Equipamiento Creado (${placedMarkers.length})</name>
      ${placemarksKML}
    </Folder>
    <Folder>
      <name>Referencia: Balnearios y Playas de Canelones (41)</name>
      ${balneariosKML}
    </Folder>
  </Document>
</kml>`;
  }

  function downloadFile(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 150);
  }

  function exportKML() {
    const kml = generateKML();
    const blob = new Blob([kml], { type: 'application/vnd.google-earth.kml+xml;charset=utf-8' });
    downloadFile(blob, 'construyamos-la-costa.kml');
    playPopSound(720, 0.08);
    showToast('Archivo KML descargado exitosamente', '📥');
  }

  function exportKMZ() {
    const kml = generateKML();
    if (typeof JSZip !== 'undefined') {
      const zip = new JSZip();
      zip.file('doc.kml', kml);
      zip.generateAsync({ type: 'blob' }).then(blob => {
        downloadFile(blob, 'construyamos-la-costa.kmz');
        playPopSound(720, 0.08);
        showToast('Archivo KMZ descargado exitosamente', '📦');
      }).catch(err => {
        console.error(err);
        exportKML();
      });
    } else {
      exportKML();
    }
  }

  function copyKMLToClipboard() {
    const kml = generateKML();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(kml).then(() => {
        playPopSound(720, 0.08);
        showToast('Código KML copiado al portapapeles', '📋');
      }).catch(() => fallbackCopy(kml));
    } else {
      fallbackCopy(kml);
    }
  }

  function fallbackCopy(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    showToast('Código KML copiado al portapapeles', '📋');
  }

  // 18. Captura de Imagen del Mapa (html2canvas) y Compartir Foto por WhatsApp
  async function captureMapCanvas() {
    const mapEl = document.getElementById('map');
    if (!mapEl) throw new Error('Contenedor de mapa no encontrado');

    showToast('Generando captura del mapa...', '📸');

    if (typeof html2canvas === 'undefined') {
      throw new Error('Librería html2canvas no disponible');
    }

    // Ocultar temporalmente los controles de zoom para una foto limpia
    const zoomControls = document.querySelector('.leaflet-control-zoom');
    if (zoomControls) zoomControls.style.visibility = 'hidden';

    // Expandir ligeramente las teselas (tiles) para evitar costuras/líneas subpixel al rasterizar con html2canvas
    const tiles = mapEl.querySelectorAll('.leaflet-tile');
    tiles.forEach(tile => {
      tile.dataset.origW = tile.style.width;
      tile.dataset.origH = tile.style.height;
      const currentW = parseFloat(tile.style.width || 256);
      const currentH = parseFloat(tile.style.height || 256);
      tile.style.width = (currentW + 1.5) + 'px';
      tile.style.height = (currentH + 1.5) + 'px';
    });

    try {
      const canvas = await html2canvas(mapEl, {
        useCORS: true,
        allowTaint: false,
        logging: false,
        scale: 2, // Usar entero estricto (2x) para evitar redondeos subpixel que generan líneas
        backgroundColor: '#05192d',
        ignoreElements: (element) => {
          return element.classList && element.classList.contains('leaflet-control-zoom');
        }
      });
      return canvas;
    } catch (err) {
      console.error('Error al capturar mapa con html2canvas:', err);
      throw err;
    } finally {
      if (zoomControls) zoomControls.style.visibility = '';
      tiles.forEach(tile => {
        tile.style.width = tile.dataset.origW || '';
        tile.style.height = tile.dataset.origH || '';
        delete tile.dataset.origW;
        delete tile.dataset.origH;
      });
    }
  }

  async function downloadMapScreenshot() {
    try {
      const canvas = await captureMapCanvas();
      canvas.toBlob(blob => {
        if (!blob) {
          showToast('No se pudo generar la imagen del mapa', '⚠️');
          return;
        }
        downloadFile(blob, 'mapa-construyamos-la-costa.jpg');
        playPopSound(720, 0.08);
        showToast('Captura JPG descargada exitosamente', '📸');
      }, 'image/jpeg', 0.92);
    } catch (e) {
      showToast('Error al generar la foto del mapa', '⚠️');
    }
  }

  async function shareScreenshotViaWhatsApp() {
    try {
      const canvas = await captureMapCanvas();
      canvas.toBlob(async blob => {
        if (!blob) {
          showToast('No se pudo generar la imagen del mapa', '⚠️');
          return;
        }

        const file = new File([blob], 'mapa-construyamos-la-costa.jpg', { type: 'image/jpeg' });

        // Intentar compartir la foto real por WhatsApp mediante Web Share API
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({
              files: [file],
              title: 'Foto del Mapa · Construyamos la Costa',
              text: '¡Mirá la foto del mapa costero de Canelones que construí en Construyamos la Costa!'
            });
            playPopSound(720, 0.08);
            showToast('Foto compartida exitosamente', '💬');
            return;
          } catch (shareErr) {
            if (shareErr.name === 'AbortError') return;
          }
        }

        // Fallback para computadoras de escritorio:
        downloadFile(blob, 'mapa-construyamos-la-costa.jpg');
        const msg = encodeURIComponent('📸 ¡Mirá la foto del mapa costero de Canelones que creé en Construyamos la Costa! (Te adjunto la imagen recién descargada)');
        window.open(`https://api.whatsapp.com/send?text=${msg}`, '_blank');
        showToast('Foto descargada: adjuntala en tu chat de WhatsApp', '💬');
      }, 'image/jpeg', 0.92);
    } catch (e) {
      showToast('Error al generar la foto del mapa', '⚠️');
    }
  }

  // 19. Compartir y Exportar Archivos de Mapa (KMZ / KML / WhatsApp)
  async function shareFileViaWhatsApp(type = 'kmz') {
    const kml = generateKML();
    let file = null;
    const filename = (type === 'kmz') ? 'construyamos-la-costa.kmz' : 'construyamos-la-costa.kml';

    try {
      if (type === 'kmz' && typeof JSZip !== 'undefined') {
        const zip = new JSZip();
        zip.file('doc.kml', kml);
        const blob = await zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.google-earth.kmz' });
        file = new File([blob], filename, { type: 'application/vnd.google-earth.kmz' });
      } else {
        const blob = new Blob([kml], { type: 'application/vnd.google-earth.kml+xml' });
        file = new File([blob], filename, { type: 'application/vnd.google-earth.kml+xml' });
      }

      // Web Share API para compartir el archivo real directamente a WhatsApp en celulares o tablets
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'Mapa Construyamos la Costa',
          text: 'Te comparto el archivo del mapa costero de Canelones (Google Earth / KMZ) creado en Construyamos la Costa.'
        });
        playPopSound(720, 0.08);
        showToast('Archivo compartido exitosamente', '💬');
        return;
      }
    } catch (e) {
      if (e.name !== 'AbortError') console.error('Error Web Share:', e);
    }

    // Si el navegador no permite compartir archivos directamente (ej. desktop / WhatsApp Web):
    if (type === 'kmz') exportKMZ();
    else exportKML();

    const msg = encodeURIComponent('🌊 Te comparto el archivo del mapa costero de Canelones (Google Earth KMZ/KML) que creé en Construyamos la Costa. Podés abrirlo en Google Earth o en tu GPS.');
    window.open(`https://api.whatsapp.com/send?text=${msg}`, '_blank');
    showToast('Archivo descargado: adjuntalo en tu chat de WhatsApp', '💬');
  }

  // 20. Compartir la Web App (Enlace directo vía Web Share API, WhatsApp o Portapapeles)
  const APP_PUBLIC_URL = 'https://nich101.github.io/construyamos-la-costa/';
  const APP_SHARE_TITLE = 'Construyamos la Costa · Canelones entre arroyos';
  const APP_SHARE_TEXT = '🏖️ ¡Te comparto Construyamos la Costa! Una app interactiva y lúdica para explorar y diseñar los balnearios y playas de Canelones (ideal para planificar en comunidad o jugar con niños).';

  async function shareWebApp() {
    if (navigator.share) {
      try {
        await navigator.share({
          title: APP_SHARE_TITLE,
          text: APP_SHARE_TEXT,
          url: APP_PUBLIC_URL
        });
        playPopSound(720, 0.08);
        showToast('¡Gracias por compartir Construyamos la Costa!', '📲');
        return;
      } catch (err) {
        if (err.name === 'AbortError') return;
      }
    }
    copyAppLink();
  }

  function shareAppViaWhatsApp() {
    const msg = encodeURIComponent(`${APP_SHARE_TEXT}\n👉 ${APP_PUBLIC_URL}`);
    window.open(`https://api.whatsapp.com/send?text=${msg}`, '_blank');
    playPopSound(720, 0.08);
    showToast('Abriendo WhatsApp para compartir la app...', '💬');
  }

  function copyAppLink() {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(APP_PUBLIC_URL).then(() => {
        playPopSound(720, 0.08);
        showToast('Enlace de la app copiado al portapapeles', '🔗');
      }).catch(() => {
        fallbackCopy(APP_PUBLIC_URL);
        showToast('Enlace de la app copiado al portapapeles', '🔗');
      });
    } else {
      fallbackCopy(APP_PUBLIC_URL);
      showToast('Enlace de la app copiado al portapapeles', '🔗');
    }
  }

  function setupShareModal() {
    const modal = document.getElementById('shareMapModal');
    const btnOpen = document.getElementById('btnOpenShareModal');
    const btnShareApp = document.getElementById('btnShareApp');
    const btnClose = document.getElementById('btnCloseShareModal');
    const btnDone = document.getElementById('btnDoneShare');
    const btnSharePhotoWhatsApp = document.getElementById('btnSharePhotoWhatsApp');
    const btnDownloadScreenshot = document.getElementById('btnDownloadScreenshot');
    const btnShareFileWhatsApp = document.getElementById('btnShareFileWhatsApp');
    const btnKMZ = document.getElementById('btnDownloadKMZ');
    const btnKML = document.getElementById('btnDownloadKML');
    const btnShareAppWhatsApp = document.getElementById('btnShareAppWhatsApp');
    const btnCopyAppLink = document.getElementById('btnCopyAppLink');
    const countEl = document.getElementById('shareMarkersCount');

    function openModal() {
      if (countEl) countEl.textContent = placedMarkers.length;
      if (modal) modal.classList.add('show');
      playPopSound(560, 0.06);
    }

    function closeModal() {
      if (modal) modal.classList.remove('show');
      playPopSound(420, 0.05);
    }

    if (btnOpen) btnOpen.addEventListener('click', openModal);
    if (btnShareApp) btnShareApp.addEventListener('click', shareWebApp);
    if (btnClose) btnClose.addEventListener('click', closeModal);
    if (btnDone) btnDone.addEventListener('click', closeModal);

    if (btnSharePhotoWhatsApp) {
      btnSharePhotoWhatsApp.addEventListener('click', shareScreenshotViaWhatsApp);
    }

    if (btnDownloadScreenshot) {
      btnDownloadScreenshot.addEventListener('click', downloadMapScreenshot);
    }

    if (btnShareFileWhatsApp) {
      btnShareFileWhatsApp.addEventListener('click', () => {
        shareFileViaWhatsApp('kmz');
      });
    }

    if (btnKMZ) btnKMZ.addEventListener('click', exportKMZ);
    if (btnKML) btnKML.addEventListener('click', exportKML);
    if (btnShareAppWhatsApp) btnShareAppWhatsApp.addEventListener('click', shareAppViaWhatsApp);
    if (btnCopyAppLink) btnCopyAppLink.addEventListener('click', copyAppLink);

    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
      });
    }
  }

  // Inicialización
  initTheme();
  initMap();
  renderDockInventory();
  renderBalneariosBar();
  renderPlacedList();
  setupMobileDock();
  setupWelcomeModal();
  setupShareModal();
});
