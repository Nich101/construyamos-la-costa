// Capas y Balnearios de Canelones (Canelones entre arroyos: Río de la Plata y Río Santa Lucía)
// Diseñado por NiCh
// Faja Costera desde Arroyo Solís Chico a Arroyo Solís Grande hasta la Ruta Interbalnearia

// Puntos detallados de la ribera costera
const coastline_coords = [
  [-55.7142, -34.7663], // Boca Solís Chico
  [-55.7050, -34.7645],
  [-55.6980, -34.7628],
  [-55.6932, -34.7621], // Las Vegas
  [-55.6826, -34.7616], // La Floresta
  [-55.6791, -34.7620], // Hotel Casino La Floresta
  [-55.6738, -34.7624], // Calle Negra
  [-55.6686, -34.7645], // Costa Azul
  [-55.6622, -34.7673], // Sarandí
  [-55.6594, -34.7695],
  [-55.6534, -34.7762], // Club Costa Azul
  [-55.6440, -34.7771], // Bello Horizonte
  [-55.6381, -34.7755], // Guazuvirá Nuevo
  [-55.6260, -34.7735],
  [-55.6133, -34.7716], // Guazuvirá Viejo
  [-55.6005, -34.7717], // San Luis
  [-55.5939, -34.7736], // San Luis Timón
  [-55.5775, -34.7826], // San Luis Este
  [-55.5675, -34.7837], // Los Titanes
  [-55.5618, -34.7846], // La Tuna
  [-55.5545, -34.7894], // Araminda
  [-55.5468, -34.7891], // Santa Lucía del Este
  [-55.5381, -34.7920],
  [-55.5307, -34.7956], // Corralitos
  [-55.5059, -34.7941], // Biarritz
  [-55.4999, -34.7948], // Cuchilla Alta
  [-55.4870, -34.7975], // El Galeón / Sierra del Mar
  [-55.4768, -34.7958], // Santa Ana
  [-55.4644, -34.7942],
  [-55.4516, -34.7932], // Balneario Argentino
  [-55.4437, -34.7919],
  [-55.4194, -34.7902], // Jaureguiberry
  [-55.4118, -34.7896],
  [-55.4080, -34.7902],
  [-55.4005, -34.7890]  // Boca Solís Grande
];

// Eje de la Ruta Interbalnearia Líber Seregni
const interbalnearia_coords = [
  [-55.7115, -34.7577], // Puente Solís Chico
  [-55.7030, -34.7562],
  [-55.6960, -34.7550], // Entrada Las Vegas
  [-55.6880, -34.7542],
  [-55.6790, -34.7538], // Intercambiador La Floresta (Ruta 35)
  [-55.6690, -34.7550],
  [-55.6560, -34.7580], // Entrada Costa Azul
  [-55.6420, -34.7600], // Entrada Bello Horizonte
  [-55.6250, -34.7640], // Entrada Guazuvirá
  [-55.5970, -34.7660], // Entrada San Luis
  [-55.5800, -34.7700],
  [-55.5680, -34.7740], // Entrada Los Titanes / La Tuna
  [-55.5520, -34.7770], // Entrada Araminda
  [-55.5350, -34.7810], // Entrada Santa Lucía del Este
  [-55.5180, -34.7825],
  [-55.5030, -34.7830], // Entrada Cuchilla Alta / Biarritz
  [-55.4850, -34.7845], // Entrada El Galeón
  [-55.4720, -34.7850], // Entrada Santa Ana
  [-55.4450, -34.7845], // Entrada Balneario Argentino
  [-55.4190, -34.7810], // Entrada Jaureguiberry
  [-55.4060, -34.7825],
  [-55.3950, -34.7850]  // Puente Solís Grande
];

// Faja Costera Polygon
const faja_costera_poly = [
  ...coastline_coords,
  [-55.3980, -34.7880],
  [-55.3950, -34.7850],
  ...[...interbalnearia_coords].reverse(),
  [-55.7125, -34.7600],
  [-55.7135, -34.7630],
  coastline_coords[0]
];

// Franja Dorada de Playa (Sand Ribbon) ~ 120 metros de ancho
const sand_ribbon_poly = [
  ...coastline_coords,
  [-55.4020, -34.7878],
  ...coastline_coords.map(pt => [pt[0], pt[1] + 0.0018]).reverse(),
  coastline_coords[0]
];

