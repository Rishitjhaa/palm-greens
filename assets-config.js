// Palm Greens Lawn MEDIA | See assets/README.md for the section map.
// Keep the keys. Replace files in their numbered folders.
// photo(path, width, height, title, alt, stock) defaults to stock.
// Example for a real photograph with stock set to false
// lawn: photo('assets/03-venue/01-lawn.webp',1600,1067,'The lawn','Dinner tables on the lawn',false),

// 01 Hero. Set stock to false for your own video and poster.
const heroMedia = {
  video: 'assets/01-hero/desktop.mp4',
  portraitVideo: 'assets/01-hero/mobile.mp4',
  poster: 'assets/01-hero/poster.jpg',
  stock: true
};
const galleryMedia = {
  // 02-introduction
  bouquet: photo('assets/02-introduction/left-bouquet.jpg',1200,800,'The bouquet','Sunlight falling on a wedding bouquet'),
  garden: photo('assets/02-introduction/right-garden.jpg',1200,1800,'A garden ceremony','Garden ceremony with a flower-lined aisle'),

  // 03-venue
  lawn: photo('assets/03-venue/01-lawn.jpg',960,1440,'An evening on the lawn','Lawn seating beneath a tree strung with warm lights'),
  seats: photo('assets/03-venue/02-seating.jpg',1440,960,'Open-air seating','White chairs set out for a garden ceremony'),
  hall: photo('assets/03-venue/03-indoor-stage.jpg',1440,1034,'A floral wedding stage','Wedding couple seated beneath chandeliers against a white floral backdrop'),
  stage: photo('assets/03-venue/04-reception-lights.jpg',2000,1331,'An evening reception','Chandeliers beneath a canopy of lights and drapes'),
  mandap: photo('assets/03-venue/05-mandap.jpg',960,1440,'The mandap','A red floral mandap framed by a courtyard arch'),
  gateway: photo('assets/03-venue/06-entrance.jpg',960,1440,'A marigold welcome','Marigolds hanging over a pink carpet at a courtyard entrance'),

  // 04-celebrations
  mehndi: photo('assets/04-celebrations/01-mehndi.jpg',1600,1067,'Mehndi','Mehndi and marigold bracelets around a circle of flowers'),
  wedding: photo('assets/04-celebrations/02-wedding.jpg',1600,1103,'Wedding day','Wedding couple holding hands'),
  table: photo('assets/04-celebrations/03-reception.jpg',1200,800,'At the table','Reception table with flowers and glassware'),

  // 05-traditions
  ceremony: photo('assets/05-traditions/family-ceremony.jpg',1600,1067,'Family traditions','Hands holding flowers and leaves during a wedding ritual'),

  // 06-enquiry
  couple: photo('assets/06-enquiry/couple.jpg',960,1440,'Garden portraits','Newlyweds walking across a lawn under flowering trees'),

  // 07-catalogue
  dining: photo('assets/07-catalogue/dining.jpg',960,1440,'Dinner under the lights','An outdoor table framed by flowers and warm evening lights'),
  walkway: photo('assets/07-catalogue/walkway.jpg',1080,1440,'A garden walkway','A path through a tunnel of white flowers and greenery'),
  aisle: photo('assets/07-catalogue/floral-aisle.jpg',960,1440,'A flower-lined aisle','White flowers and sweeping palm fronds framing a wedding aisle')
};
// End of media settings. The homepage, viewer and catalogue share the records above.
function photo(src,width,height,title,alt,stock=true) {
  return {src,width,height,title,alt,stock,grade:'saturate(.92)'};
}
window.ASSETS = {
  logo: '',
  ...heroMedia,
  gallery: galleryMedia,
  editorial: Object.fromEntries(Object.entries({...galleryMedia, lights:galleryMedia.stage}).map(([key,p])=>[key,p.src]))
};
