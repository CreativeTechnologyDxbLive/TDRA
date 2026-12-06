const stage = document.getElementById('stage');
const layer = document.getElementById('video-layer');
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

const fedAiCard = document.getElementById('card-fedai');
const backButton = document.getElementById('home-btn');
let fedAiPlayer;

function connectFedAiPlayer() {
  if (fedAiPlayer || !window.Vimeo?.Player) return;
  fedAiPlayer = new window.Vimeo.Player(projectFrame);
  if (!layer.inert) fedAiPlayer.play().catch(() => {});
}

document.getElementById('vimeo-sdk').addEventListener('load', connectFedAiPlayer);
connectFedAiPlayer();

fedAiCard.addEventListener('click', () => {
  layer.inert = false;
  layer.classList.add('video-layer-on');
  layer.setAttribute('aria-hidden', 'false');
  backButton.hidden = true;
  layer.focus({ preventScroll: true });
  resetIdleTimer();
  fedAiPlayer?.play().catch(() => {});
});

function goHome() {
  fedAiPlayer?.pause().catch(() => {});
  layer.classList.remove('video-layer-on');
  layer.inert = true;
  backButton.hidden = true;
  layer.setAttribute('aria-hidden', 'true');
  fedAiCard.focus({ preventScroll: true });
  resetIdleTimer();
}

function revealBackButton() {
  if (layer.inert || !backButton.hidden) return;
  backButton.hidden = false;
  backButton.focus({ preventScroll: true });
}

layer.addEventListener('click', revealBackButton);
layer.addEventListener('keydown', event => {
  if (event.target !== layer || (event.key !== 'Enter' && event.key !== ' ')) return;
  event.preventDefault();
  revealBackButton();
});
backButton.addEventListener('click', goHome);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !layer.inert) goHome();
});

const screensaver = document.getElementById('screensaver');
const screensaverVideos = Array.from(screensaver.querySelectorAll('video'));
const idleDelay = 60_000;
let idleTimer;
let activeScreensaverVideo;
let pendingPlayback;

function rewindScreensaverVideo(video) {
  video.pause();
  if (video.currentTime !== 0) video.currentTime = 0;
  video.classList.remove('is-active');
}

function resetIdleTimer() {
  clearTimeout(idleTimer);
  if (!screensaver.hidden) return;

  if (pendingPlayback) {
    rewindScreensaverVideo(pendingPlayback.video);
    pendingPlayback = undefined;
  }

  if (document.hidden || layer.classList.contains('video-layer-on')) return;
  idleTimer = setTimeout(() => playScreensaverClip(0), idleDelay);
}

function playScreensaverClip(startIndex) {
  const available = screensaverVideos.slice(startIndex).concat(screensaverVideos.slice(0, startIndex));
  const video = available.find(clip => !clip.error);
  if (!video) {
    stopScreensaver();
    return;
  }

  if (video.ended) video.currentTime = 0;
  const playback = { video };
  pendingPlayback = playback;
  video.play().then(() => {
    if (pendingPlayback !== playback) return;
    pendingPlayback = undefined;
    const previous = activeScreensaverVideo;
    activeScreensaverVideo = video;
    video.classList.add('is-active');
    screensaver.hidden = false;
    if (previous && previous !== video) rewindScreensaverVideo(previous);
  }).catch(() => {
    if (pendingPlayback === playback) stopScreensaver();
  });
}

function stopScreensaver() {
  screensaver.hidden = true;
  pendingPlayback = undefined;
  activeScreensaverVideo = undefined;
  screensaverVideos.forEach(rewindScreensaverVideo);
  resetIdleTimer();
}

screensaverVideos.forEach((video, index) => {
  const next = () => {
    if (activeScreensaverVideo === video && !pendingPlayback) {
      playScreensaverClip((index + 1) % screensaverVideos.length);
    }
  };
  video.addEventListener('ended', next);
  video.addEventListener('error', next);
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