// Cursos de agua interiores
const arroyos_floresta = [
  {
    nombre: "Arroyo Solís Chico",
    coords: [
      [-55.7142, -34.7663], [-55.7130, -34.7620], [-55.7115, -34.7577],
      [-55.7080, -34.7450], [-55.7000, -34.7200]
    ]
  },
  {
    nombre: "Arroyo Sarandí",
    coords: [
      [-55.6700, -34.7650], [-55.6710, -34.7580], [-55.6730, -34.7520]
    ]
  },
  {
    nombre: "Arroyo del Bagre",
    coords: [
      [-55.6500, -34.7760], [-55.6520, -34.7680], [-55.6530, -34.7590]
    ]
  },
  {
    nombre: "Arroyo La Tuna",
    coords: [
      [-55.5618, -34.7846], [-55.5640, -34.7780], [-55.5680, -34.7720]
    ]
  },
  {
    nombre: "Arroyo de la Coronilla",
    coords: [
      [-55.5250, -34.7930], [-55.5230, -34.7860], [-55.5210, -34.7800]
    ]
  },
  {
    nombre: "Arroyo Solís Grande",
    coords: [
      [-55.4005, -34.7890], [-55.3980, -34.7870], [-55.3950, -34.7850],
      [-55.3900, -34.7750], [-55.3850, -34.7600]
    ]
  }
];

