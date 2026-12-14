// Графика и анимация для Киноафиша
// Блок 1
const progressFill = document.getElementById('progressFill');
const startProgress = document.getElementById('startProgress');
const fadeCard = document.getElementById('fadeCard');
const toggleCard = document.getElementById('toggleCard');

startProgress.addEventListener('click', () => {
  progressFill.style.width = '0%';
  setTimeout(() => {
    progressFill.style.width = '100%';
  }, 50);
});

toggleCard.addEventListener('click', () => {
  fadeCard.classList.toggle('show');
});

// Блок 2 - Диаграммы
const barCanvas = document.getElementById('barChart');
const pieCanvas = document.getElementById('pieChart');
const lineCanvas = document.getElementById('lineChart');
const chartCounter = document.getElementById('chartCounter');
const refreshCharts = document.getElementById('refreshCharts');

let chartData = [4.2, 3.8, 4.7, 4.1, 4.9, 3.5];
const labels = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

function animateCounter(target, el, duration = 1200) {
  const start = performance.now();
  const from = 0;
  function update(now) {
    const t = Math.min((now - start) / duration, 1);
    const ease = 1 - Math.pow(1 - t, 3);
    el.textContent = (from + (target - from) * ease).toFixed(1);
    if (t < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

function drawBarChart(data, animate = true) {
  const ctx = barCanvas.getContext('2d');
  const w = barCanvas.width;
  const h = barCanvas.height;
  const max = 5;
  const barW = 40;
  const gap = (w - data.length * barW) / (data.length + 1);
  let progress = animate ? 0 : 1;

  function render() {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, w, h);

    data.forEach((val, i) => {
      const barH = (val / max) * (h - 40) * progress;
      const x = gap + i * (barW + gap);
      const y = h - 30 - barH;
      const grad = ctx.createLinearGradient(x, y, x, h - 30);
      grad.addColorStop(0, '#e50914');
      grad.addColorStop(1, '#b20710');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(x, y, barW, barH, 6);
      ctx.fill();
      ctx.fillStyle = '#aaa';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(labels[i], x + barW / 2, h - 10);
    });

    if (progress < 1) {
      progress += 0.03;
      requestAnimationFrame(render);
    }
  }
  render();
}

function drawPieChart(data, animate = true) {
  const ctx = pieCanvas.getContext('2d');
  const w = pieCanvas.width;
  const h = pieCanvas.height;
  const cx = w / 2;
  const cy = h / 2 - 10;
  const r = Math.min(w, h) / 2 - 30;
  const total = data.reduce((a, b) => a + b, 0);
  const colors = ['#e50914', '#46d369', '#f5c518', '#3b82f6', '#a855f7', '#f97316'];
  let progress = animate ? 0 : 1;

  function render() {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, w, h);

    let start = -Math.PI / 2;
    data.forEach((val, i) => {
      const slice = (val / total) * Math.PI * 2 * progress;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, start + slice);
      ctx.closePath();
      ctx.fillStyle = colors[i % colors.length];
      ctx.fill();
      start += slice;
    });

    // дырка
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.5, 0, Math.PI * 2);
    ctx.fillStyle = '#1a1a1a';
    ctx.fill();

    if (progress < 1) {
      progress += 0.025;
      requestAnimationFrame(render);
    }
  }
  render();
}

function drawLineChart(data, animate = true) {
  const ctx = lineCanvas.getContext('2d');
  const w = lineCanvas.width;
  const h = lineCanvas.height;
  const max = 5;
  const pad = 30;
  let progress = animate ? 0 : 1;

  function render() {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, w, h);

    // сетка
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = pad + ((h - pad * 2) / 4) * i;
      ctx.beginPath();
      ctx.moveTo(pad, y);
      ctx.lineTo(w - pad, y);
      ctx.stroke();
    }

    const points = data.map((val, i) => ({
      x: pad + (i / (data.length - 1)) * (w - pad * 2),
      y: h - pad - (val / max) * (h - pad * 2)
    }));

    // линия
    ctx.beginPath();
    ctx.strokeStyle = '#e50914';
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    const visible = Math.floor(points.length * progress);
    for (let i = 0; i <= visible && i < points.length; i++) {
      if (i === 0) ctx.moveTo(points[i].x, points[i].y);
      else ctx.lineTo(points[i].x, points[i].y);
    }
    // частичная последняя точка
    if (visible < points.length - 1 && progress < 1) {
      const t = (progress * points.length) % 1;
      const p1 = points[visible];
      const p2 = points[visible + 1];
      ctx.lineTo(p1.x + (p2.x - p1.x) * t, p1.y + (p2.y - p1.y) * t);
    }
    ctx.stroke();

    // точки
    for (let i = 0; i <= visible && i < points.length; i++) {
      ctx.beginPath();
      ctx.arc(points[i].x, points[i].y, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#e50914';
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    if (progress < 1) {
      progress += 0.02;
      requestAnimationFrame(render);
    }
  }
  render();
}

