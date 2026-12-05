// ===== 데이터 =====
const LINES = [
  { who: '', text: '2026년 11월 15일,\n두 사람이 한 팀이 되었습니다.' },
  { who: '홍균', text: '바쁘신 와중에도 저희 결혼식을 축하해 주셔서 진심으로 감사드립니다.' },
  { who: '예진', text: '직접 와 주신 분들도, 마음으로 축하를 보내주신 분들도 모두 정말 고마워요.' },
  { who: '홍균', text: '보내주신 따뜻한 응원 덕분에 행복하게 첫걸음을 내디딜 수 있었습니다.' },
  { who: '예진', text: '받은 사랑 잊지 않고, 서로 아끼며 예쁘게 살겠습니다.' },
  { who: '홍균 & 예진', text: '앞으로도 저희 둘, 따뜻하게 지켜봐 주세요.\n정말 감사합니다! ♥' },
  { who: '', text: '★ 추억 앨범을 펼칩니다...' },
];

const PHOTO_COUNT = 16;
const photoSrc = (i) => `assets/photos/${String(i + 1).padStart(2, '0')}.jpg`;

// ===== 도트 스프라이트 =====
const PALETTE = {
  k: '#2a1a14', // 머리
  s: '#ffd6b8', // 피부
  e: '#1a1028', // 눈
  r: '#ff77a8', // 볼터치/리본/하트
  b: '#1d2b53', // 턱시도
  w: '#fff1e8', // 흰색(셔츠/드레스/베일)
  p: '#ff9ec4', // 부케 꽃
  G: '#3fa34d', // 부케 잎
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

// ===== 밤하늘 배경 =====
const STAR_SEED = Array.from({ length: 70 }, () => [Math.random(), Math.random() * 0.62, Math.random()]);

function drawSky(canvas, tick) {
  const W = 120;
  const H = Math.round(W * canvas.clientHeight / Math.max(1, canvas.clientWidth));
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const bands = ['#1a1028', '#21163a', '#2b1d4a', '#3a2457', '#4f2c63', '#6b3470'];
  const bh = Math.ceil(H / bands.length);
  bands.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(0, i * bh, W, bh); });
  STAR_SEED.forEach(([x, y, phase], i) => {
    const on = (Math.floor(tick + phase * 4) + i) % 5 !== 0;
    if (!on) return;
    ctx.fillStyle = i % 7 === 0 ? '#ffd34e' : '#fff1e8';
    ctx.fillRect(Math.floor(x * W), Math.floor(y * H), 1, 1);
  });
  // 초승달
  const moon = (x, y) => { ctx.fillRect(x + 2, y, 6, 10); ctx.fillRect(x, y + 2, 10, 6); ctx.fillRect(x + 1, y + 1, 8, 8); };
  ctx.fillStyle = '#fff1e8';
  moon(W - 28, 8);
  ctx.fillStyle = bands[0];
  moon(W - 24, 6);
}

let skyTick = 0;
function renderSkies() {
  document.querySelectorAll('.scene.active .sky').forEach((c) => drawSky(c, skyTick));
}
setInterval(() => { skyTick++; renderSkies(); }, 600);

// ===== 장면 전환 =====
let current = 'title';
function show(id) {
  document.querySelectorAll('.scene').forEach((s) => s.classList.toggle('active', s.id === id));
  current = id;
  renderSkies();
  if (id === 'story') startStory();
  if (id === 'album') showPhoto(0);
  if (id === 'credits') startCredits();
}

// ===== 2. 스토리 =====
const actors = document.querySelector('.actors');
const dialog = document.querySelector('.dialog');
const speakerEl = dialog.querySelector('.speaker');
const textEl = dialog.querySelector('.text');
let lineIdx = 0;
let typing = null;
const timers = [];

function startStory() {
  timers.forEach(clearTimeout);
  timers.length = 0;
  lineIdx = 0;
  actors.className = 'actors';
  dialog.className = 'dialog window show';
  void actors.offsetWidth; // 트랜지션 재시작
  actors.classList.add('in', 'walking');
  timers.push(setTimeout(() => actors.classList.remove('walking'), 2200));
  timers.push(setTimeout(() => actors.classList.add('met'), 2300));
  typeLine();
}

