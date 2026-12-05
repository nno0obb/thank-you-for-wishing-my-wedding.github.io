// ===== 데이터 =====
const LINES = [
  { who: '', text: '2026년 11월 15일,\n두 사람이 부부가 되었습니다.' },
  { who: '홍균', text: '바쁘신 와중에도 저희 결혼식에 오시고\n축하해 주셔서 진심으로 감사드립니다.' },
  { who: '예진', text: '보내주신 따뜻한 응원과 격려 덕분에\n행복한 첫걸음을 내디딜 수 있었습니다.' },
  { who: '홍균 & 예진', text: '분에 넘치게 받은 소중한 마음들 모두\n소중히 간직하여 행복하게 잘 살겠습니다.' },
  { who: '홍균 & 예진', text: '앞으로도 저희 둘, 따뜻하게 지켜봐 주세요.\n🤍 정말 감사합니다 🖤', centerLast: true },
];

const PHOTO_COUNT = 10;
const photoSrc = (i) => `assets/photos/${String(i + 1).padStart(2, '0')}.jpg`;

// ===== 도트 스프라이트 =====
const PALETTE = {
  k: '#2a1a14', // 머리
  s: '#ffd6b8', // 피부
  e: '#1a1028', // 눈
  r: '#ff77a8', // 볼터치/리본/하트
  b: '#1d2b53', // 턱시도
  w: '#ffffff', // 흰색(셔츠/드레스/베일)
  p: '#ff9ec4', // 부케 꽃
  G: '#3fa34d', // 잎
  o: '#ff8c2e', // 주황 꽃
  y: '#ffd34e', // 노랑 꽃
  m: '#a8324f', // 버건디 꽃
  d: '#d9b38c', // 화분
};

const SPRITES = {
  groom: [
    '...kkkkkk...',
    '..kkkkkkkk..',
    '.kkkkkkkkkk.',
    '.kksssssskk.',
    '.ksessssesk.',
    '.kssssssssk.',
    '..srssssrs..',
    '...ssssss...',
    '..bbwrrwbb..',
    '.bbbwwwwbbb.',
    '.bbbbwwbbbb.',
    'sbbbbwwbbbbs',
    'sbbbbwwbbbbs',
    '.bbbbbbbbbb.',
    '..bbbbbbbb..',
    '..bbb..bbb..',
    '..bbb..bbb..',
    '..kkk..kkk..',
  ],
  bride: [
    '....kkkkkk....',
    '..kkkkkkkkkk..',
    '.wkkkkkkkkkkw.',
    '.wksssssssskw.',
    '.wksesssseskw.',
    '.wksssssssskw.',
    '.wksrssssrskw.',
    '.wkksssssskkw.',
    '.wkswwwwwwskw.',
    '.wswwwwwwwwsw.',
    '.wwwwpGpwwwww.',
    '.wwwwpppwwwww.',
    '..wwwwwwwwww..',
    '..wwwwwwwwww..',
    '.wwwwwwwwwwww.',
    '.wwwwwwwwwwww.',
    'wwwwwwwwwwwwww',
    'wwwwwwwwwwwwww',
  ],
  flowers: [
    '..o...m..',
    '.oyo.mmm.',
    '..oGo.mG.',
    '.yGGGGGo.',
    'oyoGmGyoy',
    '.GGGGGGG.',
    '..ddddd..',
    '..ddddd..',
  ],
  heart: [
    '.rr.rr.',
    'rrrrrrr',
    'rrrrrrr',
    '.rrrrr.',
    '..rrr..',
    '...r...',
  ],
};
// 크레딧용: 신랑 + 신부 나란히
SPRITES.couple = SPRITES.groom.map((row, i) => row + '.' + SPRITES.bride[i]);

const game = document.getElementById('game');
let px = 4; // 도트 1칸 = px 픽셀

function calcScale() {
  px = Math.max(3, Math.min(6, Math.floor(game.clientWidth / 65)));
  game.style.setProperty('--px', px + 'px');
  game.style.setProperty('--gw', SPRITES.groom[0].length * px + 'px');
  game.style.setProperty('--bw', SPRITES.bride[0].length * px + 'px');
  game.style.setProperty('--sh', SPRITES.groom.length * px + 'px');
}

function drawSprite(canvas) {
  const rows = SPRITES[canvas.dataset.sprite];
  const s = canvas.dataset.sprite === 'heart' ? px + 1 : px;
  canvas.width = rows[0].length * s;
  canvas.height = rows.length * s;
  const ctx = canvas.getContext('2d');
  rows.forEach((row, y) => {
    [...row].forEach((c, x) => {
      if (c === '.') return;
      ctx.fillStyle = PALETTE[c];
      ctx.fillRect(x * s, y * s, s, s);
    });
  });
}

