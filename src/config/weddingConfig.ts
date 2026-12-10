export interface TimelineItem {
  time: string;
  title: string;
  location: string;
  description: string;
}

export interface BusRouteInfo {
  id: string;
  label: string;
  departureTime: string;
  pickupPlace: string;
  address: string;
  lat: number;
  lng: number;
  returnTimes: string;
}

export interface HotelOption {
  name: string;
  category: string;
  distance: string;
  description: string;
  promoCode: string;
  bookingUrl: string;
}

export const WEDDING_CONFIG = {
  coupleNames: 'Sofía & Mateo',
  monogram: 'S & M',
  brideName: 'Sofía',
  groomName: 'Mateo',
  dateDisplay: '18 de septiembre de 2027',
  weekdayDisplay: 'Sábado, 18 de septiembre de 2027',
  timeDisplay: '17:30 h',
  isoDate: '2027-09-18T17:30:00+02:00',
  rsvpDeadline: '1 de agosto de 2027',
  city: 'Toledo',
  venue: {
    name: 'Finca Los Olivos de Cigarral',
    shortName: 'Finca Los Olivos',
    address: 'Camino del Cigarral Alto, 14 · 45005 Toledo',
    lat: 39.8495,
    lng: -4.0412,
    parkingNote: 'Aparcamiento privado vigilado en la entrada norte de la finca.',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=39.8495,-4.0412',
  },
  images: {
    heroCourtyard: '/src/assets/images/watercolor_hero_courtyard_1796795765772.jpg',
    banquetEvening: '/src/assets/images/watercolor_banquet_table_1796795766857.jpg',
    botanicalWreath: '/src/assets/images/watercolor_botanical_wreath_1796795766420.jpg',
    botanicalLiner: '/src/assets/images/watercolor_botanical_liner_1796795766313.jpg',
  },
  storyQuote:
    'Siete años después de aquel café improvisado bajo la lluvia, queremos reunir a quienes más queremos entre olivos centenarios para celebrar que la vida compartida sabe mucho mejor.',
  timeline: [
    {
      time: '17:30',
      title: 'Llegada y bienvenida',
      location: 'Patio de los Naranjos',
      description: 'Recepción de invitados con limonada fresca, vermut artesanal y música acústica.',
    },
    {
      time: '18:15',
      title: 'Ceremonia al aire libre',
      location: 'Jardín de los Olivos',
      description: 'Nuestros votos bajo la luz dorada de la tarde, acompañados de familia y amigos.',
    },
    {
      time: '19:30',
      title: 'Cóctel en los jardines',
      location: 'Mirador del Tajo',
      description: 'Aperitivos de temporada, estaciones en directo y brindis al atardecer.',
    },
    {
      time: '21:30',
      title: 'Cena bajo las guirnaldas',
      location: 'Claustro de Piedra',
      description: 'Banquete sentado a la luz de las velas. Indica tus alergias al confirmar.',
    },
    {
      time: '00:00',
      title: 'Primer baile y fiesta',
      location: 'Salón de la Almazara',
      description: 'Barra libre, recena de madrugada y las canciones que hayáis propuesto vosotros.',
    },
  ] as TimelineItem[],
  dressCode: {
    title: 'Cocktail de jardín · Etiqueta elegante',
    summary:
      'Traje oscuro o tonos tierra/azul marino; vestido midi o largo fluido. Queremos que disfrutéis cómodos hasta el amanecer.',
    tip: 'La ceremonia y el cóctel serán sobre césped y empedrado antiguo: recomendamos tacón ancho, cuña o zapato plano elegante. Por la noche refresca suavemente (16 °C), así que un chal o chaqueta ligera será bienvenido.',
  },
  busRoutes: [
    {
      id: 'madrid',
      label: 'Salida Madrid (Plaza de España)',
      departureTime: '16:15 h',
      pickupPlace: 'Plaza de España (frente al Hotel Riu)',
      address: 'Plaza de España, 28008 Madrid',
      lat: 40.4234,
      lng: -3.7122,
      returnTimes: 'Regresos escalonados a las 02:30 h y 04:30 h',
    },
    {
      id: 'toledo',
      label: 'Salida Toledo Centro (Zocodover)',
      departureTime: '17:00 h',
      pickupPlace: 'Dársena Miradero / Plaza de Zocodover',
      address: 'Paseo del Miradero, 45001 Toledo',
      lat: 39.8598,
      lng: -4.0211,
      returnTimes: 'Regresos continuos a partir de las 01:30 h hasta las 04:30 h',
    },
  ] as BusRouteInfo[],
  hotels: [
    {
      name: 'Hotel Cigarral del Bosque',
      category: '5 estrellas · A 4 min en coche',
      distance: '1,8 km de la finca',
      description:
        'Vistas panorámicas al casco histórico de Toledo y parada directa del autobús lanzadera.',
      promoCode: 'SOFIAYMATEO27',
      bookingUrl: 'https://www.google.com/search?q=Hotel+Cigarral+Toledo',
    },
    {
      name: 'Parador de Toledo',
      category: '4 estrellas · A 6 min en coche',
      distance: '2,9 km de la finca',
      description:
        'Arquitectura castellana tradicional con terraza sobre el valle del Tajo y desayuno incluido.',
      promoCode: 'BODA-SM-2027',
      bookingUrl: 'https://www.google.com/search?q=Parador+de+Toledo',
    },
    {
      name: 'Posada de la Sillería',
      category: 'Boutique · Centro histórico',
      distance: '12 min en coche / Bus desde Zocodover',
      description:
        'Palacete restaurado del siglo XVI ideal para quienes quieran pasear por el centro el domingo.',
      promoCode: 'SOFIAMATEO',
      bookingUrl: 'https://www.google.com/search?q=Posada+Silleria+Toledo',
    },
  ] as HotelOption[],
  gift: {
    title: 'Nuestro mejor regalo es teneros cerca',
    message:
      'Vuestra presencia en este día significa todo para nosotros. Si además queréis ayudarnos a preparar nuestra luna de miel por Japón en otoño, podéis hacerlo en el siguiente número de cuenta:',
    iban: 'ES64 2100 0418 4202 0019 8473',
    holder: 'Sofía Mendoza & Mateo Navarro',
  },
  allergyOptions: [
    'Sin gluten',
    'Sin lactosa',
    'Vegetariano',
    'Vegano',
    'Frutos secos',
    'Marisco',
  ] as const,
};
