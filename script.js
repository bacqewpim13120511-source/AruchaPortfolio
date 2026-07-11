
(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------
    2. HEADER / NAV
  ------------------------------------------------------------------ */
  const header = document.getElementById('site-header');
  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');
  const navLinkEls = document.querySelectorAll('.nav-link');

  function onScrollHeader() {
    header.classList.toggle('is-scrolled', window.scrollY > 20);
  }
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  navToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('is-open');
    navToggle.classList.toggle('is-open', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });

  // Close mobile menu after selecting a link
  navLinkEls.forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('is-open');
      navToggle.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  // Highlight active section link while scrolling
  const sections = document.querySelectorAll('main section[id]');
  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const link = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
        if (!link) return;
        if (entry.isIntersecting) {
          navLinkEls.forEach((l) => l.classList.remove('is-active'));
          link.classList.add('is-active');
        }
      });
    },
    { rootMargin: '-45% 0px -45% 0px', threshold: 0 }
  );
  sections.forEach((section) => navObserver.observe(section));

  /* ------------------------------------------------------------------
    3. TYPING ANIMATION
  ------------------------------------------------------------------ */
  const typedTextEl = document.getElementById('typed-text');
  const roles = [
    'นักศึกษา DIT-PIM ',
    'สถาบันการจัดการปัญญาภิวัฒน์',
    'Programming',
    'Game Development'
  ];

  function typeLoop() {
    if (prefersReducedMotion) {
      typedTextEl.textContent = roles[0];
      return;
    }

    let roleIndex = 0;
    let charIndex = 0;
    let deleting = false;

    function tick() {
      const current = roles[roleIndex];

      if (!deleting) {
        charIndex++;
        typedTextEl.textContent = current.slice(0, charIndex);
        if (charIndex === current.length) {
          deleting = true;
          return setTimeout(tick, 1600); // pause at full word
        }
      } else {
        charIndex--;
        typedTextEl.textContent = current.slice(0, charIndex);
        if (charIndex === 0) {
          deleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
        }
      }

      const speed = deleting ? 45 : 85;
      setTimeout(tick, speed);
    }

    tick();
  }
  typeLoop();

  /* ------------------------------------------------------------------
    4. SCROLL REVEAL
  ------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll('.reveal');

  if (prefersReducedMotion) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -60px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------
    5. SKILL BARS + STAT COUNTERS
  ------------------------------------------------------------------ */
  const skillBars = document.querySelectorAll('.skill-bar');

  function animateSkillBar(bar) {
    const level = parseInt(bar.dataset.level, 10) || 0;
    const fill = bar.querySelector('.skill-fill');
    const pctLabel = bar.querySelector('.skill-pct');
    fill.style.width = level + '%';

    if (prefersReducedMotion) {
      pctLabel.textContent = level + '%';
      return;
    }

    let current = 0;
    const duration = 1200;
    const start = performance.now();

    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      current = Math.round(progress * level);
      pctLabel.textContent = current + '%';
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  const skillsObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateSkillBar(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );
  skillBars.forEach((bar) => skillsObserver.observe(bar));

  // Stat counters (About section)
  const statEls = document.querySelectorAll('.stat-num');

  function animateStat(el) {
    const target = parseInt(el.dataset.count, 10) || 0;
    if (prefersReducedMotion) {
      el.textContent = target;
      return;
    }
    const duration = 1400;
    const start = performance.now();

    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      el.textContent = Math.round(progress * target);
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  const statObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateStat(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.6 }
  );
  statEls.forEach((el) => statObserver.observe(el));

  /* ------------------------------------------------------------------
    6. MOUSE SPOTLIGHT
  ------------------------------------------------------------------ */
  const spotlight = document.getElementById('spotlight');

  if (!prefersReducedMotion && window.matchMedia('(hover: hover)').matches) {
    window.addEventListener('mousemove', (e) => {
      spotlight.style.setProperty('--x', e.clientX + 'px');
      spotlight.style.setProperty('--y', e.clientY + 'px');
    });
  } else if (spotlight) {
    spotlight.style.display = 'none';
  }

  /* ------------------------------------------------------------------
    7. FLOATING CIRCUIT PARTICLE BACKGROUND (canvas)
  ------------------------------------------------------------------ */
  const canvas = document.getElementById('circuit-canvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let animationFrameId;
  let width, height;

  const COLORS = ['#00fff2', '#7b2ff7', '#ff2ec4'];
  const LINK_DISTANCE = 130;

  function resizeCanvas() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }

  function createParticles() {
    const count = Math.min(70, Math.floor((width * height) / 18000));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.6 + 0.6,
      color: COLORS[Math.floor(Math.random() * COLORS.length)]
    }));
  }

  function drawParticles() {
    ctx.clearRect(0, 0, width, height);

    // Update + draw nodes
    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = 0.85;
      ctx.fill();
    });

    // Draw connecting "circuit" lines between nearby nodes
    ctx.lineWidth = 0.6;
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const a = particles[i];
        const b = particles[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < LINK_DISTANCE) {
          ctx.globalAlpha = (1 - dist / LINK_DISTANCE) * 0.25;
          ctx.strokeStyle = '#00fff2';
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  function loop() {
    drawParticles();
    animationFrameId = requestAnimationFrame(loop);
  }

  function initCanvas() {
    resizeCanvas();
    createParticles();
    if (animationFrameId) cancelAnimationFrame(animationFrameId);

    if (prefersReducedMotion) {
      drawParticles(); // draw a single static frame
    } else {
      loop();
    }
  }

  window.addEventListener('resize', () => {
    clearTimeout(window._resizeTimer);
    window._resizeTimer = setTimeout(initCanvas, 200);
  });

  initCanvas();

  /* ------------------------------------------------------------------
    8. PROJECT CARD TILT-ON-HOVER
  ------------------------------------------------------------------ */
  const tiltCards = document.querySelectorAll('.tilt-card');

  if (!prefersReducedMotion && window.matchMedia('(hover: hover)').matches) {
    tiltCards.forEach((card) => {
      const MAX_TILT = 8;

      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;  // 0 - 1
        const py = (e.clientY - rect.top) / rect.height;  // 0 - 1

        const tiltX = (py - 0.5) * -2 * MAX_TILT;
        const tiltY = (px - 0.5) * 2 * MAX_TILT;

        card.style.transform = `perspective(800px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-4px)`;

        // Move the glow to follow the cursor
        card.style.setProperty('--gx', `${px * 100}%`);
        card.style.setProperty('--gy', `${py * 100}%`);
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(800px) rotateX(0) rotateY(0) translateY(0)';
      });
    });
  }

  /* ------------------------------------------------------------------
    9. CONTACT FORM VALIDATION
  ------------------------------------------------------------------ */
  const form = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');
  const submitLabel = document.getElementById('submit-label');

  const validators = {
    name: (value) => value.trim().length >= 2,
    subject: (value) => value.trim().length >= 3,
    message: (value) => value.trim().length >= 10
  };

  const errorMessages = {
    name: 'กรุณากรอกอย่างน้อย 2 ตัวอักษร',
    subject: 'หัวข้อควรมีอย่างน้อย 3 ตัวอักษร',
    message: 'ข้อความควรมีอย่างน้อย 10 ตัวอักษร'
  };

  function validateField(fieldName) {
    const input = document.getElementById(fieldName);
    const errorEl = document.getElementById(`${fieldName}-error`);
    const row = input.closest('.form-row');
    const isValid = validators[fieldName](input.value);

    if (isValid) {
      row.classList.remove('has-error');
      errorEl.textContent = '';
    } else {
      row.classList.add('has-error');
      errorEl.textContent = errorMessages[fieldName];
    }

    return isValid;
  }

  // Validate on blur for real-time feedback
  Object.keys(validators).forEach((fieldName) => {
    const input = document.getElementById(fieldName);
    input.addEventListener('blur', () => validateField(fieldName));
    input.addEventListener('input', () => {
      const row = input.closest('.form-row');
      if (row.classList.contains('has-error')) validateField(fieldName);
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const fieldNames = Object.keys(validators);
    const results = fieldNames.map(validateField);
    const allValid = results.every(Boolean);

    if (!allValid) {
      formStatus.textContent = 'กรุณาแก้ไขช่องที่ไฮไลต์ก่อนส่งข้อความ';
      formStatus.className = 'form-status error';
      return;
    }

    // Simulate a transmission (no backend wired up in this static template)
    submitLabel.textContent = 'กำลังส่ง...';
    formStatus.textContent = '';
    formStatus.className = 'form-status';

    setTimeout(() => {
      submitLabel.textContent = 'ส่งข้อความ';
      formStatus.textContent = 'ได้รับข้อความแล้ว ผมจะตอบกลับภายใน 24 ชั่วโมง';
      formStatus.className = 'form-status success';
      form.reset();
    }, 900);
  });

  /* ------------------------------------------------------------------
    10. FOOTER YEAR
  ------------------------------------------------------------------ */
  document.getElementById('year').textContent = new Date().getFullYear();
})();