function updateCharts() {
  chartData = chartData.map(() => +(Math.random() * 2 + 3).toFixed(1));
  const avg = chartData.reduce((a, b) => a + b, 0) / chartData.length;
  animateCounter(avg, chartCounter);
  drawBarChart(chartData);
  drawPieChart(chartData);
  drawLineChart(chartData);
}

refreshCharts.addEventListener('click', updateCharts);
updateCharts();

// Блок 3 - Физика
const physCanvas = document.getElementById('physics-canvas');
const pctx = physCanvas.getContext('2d');
const pw = physCanvas.width;
const ph = physCanvas.height;

let ball = { x: 80, y: 40, vx: 2.5, vy: 0, r: 18, gravity: 0.35, bounce: 0.72, friction: 0.99 };
let pendulum = { angle: Math.PI / 3, aVel: 0, aAcc: 0, len: 120, originX: pw - 100, originY: 40, damping: 0.995 };

function resetPhysics() {
  ball = { x: 80, y: 40, vx: 2.5, vy: 0, r: 18, gravity: 0.35, bounce: 0.72, friction: 0.99 };
  pendulum = { angle: Math.PI / 3, aVel: 0, aAcc: 0, len: 120, originX: pw - 100, originY: 40, damping: 0.995 };
}
document.getElementById('resetPhysics').addEventListener('click', resetPhysics);

function updatePhysics() {
  // шарик
  ball.vy += ball.gravity;
  ball.x += ball.vx;
  ball.y += ball.vy;
  ball.vx *= ball.friction;

  if (ball.y + ball.r > ph - 10) {
    ball.y = ph - 10 - ball.r;
    ball.vy *= -ball.bounce;
    if (Math.abs(ball.vy) < 0.5) ball.vy = 0;
  }
  if (ball.x - ball.r < 0) { ball.x = ball.r; ball.vx *= -0.8; }
  if (ball.x + ball.r > pw) { ball.x = pw - ball.r; ball.vx *= -0.8; }

  // маятник
  const g = 0.4;
  pendulum.aAcc = (-g / pendulum.len) * Math.sin(pendulum.angle);
  pendulum.aVel += pendulum.aAcc;
  pendulum.aVel *= pendulum.damping;
  pendulum.angle += pendulum.aVel;
}

function drawPhysics() {
  pctx.clearRect(0, 0, pw, ph);
  pctx.fillStyle = '#111';
  pctx.fillRect(0, 0, pw, ph);

  // пол
  pctx.fillStyle = '#333';
  pctx.fillRect(0, ph - 10, pw, 10);

  // шарик
  const grad = pctx.createRadialGradient(ball.x - 5, ball.y - 5, 2, ball.x, ball.y, ball.r);
  grad.addColorStop(0, '#ff6b6b');
  grad.addColorStop(1, '#e50914');
  pctx.beginPath();
  pctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
  pctx.fillStyle = grad;
  pctx.fill();

  // маятник
  const bobX = pendulum.originX + Math.sin(pendulum.angle) * pendulum.len;
  const bobY = pendulum.originY + Math.cos(pendulum.angle) * pendulum.len;
  pctx.beginPath();
  pctx.moveTo(pendulum.originX, pendulum.originY);
  pctx.lineTo(bobX, bobY);
  pctx.strokeStyle = '#888';
  pctx.lineWidth = 3;
  pctx.stroke();
  pctx.beginPath();
  pctx.arc(pendulum.originX, pendulum.originY, 6, 0, Math.PI * 2);
  pctx.fillStyle = '#666';
  pctx.fill();
  pctx.beginPath();
  pctx.arc(bobX, bobY, 16, 0, Math.PI * 2);
  pctx.fillStyle = '#f5c518';
  pctx.fill();
}

