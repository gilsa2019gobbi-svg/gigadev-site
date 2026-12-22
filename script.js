// ----- INICIO - REFERENCIAS -----
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const config = window.GIGADEV_CONFIG || {};
// ----- FIM - REFERENCIAS -----

// ----- INICIO - NAVEGACAO MOBILE -----
const menuToggle = $('.menu-toggle');
const mainNav = $('.main-nav');
function closeMenu() {
  mainNav.classList.remove('is-open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Abrir menu');
  document.body.classList.remove('menu-open');
}
menuToggle.addEventListener('click', () => {
  const isOpen = mainNav.classList.toggle('is-open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
  document.body.classList.toggle('menu-open', isOpen);
});
$$('.main-nav a, .header-cta').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
document.addEventListener('click', e => {
  if (mainNav.classList.contains('is-open') && !mainNav.contains(e.target) && !menuToggle.contains(e.target)) closeMenu();
});
// ----- FIM - NAVEGACAO MOBILE -----

// ----- INICIO - CABECALHO, VOLTAR AO TOPO E SCROLL REVEAL -----
const header = $('.site-header');
const backToTop = $('.back-to-top');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
const updateScrollUI = () => {
  header.classList.toggle('is-scrolled', window.scrollY > 24);
  backToTop.classList.toggle('is-visible', window.scrollY > 480);
};
window.addEventListener('scroll', updateScrollUI, { passive: true });
updateScrollUI();
backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'instant' : 'smooth' });
});

if ('IntersectionObserver' in window && !reduceMotion.matches) {
  const revealTargets = $$(
    '.hero-copy > .eyebrow, .hero-copy > h1, .hero-copy > .hero-description, ' +
    '.hero-copy > .hero-actions, .hero-copy > .hero-proof, .hero-visual, ' +
    '.section-head, .service-card, .project-card, .benefit, ' +
    '.process-grid article, .faq-list details, .contact-copy > *, ' +
    '.contact-form, .footer-main > *'
  );
  const revealObserver = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('revealed');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.1, rootMargin: '0px 0px -18px 0px' });
  revealTargets.forEach((el) => {
    const siblings = [...el.parentElement.children].filter(node => revealTargets.includes(node));
    const order = siblings.indexOf(el);
    el.style.setProperty('--reveal-delay', `${Math.min(order, 3) * 75}ms`);
    el.classList.add('reveal');
    revealObserver.observe(el);
  });
}
$('#year').textContent = new Date().getFullYear();
// ----- FIM - CABECALHO, VOLTAR AO TOPO E SCROLL REVEAL -----

// ----- INICIO - EFEITOS DE CURSOR (SOMENTE DESKTOP) -----
if (finePointer.matches && !reduceMotion.matches) {
  // A luz acompanha o mouse sem interceptar cliques ou alterar o layout.
  const spotlight = $('.cursor-spotlight');
  let spotlightFrame = 0;
  let pointerX = -999;
  let pointerY = -999;
  spotlight.classList.add('is-enabled');

  // Cada botão se aproxima discretamente do cursor e retorna ao lugar original.
  const magneticButtons = $$('.magnetic-btn');
  const magnetOffsets = magneticButtons.map(() => ({ x: 0, y: 0 }));
  const updateCursorEffects = () => {
    spotlightFrame = 0;
    spotlight.style.transform = `translate3d(${pointerX - 220}px, ${pointerY - 220}px, 0)`;
    magneticButtons.forEach((button, index) => {
      const rect = button.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2 - magnetOffsets[index].x;
      const centerY = rect.top + rect.height / 2 - magnetOffsets[index].y;
      const deltaX = pointerX - centerX;
      const deltaY = pointerY - centerY;
      const distance = Math.hypot(deltaX, deltaY);
      const radius = Math.max(110, rect.width * .85);
      const influence = distance < radius ? 1 - distance / radius : 0;
      const x = Math.max(-15, Math.min(15, deltaX * .2 * influence));
      const y = Math.max(-12, Math.min(12, deltaY * .2 * influence));
      magnetOffsets[index].x = x;
      magnetOffsets[index].y = y;
      button.style.setProperty('--magnet-x', `${x.toFixed(2)}px`);
      button.style.setProperty('--magnet-y', `${y.toFixed(2)}px`);
    });
  };
  document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    pointerX = event.clientX;
    pointerY = event.clientY;
    spotlight.classList.add('is-visible');
    if (!spotlightFrame) spotlightFrame = requestAnimationFrame(updateCursorEffects);
  }, { passive: true });
  document.addEventListener('pointerout', event => {
    if (event.relatedTarget) return;
    spotlight.classList.remove('is-visible');
    magneticButtons.forEach(button => {
      button.style.setProperty('--magnet-x', '0px');
      button.style.setProperty('--magnet-y', '0px');
    });
    magnetOffsets.forEach(offset => { offset.x = 0; offset.y = 0; });
  });
  window.addEventListener('blur', () => spotlight.classList.remove('is-visible'));

  // Tilt suave somente nos 3 cartões de serviços, nunca nos links internos.
  $$('.tilt-card').forEach(card => {
    let frame = 0;
    let rect;
    let x = 0;
    let y = 0;
    card.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse') return;
      rect = card.getBoundingClientRect();
      card.classList.add('is-tilting');
    });
    card.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || !rect) return;
      x = (event.clientX - rect.left) / rect.width - .5;
      y = (event.clientY - rect.top) / rect.height - .5;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        card.style.setProperty('--tilt-x', `${(-y * 8).toFixed(2)}deg`);
        card.style.setProperty('--tilt-y', `${(x * 8).toFixed(2)}deg`);
        card.style.setProperty('--shine-x', `${((x + .5) * 100).toFixed(1)}%`);
        card.style.setProperty('--shine-y', `${((y + .5) * 100).toFixed(1)}%`);
      });
    }, { passive: true });
    card.addEventListener('pointerleave', () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      rect = null;
      card.classList.remove('is-tilting');
      card.style.setProperty('--tilt-x', '0deg');
      card.style.setProperty('--tilt-y', '0deg');
    });
  });
}
// ----- FIM - EFEITOS DE CURSOR (SOMENTE DESKTOP) -----

