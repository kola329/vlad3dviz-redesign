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

  const particles = [];
  let previous;
  const duration = 470;
  let frame = 0;
  function resize() {
    const scale = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(innerWidth * scale);
    canvas.height = Math.round(innerHeight * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
  }
  function draw(now) {
    context.clearRect(0, 0, innerWidth, innerHeight);
    while (particles.length && now - particles[0].time >= duration) particles.shift();
    for (const particle of particles) {
      const age = Math.max(0, now - particle.time);
      const opacity = (1 - age / duration) ** 1.5;
      context.fillStyle = 'rgba(' + particle.color + ',' + opacity * .85 + ')';
      context.beginPath();
      context.arc(particle.x + particle.dx * age, particle.y + particle.dy * age, particle.size, 0, Math.PI * 2);
      context.fill();
    }
    frame = particles.length ? requestAnimationFrame(draw) : 0;
  }
  function clear() {
    particles.length = 0;
    previous = undefined;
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
    const now = performance.now();
    const current = { x: event.clientX, y: event.clientY, time: now };
    const distance = previous ? Math.hypot(current.x - previous.x, current.y - previous.y) : 0;
    const continuous = previous && distance <= 95 && now - previous.time < 90;
    const particlesToAdd = continuous ? Math.min(11, Math.max(2, Math.ceil(distance / 4))) : 2;
    for (let index = 0; index < particlesToAdd; index++) {
      const blend = (index + .5) / particlesToAdd;
      const offset = () => (Math.random() - .5) * 12;
      particles.push({
        x: (continuous ? previous.x + (current.x - previous.x) * blend : current.x) + offset(),
        y: (continuous ? previous.y + (current.y - previous.y) * blend : current.y) + offset(),
        time: now,
        dx: offset() * .008,
        dy: offset() * .006 + .016,
        size: .55 + Math.random() * 1.05,
        color: Math.random() < .26 ? '255,225,150' : '223,174,79'
      });
    }
    previous = current;
    if (particles.length > 130) particles.splice(0, particles.length - 130);
    if (!frame) frame = requestAnimationFrame(draw);
  }, { passive: true });
}
installPointerTrail();