// ===== 낮 하늘 배경 (야외 가든 웨딩) =====
// 같은 속도끼리 간격을 고르게 두어 화면이 비지 않게 함. [시작 오프셋, 높이(비율), 속도]
const SKY_LOOP = 150; // 구름·새가 한 바퀴 도는 가로 길이 (화면 120 + 여유)
const CLOUDS = [
  [0, 0.08, 0.5], [50, 0.20, 0.5], [100, 0.32, 0.5],
  [25, 0.14, 0.8], [100, 0.27, 0.8],
];
const BIRDS = [[0, 0.17, 2], [6, 0.20, 2], [75, 0.38, 2]];
const TREES = [[-4, 1.1], [10, 0.8], [96, 1.0], [110, 0.85]]; // [x, 크기]
const TREE_COLORS = ['#ff8c2e', '#e8553a', '#ffb43a', '#c9443c'];
const BULBS = ['#ffd34e', '#ff77a8', '#fff1b0', '#ff8c2e'];

function drawSky(canvas, tick) {
  const W = 120;
  const H = Math.round(W * canvas.clientHeight / Math.max(1, canvas.clientWidth));
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const rect = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };

  // 하늘 그라데이션 (밴드)
  const bands = ['#6cc4ff', '#7fcdff', '#93d6ff', '#a8dfff', '#bde8ff', '#d3f0ff', '#e6f7ff'];
  const bh = Math.ceil(H / bands.length);
  bands.forEach((c, i) => rect(c, 0, i * bh, W, bh));

  // 해
  const sx = 14, sy = 12;
  rect('#fff3a6', sx - 1, sy - 1, 12, 12);
  rect('#ffd34e', sx, sy, 10, 10);
  rect('#ffd34e', sx - 1, sy + 2, 12, 6);
  rect('#ffd34e', sx + 2, sy - 1, 6, 12);
  const ray = tick % 2 ? 3 : 2;
  rect('#ffd34e', sx + 4, sy - 2 - ray, 2, 2);
  rect('#ffd34e', sx + 4, sy + 10 + ray, 2, 2);
  rect('#ffd34e', sx - 2 - ray, sy + 4, 2, 2);
  rect('#ffd34e', sx + 10 + ray, sy + 4, 2, 2);

  // 구름 (천천히 흐름)
  CLOUDS.forEach(([x0, yr, speed]) => {
    const x = ((x0 + tick * speed) % SKY_LOOP) - 20;
    const y = yr * H;
    rect('#ffffff', x + 3, y, 8, 3);
    rect('#ffffff', x, y + 2, 18, 4);
    rect('#ffffff', x + 10, y - 1, 5, 3);
    rect('#e3f1fb', x + 1, y + 5, 16, 1);
  });

  // 새 (가끔 한두 마리씩 지나감)
  BIRDS.forEach(([offset, yr, speed]) => {
    const x = ((tick * speed + offset) % SKY_LOOP) - 10;
    const y = Math.round(yr * H);
    const up = (tick + offset) % 2 === 0;
    const c = '#3a2a4a';
    rect(c, x + 2, y + 1, 1, 1);
    rect(c, x + 1, y + (up ? 0 : 1), 1, 1);
    rect(c, x + 3, y + (up ? 0 : 1), 1, 1);
    rect(c, x, y + (up ? -1 : 2), 1, 1);
    rect(c, x + 4, y + (up ? -1 : 2), 1, 1);
  });

  // 가을 나무 + 가랜드 조명 (지평선 위)
  const horizon = Math.round(H * Number(canvas.dataset.horizon || 0.58));
  TREES.forEach(([x, k], i) => {
    const r = Math.round(9 * k);
    const top = horizon - r * 3;
    rect('#7a4a2a', x + r - 1, top + r * 2, 3, r + 1);
    rect(TREE_COLORS[i % 4], x, top + 2, r * 2 + 1, r * 2 - 2);
    rect(TREE_COLORS[i % 4], x + 2, top, r * 2 - 3, r * 2 + 2);
    rect(TREE_COLORS[(i + 1) % 4], x + 3, top + 3, 3, 3);
    rect(TREE_COLORS[(i + 2) % 4], x + r, top + r, 3, 3);
  });
  for (let x = 0; x < W; x++) {
    const t = x / W;
    const y = horizon - 34 + Math.round(10 * Math.sin(Math.PI * t));
    rect('#6b5a4a', x, y, 1, 1);
    if (x % 6 === 3) rect(BULBS[(x / 6 + tick) % BULBS.length | 0], x, y + 1, 1, 2);
  }
}

