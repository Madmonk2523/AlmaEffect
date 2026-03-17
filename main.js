/**
 * THE ALMA EFFECT HAIR STUDIO
 * Main JavaScript — Interactions, Animations & UX
 */

(function () {
  'use strict';

  /* =============================================
     DOM REFERENCES
  ============================================== */
  const navbar         = document.getElementById('navbar');
  const navLinks       = document.querySelectorAll('.nav-link');
  const hamburger      = document.getElementById('hamburger');
  const mobileMenu     = document.getElementById('mobileMenu');
  const mobileLinks    = document.querySelectorAll('.mobile-link');
  const backToTop      = document.getElementById('backToTop');
  const yearEl         = document.getElementById('year');
  const galleryItems   = document.querySelectorAll('.gallery-item');
  const lightbox       = document.getElementById('lightbox');
  const lightboxImg    = document.getElementById('lightboxImg');
  const lightboxClose  = document.getElementById('lightboxClose');
  const lightboxPrev   = document.getElementById('lightboxPrev');
  const lightboxNext   = document.getElementById('lightboxNext');
  const lightboxBd     = document.getElementById('lightboxBackdrop');

  /* =============================================
     1. SET CURRENT YEAR IN FOOTER
  ============================================== */
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  if (navbar) {
    navbar.style.top = '0px';
  }

  /* =============================================
     3. NAVBAR — SCROLL BEHAVIOR & ACTIVE LINKS
  ============================================== */
  function onScroll() {
    const scrollY = window.scrollY;

    // Sticky scroll style
    if (navbar) {
      if (scrollY > 60) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    }

    // Back to top visibility
    if (backToTop) {
      if (scrollY > 400) {
        backToTop.classList.add('visible');
      } else {
        backToTop.classList.remove('visible');
      }
    }

    // Active nav link highlighting
    updateActiveNav();
  }

  function updateActiveNav() {
    const sections = document.querySelectorAll('section[id]');
    const scrollMid = window.scrollY + window.innerHeight * 0.4;

    sections.forEach(function (section) {
      const top    = section.offsetTop;
      const bottom = top + section.offsetHeight;
      const id     = section.getAttribute('id');

      if (scrollMid >= top && scrollMid < bottom) {
        navLinks.forEach(function (link) {
          link.classList.remove('active');
          if (link.getAttribute('href') === '#' + id) {
            link.classList.add('active');
          }
        });
      }
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // Run on load

  /* =============================================
     4. HAMBURGER MOBILE MENU
  ============================================== */
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', function () {
      const isOpen = hamburger.classList.toggle('open');
      mobileMenu.classList.toggle('open', isOpen);
      hamburger.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close on link click
    mobileLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        hamburger.classList.remove('open');
        mobileMenu.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });

    // Close on outside click
    document.addEventListener('click', function (e) {
      if (
        mobileMenu.classList.contains('open') &&
        !mobileMenu.contains(e.target) &&
        !hamburger.contains(e.target)
      ) {
        hamburger.classList.remove('open');
        mobileMenu.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  }

  /* =============================================
     5. BACK TO TOP
  ============================================== */
  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* =============================================
     6. SCROLL REVEAL ANIMATIONS (IntersectionObserver)
  ============================================== */
  const revealEls = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    // Fallback: show all
    revealEls.forEach(function (el) {
      el.classList.add('visible');
    });
  }

  /* =============================================
     8. GALLERY LIGHTBOX
  ============================================== */
  const galleryImages = Array.from(document.querySelectorAll('.gallery-item img'));
  let currentLightboxIndex = 0;

  function openLightbox(index) {
    if (!lightbox || !galleryImages[index]) return;
    currentLightboxIndex = index;

    const img = galleryImages[index];
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightbox.removeAttribute('hidden');
    document.body.style.overflow = 'hidden';

    // Focus close button for accessibility
    setTimeout(function () { lightboxClose.focus(); }, 50);
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.setAttribute('hidden', '');
    document.body.style.overflow = '';
    lightboxImg.src = '';
  }

  function lightboxNavigate(dir) {
    let next = currentLightboxIndex + dir;
    if (next < 0) next = galleryImages.length - 1;
    if (next >= galleryImages.length) next = 0;
    openLightbox(next);
  }

  // Attach click events to gallery items
  galleryItems.forEach(function (item) {
    item.addEventListener('click', function () {
      const idx = parseInt(item.getAttribute('data-index'), 10);
      openLightbox(idx);
    });

    // Keyboard accessibility
    item.setAttribute('tabindex', '0');
    item.setAttribute('role', 'button');
    item.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const idx = parseInt(item.getAttribute('data-index'), 10);
        openLightbox(idx);
      }
    });
  });

  if (lightboxClose)   lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxBd)      lightboxBd.addEventListener('click', closeLightbox);
  if (lightboxPrev)    lightboxPrev.addEventListener('click', function () { lightboxNavigate(-1); });
  if (lightboxNext)    lightboxNext.addEventListener('click', function () { lightboxNavigate(1); });

  // Keyboard navigation
  document.addEventListener('keydown', function (e) {
    if (!lightbox || lightbox.hasAttribute('hidden')) return;

    switch (e.key) {
      case 'Escape':
        closeLightbox();
        break;
      case 'ArrowLeft':
        lightboxNavigate(-1);
        break;
      case 'ArrowRight':
        lightboxNavigate(1);
        break;
    }
  });

  /* =============================================
     10. SMOOTH SCROLL FOR ANCHOR LINKS
  ============================================== */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = navbar ? navbar.offsetHeight + 16 : 90;
        const top    = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top: top, behavior: 'smooth' });
      }
    });
  });

  /* =============================================
     11. SPARKLE / GLAM PARTICLES (subtle)
  ============================================== */
  function createSparkles(containerSelector, count) {
    const container = document.querySelector(containerSelector);
    if (!container) return;

    const field = document.createElement('div');
    field.className = 'sparkle-field';
    field.setAttribute('aria-hidden', 'true');
    container.style.position = 'relative';
    container.insertBefore(field, container.firstChild);

    for (let i = 0; i < count; i++) {
      const dot = document.createElement('div');
      const size = Math.random() * 3 + 1;
      const x    = Math.random() * 100;
      const y    = Math.random() * 100;
      const delay = Math.random() * 6;
      const dur   = Math.random() * 4 + 4;

      dot.style.cssText = `
        position: absolute;
        left: ${x}%;
        top: ${y}%;
        width: ${size}px;
        height: ${size}px;
        border-radius: 50%;
        background: rgba(201, 169, 110, ${Math.random() * 0.5 + 0.15});
        pointer-events: none;
        animation: sparklePulse ${dur}s ease-in-out ${delay}s infinite;
      `;

      field.appendChild(dot);
    }

    // Inject keyframes once
    if (!document.getElementById('sparkleStyles')) {
      const style = document.createElement('style');
      style.id = 'sparkleStyles';
      style.textContent = `
        @keyframes sparklePulse {
          0%, 100% { opacity: 0; transform: scale(0.5); }
          50%       { opacity: 1; transform: scale(1.2); }
        }
      `;
      document.head.appendChild(style);
    }
  }

  // Add sparkles to the hero and instagram sections
  createSparkles('.hero', 18);
  createSparkles('.instagram-section', 12);

  /* =============================================
     12. HERO ENTRANCE ANIMATION — STAGGER
  ============================================== */
  window.addEventListener('DOMContentLoaded', function () {
    const heroEls = document.querySelectorAll('.hero .reveal-up');
    heroEls.forEach(function (el, i) {
      el.style.transitionDelay = (0.3 + i * 0.18) + 's';
      // Trigger after a brief paint delay
      setTimeout(function () {
        el.classList.add('visible');
      }, 100);
    });
  });

  /* =============================================
     14. NAV — Mobile accessibility: close on Escape
  ============================================== */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && mobileMenu && mobileMenu.classList.contains('open')) {
      hamburger.classList.remove('open');
      mobileMenu.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      hamburger.focus();
    }
  });

  /* =============================================
     15. FOCUS OUTLINE FIX (keyboard vs mouse)
  ============================================== */
  let usingMouse = false;

  document.addEventListener('mousedown', function () {
    usingMouse = true;
    document.body.setAttribute('data-input', 'mouse');
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Tab') {
      usingMouse = false;
      document.body.removeAttribute('data-input');
    }
  });

  // Inject minimal focus style
  const focusStyle = document.createElement('style');
  focusStyle.textContent = `
    [data-input="mouse"] *:focus { outline: none !important; }
  `;
  document.head.appendChild(focusStyle);

  /* =============================================
     16. BUTTON RIPPLE MICROINTERACTION
  ============================================== */
  document.querySelectorAll('.btn').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      const rect   = btn.getBoundingClientRect();
      const x      = e.clientX - rect.left;
      const y      = e.clientY - rect.top;
      const ripple = document.createElement('span');

      ripple.style.cssText = `
        position: absolute;
        border-radius: 50%;
        background: rgba(255,255,255,0.25);
        pointer-events: none;
        width: 6px;
        height: 6px;
        left: ${x - 3}px;
        top: ${y - 3}px;
        transform: scale(0);
        animation: btnRipple 0.55s ease-out forwards;
      `;

      // Make btn relative if not already
      if (getComputedStyle(btn).position === 'static') {
        btn.style.position = 'relative';
      }
      btn.style.overflow = 'hidden';
      btn.appendChild(ripple);

      setTimeout(function () { ripple.remove(); }, 600);
    });
  });

  // Inject ripple keyframe once
  const rippleStyle = document.createElement('style');
  rippleStyle.textContent = `
    @keyframes btnRipple {
      to { transform: scale(60); opacity: 0; }
    }
  `;
  document.head.appendChild(rippleStyle);

})();
