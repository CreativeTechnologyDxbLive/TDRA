const stage = document.getElementById('stage');

function fit() {
  const scale = Math.min(innerWidth / 1920, innerHeight / 1080);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}

addEventListener('resize', fit);
fit();
stage.setAttribute('data-fitted', '');

const screensaver = document.getElementById('screensaver');
if (screensaver) setupScreensaver(screensaver);

function setupScreensaver(screensaver) {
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

    if (document.hidden) return;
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
}
