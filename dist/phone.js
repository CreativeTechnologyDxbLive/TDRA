const videoLayer = document.getElementById('phone-video');
const player = document.getElementById('phone-player');
const title = document.getElementById('phone-title');

function runPhoneIntro() {
  if (!window.gsap) {
    document.querySelector('#phone-logo').style.opacity = '1';
    document.querySelector('.phone-beam').style.opacity = '1';
    document.querySelectorAll('.phone-card').forEach(card => { card.style.opacity = '1'; card.style.transform = 'none'; });
    return;
  }
  const cards = [...document.querySelectorAll('.phone-card')];
  const glows = cards.map(card => card.querySelector('.phone-glow')).filter(Boolean);
  gsap.set('#phone-logo', { opacity: 0, y: -12, scale: .95 });
  gsap.set('.phone-beam', { opacity: 0, scaleX: .03, transformOrigin: '50% 50%' });
  gsap.set(cards, (index) => ({ opacity: 0, y: 24, z: -260, scale: .82, rotationX: 16, rotationY: index === 0 ? -4 : 4, transformPerspective: 900 }));
  gsap.timeline()
    .to('#phone-logo', { opacity: 1, y: 0, scale: 1, duration: 1.1, ease: 'power3.out' })
    .to('.phone-beam', { opacity: 1, scaleX: 1, duration: 1.1, ease: 'power3.inOut' }, '-=.55')
    .to(cards, { opacity: 1, y: 0, z: 0, scale: 1, rotationX: 0, rotationY: 0, duration: 1, ease: 'expo.out', stagger: .24 }, '-=.3')
    .add(() => {
      gsap.to(glows, { opacity: .88, scaleX: 1.16, duration: 2.4, ease: 'sine.inOut', repeat: -1, yoyo: true, stagger: .2 });
      gsap.to(cards, { y: '+=4', duration: 3, ease: 'sine.inOut', repeat: -1, yoyo: true, stagger: .2 });
      gsap.to('.phone-floor', { backgroundPosition: '48px 48px', duration: 9, ease: 'none', repeat: -1 });
    });
}

runPhoneIntro();

function openAppWithFallback(card) {
  const scheme = card.dataset.link || card.dataset.video;
  if (!scheme) return;
  const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(navigator.userAgent);
  const fallback = isIos ? card.dataset.fallbackIos : isAndroid ? card.dataset.fallbackAndroid : card.dataset.fallbackAndroid;
  if (!fallback) {
    window.location.assign(scheme);
    return;
  }
  let leftPage = false;
  let timer;
  const onHidden = () => {
    if (document.hidden) {
      leftPage = true;
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onHidden);
    }
  };
  document.addEventListener('visibilitychange', onHidden);
  window.location.assign(scheme);
  timer = window.setTimeout(() => {
    document.removeEventListener('visibilitychange', onHidden);
    if (!leftPage) window.location.assign(fallback);
  }, 1400);
}

document.querySelectorAll('.phone-card').forEach(card => card.addEventListener('click', event => {
  event.preventDefault();
  openAppWithFallback(card);
}));

function goHome() {
  videoLayer.classList.remove('open', 'has-video');
  videoLayer.setAttribute('aria-hidden', 'true');
  setTimeout(() => { player.pause(); player.removeAttribute('src'); player.load(); }, 600);
}

document.getElementById('phone-home').addEventListener('click', goHome);
document.addEventListener('keydown', event => { if (event.key === 'Escape' && videoLayer.classList.contains('open')) goHome(); });
