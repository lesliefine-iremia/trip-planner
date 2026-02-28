export type Activity = {
  id: string;
  name: string;
  desc: string;
  category: string;
  date?: string;
  bookAhead?: boolean;
  url?: string;
};

export const categories = [
  { key: "datespecific", label: "Date-Specific Events", color: "#92400e", bg: "#fef9c3" },
  { key: "museums", label: "Museums", color: "#5b21b6", bg: "#ede9fe" },
  { key: "sightseeing", label: "Sightseeing & Day Trips", color: "#0c4a6e", bg: "#e0f2fe" },
  { key: "food", label: "Food & Markets", color: "#c2410c", bg: "#fff7ed" },
  { key: "active", label: "Active & Outdoors", color: "#065f46", bg: "#ecfdf5" },
  { key: "nightlife", label: "Nightlife & Entertainment", color: "#9d174d", bg: "#fdf2f8" },
  { key: "shopping", label: "Shopping", color: "#0369a1", bg: "#f0f9ff" },
];

export const voters = [
  { key: "leslie", label: "Leslie", color: "#a855f7" },
  { key: "ed", label: "Ed", color: "#ec4899" },
  { key: "gabriel", label: "Gabriel", color: "#3b82f6" },
  { key: "charlie", label: "Charlie", color: "#22c55e" },
];

