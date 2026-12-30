const story = document.querySelector('.flight-story');
const stage = story.querySelector('.flight-stage');
const view = stage.querySelector('.flight-view');
const host = stage.querySelector('.flight-model');
const controls = stage.querySelector('.flight-controls');
const hint = stage.querySelector('#flight-hint');
const label = stage.querySelector('#flight-scene');
const buttons = Array.from(stage.querySelectorAll('[data-chapter]'));
const steps = Array.from(story.querySelectorAll('.flight-step'));
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const stacked = window.matchMedia('(max-width: 760px) and (min-height: 620px)');

let active = 0;
let aircraft;
let scheduled = false;
let pointer;

function selectChapter(index) {
  active = index;
  for (const [stepIndex, step] of steps.entries()) {
    const selected = index === stepIndex;
    step.classList.toggle('current-step', selected);
    if (selected) buttons[stepIndex].setAttribute('aria-current', 'step');
    else buttons[stepIndex].removeAttribute('aria-current');
  }

  const number = String(index + 1).padStart(2, '0');
  label.textContent = number + ' / ' + steps[index].dataset.scene.toUpperCase();
  view.dataset.scene = number;
  aircraft?.show(index);
}

function readingLine() {
  if (stacked.matches) return Math.min(innerHeight * 0.75, Math.max(innerHeight * 0.5, stage.offsetHeight + 42));
  return innerHeight * 0.4;
}

function updateChapter() {
  scheduled = false;
  if (!story.offsetHeight) return;

  const line = readingLine();
  const track = story.getBoundingClientRect();
  aircraft?.track(Math.max(0, Math.min(1, (line - track.top) / Math.max(1, track.height - stage.offsetHeight))));
  let index = 0;
  for (const [stepIndex, step] of steps.entries()) {
    if (step.getBoundingClientRect().top <= line) index = stepIndex;
  }
  if (index !== active) selectChapter(index);
}

function scheduleChapter() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(updateChapter);
}

for (const [index, button] of buttons.entries()) {
  button.addEventListener('click', () => {
    const offset = stacked.matches ? stage.offsetHeight + 21 : readingLine() - 75;
    const top = steps[index].getBoundingClientRect().top + scrollY - offset;
    window.scrollTo({ top, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    scheduleChapter();
  });
}

function usePhoto() {
  view.dataset.renderer = 'photo';
  controls.hidden = true;
  hint.textContent = 'SCROLL TO CHANGE VIEW';
  host.replaceChildren();
  aircraft = undefined;
}

const observer = new IntersectionObserver(async ([entry]) => {
  if (!entry.isIntersecting) return;
  observer.disconnect();

  try {
    const { createAircraft } = await import('./aircraft.js');
    aircraft = createAircraft(host);
    host.querySelector('canvas').addEventListener('webglcontextlost', usePhoto, { once: true });
    view.dataset.renderer = 'model';
    controls.hidden = false;
    hint.textContent = 'DRAG TO ROTATE';
    aircraft.show(active);
    scheduleChapter();
  } catch {
    usePhoto();
  }
}, { rootMargin: '120px 0px' });

observer.observe(stage);

for (const button of controls.querySelectorAll('[data-orbit]')) {
  button.addEventListener('click', () => {
    const direction = Number(button.dataset.orbit);
    if (direction) aircraft?.rotate(direction * Math.PI / 7);
    else aircraft?.show(active);
  });
}

host.addEventListener('pointerdown', event => {
  if (!aircraft || !event.isPrimary || event.button !== 0) return;
  pointer = { x: event.clientX, y: event.clientY };
  host.setPointerCapture(event.pointerId);
  host.classList.add('dragging');
});

host.addEventListener('pointermove', event => {
  if (!pointer || !event.isPrimary) return;
  aircraft?.rotate((pointer.x - event.clientX) * 0.012, (pointer.y - event.clientY) * 0.009);
  pointer = { x: event.clientX, y: event.clientY };
});

host.addEventListener('lostpointercapture', () => {
  pointer = undefined;
  host.classList.remove('dragging');
});

selectChapter(0);
window.addEventListener('scroll', scheduleChapter, { passive: true });
new ResizeObserver(scheduleChapter).observe(story);
