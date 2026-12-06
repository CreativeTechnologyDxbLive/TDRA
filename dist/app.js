const stage = document.getElementById('stage');
const layer = document.getElementById('video-layer');
const player = document.getElementById('player');
const projectFrame = document.getElementById('project-frame');

function fit() {
  const scale = Math.min(innerWidth / 1920, innerHeight / 1080);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}

addEventListener('resize', fit);
fit();
stage.setAttribute('data-fitted', '');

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
    resetIdleTimer();
    return;
  }
  const destination = card.dataset.video;
  if (destination) window.open(destination, '_blank', 'noopener,noreferrer');
}));

function goHome() {
  layer.classList.remove('video-layer-on', 'has-video', 'has-frame');
  layer.setAttribute('aria-hidden', 'true');
  projectFrame.removeAttribute('src');
  resetIdleTimer();
  setTimeout(() => { player.pause(); player.removeAttribute('src'); player.load(); }, 600);
}

document.getElementById('home-btn').addEventListener('click', goHome);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && layer.classList.contains('video-layer-on')) goHome(); });

const screensaver = document.getElementById('screensaver');
const screensaverVideo = screensaver.querySelector('video');
const screensaverPlaylist = JSON.parse(screensaverVideo.dataset.playlist);
const idleDelay = 60_000;
let idleTimer;
let screensaverIndex = 0;
let screensaverFailures = 0;

function resetIdleTimer() {
  clearTimeout(idleTimer);
  if (document.hidden || !screensaver.hidden || layer.classList.contains('video-layer-on')) return;
  idleTimer = setTimeout(() => {
    screensaverIndex = 0;
    screensaverFailures = 0;
    screensaver.hidden = false;
    playScreensaverClip();
  }, idleDelay);
}

function playScreensaverClip() {
  screensaverVideo.src = screensaverPlaylist[screensaverIndex];
  screensaverVideo.play().catch(error => {
    if (!screensaver.hidden && error.name === 'NotAllowedError') stopScreensaver();
  });
}

function nextScreensaverClip() {
  if (screensaver.hidden) return;
  screensaverIndex = (screensaverIndex + 1) % screensaverPlaylist.length;
  playScreensaverClip();
}

function stopScreensaver() {
  screensaver.hidden = true;
  screensaverVideo.pause();
  screensaverVideo.removeAttribute('src');
  screensaverVideo.load();
  resetIdleTimer();
}

screensaverVideo.addEventListener('ended', nextScreensaverClip);
screensaverVideo.addEventListener('playing', () => { screensaverFailures = 0; });
screensaverVideo.addEventListener('error', () => {
  if (screensaver.hidden) return;
  screensaverFailures++;
  if (screensaverFailures >= screensaverPlaylist.length) stopScreensaver();
  else nextScreensaverClip();
});
screensaver.addEventListener('click', stopScreensaver);
document.addEventListener('pointermove', resetIdleTimer, { passive: true });
document.addEventListener('pointerdown', resetIdleTimer, { passive: true });
document.addEventListener('keydown', event => {
  if (screensaver.hidden) {
    resetIdleTimer();
    return;
  }
  event.preventDefault();
  event.stopImmediatePropagation();
  stopScreensaver();
}, true);
document.addEventListener('visibilitychange', () => {
  if (document.hidden && !screensaver.hidden) stopScreensaver();
  else resetIdleTimer();
});
resetIdleTimer();