export const activities: Activity[] = [
  // DATE-SPECIFIC
  {
    id: "vivelatino",
    name: "Vive Latino Festival",
    desc: "Massive music festival. Lenny Kravitz, Smashing Pumpkins, Moby, Cypress Hill, Cuco, Los Fabulosos Cadillacs & 50+ more acts.",
    category: "datespecific",
    date: "Sat Mar 14 – Sun Mar 15",
    bookAhead: true,
    url: "https://www.songkick.com/festivals/12951-vive-latino/id/42838410-vive-latino-2026",
  },
  {
    id: "equinox",
    name: "Spring Equinox at Teotihuacán",
    desc: "Annual spiritual ceremony at the pyramids. Thousands gather to charge energy at the Pyramid of the Sun. Once a year.",
    category: "datespecific",
    date: "Fri Mar 20",
    url: "https://www.exoticca.com/us/blog/events-in-mexico-in-march-2026-what-to-do-and-where/",
  },
  {
    id: "bazarsabado",
    name: "El Bazar Sábado",
    desc: "Upscale art and craft market in the beautiful San Ángel neighborhood. Handmade goods, jewelry, textiles, art.",
    category: "datespecific",
    date: "Saturdays only: Mar 7, 14, or 21",
    url: "https://www.elbazarsabado.com/",
  },
  {
    id: "monarchs",
    name: "Monarch Butterfly Sanctuaries",
    desc: "Day trip to Michoacán to see millions of monarchs at peak season, right before they fly to Canada. Sanctuaries close end of March.",
    category: "datespecific",
    date: "Any day (full day trip, ~4 hrs each way)",
    bookAhead: true,
    url: "https://www.exoticca.com/us/blog/events-in-mexico-in-march-2026-what-to-do-and-where/",
  },
  {
    id: "ballet",
    name: "Ballet Folklórico de México",
    desc: "Traditional Mexican dance spectacular at the stunning Palacio de Bellas Artes.",
    category: "datespecific",
    date: "Wed & Sun only",
    bookAhead: true,
    url: "https://www.ticketmaster.com.mx/ballet-folklorico-de-mexico-boletos/artist/806169",
  },

  // MUSEUMS
  {
    id: "soumaya",
    name: "Museo Soumaya",
    desc: "Free. Rodin sculptures, Dalí, European masters. The shimmering building in Polanco is iconic on its own.",
    category: "museums",
    url: "https://www.museosoumaya.org/",
  },
  {
    id: "dolores",
    name: "Museo Dolores Olmedo",
    desc: "Largest private Rivera & Kahlo collection, in a beautiful hacienda. Gardens with peacocks and hairless Xolo dogs.",
    category: "museums",
    url: "https://www.museodoloresolmedo.org.mx/",
  },
  {
    id: "chapultepec",
    name: "Chapultepec Castle",
    desc: "Hilltop castle with panoramic city views. One of the only royal castles in the Americas. National History Museum inside.",
    category: "museums",
    url: "https://mnh.inah.gob.mx/",
  },
  {
    id: "antropologia",
    name: "Museo Nacional de Antropología",
    desc: "World-class anthropology museum. Aztec Sun Stone, Maya artifacts, the full sweep of Mesoamerican civilizations.",
    category: "museums",
    url: "https://www.mna.inah.gob.mx/",
  },
  {
    id: "tamayo",
    name: "Museo Tamayo",
    desc: "Contemporary art in Chapultepec. Rotating international exhibitions in a striking brutalist building.",
    category: "museums",
    url: "https://www.museotamayo.org/",
  },
  {
    id: "bellasartes",
    name: "Palacio de Bellas Artes (murals)",
    desc: "Even without the Ballet, worth visiting for the Diego Rivera and Siqueiros murals. Art Nouveau outside, Art Deco inside.",
    category: "museums",
    url: "https://museopalaciodebellasartes.gob.mx/",
  },

  // SIGHTSEEING & DAY TRIPS
  {
    id: "centro",
    name: "Centro Histórico & Zócalo",
    desc: "The massive main square, cathedral, Templo Mayor Aztec ruins, National Palace with Diego Rivera murals. Essential for first-timers.",
    category: "sightseeing",
  },
  {
    id: "coyoacan",
    name: "Coyoacán",
    desc: "Charming colonial neighborhood. Plazas, churches, great food, market. Where Frida Kahlo and Trotsky lived.",
    category: "sightseeing",
  },
  {
    id: "teotihuacan",
    name: "Teotihuacán Pyramids",
    desc: "Day trip to the Pyramids of the Sun and Moon. One of the most impressive archaeological sites in the Americas.",
    category: "sightseeing",
    url: "https://www.viator.com/Mexico-City-attractions/Teotihuacan/d628-a21513",
  },
  {
    id: "puebla",
    name: "Puebla & Cholula day trip",
    desc: "Stunning colonial architecture, the Great Pyramid of Cholula, incredible food (mole poblano, cemitas, chiles en nogada), painted church interiors.",
    category: "sightseeing",
    date: "Full day trip, ~2 hrs each way",
    url: "https://www.viator.com/Mexico-City-tours/Day-Trips-to-Puebla/d628-a25069",
  },

  // FOOD & MARKETS
  {
    id: "foodtour",
    name: "Guided food tour",
    desc: "Guided walking tour through CDMX street food — tacos al pastor, tlacoyos, quesadillas, tamales. We'll pick the specific operator later.",
    category: "food",
    bookAhead: true,
    url: "https://culinarybackstreets.com/city-guides/mexico-city",
  },
  {
    id: "markets",
    name: "Market exploration",
    desc: "La Merced (massive, chaotic, authentic) and/or Coyoacán Market (smaller, more approachable). Self-guided, not a tour.",
    category: "food",
  },
  {
    id: "cooking",
    name: "Cooking class",
    desc: "Hands-on Mexican cooking class. Options range from market-tour-then-cook to mole-focused to high-end chef-led sessions.",
    category: "food",
    bookAhead: true,
    url: "https://www.viator.com/Mexico-City-tours/Cooking-Classes/d628-g6-c13",
  },
  {
    id: "cantinas",
    name: "Cantina crawl",
    desc: "Old-school cantinas in Centro Histórico. Free botanas (snacks) with every round of drinks. Classic CDMX tradition.",
    category: "food",
  },

  // ACTIVE & OUTDOORS
  {
    id: "xochimilco",
    name: "Xochimilco trajinera ride",
    desc: "Colorful boats through ancient Aztec canals. Bring speakers and drinks. Vendors float by with food and mariachi.",
    category: "active",
    url: "https://www.viator.com/Mexico-City-tours/Day-Trips/d628-g3",
  },
  {
    id: "balloon",
    name: "Hot air balloon over Teotihuacán",
    desc: "Sunrise balloon ride floating over the pyramids. Champagne toast on landing. Can combine with a ground visit same day.",
    category: "active",
    bookAhead: true,
    url: "https://www.viator.com/tours/Mexico-City/Shared-Flight/d628-171986P1",
  },
  {
    id: "biketour",
    name: "Bike tour",
    desc: "Guided cycling through Roma and Condesa with street food and street art stops. Good way to orient to the neighborhood.",
    category: "active",
    bookAhead: true,
    url: "https://www.getyourguide.com/mexico-city-l194/mexico-city-roma-condesa-bike-tour-t384177/",
  },

  // NIGHTLIFE
  {
    id: "lucha",
    name: "Lucha Libre",
    desc: "Mexican wrestling! Multiple venues and nights available. We'll figure out which show once we know who's interested.",
    category: "nightlife",
    bookAhead: true,
    url: "https://cmll.com/en/",
  },

  // SHOPPING
  {
    id: "craftmarkets",
    name: "Craft markets",
    desc: "La Ciudadela and similar. Textiles, pottery, silver, alebrijes, folk art. Best for souvenirs and gifts.",
    category: "shopping",
  },
  {
    id: "vintage",
    name: "Vintage clothing shopping",
    desc: "Curated secondhand and vintage shops in Roma — Goodbye Folk and others.",
    category: "shopping",
  },
  {
    id: "design",
    name: "Mexican design & fashion",
    desc: "Designer boutiques in Roma — clothing, textiles, ceramics, homewares. Carla Fernández, Onora, Fábrica Social, Casa Bosques, etc.",
    category: "shopping",
    url: "https://www.carlafernandez.com/",
  },
];
