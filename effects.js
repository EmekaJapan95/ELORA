// ÉLORA native JavaScript visual effects — no animation libraries required.
(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Spiral gallery: cards orbit on a 3D ellipse; controls rotate the arrangement.
  const stage = $('#spiralStage'), cards = $$('.spiral-card', stage || document);
  let angle = 0, dragging = false, startX = 0, lastX = 0;
  function arrange() {
    if (!stage) return;
    const mobile = innerWidth < 600, radius = mobile ? 175 : 225;
    cards.forEach((card, i) => {
      const a = (i / cards.length) * Math.PI * 2 + angle;
      const x = Math.sin(a) * radius, z = Math.cos(a) * radius;
      const scale = .72 + ((z + radius) / (radius * 2)) * .32;
      card.style.transform = `translate3d(${x}px,${Math.sin(a * 2) * 22}px,${z}px) rotateY(${-Math.sin(a) * 18}deg) scale(${scale})`;
      card.style.zIndex = String(Math.round((z + radius) * 10));
      card.style.opacity = String(.48 + ((z + radius) / (radius * 2)) * .52);
      card.style.pointerEvents = z > 0 ? 'auto' : 'none';
    });
  }
  $('#spiralPrev')?.addEventListener('click', () => { angle -= Math.PI * 2 / cards.length; arrange() });
  $('#spiralNext')?.addEventListener('click', () => { angle += Math.PI * 2 / cards.length; arrange() });
  stage?.addEventListener('pointerdown', e => { dragging = true; startX = e.clientX; lastX = e.clientX; stage.setPointerCapture(e.pointerId) });
  stage?.addEventListener('pointermove', e => { if (!dragging) return; angle += (e.clientX - lastX) * .008; lastX = e.clientX; arrange() });
  stage?.addEventListener('pointerup', () => dragging = false);
  stage?.addEventListener('pointercancel', () => dragging = false);
  addEventListener('resize', arrange); arrange();

  // Liquid distortion: a moving SVG displacement filter applied to the hero image.
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.style.position = 'absolute';
  svg.innerHTML = '<filter id="elora-liquid"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.025" numOctaves="2" seed="4" result="noise"><animate attributeName="baseFrequency" dur="9s" values="0.012 0.025;0.025 0.04;0.012 0.025" repeatCount="indefinite"/></feTurbulence><feDisplacementMap in="SourceGraphic" in2="noise" scale="0" xChannelSelector="R" yChannelSelector="G"><animate attributeName="scale" dur="7s" values="0;13;0" repeatCount="indefinite"/></feDisplacementMap></filter>';
  document.body.appendChild(svg);
  const hero = $('#heroImage');
  if (hero && !reduced) { hero.style.filter = 'url(#elora-liquid) brightness(.76) saturate(.65)' }

  // Particle portrait: sample a fashion portrait image into a responsive canvas particle field.
  const portrait = $('#particlePortrait');
  if (portrait) {
    const ctx = portrait.getContext('2d'); let w = 0, h = 0, particles = [], pointer = { x: -9999, y: -9999 };
    const img = new Image(); img.crossOrigin = 'anonymous';
    img.src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=700&q=80';
    function resize() {
      const r = portrait.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1.6);
      w = r.width; h = r.height; portrait.width = Math.round(w * d); portrait.height = Math.round(h * d); ctx.setTransform(d, 0, 0, d, 0, 0);
      if (img.complete && img.naturalWidth) build();
    }
    function build() {
      const off = document.createElement('canvas'), ow = 220, oh = Math.round(ow * img.height / img.width); off.width = ow; off.height = oh;
      const ox = off.getContext('2d'); ox.drawImage(img, 0, 0, ow, oh); const data = ox.getImageData(0, 0, ow, oh).data;
      particles = []; const scale = Math.min(w * .48 / ow, h * .86 / oh), left = w * .48, top = (h - oh * scale) / 2;
      for (let y = 0; y < oh; y += 3)for (let x = 0; x < ow; x += 3) { const k = (y * ow + x) * 4, light = (data[k] + data[k + 1] + data[k + 2]) / 3; if (light > 28) particles.push({ x: left + x * scale, y: top + y * scale, ox: left + x * scale, oy: top + y * scale, r: .7 + (light / 255) * 1.4, a: .28 + light / 360 }) }
    }
    img.onload = resize; addEventListener('resize', resize);
    portrait.addEventListener('pointermove', e => { const r = portrait.getBoundingClientRect(); pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top });
    portrait.addEventListener('pointerleave', () => pointer = { x: -9999, y: -9999 });
    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (const p of particles) {
        const dx = p.x - pointer.x, dy = p.y - pointer.y, dist = Math.hypot(dx, dy);
        if (dist < 95 && dist > 0) { const force = (95 - dist) / 95; p.x += dx / dist * force * 5; p.y += dy / dist * force * 5 }
        p.x += (p.ox - p.x) * .045; p.y += (p.oy - p.y) * .045;
        ctx.fillStyle = `rgba(198,167,106,${p.a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
      if (!reduced) requestAnimationFrame(draw);
    }
    img.complete && img.naturalWidth ? resize() : null; draw();
  }

  // ASCII animation: animated typographic field forming the ÉLORA signature.
  const ascii = $('#asciiCanvas');
  if (ascii) {
    const c = ascii.getContext('2d'); let width = 0, height = 0, t = 0;
    function size() { const r = ascii.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1.5); width = r.width; height = r.height; ascii.width = width * d; ascii.height = height * d; c.setTransform(d, 0, 0, d, 0, 0) }
    function frame() {
      c.clearRect(0, 0, width, height); c.font = '9px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
      const step = 9, word = 'ÉLORA', fontSize = Math.min(width * .19, 150);
      c.font = `italic ${fontSize}px Georgia`; c.fillStyle = 'rgba(20,19,15,.08)'; c.fillText(word, width / 2, height / 2);
      c.font = '9px monospace';
      for (let y = 0; y < height; y += step)for (let x = 0; x < width; x += step) {
        const wave = Math.sin(x * .018 + t) * Math.cos(y * .025 - t * .8);
        const inside = Math.abs(x - width / 2) < fontSize * 1.75 && Math.abs(y - height / 2) < fontSize * .55;
        const char = inside ? 'ÉLORA'[Math.floor((x / step + y / step) % 5)] : (wave > .4 ? '·' : wave < -.5 ? '∙' : ' ');
        if (char !== ' ') { c.fillStyle = inside ? `rgba(20,19,15,${.45 + Math.abs(wave) * .4})` : `rgba(50,41,27,${.12 + Math.abs(wave) * .25})`; c.fillText(char, x, y) }
      }
      t += .018; if (!reduced) requestAnimationFrame(frame);
    }
    size(); addEventListener('resize', size); frame();
  }

  // Dither explosion: pointer movement reveals an animated, pixelated scatter layer.
  const dither = $('#ditherCanvas'), ditherImg = $('#ditherImage');
  if (dither && ditherImg) {
    const ctx = dither.getContext('2d'); let w = 0, h = 0, particles = [], active = false, pointer = { x: -1, y: -1 };
    function resize() { const r = dither.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1.5); w = r.width; h = r.height; dither.width = w * d; dither.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0); if (ditherImg.complete) build() }
    function build() {
      const off = document.createElement('canvas'), ow = 100, oh = Math.max(1, Math.round(ow * ditherImg.naturalHeight / ditherImg.naturalWidth)); off.width = ow; off.height = oh;
      const oc = off.getContext('2d'); oc.drawImage(ditherImg, 0, 0, ow, oh); const data = oc.getImageData(0, 0, ow, oh).data;
      particles = []; const scale = Math.max(w / ow, h / oh), left = (w - ow * scale) / 2, top = (h - oh * scale) / 2;
      for (let y = 0; y < oh; y += 2)for (let x = 0; x < ow; x += 2) { const i = (y * ow + x) * 4, lum = (data[i] + data[i + 1] + data[i + 2]) / 3; if (lum > 25) particles.push({ x: left + x * scale, y: top + y * scale, ox: left + x * scale, oy: top + y * scale, vx: 0, vy: 0, shade: lum }) }
    }
    ditherImg.addEventListener('load', resize); addEventListener('resize', resize);
    dither.addEventListener('pointermove', e => { const r = dither.getBoundingClientRect(); pointer = { x: e.clientX - r.left, y: e.clientY - r.top }; active = true });
    dither.addEventListener('pointerleave', () => { active = false; pointer = { x: -1, y: -1 } });
    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (const p of particles) {
        const dx = p.x - pointer.x, dy = p.y - pointer.y, dist = Math.hypot(dx, dy);
        if (active && dist < 145 && dist > 0) { const f = (145 - dist) / 145; p.vx += dx / dist * f * 1.25; p.vy += dy / dist * f * 1.25 }
        p.vx += (p.ox - p.x) * .025; p.vy += (p.oy - p.y) * .025; p.vx *= .91; p.vy *= .91; p.x += p.vx; p.y += p.vy;
        const lum = Math.round(p.shade / 32) * 32; ctx.fillStyle = `rgba(${lum},${Math.round(lum * .88)},${Math.round(lum * .68)},.72)`; ctx.fillRect(p.x, p.y, 3.2, 3.2);
      }
      if (!reduced) requestAnimationFrame(draw);
    }
    if (ditherImg.complete && ditherImg.naturalWidth) resize(); draw();
  }

  // A small organic button ripple follows the pointer position.
  $$('.goo-button').forEach(btn => btn.addEventListener('pointermove', e => {
    const r = btn.getBoundingClientRect(); btn.style.setProperty('--mx', `${e.clientX - r.left}px`); btn.style.setProperty('--my', `${e.clientY - r.top}px`);
  }));
})();