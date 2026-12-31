// New Year surprise — countdown to January 1, 2027 at midnight (device local time).
const targetDate = new Date(2027, 0, 1, 0, 0, 0);

const countdownScreen = document.getElementById('countdownScreen');
const celebrationScreen = document.getElementById('celebrationScreen');
const messageScreen = document.getElementById('messageScreen');
const openMessage = document.getElementById('openMessage');

const fields = {
  days: document.getElementById('days'),
  hours: document.getElementById('hours'),
  minutes: document.getElementById('minutes'),
  seconds: document.getElementById('seconds')
};

let celebrationStarted = false;
function pad(value) {
  return String(value).padStart(2, '0');
}

function startCelebration() {
  if (celebrationStarted) return;
  celebrationStarted = true;
  countdownScreen.classList.add('hidden');
  celebrationScreen.classList.remove('hidden');
  startFireworks();
  window.setTimeout(showMessage, 11000);
}

function updateCountdown() {
  const remaining = targetDate.getTime() - Date.now();

  if (remaining <= 0) {
    Object.values(fields).forEach(element => {
      element.textContent = '00';
    });
    startCelebration();
    return;
  }

  fields.days.textContent = pad(Math.floor(remaining / 86400000));
  fields.hours.textContent = pad(Math.floor((remaining % 86400000) / 3600000));
  fields.minutes.textContent = pad(Math.floor((remaining % 3600000) / 60000));
  fields.seconds.textContent = pad(Math.floor((remaining % 60000) / 1000));
}

function showMessage() {
  celebrationScreen.classList.add('hidden');
  messageScreen.classList.remove('hidden');
}

openMessage.addEventListener('click', showMessage);
updateCountdown();

const countdownInterval = window.setInterval(() => {
  updateCountdown();
  if (celebrationStarted) window.clearInterval(countdownInterval);
}, 250);

// Canvas fireworks — no music, libraries, or external assets required.
const canvas = document.getElementById('fireworks');
const ctx = canvas.getContext('2d');
let width;
let height;
let particles = [];
let lastBurst = 0;
let fireworksActive = false;

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

const colors = ['#e7c18d', '#d99bad', '#b8b7e8', '#f2e6d7', '#9fc7c4'];

function burst(x, y) {
  const color = colors[Math.floor(Math.random() * colors.length)];
  const count = 65 + Math.floor(Math.random() * 35);

  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1.2 + Math.random() * 4.1;

    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 55 + Math.random() * 35,
      maxLife: 90,
      size: 1 + Math.random() * 1.7,
      color
    });
  }
}

function startFireworks() {
  fireworksActive = true;
  burst(width * 0.5, height * 0.28);
  burst(width * 0.25, height * 0.38);
  burst(width * 0.75, height * 0.35);
  requestAnimationFrame(animate);
}

function animate(timestamp) {
  if (!fireworksActive) return;

  ctx.clearRect(0, 0, width, height);

  if (timestamp - lastBurst > 850) {
    burst(
      width * (0.15 + Math.random() * 0.7),
      height * (0.16 + Math.random() * 0.48)
    );
    lastBurst = timestamp;
  }

  particles = particles.filter(particle => particle.life > 0);

  for (const particle of particles) {
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.vy += 0.025;
    particle.vx *= 0.992;
    particle.life--;

    ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife);
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalAlpha = 1;
  requestAnimationFrame(animate);
}
