(() => {
  const photos = Object.values(ASSETS.gallery);
  const dialog = document.createElement('dialog');
  dialog.className = 'viewer';
  dialog.setAttribute('aria-label','Photo viewer');
  dialog.innerHTML = `<div class="tools"><button aria-label="Zoom out">−</button><button aria-label="Reset zoom">100%</button><button aria-label="Zoom in">+</button><button autofocus>Close</button></div>
    <div class="canvas"><img draggable="false" alt=""></div>
    <div class="browse"><button>Previous</button><span aria-live="polite"></span><button>Next</button></div>`;
  document.body.append(dialog);
  const [minus,reset,plus,close,prev,next] = dialog.querySelectorAll('button');
  const canvas = dialog.querySelector('.canvas'), image = canvas.firstChild;
  let list,index,scale,x,y,swipe;
  const points = new Map();
  function paint() {
    const limit = (v,size,room)=>Math.sign(v)*Math.min(Math.abs(v),Math.max(0,(size*scale-room)/2));
    x = limit(x,image.offsetWidth,canvas.clientWidth);
    y = limit(y,image.offsetHeight,canvas.clientHeight);
    image.style.transform = 'translate('+x+'px,'+y+'px) scale('+scale+')';
    reset.textContent = Math.round(scale*100)+'%';
    canvas.style.cursor = scale>1?'grab':'zoom-in';
  }
  function zoom(value,cx,cy) {
    const ratio = Math.min(5,Math.max(1,value))/scale;
    const box = canvas.getBoundingClientRect();
    x = x*ratio + (1-ratio)*((cx??innerWidth/2)-box.left-box.width/2);
    y = y*ratio + (1-ratio)*((cy??innerHeight/2)-box.top-box.height/2);
    scale *= ratio;
    paint();
  }
  function show(i) {
    index = (i+list.length)%list.length;
    const p = list[index];
    image.src = p.src;
    image.alt = p.alt;
    image.style.filter = p.grade || '';
    image.style.width = Math.min(1600,(p.width||1000)*2.5)+'px';
    image.onload = fit;
    dialog.querySelector('span').textContent = (p.stock?'Stock photo / ':'')+p.title+' · '+(index+1)+' / '+list.length;
    x = y = 0;
    scale = 1;
    paint();
  }
  const selector = 'main img:not(.venue-options img)';
  document.querySelectorAll(selector).forEach(img=>{
    if (img.closest('button')) return;
    img.setAttribute('role','button');
    if (!img.closest('.stage-frames')) img.tabIndex = 0;
    img.setAttribute('aria-label','Enlarge '+img.alt);
    img.draggable = false;
  });
  document.addEventListener('click',e=>{
    const target = e.target.closest('.venue-slide,.ct')?.querySelector('img') || e.target.closest(selector);
    if (!target) return;
    const src = target.getAttribute('src');
    list = target.closest('.ct') ? [...document.querySelectorAll('.cgrp:not([hidden]) .ct img')].map(img=>photos.find(p=>p.src===img.getAttribute('src'))) :
      photos;
    const n = list.findIndex(p=>p.src===src);
    if (n<0) return;
    dialog.showModal();
    show(n);
  });
  close.onclick = ()=>dialog.close();
  dialog.onclose = ()=>points.clear();
  prev.onclick = ()=>show(index-1);
  next.onclick = ()=>show(index+1);
  minus.onclick = ()=>zoom(scale/1.5);
  plus.onclick = ()=>zoom(scale*1.5);
  reset.onclick = ()=>zoom(1);
  document.addEventListener('keydown',e=>{
    if (!dialog.open) {
      if (e.target.matches('img[role=button]') && ['Enter',' '].includes(e.key)) {
        e.preventDefault();
        e.target.click();
      }
      return;
    }
    if (e.key==='ArrowLeft') prev.click();
    if (e.key==='ArrowRight') next.click();
    if (['+','='].includes(e.key)) plus.click();
    if (e.key==='-') minus.click();
    if (e.key==='0') reset.click();
  });
  canvas.onwheel = e=>{
    e.preventDefault();
    zoom(scale*Math.exp(-e.deltaY*.002),e.clientX,e.clientY);
  };
  const distance = ([a,b])=>Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
  canvas.onpointerdown = e=>{
    canvas.setPointerCapture(e.pointerId);
    points.set(e.pointerId,e);
    swipe = points.size===1 ? e : null;
  };
  canvas.onpointermove = e=>{
    const last = points.get(e.pointerId);
    if (!last) return;
    const before = [...points.values()];
    points.set(e.pointerId,e);
    const after = [...points.values()];
    if (after.length===2) {
      zoom(scale*distance(after)/Math.max(1,distance(before)),(after[0].clientX+after[1].clientX)/2,(after[0].clientY+after[1].clientY)/2);
    } else if (scale>1) {
      x += e.clientX-last.clientX;
      y += e.clientY-last.clientY;
      paint();
    }
  };
  canvas.onpointercancel = e=>{points.delete(e.pointerId);swipe=null;};
  canvas.onpointerup = e=>{
    points.delete(e.pointerId);
    if (!swipe) return;
    const dx = e.clientX-swipe.clientX, dy = e.clientY-swipe.clientY;
    if (Math.hypot(dx,dy)<7) {
      if (swipe.target===canvas && scale===1) dialog.close();
      else zoom(scale>1?1:2,e.clientX,e.clientY);
    } else if (scale===1 && Math.abs(dx)>Math.max(45,Math.abs(dy))) show(index-Math.sign(dx));
    swipe = null;
  };
  function fit() {
    if (!dialog.open || !image.naturalHeight) return;
    image.style.maxWidth = Math.min(canvas.clientWidth,canvas.clientHeight*image.naturalWidth/image.naturalHeight)+'px';
    paint();
  }
  new ResizeObserver(fit).observe(canvas);
})();
