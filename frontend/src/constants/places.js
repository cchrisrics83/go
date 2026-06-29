export const PLACE_IMAGES = {
  thai: "https://images.unsplash.com/photo-1722995690313-9ef561d30143?w=700&q=80",
  hawker: "https://images.pexels.com/photos/33675909/pexels-photo-33675909.jpeg?auto=compress&cs=tinysrgb&w=700",
  kopitiam: "https://images.pexels.com/photos/31286788/pexels-photo-31286788.jpeg?auto=compress&cs=tinysrgb&w=700",
  chinese: "https://images.pexels.com/photos/10277948/pexels-photo-10277948.jpeg?auto=compress&cs=tinysrgb&w=700",
  chickenrice: "https://images.unsplash.com/photo-1581601442673-c3370bb99d8d?w=700&q=80",
  mall: "https://images.unsplash.com/photo-1555126634-323283e090fa?w=700&q=80",
  noodles: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=700&q=80",
};

export const ALL_PLACES = [
  // CARPARK SHELTERED WITH AIRCON
  { id: "purple_thai", name: "Purple Thai Food", category: "Carpark Sheltered (Aircon)", aircon: true, shelter: "sheltered", cravings: ["aircon"], noCar: true, groupLargeOk: false, description: "Authentic Thai cuisine in cool aircon comfort. Tom yum, pad thai, green curry – all shiok!", imageKey: "thai" },
  { id: "thaikha", name: "Thaikha", category: "Carpark Sheltered (Aircon)", aircon: true, shelter: "sheltered", cravings: ["aircon"], noCar: false, groupLargeOk: true, description: "Spacious Thai restaurant perfect for big groups. Great variety of Thai dishes in a cool environment!", imageKey: "thai" },
  { id: "tiong_bharu_plaza", name: "Tiong Bharu Plaza", category: "Carpark Sheltered (Aircon)", aircon: true, shelter: "sheltered", cravings: ["aircon"], noCar: false, groupLargeOk: false, description: "Multiple aircon dining options at Tiong Bharu Plaza. Perfect escape from the heat!", imageKey: "mall" },
  { id: "great_world_city", name: "Great World City", category: "Carpark Sheltered (Aircon)", aircon: true, shelter: "sheltered", cravings: ["aircon"], noCar: false, groupLargeOk: false, description: "Great World City mall – cool, comfortable dining with so many food choices for everyone!", imageKey: "mall" },
  { id: "koufu_dawson", name: "Koufu at Dawson", category: "Carpark Sheltered (Aircon)", aircon: true, shelter: "sheltered", cravings: ["aircon"], noCar: false, groupLargeOk: true, description: "Popular Koufu food court at Dawson Place. Spacious with many stalls – great for large groups!", imageKey: "hawker" },
  // CARPARK SHELTERED WITHOUT AIRCON
  { id: "mice_place", name: "Mice Place", category: "Carpark Sheltered (No Aircon)", aircon: false, shelter: "sheltered", cravings: ["hawker"], noCar: false, groupLargeOk: false, description: "A hidden gem with unique local dishes. Sheltered and easy parking, what's not to love!", imageKey: "hawker" },
  { id: "tiong_bharu_market", name: "Tiong Bharu Market", category: "Carpark Sheltered (No Aircon)", aircon: false, shelter: "sheltered", cravings: ["hawker", "coffee"], noCar: false, groupLargeOk: false, description: "Iconic Tiong Bharu Market with legendary hawker food and traditional kopi. A true Singapore classic!", imageKey: "kopitiam" },
  { id: "mee_soto_kopitiam", name: "Mee Soto Kopitiam", category: "Carpark Sheltered (No Aircon)", aircon: false, shelter: "sheltered", cravings: ["hawker", "coffee"], noCar: true, groupLargeOk: false, description: "Famous for mee soto and traditional kopi. Classic kopitiam vibes within walking distance!", imageKey: "kopitiam" },
  { id: "tiong_bharu_hdb", name: "Tiong Bharu HDB Kopitiam", category: "Carpark Sheltered (No Aircon)", aircon: false, shelter: "sheltered", cravings: ["hawker", "coffee"], noCar: false, groupLargeOk: false, description: "Classic HDB kopitiam with good local food and great Singapore kopi – simple and satisfying!", imageKey: "kopitiam" },
  { id: "kim_tian_kopitiam", name: "Kim Tian Kopitiam", category: "Carpark Sheltered (No Aircon)", aircon: false, shelter: "sheltered", cravings: ["hawker", "coffee"], noCar: false, groupLargeOk: false, description: "Neighbourhood kopitiam with solid local coffee and favourite hawker dishes!", imageKey: "kopitiam" },
  { id: "margaret_drive", name: "Margaret Drive Hawker", category: "Carpark Sheltered (No Aircon)", aircon: false, shelter: "sheltered", cravings: ["hawker"], noCar: false, groupLargeOk: false, description: "Local hawker fare at Margaret Drive. Affordable and delicious local food every day!", imageKey: "hawker" },
  // CARPARK NON-SHELTERED WITHOUT AIRCON
  { id: "bukit_merah_hawker", name: "Bukit Merah Hawker Center", category: "Carpark (No Shelter)", aircon: false, shelter: "none", cravings: ["hawker"], noCar: false, groupLargeOk: false, description: "Popular hawker center with wide variety of local dishes at great prices. Worth the walk!", imageKey: "hawker" },
  { id: "zion_road_hawker", name: "Zion Road Hawker Center", category: "Carpark (No Shelter)", aircon: false, shelter: "none", cravings: ["hawker"], noCar: false, groupLargeOk: false, description: "Famous Zion Road hawker center with legendary local food favourites!", imageKey: "hawker" },
  { id: "havelock_hawker", name: "Havelock Hawker Center", category: "Carpark (No Shelter)", aircon: false, shelter: "none", cravings: ["hawker"], noCar: false, groupLargeOk: false, description: "Local food gems at Havelock Road hawker center. Unpretentious and really delicious!", imageKey: "hawker" },
  { id: "teochew_mui", name: "Teochew Mui", category: "Carpark (No Shelter)", aircon: false, shelter: "none", cravings: ["chinese"], noCar: false, groupLargeOk: true, description: "Traditional Teochew muay (porridge) with spread of side dishes. Heartwarming comfort food!", imageKey: "chinese" },
  { id: "quan_ji", name: "Quan Ji", category: "Carpark (No Shelter)", aircon: false, shelter: "none", cravings: ["chinese"], noCar: false, groupLargeOk: true, description: "Authentic Chinese cuisine perfect for big group lunches. Everyone will be happy here!", imageKey: "chinese" },
  { id: "outram_chicken_rice", name: "Outram Kampong Chicken Rice", category: "Carpark (No Shelter)", aircon: false, shelter: "none", cravings: ["chinese"], noCar: false, groupLargeOk: false, description: "Legendary kampong chicken rice at Outram Road. A true Singapore institution – so smooth!", imageKey: "chickenrice" },
  { id: "boon_tong_kee", name: "Boon Tong Kee", category: "Carpark (No Shelter)", aircon: false, shelter: "none", cravings: ["chinese"], noCar: false, groupLargeOk: false, description: "Famous Boon Tong Kee chicken rice – silky smooth and absolutely shiok lah!", imageKey: "chickenrice" },
  { id: "mui_song_bcm", name: "Mui Song BCM", category: "Carpark (No Shelter)", aircon: false, shelter: "none", cravings: ["hawker"], noCar: false, groupLargeOk: false, description: "Tasty bak chor mee at Mui Song. Springy noodles with flavourful sauce – very the shiok!", imageKey: "noodles" },
  { id: "kekou_mian", name: "KeKou Mian", category: "Carpark (No Shelter)", aircon: false, shelter: "none", cravings: ["chinese"], noCar: false, groupLargeOk: false, description: "Delicious KeKou Mian noodles with rich aromatic broth. A noodle lover's dream!", imageKey: "noodles" },
  // WALKING DISTANCE
  { id: "valley_point", name: "Valley Point", category: "Walking Distance", aircon: true, shelter: "sheltered", cravings: ["aircon"], noCar: true, groupLargeOk: false, description: "Valley Point shopping mall – aircon paradise within walking distance! Easy and shiok!", imageKey: "mall" },
  { id: "beo_crescent_hawker", name: "Beo Crescent Hawker Centre", category: "Walking Distance", aircon: false, shelter: "sheltered", cravings: ["hawker", "coffee"], noCar: false, groupLargeOk: false, description: "Neighbourhood hawker centre at Beo Crescent. Convenient local comfort food just nearby!", imageKey: "hawker" },
  { id: "tianfu_mala", name: "Tianfu Ren Jia Mala", category: "Walking Distance", aircon: false, shelter: "sheltered", cravings: ["chinese"], noCar: false, groupLargeOk: false, description: "Spicy Sichuan mala heaven! The ultimate mala experience right in the neighbourhood!", imageKey: "chinese" },
];

