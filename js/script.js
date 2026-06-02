(() => {
  'use strict';

  // ============ HEADER SCROLL EFFECT ============
  const header = document.querySelector('.site-header');
  const waFloat = document.getElementById('waFloat');

  const onScroll = () => {
    const y = window.scrollY;
    if (header) header.classList.toggle('scrolled', y > 30);
    if (waFloat) waFloat.classList.toggle('visible', y > 200);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ============ MENU MOBILE ============
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('navMenu');
  if (toggle && header) {
    toggle.addEventListener('click', () => {
      const isOpen = header.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });
    menu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        header.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  // ============ SISTEMA DE FILTRO POR CATEGORIA ============
  const filters = document.querySelectorAll('.filter');
  const categoryGrid = document.getElementById('categoryGrid');
  const productsGrid = document.getElementById('productsGrid');
  const products = productsGrid ? productsGrid.querySelectorAll('.product') : [];
  const categoryCarousel = categoryGrid?.closest('.carousel');
  const productsCarousel = productsGrid?.closest('.carousel');

  const applyFilter = (cat) => {
    // Atualizar botões
    filters.forEach(btn => {
      const active = btn.dataset.filter === cat;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    if (cat === 'all') {
      if (categoryGrid) categoryGrid.hidden = false;
      if (productsGrid) productsGrid.hidden = true;
      if (categoryCarousel) categoryCarousel.hidden = false;
      if (productsCarousel) productsCarousel.hidden = true;
    } else {
      if (categoryGrid) categoryGrid.hidden = true;
      if (productsGrid) productsGrid.hidden = false;
      if (categoryCarousel) categoryCarousel.hidden = true;
      if (productsCarousel) productsCarousel.hidden = false;
      products.forEach(p => {
        p.style.display = (p.dataset.category === cat) ? '' : 'none';
      });
    }
    // Reposiciona o carrossel ativo no início e atualiza setas
    requestAnimationFrame(() => {
      [categoryGrid, productsGrid].forEach(g => {
        if (g && !g.hidden) g.scrollLeft = 0;
      });
      updateCarouselArrows();
    });
  };

  filters.forEach(btn => {
    btn.addEventListener('click', () => {
      applyFilter(btn.dataset.filter);
    });
  });

  // Cards de categoria (view "Todos") — ao clicar, ativa o filtro correspondente
  document.querySelectorAll('.cat-card').forEach(card => {
    const target = card.dataset.goto;
    if (!target) return;
    const activate = (e) => {
      e.preventDefault();
      applyFilter(target);
      const section = document.getElementById('equipamentos');
      if (section) {
        const top = section.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    };
    card.querySelector('.btn')?.addEventListener('click', activate);
    card.addEventListener('click', (e) => {
      if (e.target.closest('.btn')) return;
      activate(e);
    });
  });

  // Links do footer que filtram categoria
  document.querySelectorAll('[data-footer-filter]').forEach(link => {
    link.addEventListener('click', (e) => {
      const cat = link.dataset.footerFilter;
      if (!cat) return;
      applyFilter(cat);
    });
  });

  // ============ CARROSSEL — SETAS PREV/NEXT (mobile) ============
  const carousels = document.querySelectorAll('.carousel');

  function updateCarouselArrows() {
    carousels.forEach(carousel => {
      const grid = carousel.querySelector('.category-grid, .products-grid');
      if (!grid) return;
      const prev = carousel.querySelector('.carousel__arrow--prev');
      const next = carousel.querySelector('.carousel__arrow--next');
      const max = grid.scrollWidth - grid.clientWidth;
      const x = grid.scrollLeft;
      const atStart = x <= 2;
      const atEnd = x >= max - 2;
      const noScroll = max <= 2;
      if (prev) prev.toggleAttribute('disabled', atStart || noScroll);
      if (next) next.toggleAttribute('disabled', atEnd || noScroll);
    });
  }

  carousels.forEach(carousel => {
    const grid = carousel.querySelector('.category-grid, .products-grid');
    if (!grid) return;
    const prev = carousel.querySelector('.carousel__arrow--prev');
    const next = carousel.querySelector('.carousel__arrow--next');

    const scrollByCard = (dir) => {
      const card = grid.querySelector('.cat-card, .product');
      const step = card ? card.getBoundingClientRect().width + 14 : grid.clientWidth * 0.8;
      grid.scrollBy({ left: dir * step, behavior: 'smooth' });
    };

    prev?.addEventListener('click', () => scrollByCard(-1));
    next?.addEventListener('click', () => scrollByCard(1));
    grid.addEventListener('scroll', updateCarouselArrows, { passive: true });
  });

  window.addEventListener('resize', updateCarouselArrows);
  // Estado inicial após render
  requestAnimationFrame(updateCarouselArrows);

  // ============ SMOOTH SCROLL (offset header) ============
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (!id || id === '#' || id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  // ============ INTERSECTION OBSERVER — FADE-UP ============
  const fadeTargets = document.querySelectorAll(
    '.section-head, .cat-card, .product, .feature, .why-card, .contact-card, .about__content, .about__media'
  );
  fadeTargets.forEach(el => el.classList.add('fade-up'));

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    fadeTargets.forEach(el => io.observe(el));
  } else {
    fadeTargets.forEach(el => el.classList.add('visible'));
  }
})();
