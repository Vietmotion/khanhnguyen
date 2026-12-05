const screen = document.querySelector('.screen');
const picture = document.querySelector('.picture');
const source = document.querySelector('#source');
const canvas = document.querySelector('#frame');
const context = canvas.getContext('2d', { willReadFrequently: true });
const markers = [...document.querySelectorAll('[data-scroll-stage]')];
const picker = document.querySelector('.picker-animation');
const curve = document.querySelector('.curve-animation');
const wheels = document.querySelector('.wheels-animation');
const curveLine = document.querySelector('#curve-line');
const curvePoints = curve.querySelectorAll('.curve-point');
const discs = [...wheels.querySelectorAll('.wheel span')];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const cameraTint = [1.12, 1.025, .87];
const wheelTargets = [[-.34, .24], [.16, -.07], [.32, -.27]];
const clamp = value => Math.min(1, Math.max(0, value));
const ease = (value, start, end) => {
  const t = clamp((value - start) / (end - start));
  return t * t * (3 - 2 * t);
};

let original;
let output;
let sample;
let scheduled = false;
let lastFrame = '';

function render(balance, contrast, grading) {
  if (!original) return;
  const finished = grading.every(amount => amount === 1);
  picture.classList.toggle('final-color', finished);
  if (finished) return;

  const frame = [balance, contrast, ...grading].map(value => value.toFixed(3)).join(',');
  if (frame === lastFrame) return;
  lastFrame = frame;
  const tint = cameraTint.map((gain, channel) => (
    gain + balance * (sample.gain[channel] - gain)
  ));
  const pixels = original.data;
  for (let i = 0; i < pixels.length; i += 4) {
    const luma = (.2126 * pixels[i] + .7152 * pixels[i + 1] + .0722 * pixels[i + 2]) / 255;
    const shadowWeight = (1 - luma) ** 2;
    const highlightWeight = luma ** 2;
    const midtoneWeight = 2 * luma * (1 - luma);
    const colorMix = shadowWeight * grading[0] + midtoneWeight * grading[1] + highlightWeight * grading[2];

    for (let channel = 0; channel < 3; channel++) {
      const reference = pixels[i + channel] / 255;
      const chroma = reference - luma;
      // WB removes the introductory cast. Curves restore the tonal range.
      // Grading restores the reference chroma and removes the remaining WB offset.
      const neutral = luma + chroma * (.28 + .72 * colorMix);
      const flat = .20 + .58 * neutral;
      const correction = tint[channel] + colorMix * (1 - tint[channel]);
      const value = (flat + contrast * (neutral - flat)) * correction;
      output.data[i + channel] = 255 * value;
    }
    output.data[i + 3] = 255;
  }
  context.putImageData(output, 0, 0);
  picture.classList.add('has-frame');
}

function frameGeometry() {
  const scale = Math.max(picture.clientWidth / canvas.width, picture.clientHeight / canvas.height);
  return {
    scale,
    left: (picture.clientWidth - canvas.width * scale) * .5,
    top: (picture.clientHeight - canvas.height * scale) * .42
  };
}

function pickHighlight() {
  const { scale, left, top } = frameGeometry();
  const pixels = original.data;
  let best = -Infinity;
  let selected;
  // Find a bright, near-neutral patch within the visible crop.
  for (let y = 5; y < canvas.height - 5; y += 5) {
    for (let x = 5; x < canvas.width - 5; x += 5) {
      const px = (x * scale + left) / picture.clientWidth;
      const py = (y * scale + top) / picture.clientHeight;
      if (px < .14 || px > .80 || py < .22 || py > .72) continue;
      const offset = 4 * (y * canvas.width + x);
      const rgb = [pixels[offset], pixels[offset + 1], pixels[offset + 2]];
      const score = Math.min(...rgb) - .7 * (Math.max(...rgb) - Math.min(...rgb)) - 32 * Math.abs(px - .68);
      if (score <= best) continue;
      best = score;
      selected = { x, y };
    }
  }
  const { x, y } = selected ?? { x: Math.floor(canvas.width / 2), y: Math.floor(canvas.height / 2) };
  const rgb = [0, 0, 0];
  for (let row = y - 1; row <= y + 1; row++) {
    for (let column = x - 1; column <= x + 1; column++) {
      const offset = 4 * (row * canvas.width + column);
      rgb.forEach((_, channel) => { rgb[channel] += pixels[offset + channel] / 9; });
    }
  }
  const mean = (rgb[0] + rgb[1] + rgb[2]) / 3;
  sample = {
    gain: rgb.map(value => Math.min(1.2, Math.max(.8, mean / Math.max(value, 1))))
  };
  picker.style.setProperty('--sample-x', (x * scale + left) + 'px');
  picker.style.setProperty('--sample-y', (y * scale + top) + 'px');
  lastFrame = '';
}

