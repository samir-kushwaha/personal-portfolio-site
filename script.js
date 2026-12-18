/* ==========================================================================
   Samir Kumar Kushwaha — Futuristic Portfolio Interactive Script
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hasFinePointer = window.matchMedia('(pointer: fine)').matches;

  initFooterYear();
  initNavigation();
  initRoleTyper(motion);
  initScrollRevealAndCounters(motion.matches);
  initFilters();
  initProjectModal();
  initCanvasBackground(motion);

  if (hasFinePointer) {
    initCursorGlow(motion);
    initCardTilt(motion);
  }
});

/* --------------------------------------------------------------------------
   Footer Year
   -------------------------------------------------------------------------- */
function initFooterYear() {
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

/* --------------------------------------------------------------------------
   Navigation: Sticky Glass Header, Scroll Spy & Mobile Drawer
   -------------------------------------------------------------------------- */
function initNavigation() {
  const header = document.getElementById('site-header');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const navLinks = document.querySelectorAll('.nav-link, .mobile-nav-link');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link, .mobile-drawer-cta');
  const sections = document.querySelectorAll('main section[id]');

  const setDrawerState = (open) => {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    mobileDrawer.classList.toggle('open', open);
  };

  if (menuToggle && mobileDrawer) {
    window.matchMedia('(max-width: 768px)').addEventListener('change', () => {
      setDrawerState(false);
    });

    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setDrawerState(!isOpen);
    });

    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => setDrawerState(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && mobileDrawer.classList.contains('open')) {
        menuToggle.focus();
        setDrawerState(false);
      }
    });

    document.addEventListener('click', (event) => {
      if (!header || header.contains(event.target)) return;
      setDrawerState(false);
    });
  }

  let activeId;
  const updateScrollState = () => {
    if (header) {
      header.classList.toggle('scrolled', window.scrollY > 24);
    }

    const scrollPosition = window.scrollY + 140;
    let currentSectionId = 'hero';

    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      if (scrollPosition >= top && scrollPosition < top + height) {
        currentSectionId = section.id;
      }
    });

    if (activeId === currentSectionId) return;
    activeId = currentSectionId;
    navLinks.forEach((link) => {
      const target = link.getAttribute('href')?.replace('#', '');
      const active = target === currentSectionId;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };

  window.addEventListener('scroll', updateScrollState, { passive: true });
  updateScrollState();
}

/* --------------------------------------------------------------------------
   Hero Role Typing Effect
   -------------------------------------------------------------------------- */
function initRoleTyper(motion) {
  const roleElement = document.getElementById('typed-role');
  if (!roleElement) return;

  const roles = [
    'Full-Stack Web Developer',
    'BCA Computer Applications Student',
    'Java, Python & JS Programmer',
    'Futuristic UI/UX Craftsman'
  ];

  let timer;

  let roleIndex = 0;
  let charIndex = roles[0].length;
  let isDeleting = true;

  const tick = () => {
    const currentRole = roles[roleIndex];

    if (isDeleting) {
      charIndex -= 1;
      roleElement.textContent = currentRole.slice(0, charIndex);

      if (charIndex <= 0) {
        isDeleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        timer = window.setTimeout(tick, 380);
        return;
      }
      timer = window.setTimeout(tick, 38);
    } else {
      charIndex += 1;
      roleElement.textContent = currentRole.slice(0, charIndex);

      if (charIndex >= currentRole.length) {
        isDeleting = true;
        timer = window.setTimeout(tick, 1900);
        return;
      }
      timer = window.setTimeout(tick, 68);
    }
  };

  const restart = () => {
    clearTimeout(timer);
    roleIndex = 0;
    charIndex = roles[0].length;
    isDeleting = true;
    roleElement.textContent = roles[0];
    if (!motion.matches) timer = window.setTimeout(tick, 1600);
  };
  motion.addEventListener('change', restart);
  restart();
}

/* --------------------------------------------------------------------------
   Scroll Reveal, Skill Progress Bars & Hero Counters
   -------------------------------------------------------------------------- */