function physicsLoop() {
  updatePhysics();
  drawPhysics();
  requestAnimationFrame(physicsLoop);
}
physicsLoop();

// Блок 4 - Частицы
const partCanvas = document.getElementById('particles-canvas');
const partCtx = partCanvas.getContext('2d');
const partW = partCanvas.width;
const partH = partCanvas.height;
let particles = [];
let particleMode = 'rain';

document.getElementById('particleMode').addEventListener('change', (e) => {
  particleMode = e.target.value;
  particles = [];
  if (particleMode === 'fireworks') spawnFireworks();
});

function spawnRain() {
  for (let i = 0; i < 3; i++) {
    particles.push({
      x: Math.random() * partW,
      y: -10,
      vy: 4 + Math.random() * 4,
      len: 10 + Math.random() * 15,
      type: 'rain'
    });
  }
}

function spawnSnow() {
  particles.push({
    x: Math.random() * partW,
    y: -5,
    vy: 0.8 + Math.random() * 1.5,
    vx: (Math.random() - 0.5) * 1.2,
    r: 2 + Math.random() * 3,
    type: 'snow'
  });
}

function spawnFireworks() {
  const cx = partW / 2 + (Math.random() - 0.5) * 100;
  const cy = partH / 2 + (Math.random() - 0.5) * 60;
  const colors = ['#e50914', '#f5c518', '#46d369', '#3b82f6', '#ff6b6b', '#a855f7'];
  for (let i = 0; i < 40; i++) {
    const angle = (Math.PI * 2 * i) / 40 + Math.random() * 0.2;
    const speed = 2 + Math.random() * 3;
    particles.push({
      x: cx, y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 60 + Math.random() * 30,
      color: colors[Math.floor(Math.random() * colors.length)],
      type: 'spark'
    });
  }
}

function updateParticles() {
  if (particleMode === 'rain') spawnRain();
  if (particleMode === 'snow' && Math.random() < 0.4) spawnSnow();
  if (particleMode === 'fireworks' && Math.random() < 0.03) spawnFireworks();

  particles = particles.filter(p => {
    if (p.type === 'rain') {
      p.y += p.vy;
      return p.y < partH + 20;
    }
    if (p.type === 'snow') {
      p.y += p.vy;
      p.x += p.vx;
      return p.y < partH + 10;
    }
    if (p.type === 'spark') {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.06;
      p.life--;
      return p.life > 0;
    }
    return false;
  });
}

function drawParticles() {
  partCtx.fillStyle = 'rgba(17,17,17,0.3)';
  partCtx.fillRect(0, 0, partW, partH);

  particles.forEach(p => {
    if (p.type === 'rain') {
      partCtx.strokeStyle = 'rgba(150,180,255,0.6)';
      partCtx.lineWidth = 1.5;
      partCtx.beginPath();
      partCtx.moveTo(p.x, p.y);
      partCtx.lineTo(p.x, p.y + p.len);
      partCtx.stroke();
    } else if (p.type === 'snow') {
      partCtx.beginPath();
      partCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      partCtx.fillStyle = 'rgba(255,255,255,0.85)';
      partCtx.fill();
    } else if (p.type === 'spark') {
      partCtx.beginPath();
      partCtx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
      partCtx.fillStyle = p.color;
      partCtx.globalAlpha = p.life / 80;
      partCtx.fill();
      partCtx.globalAlpha = 1;
    }
  });
}

function particlesLoop() {
  updateParticles();
  drawParticles();
  requestAnimationFrame(particlesLoop);
}
particlesLoop();

// Волны
const wavesCanvas = document.getElementById('waves-canvas');
const wctx = wavesCanvas.getContext('2d');
const ww = wavesCanvas.width;
const wh = wavesCanvas.height;
let waveT = 0;

