/* ============================================================
   Happy Birthday Ma'am Leigh — interactions & effects
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------------------------------------------------------
     1. CONFETTI CANVAS (continuous ambient rain + bursts)
  --------------------------------------------------------- */
  const canvas = document.getElementById('confetti-canvas');
  const ctx = canvas.getContext('2d');
  let W, H;

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const PALETTE = ['#D8A94B', '#F0D48A', '#C2426B', '#F5C6D8', '#FBF3E7', '#9C2E52'];

  function makePiece(burst) {
    return {
      x: burst ? W / 2 + (Math.random() - 0.5) * 120 : Math.random() * W,
      y: burst ? H / 2 + (Math.random() - 0.5) * 60 : -20 - Math.random() * H,
      w: 6 + Math.random() * 6,
      h: 8 + Math.random() * 8,
      color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
      rot: Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 8,
      vx: burst ? (Math.random() - 0.5) * 12 : (Math.random() - 0.5) * 1.2,
      vy: burst ? -(6 + Math.random() * 8) : 1 + Math.random() * 2.2,
      gravity: burst ? 0.28 : 0.04,
      life: burst ? 120 + Math.random() * 40 : Infinity,
      shape: Math.random() > 0.5 ? 'rect' : 'circle'
    };
  }

  // ambient pieces, gentle and sparse
  let ambient = Array.from({ length: 26 }, () => makePiece(false));
  let bursts = [];

  function drawPiece(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate((p.rot * Math.PI) / 180);
    ctx.fillStyle = p.color;
    if (p.shape === 'rect') {
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function tick() {
    ctx.clearRect(0, 0, W, H);

    ambient.forEach(p => {
      p.y += p.vy;
      p.x += p.vx + Math.sin(p.y * 0.01) * 0.4;
      p.rot += p.rotSpeed;
      if (p.y > H + 20) {
        p.y = -20;
        p.x = Math.random() * W;
      }
      drawPiece(p);
    });

    bursts.forEach(p => {
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.rotSpeed;
      p.life -= 1;
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life / 40));
      drawPiece(p);
      ctx.globalAlpha = 1;
    });
    bursts = bursts.filter(p => p.life > 0 && p.y < H + 40);

    requestAnimationFrame(tick);
  }
  tick();

  function confettiBurst(count = 90) {
    for (let i = 0; i < count; i++) bursts.push(makePiece(true));
  }
  window.confettiBurst = confettiBurst;

  /* ---------------------------------------------------------
     2. FLOATING BALLOONS (ambient background motion)
  --------------------------------------------------------- */
  const balloonLayer = document.getElementById('balloon-layer');
  const balloonColors = [
    'linear-gradient(160deg,#F5C6D8,#C2426B)',
    'linear-gradient(160deg,#F0D48A,#D8A94B)',
    'linear-gradient(160deg,#FBF3E7,#F5C6D8)',
    'linear-gradient(160deg,#e39ab8,#9C2E52)'
  ];

  function spawnBalloon() {
    const b = document.createElement('div');
    b.className = 'balloon';
    const size = 34 + Math.random() * 26;
    b.style.width = size + 'px';
    b.style.height = size * 1.25 + 'px';
    b.style.left = Math.random() * 100 + 'vw';
    b.style.background = balloonColors[Math.floor(Math.random() * balloonColors.length)];
    const duration = 14 + Math.random() * 10;
    b.style.animationDuration = duration + 's';
    b.style.animationDelay = (Math.random() * 6) + 's';
    balloonLayer.appendChild(b);
  }
  for (let i = 0; i < 9; i++) spawnBalloon();
  // keep replenishing balloons slowly over time
  setInterval(() => {
    if (balloonLayer.children.length < 14) spawnBalloon();
  }, 3000);

  /* ---------------------------------------------------------
     3. AMBIENT SPARKLES
  --------------------------------------------------------- */
  function spawnSparkles(count) {
    for (let i = 0; i < count; i++) {
      const s = document.createElement('div');
      s.className = 'sparkle';
      s.style.left = Math.random() * 100 + 'vw';
      s.style.top = Math.random() * 100 + 'vh';
      s.style.animationDelay = (Math.random() * 3) + 's';
      balloonLayer.appendChild(s);
    }
  }
  spawnSparkles(18);

  /* ---------------------------------------------------------
     4. CANDLE BLOW-OUT INTERACTION (Page 1)
  --------------------------------------------------------- */
  const candles = document.querySelectorAll('.candle');
  const cakeHint = document.getElementById('cake-hint');
  let blownCount = 0;

  candles.forEach(candle => {
    candle.addEventListener('click', () => {
      const flame = candle.querySelector('.flame');
      if (flame && flame.style.opacity !== '0') {
        flame.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
        flame.style.opacity = '0';
        flame.style.transform = 'scaleY(0.2)';
        blownCount++;
        if (blownCount === candles.length) {
          cakeHint.textContent = 'wish made! happy birthday, Ma\u2019am Leigh \ud83c\udf89';
          confettiBurst(70);
        }
      }
    });
  });

  /* ---------------------------------------------------------
     5. PAGE NAVIGATION (Explore / Next / Prev / Back / Dots / Keys)
     You can move to any page, in any order, at any time —
     prev/back loop around so navigation never dead-ends.
  --------------------------------------------------------- */
  const pages = Array.from(document.querySelectorAll('.page'));
  const dotsWrap = document.getElementById('dots');
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');
  const backPill = document.getElementById('back-pill');
  const pageTag = document.getElementById('page-tag');
  let current = 0;

  pages.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'dot' + (i === 0 ? ' active' : '');
    dot.type = 'button';
    dot.setAttribute('aria-label', 'Go to page ' + (i + 1));
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  });
  const dotEls = Array.from(dotsWrap.children);

  function goTo(index) {
    // wrap around so you can always keep pressing back/next
    const total = pages.length;
    index = ((index % total) + total) % total;
    if (index === current) return;

    const goingForward = index > current || (current === total - 1 && index === 0);

    pages[current].classList.remove('active');
    pages[current].classList.add(goingForward ? 'exit-left' : '');

    pages[index].classList.remove('exit-left');
    pages[index].classList.add('active');

    setTimeout(() => {
      pages.forEach((p, i) => { if (i !== index) p.classList.remove('exit-left'); });
    }, 700);

    dotEls[current].classList.remove('active');
    dotEls[index].classList.add('active');

    current = index;
    pageTag.textContent = `Page ${current + 1} of ${pages.length}`;

    // back pill is available on every page except the very first
    backPill.hidden = current === 0;

    // arrows always active — they loop, so you can go back anytime
    prevBtn.classList.toggle('is-loop', current === 0);
    nextBtn.classList.toggle('is-loop', current === pages.length - 1);

    // little celebratory sparkle burst on every page turn
    confettiBurst(28);
  }

  prevBtn.addEventListener('click', () => goTo(current - 1));
  nextBtn.addEventListener('click', () => goTo(current + 1));
  backPill.addEventListener('click', () => goTo(current - 1));

  document.getElementById('explore-btn').addEventListener('click', () => goTo(1));

  document.getElementById('restart-link').addEventListener('click', (e) => {
    e.preventDefault();
    goTo(0);
  });

  document.getElementById('celebrate-btn').addEventListener('click', () => {
    confettiBurst(140);
  });

  // keyboard navigation — left arrow always goes back, right always goes forward
  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') goTo(current + 1);
    if (e.key === 'ArrowLeft') goTo(current - 1);
    if (e.key === 'Backspace') { e.preventDefault(); goTo(current - 1); }
  });

  // swipe navigation (mobile) — swipe right anytime to go back
  let touchStartX = null;
  window.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
  window.addEventListener('touchend', (e) => {
    if (touchStartX === null) return;
    const diff = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(diff) > 50) {
      if (diff < 0) goTo(current + 1);
      else goTo(current - 1);
    }
    touchStartX = null;
  }, { passive: true });

  /* ---------------------------------------------------------
     6. Welcome burst on load
  --------------------------------------------------------- */
  setTimeout(() => confettiBurst(60), 500);
});