function initScrollRevealAndCounters(prefersReducedMotion) {
  const revealItems = document.querySelectorAll('.reveal');
  const skillCards = document.querySelectorAll('.skill-card');
  const metricValues = document.querySelectorAll('.metric-value[data-count]');

  const animateSkillBar = (card) => {
    const fill = card.querySelector('.skill-fill');
    const level = card.getAttribute('data-level');
    if (fill && level) {
      fill.style.width = `${level}%`;
    }
  };

  const animateCounter = (el) => {
    if (el.dataset.animated === 'true') return;
    el.dataset.animated = 'true';

    const target = Number(el.dataset.count || 0);
    if (prefersReducedMotion || target <= 0) {
      el.textContent = String(target);
      return;
    }

    const duration = 1100;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(target * eased));
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    };

    requestAnimationFrame(step);
  };

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((item) => item.classList.add('visible'));
    skillCards.forEach(animateSkillBar);
    metricValues.forEach(animateCounter);
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');

        if (entry.target.classList.contains('skill-card')) {
          animateSkillBar(entry.target);
        }

        entry.target.querySelectorAll('.metric-value[data-count]').forEach(animateCounter);
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.14, rootMargin: '0px 0px -36px 0px' }
  );

  revealItems.forEach((item) => observer.observe(item));
  document.documentElement.classList.add('reveal-enabled');
}

/* --------------------------------------------------------------------------
   Interactive Category Filters (Skills & Projects)
   -------------------------------------------------------------------------- */
function initFilters() {
  setupFilterGroup({
    buttonSelector: '[data-skill-filter]',
    buttonAttr: 'data-skill-filter',
    itemSelector: '#skills-grid .skill-card',
    itemAttr: 'data-category',
    onRevealItem: (item) => {
      const fill = item.querySelector('.skill-fill');
      const level = item.getAttribute('data-level');
      if (fill && level) {
        fill.style.width = `${level}%`;
      }
    }
  });

  setupFilterGroup({
    buttonSelector: '[data-project-filter]',
    buttonAttr: 'data-project-filter',
    itemSelector: '#projects-grid .project-card',
    itemAttr: 'data-project-category'
  });
}

function setupFilterGroup({ buttonSelector, buttonAttr, itemSelector, itemAttr, onRevealItem }) {
  const buttons = document.querySelectorAll(buttonSelector);
  const items = document.querySelectorAll(itemSelector);
  if (!buttons.length || !items.length) return;

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      const filterValue = button.getAttribute(buttonAttr);

      buttons.forEach((btn) => {
        const isActive = btn === button;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));
      });

      items.forEach((item) => {
        const itemCategory = item.getAttribute(itemAttr);
        const shouldShow = filterValue === 'all' || itemCategory === filterValue;
        item.classList.toggle('is-hidden', !shouldShow);

        if (shouldShow) {
          item.classList.add('visible');
          if (onRevealItem) onRevealItem(item);
        }
      });
    });
  });
}

/* --------------------------------------------------------------------------
   Project Architecture Modal
   -------------------------------------------------------------------------- */