function drawWaves() {
  wctx.clearRect(0, 0, ww, wh);
  const grads = [
    ['#1a0533', '#0d1b2a'],
    ['#e50914', '#3a0a0a'],
    ['#0a3d62', '#1b262c']
  ];
  grads.forEach((g, idx) => {
    const grad = wctx.createLinearGradient(0, 0, 0, wh);
    grad.addColorStop(0, g[0]);
    grad.addColorStop(1, g[1]);
    wctx.fillStyle = grad;
    wctx.beginPath();
    wctx.moveTo(0, wh);
    for (let x = 0; x <= ww; x += 4) {
      const y = wh * 0.5 + Math.sin(x * 0.02 + waveT + idx) * (18 - idx * 4)
        + Math.sin(x * 0.01 - waveT * 0.7) * 10;
      wctx.lineTo(x, y + idx * 25);
    }
    wctx.lineTo(ww, wh);
    wctx.closePath();
    wctx.globalAlpha = 0.6 - idx * 0.15;
    wctx.fill();
  });
  wctx.globalAlpha = 1;
  waveT += 0.04;
  requestAnimationFrame(drawWaves);
}
drawWaves();

// Блок 5 - Генератор
const genCanvas = document.getElementById('generator-canvas');
const gctx = genCanvas.getContext('2d');
const gw = genCanvas.width;
const gh = genCanvas.height;

const palettes = {
  cinema: ['#0f0f0f', '#1a1a1a', '#e50914', '#b20710', '#ffffff', '#333'],
  neon: ['#0a0a12', '#1a0533', '#ff00aa', '#00f0ff', '#f0f', '#fff'],
  warm: ['#1a0f0a', '#3d2314', '#e07a3d', '#f5c518', '#fff5e6', '#8b4513'],
  cool: ['#0a1628', '#1b3a4b', '#3b82f6', '#06b6d4', '#e0f2fe', '#64748b']
};

