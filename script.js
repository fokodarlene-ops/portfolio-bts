'use strict';

/* =============================================
   UTILITAIRES
   ============================================= */
const $ = (selector, ctx = document) => ctx.querySelector(selector);
const $$ = (selector, ctx = document) => [...ctx.querySelectorAll(selector)];

/* =============================================
   BARRE DE PROGRESSION AU SCROLL
   ============================================= */
function initScrollProgress() {
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  bar.setAttribute('role', 'progressbar');
  bar.setAttribute('aria-hidden', 'true');
  document.body.prepend(bar);

  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    const total = document.documentElement.scrollHeight - window.innerHeight;
    const pct = total > 0 ? (scrolled / total) * 100 : 0;
    bar.style.width = `${pct}%`;
  }, { passive: true });
}

/* =============================================
   NAVBAR — STICKY + ACTIVE LINK
   ============================================= */
function initNavbar() {
  const navbar = $('#navbar');
  const links  = $$('.navbar__link');

  // Classe "scrolled" quand on dépasse 20px
  function onScroll() {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
    highlightActiveLink();
  }

  // Met en surbrillance le lien de la section visible
  function highlightActiveLink() {
    const sections = $$('section[id]');
    const offset   = parseInt(getComputedStyle(document.documentElement)
      .getPropertyValue('--navbar-h')) || 72;

    let current = '';
    sections.forEach(section => {
      const top = section.offsetTop - offset - 40;
      if (window.scrollY >= top) current = section.id;
    });

    links.forEach(link => {
      const href = link.getAttribute('href');
      link.classList.toggle('active', href === `#${current}`);
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // état initial
}

/* =============================================
   MENU BURGER (MOBILE)
   ============================================= */
function initBurger() {
  const btn     = $('#burgerBtn');
  const menu    = $('#navMenu');
  const navLinks = $$('.navbar__link');

  if (!btn || !menu) return;

  function openMenu() {
    menu.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    menu.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  function toggleMenu() {
    const isOpen = menu.classList.contains('open');
    isOpen ? closeMenu() : openMenu();
  }

  btn.addEventListener('click', toggleMenu);

  // Fermer quand on clique sur un lien
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (menu.classList.contains('open')) closeMenu();
    });
  });

  // Fermer en cliquant en dehors du menu
  document.addEventListener('click', e => {
    if (!menu.contains(e.target) && !btn.contains(e.target)) {
      closeMenu();
    }
  });

  // Fermer avec Escape
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) {
      closeMenu();
      btn.focus();
    }
  });

  // Fermer si on redimensionne vers desktop
  window.addEventListener('resize', () => {
    if (window.innerWidth > 768) closeMenu();
  });
}

/* =============================================
   SCROLL SMOOTH VERS LES ANCRES
   ============================================= */
function initSmoothScroll() {
  const navbarH = parseInt(
    getComputedStyle(document.documentElement).getPropertyValue('--navbar-h')
  ) || 72;

  $$('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - navbarH;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

/* =============================================
   ANIMATIONS AU SCROLL (INTERSECTION OBSERVER)
   ============================================= */
function initRevealAnimations() {
  const style = document.createElement('style');
  style.textContent = `
    .reveal {
      opacity: 0;
      transform: translateY(28px);
      transition: opacity 0.55s ease, transform 0.55s ease;
    }
    .reveal.visible {
      opacity: 1;
      transform: none;
    }
  `;
  document.head.appendChild(style);

  const targets = $$('.skill-card, .project-card, .cert-card, .veille-card, .timeline__item');
  targets.forEach(el => el.classList.add('reveal'));

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  targets.forEach(el => observer.observe(el));
}

/* =============================================
   TYPEWRITER EFFECT (boucle infinie)
   ============================================= */
function initTypewriter() {
  const el = $('#typewriter');
  if (!el) return;

  const phrases       = ['Développeuse web', 'Étudiante BTS SIO SLAM', 'En alternance dès sept. 2026'];
  const CHAR_DELAY    = 75;
  const ERASE_DELAY   = 40;
  const PAUSE_TYPED   = 2400;
  const PAUSE_ERASED  = 500;

  let phraseIdx = 0;
  let charIdx   = 0;
  let erasing   = false;

  function tick() {
    const current = phrases[phraseIdx];

    if (!erasing) {
      charIdx++;
      el.textContent = current.slice(0, charIdx);
      if (charIdx === current.length) {
        erasing = true;
        setTimeout(tick, PAUSE_TYPED);
      } else {
        setTimeout(tick, CHAR_DELAY);
      }
    } else {
      charIdx--;
      el.textContent = current.slice(0, charIdx);
      if (charIdx === 0) {
        erasing   = false;
        phraseIdx = (phraseIdx + 1) % phrases.length;
        setTimeout(tick, PAUSE_ERASED);
      } else {
        setTimeout(tick, ERASE_DELAY);
      }
    }
  }

  setTimeout(tick, 700);
}

/* =============================================
   ANNÉE DYNAMIQUE DANS LE FOOTER
   ============================================= */
function initFooterYear() {
  const el = $('#year');
  if (el) el.textContent = new Date().getFullYear();
}

/* =============================================
   FORMULAIRE DE CONTACT
   ============================================= */
function initContactForm() {
  const form = $('#contactForm');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();

    const data = Object.fromEntries(new FormData(form));
    const isEmpty = Object.values(data).some(v => !v.trim());

    if (isEmpty) {
      showFormMessage(form, 'Veuillez remplir tous les champs.', 'error');
      return;
    }

    // Remplacer ici par votre logique d'envoi (fetch, EmailJS, Formspree…)
    console.log('Formulaire envoyé :', data);
    showFormMessage(form, 'Message envoyé ! Je vous répondrai bientôt.', 'success');
    form.reset();
  });
}

function showFormMessage(form, text, type) {
  let msg = form.querySelector('.form-message');
  if (!msg) {
    msg = document.createElement('p');
    msg.className = 'form-message';
    const style = document.createElement('style');
    style.textContent = `
      .form-message {
        padding: .75rem 1rem;
        border-radius: 8px;
        font-size: .875rem;
        font-weight: 500;
      }
      .form-message.success { background:#ede9fe; color:#5b21b6; }
      .form-message.error   { background:#fee2e2; color:#991b1b; }
    `;
    document.head.appendChild(style);
    form.appendChild(msg);
  }
  msg.textContent = text;
  msg.className   = `form-message ${type}`;
}

/* =============================================
   INIT
   ============================================= */
document.addEventListener('DOMContentLoaded', () => {
  initScrollProgress();
  initNavbar();
  initBurger();
  initSmoothScroll();
  initRevealAnimations();
  initTypewriter();
  initFooterYear();
  initContactForm();
});
