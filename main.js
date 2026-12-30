const $ = selector => document.querySelector(selector);
const all = selector => document.querySelectorAll(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const {brand, phone, street, city, directions, embed} = SITE;

$('address').textContent = street + ', ' + city;
$('#map-link').href = $('#directions').href = directions;
$('iframe').src = embed;
$('#call').href = 'tel:+' + phone;

const schema = document.createElement('script');
schema.type = 'application/ld+json';
schema.textContent = JSON.stringify({
  '@context':'https://schema.org', '@type':'EventVenue', name:brand,
  telephone:'+' + phone, hasMap:directions,
  address:{'@type':'PostalAddress',streetAddress:street,addressLocality:'Lucknow',addressRegion:'Uttar Pradesh',postalCode:'226010',addressCountry:'IN'}
});
document.head.append(schema);

if (ASSETS.logo) all('.brand').forEach(link => {
  const logo = new Image();
  logo.alt = brand;
  logo.onload = () => link.replaceChildren(logo);
  logo.src = ASSETS.logo;
});
const header = $('header'), menu = $('#menu'), drawer = $('#drawer');
menu.onclick = () => {
  drawer.showModal();
  menu.setAttribute('aria-expanded','true');
  $('.sheet-content').scrollTop = 0;
};
drawer.onclose = () => menu.setAttribute('aria-expanded',String(drawer.open));
drawer.onclick = event => {
  if (event.target === drawer || event.target.closest('button, a')) drawer.close();
};
const video = $('video'), motion = $('#motion');
$('.footage').hidden = !ASSETS.stock;
video.poster = ASSETS.poster;
video.muted = true;
const portrait = matchMedia('(max-aspect-ratio: 3/4)');
portrait.addEventListener('change', syncVideo);
let paused = false;
let failed = false;
function syncVideo() {
  if (failed) return;
  if (reduced.matches || paused || document.hidden || $('.hero').getBoundingClientRect().bottom <= 0) {
    video.pause();
    return;
  }
  const source = portrait.matches ? ASSETS.portraitVideo : ASSETS.video;
  if (video.getAttribute('src') !== source) video.src = source;
  video.play().catch(() => motion.textContent = 'Play background video');
}
video.onerror = () => {
  failed = true;
  motion.hidden = true;
  video.removeAttribute('src');
  video.load();
};
motion.onclick = () => {
  paused = !video.paused;
  syncVideo();
};
video.onplaying = () => motion.textContent = 'Pause background video';
video.onpause = () => motion.textContent = 'Play background video';
function preference() {
  motion.hidden = failed || reduced.matches;
  syncVideo();
}
preference();
reduced.addEventListener('change',preference);
document.addEventListener('visibilitychange',syncVideo);
new IntersectionObserver(syncVideo).observe($('.hero'));
new IntersectionObserver(([entry]) => header.classList.toggle('solid', !entry.isIntersecting)).observe($('#header-trigger'));

const reveal = new IntersectionObserver(entries => {
  for (const entry of entries) if (entry.isIntersecting) {
    entry.target.classList.add('visible');
    reveal.unobserve(entry.target);
  }
},{threshold:.08});
all('.reveal').forEach(el => reveal.observe(el));
all('[data-art]').forEach(img=>{
  const p = ASSETS.gallery[img.dataset.art==='lights'?'stage':img.dataset.art];
  img.src = p.src;
  if (img.alt) img.alt = p.alt;
});
const stockKeys = keys=>keys.some(key=>ASSETS.gallery[key].stock);
$('.editorial small').hidden = !stockKeys(['garden','bouquet']);
$('.welcome small').hidden = !stockKeys(['stage','garden','wedding','table']);
$('#traditions figcaption').hidden = !ASSETS.gallery.ceremony.stock;
$('.chapter-note small').textContent = stockKeys(['table','garden','wedding','bouquet','ceremony','stage','mehndi']) ? 'Illustrative stock photography' : 'Palm Greens Lawn';

const venueShow = $('.venue-show'), options = $('.venue-options');
const topics = [...all('.visit details')];
const venuePhotos = topics.flatMap(topic=>topic.dataset.photos.split(' ').map(key=>({
  topic, photo:ASSETS.gallery[key]
})));
let selected = -1;
function choose(index) {
  if (index === selected) return;
  const previous = venueShow.lastElementChild;
  const {topic, photo:p} = venuePhotos[index];
  topics.forEach(item=>item.open = item===topic);
  const button = document.createElement('button');
  button.className = 'venue-slide';
  button.setAttribute('aria-label','Enlarge ' + p.title);
  const img = new Image(p.width,p.height);
  img.loading = previous ? 'eager' : 'lazy';
  img.src = p.src;
  img.alt = p.alt;
  img.style.filter = p.grade;
  const caption = document.createElement('span');
  caption.textContent = p.title;
  const credit = document.createElement('small');
  credit.textContent = p.stock ? 'Illustrative stock photograph' : 'Palm Greens Lawn, Lucknow';
  caption.append(credit);
  button.append(img,caption);
  venueShow.replaceChildren(...(previous ? [previous] : []),button);
  if (previous) {
    previous.inert = true;
    previous.setAttribute('aria-hidden','true');
    if (!reduced.matches) {
      const anim = previous.animate([
        {clipPath:'polygon(0 0,100% 0,100% 100%,0 100%)'},
        {clipPath:'polygon(0 0,75% 25%,100% 100%,0 100%)',offset:.4},
        {clipPath:'polygon(0 0,18% 82%,100% 100%,0 100%)'},
        {clipPath:'polygon(0 0,0 100%,100% 100%,0 100%)'}
      ],{duration:750,easing:'cubic-bezier(.65,0,.23,1)'});
      previous.style.zIndex = '1';
      anim.onfinish = () => previous.remove();
    } else previous.remove();
  }
  selected = index;
  [...options.children].forEach((item,i)=>item.setAttribute('aria-pressed',String(i===index)));
}
venuePhotos.forEach(({photo},i)=>{
  const button = document.createElement('button');
  button.setAttribute('aria-label',photo.title);
  const img = new Image(photo.width,photo.height);
  img.loading = 'lazy';
  img.src = photo.src;
  img.alt = '';
  img.style.filter = photo.grade;
  button.append(img);
  button.onclick = () => {
    if (selected === i) venueShow.lastElementChild.click();
    else choose(i);
  };
  options.append(button);
});
topics.forEach(topic=>{
  topic.querySelector('summary').onclick = event=>{
    event.preventDefault();
    const first = venuePhotos.findIndex(entry=>entry.topic===topic);
    choose(first);
    const frame = venueShow.getBoundingClientRect();
    if (frame.bottom < Math.min(220,innerHeight*.35)) {
      venueShow.scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'});
    }
  };
});
choose(0);
