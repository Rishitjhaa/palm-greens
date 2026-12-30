(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  // Native scrolling stays in control. Only move layers that are on screen.
  const moving = new Set();
  let driftFrame = 0;
  function drift() {
    driftFrame = 0;
    const positions = [...moving].map(el=>[el,el.getBoundingClientRect()]);
    for (const [el,box] of positions) {
      const progress = Math.min(1,Math.max(0,(innerHeight-box.top)/(innerHeight+box.height)));
      el.style.setProperty('--flow',reduced.matches ? 0 : (progress-.5).toFixed(4));
    }
  }
  function requestDrift() {
    if (!driftFrame && moving.size) driftFrame = requestAnimationFrame(drift);
  }
  const visibleLayers = new IntersectionObserver(entries=>{
    for (const entry of entries) {
      if (entry.isIntersecting) moving.add(entry.target);
      else moving.delete(entry.target);
    }
    requestDrift();
  },{rootMargin:'100px 0px'});
  document.querySelectorAll('.editorial figure, .visit, #traditions, .invitation, #location, .ct, .landscape:not(.welcome), footer').forEach(el=>visibleLayers.observe(el));
  window.addEventListener('scroll',requestDrift,{passive:true});
  window.addEventListener('resize',requestDrift);
  reduced.addEventListener('change',requestDrift);

  // Keep the bottom of a tall card accessible before the next one covers it.
  const cardSize = new ResizeObserver(entries=>{
    for (const {target} of entries) target.style.setProperty('--card-height',target.offsetHeight+'px');
  });
  document.querySelectorAll('#celebrations article').forEach(el=>cardSize.observe(el));

  // Some mobile browsers coalesce media-query changes during orientation changes.
  const motionCheck = window.matchMedia('(prefers-reduced-motion: reduce)');
  let preferenceAtResize = reduced.matches;
  let settle;
  window.addEventListener('resize',()=>{
    clearTimeout(settle);
    settle = setTimeout(()=>{
      if (preferenceAtResize !== motionCheck.matches) {
        preferenceAtResize = motionCheck.matches;
        reduced.dispatchEvent(new Event('change'));
      }
    },250);
  });

  const hero = document.querySelector('.hero');
  if (hero) {
    let pending = false;
    function paintHero() {
      pending = false;
      if (reduced.matches) {
        hero.style.removeProperty('transform');
        hero.style.removeProperty('--shade');
        return;
      }
      const t = Math.max(0,Math.min(1,scrollY / hero.offsetHeight));
      const depth = 1-Math.pow(1-t,2);
      hero.style.transform = t ? 'scale('+(1-.14*depth)+')' : '';
      hero.style.setProperty('--shade',depth*.66);
    }
    function queueHero() {
      if (pending) return;
      pending = true;
      requestAnimationFrame(paintHero);
    }
    new IntersectionObserver(([entry])=>{
      if (entry.isIntersecting) window.addEventListener('scroll',queueHero,{passive:true});
      else window.removeEventListener('scroll',queueHero);
      queueHero();
    }).observe(hero.parentElement);
    window.addEventListener('resize',queueHero);
    reduced.addEventListener('change',queueHero);
    paintHero();
  }

  const panels = new IntersectionObserver(entries=>{
    for (const {target,isIntersecting} of entries) {
      if (!isIntersecting) continue;
      panels.unobserve(target);
      if (!reduced.matches) target.classList.add(target.matches('img')?'fold-in':'folio-in');
    }
  },{threshold:.08});
  document.querySelectorAll('article.landscape img, .chapter, .invitation, #location, footer, .cgrp-h, .ct img')
    .forEach(el=>panels.observe(el));

  // Use the browser's actual line breaks, including italic runs and explicit breaks.
  function liftLines(block) {
    const original = [...block.childNodes];
    const copy = block.cloneNode(true);
    const walker = document.createTreeWalker(copy, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const tokens = node.data.split(/(\s+)/).map(text => {
        if (!text.trim()) return text;
        const mask = document.createElement('span');
        const word = document.createElement('span');
        mask.className = 'rise-mask';
        word.className = 'rise-word';
        word.textContent = text;
        mask.append(word);
        return mask;
      });
      node.replaceWith(...tokens);
    }
    block.replaceChildren(...copy.childNodes);
    const masks = [...block.querySelectorAll('.rise-mask')];
    const tops = masks.map(el => el.getBoundingClientRect().top);
    let line = 0;
    masks.forEach((mask, i) => {
      if (i && tops[i] - tops[i-1] > 4) line++;
      mask.style.setProperty('--delay', Math.min(line * 95, 380) + 'ms');
    });
    // Restore the original inline layout once the last line has landed.
    setTimeout(() => block.replaceChildren(...original), 750 + Math.min(line * 95, 380));
  }

  // Keep the complete text in the layout so the lines and italics never jump.
  function typeTitle(title) {
    const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    const clone = title.cloneNode(true);
    title.setAttribute('aria-label',title.innerText.replace(/\s+/g,' '));
    let count = 0;
    for (const node of nodes) {
      const letters = Array.from(node.data, char=>{
        if (char===' ') return char;
        const letter = document.createElement('span');
        letter.textContent = char;
        letter.style.animationDelay = count++ * 52+'ms';
        letter.className = 'typed-letter';
        return letter;
      });
      node.replaceWith(...letters);
    }
    setTimeout(()=>{
      title.replaceChildren(...clone.childNodes);
      title.removeAttribute('aria-label');
    }, count*52+100);
  }
  const lines = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      lines.unobserve(entry.target);
      if (reduced.matches) continue;
      if (entry.target.matches('.editorial h2,#traditions h2')) typeTitle(entry.target);
      else liftLines(entry.target);
    }
  }, {threshold: .12});
  document.querySelectorAll('main h1, main h2, .editorial p, #traditions p, .invitation p')
    .forEach(block => lines.observe(block));

  const story = document.querySelector('.stage-story');
  if (story) setupStage(story);

  function setupStage(root) {
    const pin = root.querySelector('.welcome');
    const curtain = root.querySelector('.stage-curtain');
    const layers = [...root.querySelectorAll('.stage-frames img, .stage-thought')];
    const end = root.querySelector('.stage-end');
    const credit = root.querySelector('small');
    const enoughRoom = matchMedia('(min-height: 510px)');
    let active = false, frame = 0, previous = -1;

    // Overlap the expanding frames, leaving time to read at both ends.
    const interval = (t, start, finish) => Math.max(0, Math.min(1, (t - start) / (finish - start)));
    let lastDraw = 0;
    function drawStage(now = performance.now()) {
      frame = 0;
      const box = root.getBoundingClientRect();
      const bar = parseFloat(getComputedStyle(pin).top);
      const target = interval(bar - box.top, 0, box.height - pin.offsetHeight);
      const dt = Math.max(1,Math.min(40,now-lastDraw));
      lastDraw = now;
      let t = target;
      if (previous>=0 && Math.abs(target-previous)>.001 && box.bottom>0 && box.top<innerHeight) {
        t = previous+(target-previous)*(1-Math.exp(-dt/95));
        schedule();
      }
      if (previous === t) return;
      previous = t;
      curtain.style.transform = 'scaleX(' + interval(t, .015, .27) + ')';
      layers.forEach((layer, i) => {
        const start = .20 + i * .10;
        const amount = interval(t, start, start + .24);
        layer.style.transform = 'scale(' + amount + ')';
      });
      const wipe = interval(t, .82, .94);
      end.style.clipPath = 'inset(0 ' + (50 * (1 - wipe)) + '%)';
      credit.style.opacity = 1 - interval(t, .6, .76);
    }
    function schedule() {
      if (active && !frame) frame = requestAnimationFrame(drawStage);
    }
    function configure() {
      active = enoughRoom.matches && !reduced.matches;
      root.classList.toggle('is-staged', active);
      cancelAnimationFrame(frame);
      previous = -1;
      frame = 0;
      if (active) {
        drawStage();
        window.addEventListener('scroll', schedule, {passive:true});
      } else {
        window.removeEventListener('scroll', schedule);
        end.style.removeProperty('clip-path');
        credit.style.removeProperty('opacity');
        layers.forEach(layer => layer.style.removeProperty('transform'));
      }
    }
    reduced.addEventListener('change', configure);
    enoughRoom.addEventListener('change', configure);
    window.addEventListener('resize',()=>{
      if (active !== (enoughRoom.matches && !reduced.matches)) configure();
      else schedule();
    });
    new ResizeObserver(schedule).observe(document.querySelector('main'));
    configure();
  }

  const strip = document.querySelector('.steps');
  if (!strip) return;
  const touch = matchMedia('(pointer:coarse)');
  const tiles = ['table','garden','wedding','bouquet','ceremony','lights','mehndi'].map(name=>{
    const img = new Image();
    img.alt = document.querySelector('[data-art="'+name+'"][alt]:not([alt=""])').alt;
    img.loading = 'lazy';
    img.draggable = false;
    img.src = ASSETS.editorial[name];
    strip.append(img);
    return img;
  });
  let scrollOffset = 0, phase = .3, drag, frame, lastTime = 0, resumeAt = 0, paused = false;
  const pause = document.querySelector('#step-pause');
  const canRun = ()=>visible && !paused && !drag && !reduced.matches && !document.hidden && !document.querySelector('dialog[open]');
  function tick(now) {
    frame = 0;
    if (canRun()) {
      const dt = lastTime ? Math.min(48,now-lastTime) : 0;
      if (now>resumeAt) phase = (phase + dt*.00027)%tiles.length;
      lastTime = now;
      schedule();
    } else lastTime = 0;
    draw();
  }
  function draw() {
    const box = strip.getBoundingClientRect();
    const width = box.width;
    if (!width) return;
    const count = width <= 700 ? 4 : 6;
    const progress = touch.matches || reduced.matches ? 0 :
      Math.max(0, Math.min(1,(innerHeight-box.top)/(innerHeight+box.height)));
    if (!paused) scrollOffset = progress * 2.5;
    const offset = phase + scrollOffset;
    const edge = t => Math.expm1(.28*t)*width/Math.expm1(.28*count);
    tiles.forEach((tile,i)=>{
      const t = (i+1-offset+tiles.length*2)%tiles.length-1;
      const x = edge(t), size = edge(t+1)-x;
      tile.style.transform = 'translate3d('+x+'px,0,0) scale('+((size+.7)/(width*.32))+')';
      const tabIndex = x+size>12 && x<width-12 ? 0 : -1;
      if (tile.tabIndex !== tabIndex) tile.tabIndex = tabIndex;
    });
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(tick);
  }
  function move(delta) {
    resumeAt = performance.now()+1150;
    phase = ((phase+delta)%tiles.length+tiles.length)%tiles.length;
    schedule();
  }
  new ResizeObserver(schedule).observe(strip);
  let visible = false;
  pause.onclick = ()=>{
    paused = !paused;
    pause.textContent = paused ? 'Play' : 'Pause';
    syncScroll();
  };
  document.addEventListener('visibilitychange',schedule);
  document.addEventListener('close',schedule,true);
  function syncScroll() {
    pause.hidden = reduced.matches;
    if (visible && !touch.matches && !reduced.matches && !paused) {
      window.addEventListener('scroll',schedule,{passive:true});
    } else window.removeEventListener('scroll',schedule);
    schedule();
  }
  window.addEventListener('resize',syncScroll);
  reduced.addEventListener('change',syncScroll);
  touch.addEventListener('change',syncScroll);
  new IntersectionObserver(([entry])=>{
    visible = entry.isIntersecting;
    syncScroll();
  }).observe(strip);
  document.querySelector('#step-next').onclick = ()=>move(1);
  strip.onpointerdown = e=>{
    if (!e.isPrimary || e.button!==0) return;
    delete strip.dataset.slid;
    drag = {id:e.pointerId,start:e.clientX,last:e.clientX,sliding:false};
    e.target.setPointerCapture(e.pointerId);
  };
  strip.onpointermove = e=>{
    if (drag?.id!==e.pointerId) return;
    if (!drag.sliding && Math.abs(drag.start-e.clientX)<6) return;
    drag.sliding = true;
    move((drag.last-e.clientX)*(strip.clientWidth<=700?4:6)/strip.clientWidth);
    drag.last = e.clientX;
  };
  strip.addEventListener('click',e=>{
    if (e.detail && strip.dataset.slid) e.stopPropagation();
  });
  function release(e) {
    if (drag?.id!==e.pointerId) return;
    drag = null;
    resumeAt = performance.now()+1100;
    schedule();
  }
  strip.addEventListener('pointerup',e=>{
    if (drag?.sliding) {
      // Suppress the synthetic click following a swipe.
      strip.dataset.slid = 'true';
    }
    release(e);
  });
  strip.onpointercancel = release;
  syncScroll();
})();