let skyTick = 0;
function renderSkies() {
  document.querySelectorAll('.scene.active .sky').forEach((c) => drawSky(c, skyTick));
}
setInterval(() => { skyTick++; renderSkies(); }, 600);

// ===== 장면 전환 =====
// title/story 는 같은 무대(#stage)를 공유한다
let current = 'title';
const sceneOf = (id) => (id === 'title' || id === 'story' ? 'stage' : id);

function show(id, opts = {}) {
  const sceneId = sceneOf(id);
  document.querySelectorAll('.scene').forEach((s) => s.classList.toggle('active', s.id === sceneId));
  current = id;
  renderSkies();
  if (id === 'title') resetStage();
  if (id === 'story') startStory();
  if (id === 'album') showPhoto(opts.fromEnd ? photoIdx : 0);
  if (id === 'credits') startCredits();
  if (id !== 'song') songVideo.pause();
}

// ===== 1~2. 타이틀 → 스토리 =====
const stage = document.getElementById('stage');
const actors = document.querySelector('.actors');
const dialog = document.querySelector('.dialog');
const speakerEl = dialog.querySelector('.speaker');
const textEl = dialog.querySelector('.text');
let lineIdx = 0;
let typing = null;

function resetStage() {
  clearInterval(typing);
  typing = null;
  stage.classList.remove('story');
  actors.classList.remove('met');
  dialog.classList.remove('done');
}

function startStory() {
  stage.classList.add('story');
  actors.classList.add('met');
  lineIdx = 0;
  typeLine();
}

// 앞에서 n글자까지 표시. centerLast 면 마지막 줄을 가운데 정렬
function renderText(n) {
  const { text, centerLast } = LINES[lineIdx];
  const chars = [...text]; // 이모지가 반쪽으로 잘리지 않도록 글자 단위로
  const shown = chars.slice(0, n).join('');
  const cut = chars.lastIndexOf('\n');
  if (!centerLast || n <= cut) {
    textEl.textContent = shown;
    return;
  }
  const center = document.createElement('span');
  center.className = 'center';
  center.textContent = chars.slice(cut + 1, n).join('');
  textEl.replaceChildren(chars.slice(0, cut).join(''), center);
}

function typeLine() {
  const { who, text } = LINES[lineIdx];
  speakerEl.textContent = who;
  renderText(0);
  dialog.classList.remove('done');
  let i = 0;
  clearInterval(typing);
  typing = setInterval(() => {
    renderText(++i);
    if (i >= [...text].length) finishTyping();
  }, 45);
}

function finishTyping() {
  clearInterval(typing);
  typing = null;
  renderText(Infinity);
  dialog.classList.add('done');
}

function advanceStory() {
  if (typing) return finishTyping();
  lineIdx++;
  if (lineIdx >= LINES.length) return show('album');
  typeLine();
}

stage.addEventListener('click', () => {
  if (current === 'title') show('story');
  else advanceStory();
});

// ===== 3. 앨범 =====
const photoEl = document.querySelector('.photo');
const counterEl = document.querySelector('.counter');
let photoIdx = 0;

function showPhoto(i) {
  photoIdx = (i + PHOTO_COUNT) % PHOTO_COUNT;
  photoEl.style.animation = 'none';
  void photoEl.offsetWidth;
  photoEl.style.animation = '';
  photoEl.src = photoSrc(photoIdx);
  counterEl.textContent = `${String(photoIdx + 1).padStart(2, '0')} / ${PHOTO_COUNT}`;
  new Image().src = photoSrc((photoIdx + 1) % PHOTO_COUNT); // 다음 사진 미리 로드
}

document.querySelector('.prev').addEventListener('click', () => showPhoto(photoIdx - 1));
document.querySelector('.next-photo').addEventListener('click', () => showPhoto(photoIdx + 1));

let touchX = null;
const frame = document.querySelector('.photo-frame');
frame.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
frame.addEventListener('touchend', (e) => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 40) showPhoto(photoIdx + (dx < 0 ? 1 : -1));
  touchX = null;
});

// ===== 4. 축가 =====
const songVideo = document.querySelector('.song-video');

// ===== 이전/다음 버튼 =====
const NAV = {
  '.to-story': ['story'],
  '.to-song': ['song'],
  '.to-album': ['album', { fromEnd: true }],
  '.to-credits': ['credits'],
  '.to-song-from-credits': ['song'],
  '.restart': ['title'],
};
Object.entries(NAV).forEach(([sel, args]) => {
  document.querySelector(sel).addEventListener('click', () => show(...args));
});

