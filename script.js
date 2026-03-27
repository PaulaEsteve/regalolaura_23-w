/* ════════════════════════════════════════════════════════
   WALLS — El día que me olvides · Regalo de cumpleaños
   script.js — v3 (confetti full-screen, mobile fixes)
   ════════════════════════════════════════════════════════ */

'use strict';

/* ─── Audio ──────────────────────────────────────────────── */
const audio        = document.getElementById('audio');
const btnPlay      = document.getElementById('btn-play');
const iconPlay     = document.getElementById('icon-play');
const iconPause    = document.getElementById('icon-pause');
const progressFill = document.getElementById('progress-fill');
const volumeSlider = document.getElementById('volume');
const visualizer   = document.getElementById('visualizer');

let audioStarted = false;

function startAudio() {
  if (audioStarted) return;
  audioStarted = true;
  audio.volume = parseFloat(volumeSlider.value);
  audio.play().then(() => {
    iconPlay.style.display  = 'none';
    iconPause.style.display = 'block';
    visualizer.classList.add('playing');
  }).catch(() => {
    // autoplay blocked — user can press play manually
  });
}

btnPlay?.addEventListener('click', () => {
  if (!audioStarted) { startAudio(); return; }
  if (audio.paused) {
    audio.play();
    iconPlay.style.display  = 'none';
    iconPause.style.display = 'block';
    visualizer.classList.add('playing');
  } else {
    audio.pause();
    iconPlay.style.display  = 'block';
    iconPause.style.display = 'none';
    visualizer.classList.remove('playing');
  }
});

audio?.addEventListener('timeupdate', () => {
  if (!audio.duration) return;
  progressFill.style.width = ((audio.currentTime / audio.duration) * 100) + '%';
});

audio?.addEventListener('ended', () => {
  if (iconPlay)   iconPlay.style.display  = 'block';
  if (iconPause)  iconPause.style.display = 'none';
  if (visualizer) visualizer.classList.remove('playing');
});

volumeSlider?.addEventListener('input', () => {
  audio.volume = parseFloat(volumeSlider.value);
});

/* ─── Botón inicio ───────────────────────────────────────── */
document.getElementById('btn-start')?.addEventListener('click', () => {
  startAudio();
  document.getElementById('emotional')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

/* ─── Botón reveal ───────────────────────────────────────── */
document.getElementById('btn-reveal')?.addEventListener('click', () => {
  document.getElementById('reveal')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

/* ─── IntersectionObserver — reveal lines ────────────────── */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const delay = parseInt(entry.target.dataset.delay || '0', 10);
    setTimeout(() => entry.target.classList.add('visible'), delay);
    revealObserver.unobserve(entry.target);
  });
}, { threshold: 0.1 });

document.querySelectorAll('.reveal-line').forEach(el => revealObserver.observe(el));

/* ─── Confetti — position:fixed, cubre TODA la pantalla ──── */
(function initConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  // paleta cálida acorde a la estética
  const COLORS = ['#e8dfc8', '#c4b99a', '#b0aa9f', '#7a7468', '#1a1714', '#d4c9b0', '#f0ead8'];
  let pieces = [];
  let animId;
  let active = false;

  function resize() {
    // canvas fixed → usar window dimensions directamente
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function makePieces(n) {
    return Array.from({ length: n }, () => ({
      x:         Math.random() * window.innerWidth,
      y:         Math.random() * window.innerHeight * 0.3 - window.innerHeight * 0.15,
      w:         Math.random() * 7 + 3,
      h:         Math.random() * 4 + 2,
      d:         Math.random() * 20 + 5,
      color:     COLORS[Math.floor(Math.random() * COLORS.length)],
      tilt:      Math.random() * 10 - 10,
      tiltAngle: Math.random() * Math.PI * 2,
      tiltSpeed: Math.random() * 0.08 + 0.04,
      vy:        Math.random() * 2.5 + 1.2,
      vx:        (Math.random() - 0.5) * 1.5,
      opacity:   0.95,
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;

    pieces.forEach(p => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.opacity);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.tiltAngle);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();

      p.tiltAngle += p.tiltSpeed;
      p.y         += p.vy;
      p.x         += p.vx + Math.sin(p.d) * 0.6;
      p.d         += 0.05;
      p.vy        += 0.03; // gravity
      p.opacity   -= 0.0018;

      if (p.opacity > 0) alive = true;
    });

    pieces = pieces.filter(p => p.opacity > 0 && p.y < canvas.height + 40);
    if (alive || pieces.length > 0) {
      animId = requestAnimationFrame(draw);
    } else {
      active = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  function burst() {
    resize();
    cancelAnimationFrame(animId);
    // Repartir desde distintas zonas horizontales para cobertura completa
    const batch1 = makePieces(100);
    const batch2 = makePieces(80);
    // Distribuir x uniformemente en batch2 para cubrir toda la anchura
    batch2.forEach((p, i) => {
      p.x = (i / batch2.length) * window.innerWidth + (Math.random() - 0.5) * 80;
      p.y = -20 - Math.random() * 60;
    });
    pieces = [...batch1, ...batch2];
    active = true;
    draw();

    // Segunda oleada
    setTimeout(() => {
      const batch3 = makePieces(80);
      batch3.forEach((p, i) => {
        p.x = (i / batch3.length) * window.innerWidth;
        p.y = -10 - Math.random() * 40;
      });
      pieces.push(...batch3);
      if (!active) { active = true; draw(); }
    }, 600);
  }

  window.addEventListener('resize', resize);
  resize();

  const ticket = document.getElementById('ticket');
  if (ticket) {
    new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setTimeout(burst, 500);
        }
      });
    }, { threshold: 0.4 }).observe(ticket);
  }
})();
