const galleryButtons = document.querySelectorAll('[data-frames]');
const viewer = document.querySelector('#viewer');
const preview = viewer?.querySelector('img');
const paging = viewer?.querySelector('output');
let trigger;
let frames = [];
let position = 0;
function showFrame(offset) {
  position = (position + offset + frames.length) % frames.length;
  preview.src = 'images/' + frames[position] + '.jpg';
  preview.alt = trigger.getAttribute('aria-label').replace('Открыть ', '') + ', кадр ' + (position + 1);
  paging.textContent = (position + 1) + ' / ' + frames.length;
}
for (const button of galleryButtons) {
  button.addEventListener('click', () => {
    trigger = button;
    frames = button.dataset.frames.split(',');
    position = 0;
    showFrame(0);
    viewer.showModal();
  });
}
for (const button of document.querySelectorAll('#viewer [data-step]')) {
  button.addEventListener('click', () => showFrame(Number(button.dataset.step)));
}
viewer?.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') showFrame(-1);
  if (event.key === 'ArrowRight') showFrame(1);
});
document.querySelector('#close')?.addEventListener('click', () => viewer.close());
viewer?.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});
viewer?.addEventListener('close', () => trigger?.focus());
for (const control of document.querySelectorAll('.comparison input')) {
  control.addEventListener('input', () => control.closest('figure').style.setProperty('--reveal', control.value + '%'));
}
document.querySelector('#contact-form')?.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const message = ['Здравствуйте! Хочу обсудить 3D-визуализацию.', 'Имя: ' + data.get('name'), 'Контакт: ' + data.get('contact'), 'Проект: ' + data.get('project')].join('\n');
  location.href = 'https://t.me/Real_3d_vizer?text=' + encodeURIComponent(message);
});
const framesForHero = [...document.querySelectorAll('.hero-frames img')];
let heroFrame = 0;
if (framesForHero.length > 1) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  setInterval(() => {
    if (document.hidden || reducedMotion.matches) return;
    const next = (heroFrame + 1) % framesForHero.length;
    if (!framesForHero[next].complete || !framesForHero[next].naturalWidth) return;
    framesForHero[heroFrame].classList.remove('is-current');
    framesForHero[next].classList.add('is-current');
    heroFrame = next;
  }, 5000);
}