function initProjectModal() {
  const modal = document.getElementById('project-modal');
  const modalTitle = document.getElementById('modal-title');
  const modalCategory = document.getElementById('modal-category');
  const modalSummary = document.getElementById('modal-summary');
  const modalHighlights = document.getElementById('modal-highlights');
  const modalStack = document.getElementById('modal-stack');
  const closeBtn = document.getElementById('modal-close');
  const dismissBtn = document.getElementById('modal-dismiss');
  const contactCta = document.getElementById('modal-contact-cta');
  const openButtons = document.querySelectorAll('.open-project-modal');

  if (!modal || !modalTitle || !modalSummary || !modalHighlights || !modalStack) return;

  const projectDetails = {
    'nexus-campus': {
      category: 'FULL-STACK WEB SYSTEM',
      title: 'NexusCampus — Student ERP Portal',
      summary:
        'A full-featured academic operations portal designed for BCA cohorts to monitor attendance thresholds, download lab schedules, and manage semester assignments in a unified dark UI.',
      highlights: [
        'Role-aware views for students and faculty coordinators with clean REST endpoints.',
        'Normalized MySQL schema covering courses, attendance logs, and submission status.',
        'Responsive glassmorphic dashboard optimized for desktop and mobile browsers.'
      ],
      stack: ['HTML5', 'CSS3', 'JavaScript', 'Node.js', 'Express', 'MySQL']
    },
    'aether-weather': {
      category: 'FRONTEND & API TELEMETRY',
      title: 'AetherPulse — Live Weather & AQI HUD',
      summary:
        'An atmospheric telemetry interface built around real-time weather and air quality APIs, pairing dynamic backdrop gradients with crisp data hierarchy.',
      highlights: [
        'Instant city search with debounced queries and graceful offline/error states.',
        'Live AQI breakdown, UV index, wind vectors, and 7-day temperature trend cards.',
        'Zero-framework modular ES6 architecture with localStorage recent-city memory.'
      ],
      stack: ['JavaScript ES6+', 'Glassmorphism CSS', 'REST APIs', 'LocalStorage']
    },
    'algo-vision': {
      category: 'ACADEMIC / DATA STRUCTURES & ALGORITHMS',
      title: 'AlgoVision — Sorting & Graph Visualizer',
      summary:
        'An interactive learning tool created alongside BCA Data Structures coursework to visualize algorithm execution step-by-step.',
      highlights: [
        'Real-time visual comparisons for QuickSort, MergeSort, BubbleSort, and HeapSort.',
        'Interactive 2D grid supporting walls, weighted nodes, BFS, DFS, and Dijkstra pathfinding.',
        'Adjustable array size and animation speed sliders for classroom demonstrations.'
      ],
      stack: ['JavaScript', 'HTML5 Canvas', 'DSA', 'CSS Grid']
    },
    'vault-notes': {
      category: 'FULL-STACK STUDY WORKSPACE',
      title: 'SynthVault — Encrypted Study Workspace',
      summary:
        'A fast knowledge hub for computer science students to organize lecture notes, SQL queries, and reusable code snippets with instant tag filtering.',
      highlights: [
        'Live Markdown rendering with syntax-friendly code blocks and keyboard shortcuts.',
        'Token-based authentication flow protecting private study collections.',
        'MongoDB document indexing for sub-second keyword and tag lookups.'
      ],
      stack: ['React', 'Node.js', 'Express', 'MongoDB', 'JWT Auth']
    }
  };

  let lastFocusedTrigger = null;

  const openModal = (projectId, triggerEl) => {
    const data = projectDetails[projectId];
    if (!data) return;

    lastFocusedTrigger = triggerEl || null;
    modalCategory.textContent = data.category;
    modalTitle.textContent = data.title;
    modalSummary.textContent = data.summary;

    modalHighlights.innerHTML = '';
    data.highlights.forEach((point) => {
      const li = document.createElement('li');
      li.textContent = point;
      modalHighlights.appendChild(li);
    });

    modalStack.innerHTML = '';
    data.stack.forEach((tech) => {
      const span = document.createElement('span');
      span.textContent = tech;
      modalStack.appendChild(span);
    });

    modal.showModal();
    modal.querySelector('.modal-card').scrollTop = 0;
    document.body.style.overflow = 'hidden';
    closeBtn?.focus();
  };

  const closeModal = () => {
    modal.close();
    document.body.style.overflow = '';
    if (lastFocusedTrigger) {
      lastFocusedTrigger.focus();
    }
  };

  openButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      openModal(btn.getAttribute('data-project'), btn);
    });
  });

  closeBtn?.addEventListener('click', closeModal);
  dismissBtn?.addEventListener('click', closeModal);
  contactCta?.addEventListener('click', closeModal);

  modal.addEventListener('click', (event) => {
    if (event.target === modal) closeModal();
  });

  modal.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeModal();
  });

  modal.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab') return;
    if (event.shiftKey && document.activeElement === closeBtn) {
      event.preventDefault();
      dismissBtn.focus();
    } else if (!event.shiftKey && document.activeElement === dismissBtn) {
      event.preventDefault();
      closeBtn.focus();
    }
  });
}