// ===== 5. 크레딧 =====
// 자동으로 올라가며, 드래그/휠로 직접 올리거나 내릴 수 있다
const roll = document.querySelector('.roll');
const creditsEl = document.getElementById('credits');
const creditsMenu = document.querySelector('.credits-menu');
const speedBtn = document.querySelector('.speed');
const SPEEDS = [1, 2, 4];
const HOLD_SPEED = 4; // 화면을 꾹 누르고 있는 동안의 배속
const BASE_SPEED = 45; // px/s
let speedIdx = 0;
let holding = false;
let rollY = 0;
let rollStartY = 0;
let rollEndY = 0;
let rollRaf = null;
let lastT = 0;

function updateSpeedLabel() {
  speedBtn.textContent = `SPEED x${SPEEDS[speedIdx]}`;
}

function setRollY(y) {
  rollY = Math.min(rollStartY, Math.max(rollEndY, y));
  roll.style.transform = `translateY(${rollY}px)`;
  const ended = rollY <= rollEndY;
  creditsMenu.classList.toggle('show', ended);
  speedBtn.classList.toggle('hide', ended);
}

function tickCredits(t) {
  const dt = Math.min(0.1, (t - lastT) / 1000);
  lastT = t;
  if (!dragging) setRollY(rollY - BASE_SPEED * (holding ? HOLD_SPEED : SPEEDS[speedIdx]) * dt);
  rollRaf = current === 'credits' ? requestAnimationFrame(tickCredits) : null;
}

function startCredits() {
  rollStartY = game.clientHeight;
  // 끝에서는 '예쁘게 잘 살겠습니다!'가 화면 위쪽 25% 지점에 오고, 그 위 내용은 화면 밖으로
  rollEndY = game.clientHeight * 0.25 - document.querySelector('.closing').offsetTop;
  updateSpeedLabel();
  setRollY(rollStartY);
  cancelAnimationFrame(rollRaf);
  lastT = performance.now();
  rollRaf = requestAnimationFrame(tickCredits);
}

speedBtn.addEventListener('click', () => {
  speedIdx = (speedIdx + 1) % SPEEDS.length;
  updateSpeedLabel();
});

// 꾹 누르면 x4, 끌면 직접 스크롤
let pointerY = null;
let pressStartY = 0;
let dragging = false;
creditsEl.addEventListener('pointerdown', (e) => {
  if (e.target.closest('button, a')) return;
  pointerY = pressStartY = e.clientY;
  holding = true;
});
creditsEl.addEventListener('pointermove', (e) => {
  if (pointerY === null) return;
  if (!dragging && Math.abs(e.clientY - pressStartY) > 8) {
    dragging = true;
    holding = false;
  }
  if (dragging) setRollY(rollY + (e.clientY - pointerY));
  pointerY = e.clientY;
});
['pointerup', 'pointercancel', 'pointerleave'].forEach((t) => creditsEl.addEventListener(t, () => {
  pointerY = null;
  dragging = false;
  holding = false;
}));
creditsEl.addEventListener('wheel', (e) => {
  e.preventDefault();
  setRollY(rollY - e.deltaY);
}, { passive: false });
creditsEl.addEventListener('contextmenu', (e) => e.preventDefault());

// ===== 키보드 =====
document.addEventListener('keydown', (e) => {
  if (e.target.closest('button, a')) return; // 포커스된 버튼은 기본 동작에 맡김
  const confirm = e.key === 'Enter' || e.key === ' ';
  if (confirm) e.preventDefault();
  if (current === 'title' && confirm) show('story');
  else if (current === 'story' && confirm) advanceStory();
  else if (current === 'album') {
    if (e.key === 'ArrowLeft') showPhoto(photoIdx - 1);
    if (e.key === 'ArrowRight') showPhoto(photoIdx + 1);
    if (confirm) show('song');
  } else if (current === 'credits') {
    if (confirm) holding = true;
    if (e.key === 'ArrowUp') setRollY(rollY + 40);
    if (e.key === 'ArrowDown') setRollY(rollY - 40);
  }
});

document.addEventListener('keyup', (e) => {
  if (e.key === 'Enter' || e.key === ' ') holding = false;
});

// ===== 초기화 =====
function init() {
  calcScale();
  document.querySelectorAll('canvas.sprite').forEach(drawSprite);
  renderSkies();
}
window.addEventListener('resize', init);
init();