export function filterPlaces(weather, craving, hasCar, groupSize, extraPlaces = []) {
  let places = [...ALL_PLACES, ...extraPlaces];

  // Hard filter: No car → only walkable places
  if (!hasCar) {
    places = places.filter(p => p.noCar);
  }

  // Weather hard filters
  if (weather === 'rainy') {
    // Only sheltered carpark (with or without aircon)
    places = places.filter(p => p.shelter !== 'none');
  } else if (weather === 'sunny') {
    // Only aircon places
    places = places.filter(p => p.aircon === true);
  }
  // Cloudy: no weather restriction — all eligible options

  if (places.length === 0) {
    return { places: [], error: 'No options match these filters! Try adjusting your selections.' };
  }

  // Craving soft filter (falls back to all if no matches)
  const cravingFilters = {
    aircon: p => p.aircon === true,
    chinese: p => p.cravings.includes('chinese'),
    coffee: p => p.cravings.includes('coffee'),
  };

  if (craving && craving !== 'any' && cravingFilters[craving]) {
    const filtered = places.filter(cravingFilters[craving]);
    if (filtered.length > 0) places = filtered;
  }

  return { places, error: null };
}

const BACKEND_URL_FOR_IMAGES = process.env.REACT_APP_BACKEND_URL || '';

export function getPlaceImage(place) {
  if (place?.imageUrl) {
    if (place.imageUrl.startsWith('/api/')) return `${BACKEND_URL_FOR_IMAGES}${place.imageUrl}`;
    return place.imageUrl;
  }
  return PLACE_IMAGES[place?.imageKey] || PLACE_IMAGES.hawker;
}
