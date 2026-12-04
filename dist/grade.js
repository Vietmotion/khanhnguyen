const sequence = document.querySelector('.sequence');
const screen = document.querySelector('.screen');
const hero = document.querySelector('.hero');
const opening = document.querySelector('.opening');
const reveal = document.querySelector('.reveal');
const consolePanel = document.querySelector('.console');
const stage = document.querySelector('#stage');
const progressBar = document.querySelector('.rail span');
const nodes = [...document.querySelectorAll('.nodes span')];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

const grades = [
  [0, .88, .55, .73, 1.12],
  [.32, .72, .62, .85, 1.04],
  [.55, .46, .75, 1.08, .95],
  [.83, 0, 1, 1, 1]
];
const labels = ['Cân bằng sáng', 'Tạo tương phản', 'Hoàn thiện màu'];
const clamp = value => Math.max(0, Math.min(1, value));

function fade(element, opacity) {
  element.style.opacity = opacity;
  element.style.visibility = opacity > 0 ? 'visible' : 'hidden';
  element.inert = opacity < .5;
}

function update() {
  const travel = sequence.offsetHeight - screen.offsetHeight;
  const progress = reducedMotion.matches ? 1 : clamp(-sequence.getBoundingClientRect().top / travel);
  const index = grades.findIndex((grade, i) => i > 0 && progress <= grade[0]);
  const end = grades[index === -1 ? grades.length - 1 : index];
  const start = grades[index === -1 ? grades.length - 2 : index - 1];
  const mix = clamp((progress - start[0]) / (end[0] - start[0]));
  const [gray, saturation, contrast, brightness] = end.slice(1).map((value, i) =>
    start[i + 1] + (value - start[i + 1]) * mix
  );

  hero.style.filter = `grayscale(${gray}) saturate(${saturation}) contrast(${contrast}) brightness(${brightness})`;
  fade(opening, 1 - clamp((progress - .05) / .13));
  fade(consolePanel, clamp((progress - .13) / .10) * (1 - clamp((progress - .76) / .10)));
  fade(reveal, clamp((progress - .82) / .12));
  const step = progress < .38 ? 0 : progress < .58 ? 1 : 2;
  stage.textContent = labels[step];
  nodes.forEach((node, i) => node.classList.toggle('active', step === i));
  consolePanel.style.setProperty('--shift', `${mix * 9 - 4}px`);
  progressBar.style.transform = `scaleX(${progress})`;
}

function setMotion() {
  sequence.style.height = reducedMotion.matches ? '100svh' : '';
  update();
}

let frame = 0;
addEventListener('scroll', () => {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    update();
  });
}, {passive:true});
addEventListener('resize', update);
reducedMotion.addEventListener('change', setMotion);
setMotion();

const split = document.querySelector('#split');
const compare = split.closest('.compare');
split.addEventListener('input', () => compare.style.setProperty('--split', `${split.value}%`));

document.querySelector('#start-grade').addEventListener('click', event => {
  if (reducedMotion.matches) return;
  event.preventDefault();
  const start = scrollY + sequence.getBoundingClientRect().top;
  window.scrollTo({top:start + (sequence.offsetHeight - screen.offsetHeight) * .25, behavior:'smooth'});
});
