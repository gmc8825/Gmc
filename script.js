(function () {
  'use strict';

  // ============================================================
  // 1. 入场封面 + 音乐控制（两首自动接力循环）
  // ============================================================
  const cover = document.getElementById('cover');
  const audio1 = document.getElementById('bgm1');
  const audio2 = document.getElementById('bgm2');
  const btn = document.getElementById('musicBtn');

  audio1.volume = 0.45;
  audio2.volume = 0.45;

  let current = audio1;

  audio1.addEventListener('ended', () => {
    current = audio2;
    audio2.currentTime = 0;
    audio2.play().then(() => btn.classList.add('playing')).catch(() => {});
  });

  audio2.addEventListener('ended', () => {
    current = audio1;
    audio1.currentTime = 0;
    audio1.play().then(() => btn.classList.add('playing')).catch(() => {});
  });

  cover.addEventListener('click', () => {
    cover.classList.add('hidden');
    current.play().then(() => btn.classList.add('playing')).catch(() => {});
  });

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (current.paused) {
      current.play().then(() => btn.classList.add('playing')).catch(() => {});
    } else {
      current.pause();
      btn.classList.remove('playing');
    }
  });

  // ============================================================
  // 2. 粒子背景
  // ============================================================
  const canvas = document.getElementById('particles');
  const ctx = canvas.getContext('2d');
  let W, H;
  const particles = [];
  const PARTICLE_COUNT = 168;
  const mouse = { x: -9999, y: -9999 };

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  function Particle() {
    this.reset();
  }

  Particle.prototype.reset = function () {
    this.x = Math.random() * W;
    this.y = Math.random() * H;
    this.size = Math.random() * 1.8 + 0.4;
    this.speedX = (Math.random() - 0.5) * 0.25;
    this.speedY = (Math.random() - 0.5) * 0.25;
    this.opacity = Math.random() * 0.5 + 0.1;
    const hue = 240 + Math.random() * 40; // 240-280 暗紫/暗蓝
    const light = 50 + Math.random() * 30;
    this.color = `hsla(${hue}, 60%, ${light}%, `;
  };

  for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new Particle());

  function drawParticles() {
    ctx.clearRect(0, 0, W, H);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      // 鼠标排斥
      const dx = p.x - mouse.x;
      const dy = p.y - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 160 && dist > 0.1) {
        const force = (160 - dist) / 160 * 0.6;
        p.x += (dx / dist) * force;
        p.y += (dy / dist) * force;
      }

      // 移动
      p.x += p.speedX;
      p.y += p.speedY;

      // 边界环绕
      if (p.x < -10) p.x = W + 10;
      if (p.x > W + 10) p.x = -10;
      if (p.y < -10) p.y = H + 10;
      if (p.y > H + 10) p.y = -10;

      // 绘制粒子
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color + p.opacity + ')';
      ctx.fill();

      // 微弱光晕
      if (p.size > 1.2) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2);
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 3);
        g.addColorStop(0, p.color + (p.opacity * 0.25) + ')');
        g.addColorStop(1, p.color + '0)');
        ctx.fillStyle = g;
        ctx.fill();
      }
    }

    // 粒子连线
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const a = particles[i], b = particles[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < 110) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(120, 100, 220, ${0.08 * (1 - d / 110)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(drawParticles);
  }
  drawParticles();

  // ============================================================
  // 3. 鼠标光晕跟随（含触屏支持）
  // ============================================================
  const glow = document.getElementById('glow');

  document.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    glow.style.left = e.clientX + 'px';
    glow.style.top = e.clientY + 'px';
    glow.style.opacity = '1';
  });

  document.addEventListener('mouseleave', () => {
    glow.style.opacity = '0';
    mouse.x = -9999;
    mouse.y = -9999;
  });

  document.addEventListener('touchmove', (e) => {
    const t = e.touches[0];
    mouse.x = t.clientX;
    mouse.y = t.clientY;
    glow.style.left = t.clientX + 'px';
    glow.style.top = t.clientY + 'px';
    glow.style.opacity = '0.8';
  }, { passive: true });

  document.addEventListener('touchend', () => {
    glow.style.opacity = '0';
    mouse.x = -9999;
    mouse.y = -9999;
  });

  // ============================================================
  // 4. 滚动入场动画
  // ============================================================
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) en.target.classList.add('show');
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

  // ============================================================
  // 5. 作品分类筛选
  // ============================================================
  const filterBtns = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('#workGrid .card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.dataset.filter;
      cards.forEach((c) => {
        c.style.display = (f === 'all' || c.dataset.cat === f) ? '' : 'none';
      });
    });
  });

  // ============================================================
  // 6. 明暗切换
  // ============================================================
  const toggle = document.getElementById('themeToggle');
  toggle.addEventListener('click', () => {
    document.body.classList.toggle('light');
    const light = document.body.classList.contains('light');
    toggle.textContent = light ? '☀️ Light' : '🌙 Dark';
  });

  // ============================================================
  // 7. Swiper 初始化（About 区域轮播）
  // ============================================================
  const swiper = new Swiper('.mySwiper', {
    loop: true,
    speed: 600,                // 过渡速度(ms)
    autoplay: {
      delay: 2000,             // 每 2 秒自动切换
      disableOnInteraction: false, // 手动滑动后继续自动播放
    },
    pagination: {
      el: '.swiper-pagination',
      clickable: true,
    },
    // 允许手动滑动（默认已开启）
    grabCursor: true,
  });
})();
