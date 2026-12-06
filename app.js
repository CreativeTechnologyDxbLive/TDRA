const stage = document.getElementById('stage');
const layer = document.getElementById('video-layer');
const player = document.getElementById('player');
const projectFrame = document.getElementById('project-frame');
const fallbackTitle = document.getElementById('fallback-title');

function fit() {
  const scale = Math.min(innerWidth / 1920, innerHeight / 1080);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}

addEventListener('resize', fit);
fit();

function runCinematicIntro() {
  // The reference interface uses the CSS animation sequence directly:
  // fade the logo, grow the beam, then reveal cards with fixed staggered delays.
}

runCinematicIntro();

document.querySelectorAll('.card').forEach(card => card.addEventListener('click', () => {
  if (card.dataset.link) {
    projectFrame.src = card.dataset.link;
    layer.classList.add('video-layer-on', 'has-frame');
    layer.setAttribute('aria-hidden', 'false');
    return;
  }
  const destination = card.dataset.video;
  if (destination) window.open(destination, '_blank', 'noopener,noreferrer');
}));

function goHome() {
  layer.classList.remove('video-layer-on', 'has-video', 'has-frame');
  layer.setAttribute('aria-hidden', 'true');
  projectFrame.removeAttribute('src');
  setTimeout(() => { player.pause(); player.removeAttribute('src'); player.load(); }, 600);
}

document.getElementById('home-btn').addEventListener('click', goHome);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && layer.classList.contains('video-layer-on')) goHome(); });
