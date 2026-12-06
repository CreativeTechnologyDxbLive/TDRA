const testVideo = 'https://player.vimeo.com/video/1253066268?autopause=0&player_id=0&app_id=58479&preload=auto&autoplay=0&muted=1&playsinline=1&controls=0';

const projects = new Map([
  ['10giga', {
    name: '10GIGA',
    logo: '10GIGA logo.png',
    platform: 'https://threecloud.huawei.com/appPreview?appid=app-047dfde7-9a89-4037-b17a-54c67c0222ea&appVersion=&locale=en_US&mainViewList=operator_region_office_global&mainCodeList=U00200002_1078_2696_037957035440V00002&openFrom=myStudio&_dl=Ymhy#@uae'
  }],
  ['uae', {
    name: 'UAE Digital Government',
    logo: 'U.AE bilingual logo.png',
    platform: 'https://u.ae/'
  }],
  ['accessibility', {
    name: 'UAE Digital Accessibility',
    logo: 'UAE Digital Accessibility logo.png',
    platform: 'https://digital.tdra.gov.ae/'
  }],
  ['fed-ai', {
    name: 'FED AI',
    logo: 'FED AI logo.png'
  }]
]);

const route = new URLSearchParams(location.search);
const project = projects.get(route.get('project'));
const projectBack = document.querySelector('.project-back');
if (route.get('from') === 'without-10giga') projectBack.href = 'big-screen-without-10giga.html';

if (project) renderProject(project);
else document.querySelector('.project-missing').hidden = false;

function renderProject(project) {
  document.title = project.name + ' | TDRA';
  document.getElementById('stage').setAttribute('aria-label', project.name);
  const logo = document.getElementById('project-logo');
  logo.src = 'assets/' + project.logo;
  logo.alt = project.name;
  document.getElementById('logo').hidden = false;
  document.getElementById('cards').hidden = false;

  const platform = document.getElementById('project-platform');
  if (project.platform) platform.href = project.platform;
  else {
    platform.setAttribute('aria-disabled', 'true');
    platform.querySelector('small').hidden = false;
  }

  setupProjectVideo(project.name, document.getElementById('project-video'));
}

function setupProjectVideo(projectName, card) {
  const layer = document.getElementById('video-layer');
  const frame = document.getElementById('project-frame');
  const back = document.getElementById('home-btn');
  let embeddedPlayer;

  function play() {
    if (embeddedPlayer) embeddedPlayer.play().catch(() => {});
  }

  frame.title = projectName + ' video';
  frame.src = testVideo;
  const sdk = document.createElement('script');
  sdk.src = 'https://player.vimeo.com/api/player.js';
  sdk.async = true;
  sdk.addEventListener('load', () => {
    embeddedPlayer = new window.Vimeo.Player(frame);
    if (!layer.inert) play();
  });
  document.head.append(sdk);

  function revealBack() {
    if (layer.inert || !back.hidden) return;
    back.hidden = false;
    back.focus({ preventScroll: true });
  }

  function closeVideo() {
    embeddedPlayer?.pause().catch(() => {});
    layer.classList.remove('video-layer-on');
    layer.inert = true;
    back.hidden = true;
    layer.setAttribute('aria-hidden', 'true');
    card.focus({ preventScroll: true });
  }

  card.addEventListener('click', () => {
    layer.inert = false;
    layer.classList.add('video-layer-on');
    layer.setAttribute('aria-hidden', 'false');
    back.hidden = true;
    layer.focus({ preventScroll: true });
    play();
  });
  layer.addEventListener('click', revealBack);
  layer.addEventListener('keydown', event => {
    if (event.target !== layer || (event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    revealBack();
  });
  back.addEventListener('click', closeVideo);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !layer.inert) closeVideo();
  });
}