function typeLine() {
  const { who, text } = LINES[lineIdx];
  speakerEl.textContent = who;
  textEl.textContent = '';
  dialog.classList.remove('done');
  let i = 0;
  clearInterval(typing);
  typing = setInterval(() => {
    textEl.textContent = text.slice(0, ++i);
    if (i >= text.length) finishTyping();
  }, 45);
}

function finishTyping() {
  clearInterval(typing);
  typing = null;
  textEl.textContent = LINES[lineIdx].text;
  dialog.classList.add('done');
}

function advanceStory() {
  if (typing) return finishTyping();
  lineIdx++;
  if (lineIdx >= LINES.length) return show('album');
  typeLine();
}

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
document.querySelector('.to-credits').addEventListener('click', () => show('credits'));

let touchX = null;
const frame = document.querySelector('.photo-frame');
frame.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
frame.addEventListener('touchend', (e) => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 40) showPhoto(photoIdx + (dx < 0 ? 1 : -1));
  touchX = null;
});

// ===== 4. 크레딧 =====
const roll = document.querySelector('.roll');
const creditsMenu = document.querySelector('.credits-menu');
const speedBtn = document.querySelector('.speed');
const SPEEDS = [1, 2, 4];
const HOLD_BOOST = 4; // 화면을 꾹 누르고 있는 동안 곱해지는 배속
let speedIdx = 0;
let holding = false;
let rollAnim = null;

function applySpeed() {
  speedBtn.textContent = `SPEED x${SPEEDS[speedIdx]}`;
  if (rollAnim) rollAnim.playbackRate = SPEEDS[speedIdx] * (holding ? HOLD_BOOST : 1);
}

function startCredits() {
  creditsMenu.classList.remove('show');
  speedBtn.classList.remove('hide');
  const H = game.clientHeight;
  const endY = H * 0.62 - roll.offsetHeight; // 마지막 문구가 화면 중앙 근처에 멈춤
  const distance = H - endY;
  if (rollAnim) rollAnim.cancel();
  rollAnim = roll.animate(
    [{ transform: `translateY(${H}px)` }, { transform: `translateY(${endY}px)` }],
    { duration: distance / 0.045, easing: 'linear', fill: 'forwards' },
  );
  applySpeed();
  rollAnim.onfinish = () => {
    creditsMenu.classList.add('show');
    speedBtn.classList.add('hide');
  };
}

speedBtn.addEventListener('click', () => {
  speedIdx = (speedIdx + 1) % SPEEDS.length;
  applySpeed();
});

// 꾹 누르면 빨리 감기
function setHolding(on) {
  if (holding === on) return;
  holding = on;
  applySpeed();
}
const creditsEl = document.getElementById('credits');
creditsEl.addEventListener('pointerdown', (e) => { if (!e.target.closest('button, a')) setHolding(true); });
['pointerup', 'pointercancel', 'pointerleave'].forEach((t) => creditsEl.addEventListener(t, () => setHolding(false)));
creditsEl.addEventListener('contextmenu', (e) => e.preventDefault());
document.querySelector('.restart').addEventListener('click', () => show('title'));

// ===== 입력 =====
document.getElementById('title').addEventListener('click', () => show('story'));
document.getElementById('story').addEventListener('click', advanceStory);

document.addEventListener('keydown', (e) => {
  if (e.target.closest('button, a')) return; // 포커스된 버튼은 기본 동작에 맡김
  const confirm = e.key === 'Enter' || e.key === ' ';
  if (confirm) e.preventDefault();
  if (current === 'title' && confirm) show('story');
  else if (current === 'story' && confirm) advanceStory();
  else if (current === 'album') {
    if (e.key === 'ArrowLeft') showPhoto(photoIdx - 1);
    if (e.key === 'ArrowRight') showPhoto(photoIdx + 1);
    if (confirm) show('credits');
  } else if (current === 'credits' && confirm) setHolding(true);
});

document.addEventListener('keyup', (e) => {
  if (e.key === 'Enter' || e.key === ' ') setHolding(false);
});

// ===== 초기화 =====
function init() {
  calcScale();
  document.querySelectorAll('canvas.sprite').forEach(drawSprite);
  renderSkies();
}
window.addEventListener('resize', init);
init();
