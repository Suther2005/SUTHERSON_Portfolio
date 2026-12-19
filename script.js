/* ============================================================
   SUTHERSON R. PORTFOLIO V2 — script.js
   Lightweight, Accessible, Zero External JS Dependencies
   ============================================================ */

document.documentElement.classList.add('js-enabled');

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ===== THEME TOGGLE ===== */
  const themeToggle = document.getElementById('themeToggle');
  const sunIcon = document.getElementById('themeIconSun');
  const moonIcon = document.getElementById('themeIconMoon');
  const htmlEl = document.documentElement;

  function applyTheme(theme) {
    htmlEl.setAttribute('data-theme', theme);
    localStorage.setItem('portfolio-theme', theme);
    const isDark = theme === 'dark';
    if (sunIcon && moonIcon) {
      sunIcon.style.display = isDark ? 'block' : 'none';
      moonIcon.style.display = isDark ? 'none' : 'block';
    }
    if (themeToggle) {
      themeToggle.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
      themeToggle.setAttribute('aria-pressed', String(!isDark));
    }
  }

  const savedTheme = localStorage.getItem('portfolio-theme') || 'dark';
  applyTheme(savedTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = htmlEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
    });
  }

  /* ===== MOBILE NAVIGATION ===== */
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navMenu = document.getElementById('navLinks');
  const navLinks = document.querySelectorAll('.nav-link');

  function setMenuOpen(open) {
    if (!hamburger || !navMenu) return;
    hamburger.classList.toggle('open', open);
    navMenu.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', String(open));
    hamburger.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
  }

  if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
      const isOpen = navMenu.classList.contains('open');
      setMenuOpen(!isOpen);
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu.classList.contains('open')) {
        setMenuOpen(false);
        hamburger.focus();
      }
    });
  }

  /* ===== STICKY NAVBAR, SCROLL PROGRESS & SCROLLSPY ===== */
  const scrollProgress = document.getElementById('scrollProgress');
  const navIndicator = document.getElementById('navIndicator');
  const sections = document.querySelectorAll('main section[id]');

  function updateNavIndicator() {
    if (!navIndicator || !navMenu || window.innerWidth < 1024) {
      if (navIndicator) navIndicator.style.opacity = '0';
      return;
    }
    const activeLink = navMenu.querySelector('.nav-link.active');
    if (!activeLink) {
      navIndicator.style.opacity = '0';
      return;
    }
    navIndicator.style.width = `${activeLink.offsetWidth}px`;
    navIndicator.style.transform = `translateX(${activeLink.offsetLeft}px)`;
    navIndicator.style.opacity = '1';
  }

  let scrollRaf = null;
  function onScroll() {
    if (scrollRaf) return;
    scrollRaf = requestAnimationFrame(() => {
      if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 24);
      if (scrollProgress) {
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docH > 0 ? Math.min(1, Math.max(0, window.scrollY / docH)) : 0;
        scrollProgress.style.setProperty('--scroll-progress', pct.toFixed(4));
      }
      if (window.scrollY < 80) {
        navLinks.forEach((link) => {
          link.classList.toggle('active', link.getAttribute('href') === '#home');
        });
        updateNavIndicator();
      }
      scrollRaf = null;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', updateNavIndicator, { passive: true });
  updateNavIndicator();

  if ('IntersectionObserver' in window && sections.length) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
          });
          updateNavIndicator();
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    sections.forEach((sec) => spyObserver.observe(sec));
  }

  /* ===== REVEAL ON SCROLL WITH STAGGER ===== */
  document.querySelectorAll('section').forEach((sec) => {
    sec.querySelectorAll('.reveal').forEach((el, idx) => {
      el.style.setProperty('--stagger-i', String(Math.min(idx, 5)));
    });
  });

  const revealEls = document.querySelectorAll('.reveal');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -20px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ===== PAUSE HERO ANIMATIONS WHEN OFF-SCREEN ===== */
  const heroWorkspace = document.getElementById('heroWorkspace');
  if (heroWorkspace && 'IntersectionObserver' in window && !prefersReducedMotion) {
    const heroPauseObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          heroWorkspace.classList.toggle('motion-paused', !entry.isIntersecting);
        });
      },
      { threshold: 0.02 }
    );
    heroPauseObs.observe(heroWorkspace);
  }

  /* ===== SKILLS FILTER ===== */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const skillGroups = document.querySelectorAll('.skill-group-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.cat;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      skillGroups.forEach((group) => {
        const match = cat === 'all' || group.dataset.cat === cat;
        group.classList.toggle('hidden', !match);
      });
    });
  });

  /* ===== EXPANDABLE SECTIONS (Additional Projects & Certs) ===== */
  function setupExpandToggle(btnId, panelId, showText, hideText) {
    const btn = document.getElementById(btnId);
    const panel = document.getElementById(panelId);
    if (!btn || !panel) return;

    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      const next = !expanded;
      btn.setAttribute('aria-expanded', String(next));
      panel.hidden = !next;
      const labelEl = btn.querySelector('.toggle-label');
      if (labelEl) labelEl.textContent = next ? hideText : showText;
    });
  }

  setupExpandToggle(
    'toggleAdditionalCerts',
    'additionalCertsPanel',
    'View Additional Certifications (9)',
    'Hide Additional Certifications'
  );

  /* ===== ACCESSIBLE CERTIFICATE MODAL ===== */
  const certModal = document.getElementById('certModal');
  const modalBox = certModal ? certModal.querySelector('.modal-box') : null;
  const modalClose = document.getElementById('modalClose');
  const modalImage = document.getElementById('modalImage');
  const modalFallback = document.getElementById('modalFallback');
  const modalTitle = document.getElementById('modalTitle');
  const modalIssuer = document.getElementById('modalIssuer');
  const certTriggers = document.querySelectorAll('.cert-card[data-cert-title]');

  let lastFocusedEl = null;

  function openCertModal(trigger) {
    if (!certModal || !modalTitle || !modalIssuer) return;
    lastFocusedEl = trigger;

    const title = trigger.dataset.certTitle || '';
    const issuer = trigger.dataset.certIssuer || '';
    const imgSrc = trigger.dataset.certImage || '';

    modalTitle.textContent = title;
    modalIssuer.textContent = issuer;

    if (imgSrc && modalImage && modalFallback) {
      modalImage.src = imgSrc;
      modalImage.alt = `${title} certificate preview`;
      modalImage.style.display = 'block';
      modalFallback.style.display = 'none';
    } else if (modalImage && modalFallback) {
      modalImage.removeAttribute('src');
      modalImage.style.display = 'none';
      modalFallback.style.display = 'flex';
    }

    certModal.classList.add('open');
    certModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (modalClose) modalClose.focus();
  }

  function closeCertModal() {
    if (!certModal || !certModal.classList.contains('open')) return;
    certModal.classList.remove('open');
    certModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocusedEl) {
      lastFocusedEl.focus();
      lastFocusedEl = null;
    }
  }

  certTriggers.forEach((btn) => {
    btn.addEventListener('click', () => openCertModal(btn));
  });

  /* ===== ISOLATED INTERNSHIP FLIP CARDS ===== */
  const internFlipCards = document.querySelectorAll('.intern-flip-card');

  function setInternCardFlipped(card, flipped) {
    card.classList.toggle('is-flipped', flipped);
    const front = card.querySelector('.intern-flip-front');
    const back = card.querySelector('.intern-flip-back');
    const frontBtn = front ? front.querySelector('.intern-flip-btn') : null;
    const backFocusables = back ? back.querySelectorAll('button') : [];

    if (front) front.setAttribute('aria-hidden', String(flipped));
    if (back) back.setAttribute('aria-hidden', String(!flipped));
    if (frontBtn) {
      frontBtn.setAttribute('aria-expanded', String(flipped));
      frontBtn.tabIndex = flipped ? -1 : 0;
    }
    backFocusables.forEach((el) => {
      el.tabIndex = flipped ? 0 : -1;
    });
  }

  internFlipCards.forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('.intern-full-cert-btn') || e.target.closest('.intern-cert-tab')) {
        return;
      }
      const next = !card.classList.contains('is-flipped');
      setInternCardFlipped(card, next);
    });

    const tabs = card.querySelectorAll('.intern-cert-tab');
    const previewImg = card.querySelector('.intern-cert-img');
    const fullBtn = card.querySelector('.intern-full-cert-btn');

    tabs.forEach((tab) => {
      tab.addEventListener('click', (e) => {
        e.stopPropagation();
        tabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('active', active);
          t.setAttribute('aria-selected', String(active));
        });
        if (previewImg && tab.dataset.certImage) {
          previewImg.src = tab.dataset.certImage;
          previewImg.alt = tab.dataset.certAlt || '';
        }
        if (fullBtn) {
          fullBtn.dataset.certTitle = tab.dataset.certTitle || '';
          fullBtn.dataset.certIssuer = tab.dataset.certIssuer || '';
          fullBtn.dataset.certImage = tab.dataset.certImage || '';
        }
      });
    });

    if (fullBtn) {
      fullBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openCertModal(fullBtn);
      });
    }
  });

  if (modalClose) modalClose.addEventListener('click', closeCertModal);

  if (certModal) {
    certModal.addEventListener('click', (e) => {
      if (e.target === certModal) closeCertModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!certModal || !certModal.classList.contains('open')) return;
    if (e.key === 'Escape') {
      closeCertModal();
      return;
    }
    if (e.key === 'Tab' && modalBox) {
      const focusable = modalBox.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  /* ===== COPY EMAIL & MAILTO COMPOSER ===== */
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  const copyFeedback = document.getElementById('copyFeedback');
  const emailAddress = 'rsutherson800@gmail.com';

  if (copyEmailBtn && copyFeedback) {
    copyEmailBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(emailAddress);
        copyFeedback.textContent = 'Email address copied to clipboard.';
      } catch {
        copyFeedback.textContent = `Copy unavailable — please email ${emailAddress} directly.`;
      }
      setTimeout(() => {
        copyFeedback.textContent = '';
      }, 4000);
    });
  }

  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameEl = document.getElementById('contactName');
      const emailEl = document.getElementById('contactEmail');
      const subjectEl = document.getElementById('contactSubject');
      const msgEl = document.getElementById('contactMessage');

      const nameErr = document.getElementById('nameError');
      const emailErr = document.getElementById('emailError');
      const msgErr = document.getElementById('messageError');

      const name = nameEl.value.trim();
      const email = emailEl.value.trim();
      const subjectVal = subjectEl.value.trim();
      const message = msgEl.value.trim();

      let valid = true;
      nameErr.textContent = '';
      emailErr.textContent = '';
      msgErr.textContent = '';

      if (name.length < 2) {
        nameErr.textContent = 'Please enter your name (at least 2 characters).';
        valid = false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        emailErr.textContent = 'Please enter a valid email address.';
        valid = false;
      }
      if (message.length < 10) {
        msgErr.textContent = 'Please enter a message (at least 10 characters).';
        valid = false;
      }

      if (!valid) return;

      const subject = subjectVal || `Portfolio Inquiry from ${name}`;
      const body = `Name: ${name}\nReply-To: ${email}\n\n${message}`;
      const mailtoUrl = `mailto:${emailAddress}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

      if (formStatus) {
        formStatus.textContent = 'Opening your default email client with your drafted message...';
      }
      window.location.href = mailtoUrl;
    });
  }

  /* ===== 3D PARALLAX & BENTO TILT (FINE POINTER ONLY) ===== */
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (finePointer && !prefersReducedMotion) {
    const heroSection = document.getElementById('home');
    const wsScene = document.getElementById('wsScene');

    if (heroSection && wsScene) {
      let wsRaf = null;
      heroSection.addEventListener('mousemove', (e) => {
        if (wsRaf) return;
        wsRaf = requestAnimationFrame(() => {
          const rect = heroSection.getBoundingClientRect();
          const x = (e.clientX - rect.left) / rect.width - 0.5;
          const y = (e.clientY - rect.top) / rect.height - 0.5;
          wsScene.style.setProperty('--ws-rx', `${(4 - y * 10).toFixed(2)}deg`);
          wsScene.style.setProperty('--ws-ry', `${(-8 + x * 14).toFixed(2)}deg`);
          wsRaf = null;
        });
      });

      heroSection.addEventListener('mouseleave', () => {
        wsScene.style.setProperty('--ws-rx', '4deg');
        wsScene.style.setProperty('--ws-ry', '-8deg');
      });
    }

    document.querySelectorAll('.skill-group-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = ((e.clientX - rect.left) / rect.width) * 100;
        const py = ((e.clientY - rect.top) / rect.height) * 100;
        const rx = ((0.5 - (e.clientY - rect.top) / rect.height) * 5).toFixed(2);
        const ry = (((e.clientX - rect.left) / rect.width - 0.5) * 5).toFixed(2);
        card.style.setProperty('--mx', `${px.toFixed(1)}%`);
        card.style.setProperty('--my', `${py.toFixed(1)}%`);
        card.style.setProperty('--tilt-x', `${rx}deg`);
        card.style.setProperty('--tilt-y', `${ry}deg`);
      });

      card.addEventListener('mouseleave', () => {
        card.style.setProperty('--tilt-x', '0deg');
        card.style.setProperty('--tilt-y', '0deg');
      });
    });
  }
});