/* --------------------------------------------------------------------------
   Cursor Spotlight & Subtle 3D Glass Card Tilt
   -------------------------------------------------------------------------- */
function initCursorGlow(motion) {
  const glow = document.getElementById('cursor-glow');
  if (!glow) return;

  window.addEventListener(
    'pointermove',
    (event) => {
      if (motion.matches) return;
      glow.style.opacity = '1';
      glow.style.left = `${event.clientX}px`;
      glow.style.top = `${event.clientY}px`;
    },
    { passive: true }
  );

  document.addEventListener('mouseleave', () => {
    glow.style.opacity = '0';
  });
}

function initCardTilt(motion) {
  const cards = document.querySelectorAll('.tilt-card');
  cards.forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      if (motion.matches) return;
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      const rotateX = (-y * 6).toFixed(2);
      const rotateY = (x * 6).toFixed(2);
      card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-3px)`;
    });

    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });
}

/* --------------------------------------------------------------------------
   Futuristic Neural Particle Canvas Background
   -------------------------------------------------------------------------- */
function initCanvasBackground(motion) {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let particles = [];
  let animationId = null;
  const pointer = { x: null, y: null };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.min(Math.max(Math.floor((width * height) / 22000), 28), 75);
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.42,
      vy: (Math.random() - 0.5) * 0.42,
      radius: Math.random() * 1.8 + 0.8,
      hue: Math.random() > 0.45 ? '0, 240, 255' : '139, 92, 246'
    }));
  };

  let previousTime;
  const drawFrame = (now) => {
    // Keep the original 60 Hz speed and limit jumps after a stalled frame.
    const step = previousTime === undefined ? 0 : Math.min(now - previousTime, 50) * 0.06;
    previousTime = now;
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i += 1) {
      const p = particles[i];

      if (!motion.matches) {
        p.x += p.vx * step;
        p.y += p.vy * step;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.hue}, 0.72)`;
      ctx.fill();

      for (let j = i + 1; j < particles.length; j += 1) {
        const q = particles[j];
        const dx = p.x - q.x;
        const dy = p.y - q.y;
        const distanceSquared = dx * dx + dy * dy;

        if (distanceSquared < 135 * 135) {
          const dist = Math.sqrt(distanceSquared);
          const alpha = (1 - dist / 135) * 0.18;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(0, 240, 255, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }

      if (pointer.x !== null && pointer.y !== null) {
        const mdx = p.x - pointer.x;
        const mdy = p.y - pointer.y;
        const mDist = Math.hypot(mdx, mdy);
        if (mDist < 165) {
          const alpha = (1 - mDist / 165) * 0.28;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.strokeStyle = `rgba(167, 139, 250, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 0.9;
          ctx.stroke();
        }
      }
    }

    if (!motion.matches && !document.hidden) {
      animationId = requestAnimationFrame(drawFrame);
    }
  };

  let resizeId;
  window.addEventListener('resize', () => {
    if (resizeId) return;
    resizeId = requestAnimationFrame((now) => {
      resizeId = null;
      if (width === innerWidth && height === innerHeight &&
          canvas.width === Math.floor(width * Math.min(devicePixelRatio, 2))) return;
      resize();
      if (motion.matches) drawFrame(now);
    });
  });
  window.addEventListener(
    'pointermove',
    (event) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
    },
    { passive: true }
  );
  window.addEventListener('pointerleave', () => {
    pointer.x = null;
    pointer.y = null;
  });

  const restart = () => {
    cancelAnimationFrame(animationId);
    previousTime = undefined;
    if (!document.hidden) drawFrame(performance.now());
  };
  document.addEventListener('visibilitychange', restart);
  motion.addEventListener('change', restart);
  resize();
  restart();
}