function prepareFrame() {
  if (!source.naturalWidth) return;
  const ratio = Math.min(1, 1100 / source.naturalWidth);
  canvas.width = Math.round(source.naturalWidth * ratio);
  canvas.height = Math.round(source.naturalHeight * ratio);
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  original = context.getImageData(0, 0, canvas.width, canvas.height);
  output = context.createImageData(canvas.width, canvas.height);
  pickHighlight();
  requestUpdate();
}

function moveOverlay(element, progress, rise = 26) {
  const enter = ease(progress, 0, .22);
  const leave = ease(progress, .78, .98);
  element.style.opacity = enter * (1 - leave);
  element.style.transform = 'translateY(' + (rise * (1 - enter - leave)) + 'px)';
}

function update() {
  const positions = markers.map(marker => marker.getBoundingClientRect().top);
  const phase = index => clamp(-positions[index] / (positions[index + 1] - positions[index]));
  const wbPhase = phase(0);
  const contrastPhase = phase(1);
  const gradePhase = phase(2);
  const reduced = reducedMotion.matches;
  const balance = reduced ? Number(positions[0] <= 1) : ease(wbPhase, .4, .58);
  const contrast = reduced ? Number(positions[1] <= 1) : ease(contrastPhase, .28, .73);
  const grading = wheelTargets.map((_, index) => (
    reduced ? Number(positions[2] <= 1) : ease(gradePhase, .28 + index * .09, .55 + index * .09)
  ));
  screen.dataset.stage = String(positions.filter(top => top <= 1).length);

  const enter = ease(wbPhase, 0, .37);
  const leave = ease(wbPhase, .66, .93);
  picker.style.opacity = reduced ? 0 : enter * (1 - leave);
  picker.style.transform = 'translate(' + (45 * (1 - enter + leave)) + 'vw, ' + (-28 * (1 - enter + leave)) + 'vh)';
  picker.style.setProperty('--flash', ease(wbPhase, .35, .44) * (1 - ease(wbPhase, .49, .65)));

  moveOverlay(curve, reduced ? 0 : contrastPhase);
  const points = Array.from({ length: 25 }, (_, index) => {
    const t = index / 24;
    return [240 * t, 120 * (1 - t - .45 * contrast * 4 * t * (1 - t) * (t - .5))];
  });
  curveLine.setAttribute('d', 'M' + points.map(point => point.join(' ')).join(' L'));
  curvePoints.forEach(point => {
    const [x, y] = points[Number(point.dataset.point)];
    point.setAttribute('cx', x);
    point.setAttribute('cy', y);
  });

  moveOverlay(wheels, reduced ? 0 : gradePhase);
  discs.forEach((disc, index) => {
    const [x, y] = wheelTargets[index];
    disc.style.setProperty('--x', (50 + 48 * x * grading[index]) + '%');
    disc.style.setProperty('--y', (50 + 48 * y * grading[index]) + '%');
  });
  render(balance, contrast, grading);
}

function requestUpdate() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(() => {
    scheduled = false;
    update();
  });
}

document.querySelectorAll('.look').forEach(look => {
  look.addEventListener('click', () => {
    look.setAttribute('aria-pressed', String(look.getAttribute('aria-pressed') === 'false'));
  });
});

source.addEventListener('load', prepareFrame);
if (source.complete) prepareFrame();
window.addEventListener('scroll', requestUpdate, { passive: true });
window.addEventListener('resize', () => {
  if (original) pickHighlight();
  requestUpdate();
});
reducedMotion.addEventListener('change', requestUpdate);
requestUpdate();
