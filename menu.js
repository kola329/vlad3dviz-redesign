const menu = document.querySelector('#menu');
const nav = document.querySelector('#nav');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});


function installPointerTrail() {
  const enabled = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  if (!enabled.matches) return;

  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) return;
  canvas.className = 'pointer-trail';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);

  const points = [];
  const duration = 260;
  let frame = 0;
  function resize() {
    const scale = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(innerWidth * scale);
    canvas.height = Math.round(innerHeight * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
  }
  function draw(now) {
    context.clearRect(0, 0, innerWidth, innerHeight);
    while (points.length && now - points[0].time >= duration) points.shift();
    for (let index = 1; index < points.length; index++) {
      const start = points[index - 1];
      const end = points[index];
      const strength = 1 - Math.max(0, now - end.time) / duration;
      context.strokeStyle = 'rgba(211,170,121,' + strength * .64 + ')';
      context.lineWidth = 1 + strength;
      context.lineCap = 'round';
      context.beginPath();
      context.moveTo(start.x, start.y);
      context.lineTo(end.x, end.y);
      context.stroke();
    }
    frame = points.length ? requestAnimationFrame(draw) : 0;
  }
  function clear() {
    points.length = 0;
    cancelAnimationFrame(frame);
    frame = 0;
    context.clearRect(0, 0, innerWidth, innerHeight);
  }
  resize();
  addEventListener('resize', resize);
  addEventListener('blur', clear);
  enabled.addEventListener('change', clear);
  document.addEventListener('pointerleave', clear);
  document.addEventListener('pointermove', event => {
    if (!enabled.matches || event.pointerType !== 'mouse' || document.querySelector('dialog[open]')) return;
    const previous = points.at(-1);
    if (previous && (Math.hypot(event.clientX - previous.x, event.clientY - previous.y) > 100 || performance.now() - previous.time > 85)) points.length = 0;
    points.push({ x: event.clientX, y: event.clientY, time: performance.now() });
    if (points.length > 32) points.shift();
    if (!frame) frame = requestAnimationFrame(draw);
  }, { passive: true });
}
installPointerTrail();