// Lista completa de Balnearios y Playas de Canelones agrupados por Municipio
// Coordenadas verificadas sobre la línea de costa real (OpenStreetMap)
// Diseñado por NiCh
const balnearios = [
  // --- Municipio de Santa Lucía (Playas del Río Santa Lucía) ---
  { nombre: "Santa Lucía (Río)", lat: -34.45340, lng: -56.39800, km: "Río Santa Lucía", municipio: "Santa Lucía", zona: "Playas del Río", desc: "Playa fluvial emblemática del Río Santa Lucía, camping, pasarelas y deportes náuticos." },

  // --- Municipio de Aguas Corrientes (Playas del Río Santa Lucía) ---
  { nombre: "Aguas Corrientes (Río)", lat: -34.52134, lng: -56.38790, km: "Río Santa Lucía", municipio: "Aguas Corrientes", zona: "Playas del Río", desc: "Histórica villa de las aguas corrientes, remansos y playa sobre el río." },

  // --- Municipio de Los Cerrillos (Playas del Río Santa Lucía) ---
  { nombre: "Parador Tajes (Río)", lat: -34.61047, lng: -56.46126, km: "Río Santa Lucía", municipio: "Los Cerrillos", zona: "Playas del Río", desc: "Playa de río, muelle, deportes náuticos y reserva forestal en Los Cerrillos." },

  // --- Municipio de San Ramón (Playas del Río Santa Lucía) ---
  { nombre: "San Ramón (Río)", lat: -34.28179, lng: -55.95559, km: "Río Santa Lucía", municipio: "San Ramón", zona: "Playas del Río", desc: "Costanera verde y playas de arena sobre el curso alto del Río Santa Lucía." },

  // --- Municipio de Paso Carrasco ---
  { nombre: "Paso Carrasco", lat: -34.86212, lng: -56.04188, km: "km 16", municipio: "Paso Carrasco", zona: "Rambla Costanera", desc: "Parques lacustres y conexión con la costa." },

  // --- Municipio de Ciudad de la Costa (Río de la Plata) ---
  { nombre: "Barra de Carrasco", lat: -34.87721, lng: -56.02420, km: "km 16-18", municipio: "Ciudad de la Costa", zona: "Ciudad de la Costa", desc: "Playa y rambla costanera en el límite con Montevideo sobre el Arroyo Carrasco." },
  { nombre: "Parque Carrasco", lat: -34.86461, lng: -56.00550, km: "km 19", municipio: "Ciudad de la Costa", zona: "Ciudad de la Costa", desc: "Playa ancha de arenas finas, dunas y clubes náuticos." },
  { nombre: "Shangrilá", lat: -34.85832, lng: -55.99350, km: "km 20", municipio: "Ciudad de la Costa", zona: "Ciudad de la Costa", desc: "Extensas arenas blancas, médanos y pasarelas de madera." },
  { nombre: "San José de Carrasco", lat: -34.85090, lng: -55.98200, km: "km 21", municipio: "Ciudad de la Costa", zona: "Ciudad de la Costa", desc: "Playa deportiva, bajadas accesibles y clubes costeros." },
  { nombre: "Lagomar", lat: -34.84369, lng: -55.97100, km: "km 22-23", municipio: "Ciudad de la Costa", zona: "Ciudad de la Costa", desc: "Lagunas costeras, arena fina y miradores al atardecer." },
  { nombre: "Solymar", lat: -34.83460, lng: -55.95300, km: "km 24-25", municipio: "Ciudad de la Costa", zona: "Ciudad de la Costa", desc: "Dunas agrestes, deportes náuticos y recreación." },
  { nombre: "Montes de Solymar", lat: -34.82272, lng: -55.92700, km: "km 26", municipio: "Ciudad de la Costa", zona: "Ciudad de la Costa", desc: "Entorno arbolado, bajadas a la playa y tranquilidad." },
  { nombre: "El Pinar", lat: -34.80747, lng: -55.90100, km: "km 28-31", municipio: "Ciudad de la Costa", zona: "Ciudad de la Costa", desc: "Gran playa, pinares costeros y desembocadura del Arroyo Pando." },

  // --- Municipio de Salinas ---
  { nombre: "Neptunia", lat: -34.79455, lng: -55.87000, km: "km 34-36", municipio: "Salinas", zona: "Costa de Oro", desc: "Desembocadura del Arroyo Pando, peaje y playa agreste." },
  { nombre: "Pinamar", lat: -34.78980, lng: -55.85000, km: "km 37", municipio: "Salinas", zona: "Costa de Oro", desc: "Arenas suaves, pinos y tranquilidad familiar." },
  { nombre: "Pinepark", lat: -34.78648, lng: -55.84250, km: "km 38", municipio: "Salinas", zona: "Costa de Oro", desc: "Entorno residencial verde entre Pinamar y Salinas." },
  { nombre: "Salinas", lat: -34.78363, lng: -55.83500, km: "km 39-41", municipio: "Salinas", zona: "Costa de Oro", desc: "Arco de Salinas, obelisco, centro comercial y extensa playa." },
  { nombre: "Marindia", lat: -34.77909, lng: -55.82350, km: "km 42", municipio: "Salinas", zona: "Costa de Oro", desc: "Playa abierta, cordón dunar protegido y pinos." },

  // --- Municipio de Atlántida ---
  { nombre: "Fortín de Santa Rosa", lat: -34.77308, lng: -55.80450, km: "km 43", municipio: "Atlántida", zona: "Costa de Oro", desc: "Histórica hostería, bosque centenario y playa pintoresca." },
  { nombre: "Villa Argentina", lat: -34.76988, lng: -55.77650, km: "km 44", municipio: "Atlántida", zona: "Costa de Oro", desc: "El Águila (La Quimera), barrancas y miradores panorámicos." },
  { nombre: "Atlántida", lat: -34.77511, lng: -55.76100, km: "km 45-46", municipio: "Atlántida", zona: "Costa de Oro", desc: "Capital turística de Canelones, Playa Mansa, Playa Brava y centro cultural." },
  { nombre: "Las Toscas", lat: -34.77351, lng: -55.73800, km: "km 47-48", municipio: "Atlántida", zona: "Costa de Oro", desc: "Playa familiar, clubes de pesca y deportes de arena." },

  // --- Municipio de Parque del Plata ---
  { nombre: "Parque del Plata", lat: -34.76639, lng: -55.71750, km: "km 49-51", municipio: "Parque del Plata", zona: "Costa de Oro", desc: "Rambla del Arroyo Solís Chico, deportes náuticos y gran playa." },
  { nombre: "Las Vegas", lat: -34.76081, lng: -55.69350, km: "km 51", municipio: "Parque del Plata", zona: "Costa de Oro", desc: "Playa agreste junto a la desembocadura de Solís Chico." },

  // --- Municipio de La Floresta ---
  { nombre: "La Floresta", lat: -34.76064, lng: -55.67800, km: "km 52-54", municipio: "La Floresta", zona: "Costa de Oro", desc: "Balneario histórico fundado en 1909, rambla arbolada, Hotel Casino." },
  { nombre: "Costa Azul", lat: -34.76654, lng: -55.65900, km: "km 55", municipio: "La Floresta", zona: "Costa de Oro", desc: "Playa rocosa y arenosa, Club Costa Azul y gran vida comunitaria." },
  { nombre: "Bello Horizonte", lat: -34.77523, lng: -55.64350, km: "km 57", municipio: "La Floresta", zona: "Costa de Oro", desc: "Tranquilidad, bosques de pinos y extensas arenas." },
  { nombre: "Guazuvirá Nuevo", lat: -34.77240, lng: -55.63100, km: "km 58", municipio: "La Floresta", zona: "Costa de Oro", desc: "Cordón dunar activo y fuerte compromiso vecinal con la conservación." },
  { nombre: "Guazuvirá Viejo", lat: -34.77021, lng: -55.61350, km: "km 60", municipio: "La Floresta", zona: "Costa de Oro", desc: "Pesca artesanal, dunas vírgenes y monte psamófilo." },
  { nombre: "San Luis", lat: -34.77212, lng: -55.59250, km: "km 62", municipio: "La Floresta", zona: "Costa de Oro", desc: "Gran curva de playa, bajadas tradicionales y gastronomía." },
  { nombre: "Los Titanes", lat: -34.78238, lng: -55.56700, km: "km 64", municipio: "La Floresta", zona: "Costa de Oro", desc: "Club social y deportivo, actividades náuticas y recreativas." },
  { nombre: "La Tuna", lat: -34.78295, lng: -55.56100, km: "km 65", municipio: "La Floresta", zona: "Costa de Oro", desc: "Playa agreste, pasarelas de madera y arroyo meandriforme." },
  { nombre: "Araminda", lat: -34.78649, lng: -55.55400, km: "km 66", municipio: "La Floresta", zona: "Costa de Oro", desc: "Punta de rocas, pozas marinas y gran pesquero costero." },
  { nombre: "Santa Lucía del Este", lat: -34.78989, lng: -55.53850, km: "km 68", municipio: "La Floresta", zona: "Costa de Oro", desc: "Aguas oceánicas claras, barrancas arboladas y calas." },
  { nombre: "Biarritz", lat: -34.79269, lng: -55.50650, km: "km 70", municipio: "La Floresta", zona: "Costa de Oro", desc: "Dunas suaves y entorno natural agreste." },
  { nombre: "Cuchilla Alta", lat: -34.79394, lng: -55.49700, km: "km 72", municipio: "La Floresta", zona: "Costa de Oro", desc: "Famoso por su chorro natural de agua dulce y las barrancas más altas de Canelones." },
  { nombre: "El Galeón / Sierra del Mar", lat: -34.79595, lng: -55.48650, km: "km 73", municipio: "La Floresta", zona: "Costa de Oro", desc: "Playa de arenas gruesas y vegetación marítima." },
  { nombre: "Santa Ana", lat: -34.79363, lng: -55.47150, km: "km 74", municipio: "La Floresta", zona: "Costa de Oro", desc: "Bosques de pinos y eucaliptos que bajan hasta el mar." },
  { nombre: "Balneario Argentino", lat: -34.79194, lng: -55.45350, km: "km 75", municipio: "La Floresta", zona: "Costa de Oro", desc: "Playas abiertas y amplias fajas de dunas vivas." },
  { nombre: "San Antonio", lat: -34.78996, lng: -55.43200, km: "km 76", municipio: "La Floresta", zona: "Costa de Oro", desc: "Pesquero rocoso, dunas y entorno calmo." },
  { nombre: "Jaureguiberry", lat: -34.78885, lng: -55.40550, km: "km 78-80", municipio: "La Floresta", zona: "Costa de Oro", desc: "Ecoparque, escuela sustentable y desembocadura del Solís Grande." }
];

const COSTA_LAYERS = {
  fajaCosteraGeoJSON: {
    type: "Feature",
    properties: {
      name: "Costas y Playas de Canelones",
      descripcion: "Costas de Canelones sobre el Río de la Plata y playas sobre el Río Santa Lucía. Diseñado por NiCh."
    },
    geometry: {
      type: "Polygon",
      coordinates: [faja_costera_poly]
    }
  },
  sandRibbonGeoJSON: {
    type: "Feature",
    properties: { name: "Franja de Playa y Dunas" },
    geometry: {
      type: "Polygon",
      coordinates: [sand_ribbon_poly]
    }
  },
  interbalneariaGeoJSON: {
    type: "Feature",
    properties: { name: "Ruta Interbalnearia General Líber Seregni" },
    geometry: {
      type: "LineString",
      coordinates: interbalnearia_coords
    }
  },
  arroyos: arroyos_floresta,
  balnearios: balnearios
};