function seededRandom(seed) {
  let s = seed;
  return function() {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function generatePoster() {
  const seed = parseInt(document.getElementById('seedInput').value) || 42;
  const paletteName = document.getElementById('paletteSelect').value;
  const colors = palettes[paletteName];
  const rand = seededRandom(seed);

  // фон
  gctx.fillStyle = colors[0];
  gctx.fillRect(0, 0, gw, gh);

  // геометрические формы
  for (let i = 0; i < 12; i++) {
    const x = rand() * gw;
    const y = rand() * gh;
    const size = 30 + rand() * 80;
    gctx.fillStyle = colors[Math.floor(rand() * colors.length)];
    gctx.globalAlpha = 0.3 + rand() * 0.5;
    if (rand() > 0.5) {
      gctx.beginPath();
      gctx.arc(x, y, size / 2, 0, Math.PI * 2);
      gctx.fill();
    } else {
      gctx.fillRect(x - size / 2, y - size / 2, size, size * (0.6 + rand() * 0.8));
    }
  }
  gctx.globalAlpha = 1;

  // полосы
  for (let i = 0; i < 5; i++) {
    gctx.fillStyle = colors[2];
    gctx.globalAlpha = 0.15;
    const y = rand() * gh;
    gctx.fillRect(0, y, gw, 4 + rand() * 20);
  }
  gctx.globalAlpha = 1;

  // рамка
  gctx.strokeStyle = colors[2];
  gctx.lineWidth = 8;
  gctx.strokeRect(12, 12, gw - 24, gh - 24);

  // текст
  gctx.fillStyle = colors[4];
  gctx.font = 'bold 28px sans-serif';
  gctx.textAlign = 'center';
  gctx.fillText('КИНОАФИША', gw / 2, gh / 2 - 20);

  gctx.font = '16px sans-serif';
  gctx.fillStyle = colors[3];
  gctx.fillText('СЕАНС ' + (seed % 24) + ':00', gw / 2, gh / 2 + 15);

  gctx.font = '13px sans-serif';
  gctx.fillStyle = colors[5] || '#888';
  gctx.fillText('seed: ' + seed, gw / 2, gh - 30);
}

document.getElementById('generateBtn').addEventListener('click', generatePoster);
document.getElementById('downloadBtn').addEventListener('click', () => {
  const link = document.createElement('a');
  link.download = 'poster-seed-' + document.getElementById('seedInput').value + '.png';
  link.href = genCanvas.toDataURL('image/png');
  link.click();
});
generatePoster();

// Блок 6 - Заставка
const splashScreen = document.getElementById('splashScreen');
const scenes = splashScreen.querySelectorAll('.splash-scene');
let splashInterval = null;
let currentScene = 0;

function playSplash() {
  currentScene = 0;
  scenes.forEach(s => s.classList.remove('active'));
  scenes[0].classList.add('active');
  clearInterval(splashInterval);
  splashInterval = setInterval(() => {
    scenes[currentScene].classList.remove('active');
    currentScene++;
    if (currentScene >= scenes.length) {
      clearInterval(splashInterval);
      return;
    }
    scenes[currentScene].classList.add('active');
  }, 2500);
}

document.getElementById('replaySplash').addEventListener('click', playSplash);
document.getElementById('splashStart').addEventListener('click', () => {
  clearInterval(splashInterval);
  scenes.forEach(s => s.classList.remove('active'));
  scenes[0].classList.add('active');
});
playSplash();

// Блок 7 - Игра
const gameArea = document.getElementById('gameArea');
const gamePlayer = document.getElementById('gamePlayer');
const gameMenu = document.getElementById('gameMenu');
const gameOver = document.getElementById('gameOver');
const gameScoreEl = document.getElementById('gameScore');
const gameLivesEl = document.getElementById('gameLives');
const finalScoreEl = document.getElementById('finalScore');

let gameRunning = false;
let score = 0;
let lives = 3;
let tickets = [];
let playerX = 160;
let playerY = 340;
let animId = null;

function setPlayerPos(x, y) {
  playerX = Math.max(20, Math.min(340, x));
  playerY = Math.max(40, Math.min(360, y));
  gamePlayer.style.left = (playerX - 20) + 'px';
  gamePlayer.style.top = (playerY - 20) + 'px';
}

function spawnTicket() {
  tickets.push({
    x: 20 + Math.random() * 320,
    y: -30,
    speed: (1.5 + Math.random() * 2 + score * 0.05) * 0.5
  });
}

function startGame() {
  gameMenu.classList.add('hidden');
  gameOver.classList.add('hidden');
  score = 0;
  lives = 3;
  tickets = [];
  gameScoreEl.textContent = '0';
  gameLivesEl.textContent = '3';
  setPlayerPos(180, 340);
  gameRunning = true;
  let spawnTimer = 0;

  function loop() {
    if (!gameRunning) return;
    spawnTimer++;
    if (spawnTimer > 40 - Math.min(20, score)) {
      spawnTicket();
      spawnTimer = 0;
    }

    // обновление билетов
    const newTickets = [];
    tickets.forEach(t => {
      t.y += t.speed;
      // коллизия
      const dx = t.x - playerX;
      const dy = t.y - playerY;
      if (Math.sqrt(dx * dx + dy * dy) < 30) {
        score += 10;
        gameScoreEl.textContent = score;
        return;
      }
      if (t.y > 400) {
        lives--;
        gameLivesEl.textContent = lives;
        if (lives <= 0) {
          endGame();
          return;
        }
        return;
      }
      newTickets.push(t);
    });
    tickets = newTickets;

    // отрисовка билетов
    // сначала убираем старые DOM
    gameArea.querySelectorAll('.game-ticket').forEach(el => el.remove());
    tickets.forEach(t => {
      const el = document.createElement('div');
      el.className = 'game-ticket';
      el.textContent = '🎫';
      el.style.left = (t.x - 15) + 'px';
      el.style.top = (t.y - 15) + 'px';
      gameArea.appendChild(el);
    });

    animId = requestAnimationFrame(loop);
  }
  loop();
}

function endGame() {
  gameRunning = false;
  if (animId) cancelAnimationFrame(animId);
  finalScoreEl.textContent = score;
  gameOver.classList.remove('hidden');
  gameArea.querySelectorAll('.game-ticket').forEach(el => el.remove());
}

document.getElementById('startGame').addEventListener('click', startGame);
document.getElementById('restartGame').addEventListener('click', startGame);

// управление
gameArea.addEventListener('pointerdown', (e) => {
  if (!gameRunning) return;
  const rect = gameArea.getBoundingClientRect();
  setPlayerPos(e.clientX - rect.left, e.clientY - rect.top);
});
gameArea.addEventListener('pointermove', (e) => {
  if (!gameRunning || e.buttons === 0) return;
  const rect = gameArea.getBoundingClientRect();
  setPlayerPos(e.clientX - rect.left, e.clientY - rect.top);
});
