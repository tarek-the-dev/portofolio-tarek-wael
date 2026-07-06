(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ============================================================
     HEADER: scroll state + mobile nav toggle + active link
     ============================================================ */
  const header = document.getElementById('header');
  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.querySelectorAll('[data-nav]');

  function onScroll() {
    header.classList.toggle('scrolled', window.scrollY > 40);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  navToggle.addEventListener('click', () => {
    const isOpen = header.classList.toggle('nav-open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      header.classList.remove('nav-open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  const sections = document.querySelectorAll('main .section[id]');
  const navByHash = {};
  navLinks.forEach((link) => { navByHash[link.getAttribute('href')] = link; });

  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          navLinks.forEach((l) => l.classList.remove('active-link'));
          const activeLink = navByHash['#' + entry.target.id];
          if (activeLink) activeLink.classList.add('active-link');
        }
      });
    },
    { rootMargin: '-45% 0px -45% 0px' }
  );
  sections.forEach((s) => navObserver.observe(s));

  /* ============================================================
     SCROLL REVEAL
     ============================================================ */
  const revealEls = document.querySelectorAll('[data-reveal]');
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  revealEls.forEach((el) => revealObserver.observe(el));

  /* ============================================================
     HERO STAT COUNTERS
     ============================================================ */
  const counters = document.querySelectorAll('.stat-number');
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.dataset.count, 10);
        if (prefersReducedMotion) {
          el.textContent = target;
        } else {
          animateCount(el, target);
        }
        counterObserver.unobserve(el);
      });
    },
    { threshold: 0.6 }
  );
  counters.forEach((c) => counterObserver.observe(c));

  function animateCount(el, target) {
    const duration = 1400;
    const start = performance.now();
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target);
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ============================================================
     SKILL BARS
     ============================================================ */
  const skillBars = document.querySelectorAll('.skill-bar-fill');
  const barObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          el.style.width = el.dataset.level + '%';
          barObserver.unobserve(el);
        }
      });
    },
    { threshold: 0.4 }
  );
  skillBars.forEach((b) => barObserver.observe(b));

  /* ============================================================
     SKILLS FILTER
     ============================================================ */
  const filterChips = document.querySelectorAll('.filter-chip');
  const skillCards = document.querySelectorAll('.skill-card');

  filterChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      filterChips.forEach((c) => {
        c.classList.remove('is-active');
        c.setAttribute('aria-selected', 'false');
      });
      chip.classList.add('is-active');
      chip.setAttribute('aria-selected', 'true');

      const filter = chip.dataset.filter;
      skillCards.forEach((card) => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('is-hidden', !match);
      });
    });
  });

  /* ============================================================
     TYPING EFFECT — hero code window
     ============================================================ */
  const typedEl = document.getElementById('typed-code');
  const codeLines = [
    "const developer = {",
    "  name: 'Tarek Wael',",
    "  role: 'Senior Front-End Dev',",
    "  stack: ['JS', 'Html', 'CSS' , 'tailwind'],",
    "  builds: () => 'fast, clean UI',",
    "};"
  ];

  function typeCode() {
    if (prefersReducedMotion) {
      typedEl.textContent = codeLines.join('\n');
      return;
    }
    let lineIndex = 0;
    let charIndex = 0;
    let output = '';

    function step() {
      if (lineIndex >= codeLines.length) return;
      const currentLine = codeLines[lineIndex];

      if (charIndex < currentLine.length) {
        output += currentLine.charAt(charIndex);
        charIndex++;
        typedEl.textContent = output;
        setTimeout(step, 22 + Math.random() * 30);
      } else {
        output += '\n';
        lineIndex++;
        charIndex = 0;
        typedEl.textContent = output;
        setTimeout(step, 150);
      }
    }
    step();
  }
  typeCode();

  /* ============================================================
     CONTACT FORM — simulated submission
     ============================================================ */
  const form = document.getElementById('contact-form');
  const submitBtn = document.getElementById('submit-btn');
  const formStatus = document.getElementById('form-status');

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    if (!form.checkValidity()) {
      formStatus.textContent = 'Please fill in every field before sending.';
      formStatus.classList.add('is-error');
      return;
    }

    formStatus.classList.remove('is-error');
    submitBtn.classList.add('is-loading');
    submitBtn.disabled = true;
    formStatus.textContent = '';

    setTimeout(() => {
      submitBtn.classList.remove('is-loading');
      submitBtn.disabled = false;
      formStatus.textContent = "Message sent — I'll be in touch within one business day.";
      form.reset();
    }, 1400);
  });

  /* ============================================================
     BACK TO TOP
     ============================================================ */
  const backToTop = document.getElementById('back-to-top');
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });

  /* ============================================================
     FOOTER YEAR
     ============================================================ */
  document.getElementById('year').textContent = new Date().getFullYear();

  /* ============================================================
     BACKGROUND PARTICLE NETWORK
     ============================================================ */
  const canvas = document.getElementById('bg-canvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let width, height;
  let animationId;

  const colors = ['77, 124, 254', '160, 107, 255', '255, 93, 143'];

  function resizeCanvas() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }

  function createParticles() {
    const count = width < 700 ? 26 : 55;
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      r: Math.random() * 1.6 + 0.6,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));
  }

  function drawFrame() {
    ctx.clearRect(0, 0, width, height);

    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color}, 0.7)`;
      ctx.fill();
    });

    const maxDist = 140;
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const a = particles[i];
        const b = particles[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < maxDist) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(${a.color}, ${0.15 * (1 - dist / maxDist)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }

    animationId = requestAnimationFrame(drawFrame);
  }

  function initCanvas() {
    resizeCanvas();
    createParticles();
    if (prefersReducedMotion) {
      drawStaticFrame();
    } else {
      cancelAnimationFrame(animationId);
      drawFrame();
    }
  }

  function drawStaticFrame() {
    ctx.clearRect(0, 0, width, height);
    particles.forEach((p) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color}, 0.5)`;
      ctx.fill();
    });
  }

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(initCanvas, 200);
  });

  initCanvas();
})();