// ----- INICIO - CONFIGURACAO DE CONTATOS -----
const whatsapp = String(config.whatsapp || '').replace(/\D/g, '');
const email = String(config.email || '').trim();
const instagram = String(config.instagram || '').trim();
const validWhatsapp = /^55\d{10,11}$/.test(whatsapp);
const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const validInstagram = /^https:\/\/(www\.)?instagram\.com\/[\w.]+\/?(?:\?.*)?$/.test(instagram);
if (validWhatsapp) {
  const directMessage = encodeURIComponent('Olá! Vim pelo site da Giga Dev e gostaria de conversar sobre um projeto.');
  $$('[data-whatsapp-link]').forEach(link => { link.href = `https://wa.me/${whatsapp}?text=${directMessage}`; });
}
if (validInstagram) {
  $('#instagram-link').href = instagram;
  $('#instagram-link').hidden = false;
}
if (validWhatsapp) $('#lead-submit').innerHTML = 'Enviar pelo WhatsApp <span aria-hidden="true">↗</span>';
else if (validEmail) $('#lead-submit').innerHTML = 'Enviar por e-mail <span aria-hidden="true">↗</span>';
// ----- FIM - CONFIGURACAO DE CONTATOS -----

// ----- INICIO - SERVICOS PRE-SELECIONADOS -----
$$('[data-service]').forEach(link => link.addEventListener('click', () => {
  const service = link.dataset.service;
  const select = $('#lead-service');
  const hasOption = [...select.options].some(option => option.value === service);
  select.value = hasOption ? service : 'Quero conversar sobre uma ideia';
  if (!hasOption) $('#lead-message').value = `Tenho interesse em: ${service}. `;
}));
// ----- FIM - SERVICOS PRE-SELECIONADOS -----

// ----- INICIO - FORMULARIO -----
const leadForm = $('#lead-form');
const feedback = $('#form-feedback');
const toast = $('#toast');
function showToast(text) {
  toast.textContent = text;
  toast.classList.add('is-visible');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('is-visible'), 4300);
}
async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return true;
  }
  const temp = document.createElement('textarea');
  temp.value = text;
  temp.style.position = 'fixed';
  temp.style.opacity = '0';
  document.body.appendChild(temp);
  temp.select();
  const success = document.execCommand('copy');
  temp.remove();
  return success;
}
leadForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  feedback.textContent = '';
  const nameInput = $('#lead-name');
  const serviceInput = $('#lead-service');
  if (!nameInput.value.trim() || nameInput.value.trim().length < 2) {
    feedback.textContent = 'Informe seu nome para continuar.';
    nameInput.focus();
    return;
  }
  if (!serviceInput.value) {
    feedback.textContent = 'Selecione o tipo de projeto.';
    serviceInput.focus();
    return;
  }
  const name = nameInput.value.trim();
  const service = serviceInput.value;
  const detail = $('#lead-message').value.trim();
  const message = `Olá! Meu nome é ${name}. Vim pelo site da Giga Dev e gostaria de conversar sobre ${service.toLowerCase()}.${detail ? `\n\nMinha ideia: ${detail}` : ''}`;
  if (validWhatsapp) {
    window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
    feedback.textContent = 'Seu WhatsApp será aberto com a mensagem preenchida. Confira e envie.';
    return;
  }
  if (validEmail) {
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(`Orçamento Giga Dev - ${service}`)}&body=${encodeURIComponent(message)}`;
    feedback.textContent = 'Seu aplicativo de e-mail será aberto com a mensagem preenchida.';
    return;
  }
  try {
    const copied = await copyText(message);
    if (copied) {
      feedback.textContent = 'Mensagem copiada. O canal de envio direto ainda não foi configurado.';
      showToast('Mensagem copiada para a área de transferência.');
    } else throw new Error('Falha na cópia');
  } catch {
    feedback.textContent = `Sua mensagem: ${message} — copie o texto para compartilhá-lo.`;
  }
});
// ----- FIM - FORMULARIO -----
