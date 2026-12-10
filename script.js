/* ═══════════════════════════════════════════════════
   AtendeJá — Landing Page JavaScript
   ═══════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
  const navbar = document.getElementById('navbar');
  const scrollProgress = document.getElementById('scrollProgress');
  const backToTop = document.getElementById('backToTop');

  // ── Scroll effects: navbar, progress bar, back-to-top ──
  const onScroll = () => {
    const scrollY = window.scrollY;
    navbar?.classList.toggle('scrolled', scrollY > 20);
    backToTop?.classList.toggle('visible', scrollY > 500);

    if (scrollProgress) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const percent = docHeight > 0 ? Math.min((scrollY / docHeight) * 100, 100) : 0;
      scrollProgress.style.width = `${percent}%`;
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  backToTop?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // ── Mobile menu toggle ──
  const toggle = document.getElementById('navToggle');
  const links = document.getElementById('navLinks');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      const isOpen = links.classList.toggle('open');
      toggle.classList.toggle('open', isOpen);
      toggle.setAttribute('aria-expanded', String(isOpen));
    });
    links.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        toggle.classList.remove('open');
        links.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ── Scroll-triggered animations ──
  const animatedElements = document.querySelectorAll('[data-animate]');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const delay = parseInt(entry.target.dataset.delay || '0', 10);
            setTimeout(() => entry.target.classList.add('visible'), delay);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    animatedElements.forEach(el => observer.observe(el));
  } else {
    animatedElements.forEach(el => el.classList.add('visible'));
  }

  // ── Counter animation ──
  const counters = document.querySelectorAll('[data-count]');
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const target = parseInt(entry.target.dataset.count, 10);
          if (!Number.isNaN(target)) animateCounter(entry.target, 0, target, 1000);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );
  counters.forEach(el => counterObserver.observe(el));

  function animateCounter(element, start, end, duration) {
    const startTime = performance.now();
    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      element.textContent = String(Math.round(start + (end - start) * eased));
      if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  }

  // ── Active nav link highlighting ──
  const sections = document.querySelectorAll('section[id], header[id]');
  const navAnchors = document.querySelectorAll('.nav-links a:not(.nav-cta)');
  const highlightObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navAnchors.forEach(a => a.classList.remove('active-link'));
          const activeLink = document.querySelector(`.nav-links a[href="#${id}"]`);
          activeLink?.classList.add('active-link');
        }
      });
    },
    { threshold: 0.25, rootMargin: '-80px 0px -45% 0px' }
  );
  sections.forEach(section => highlightObserver.observe(section));

  // ── Parallax on hero shapes ──
  const shapes = document.querySelectorAll('.shape');
  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    if (scrolled < window.innerHeight) {
      shapes.forEach((shape, i) => {
        const speed = 0.12 + i * 0.06;
        shape.style.transform = `translateY(${scrolled * speed}px)`;
      });
    }
  }, { passive: true });

  // ── Interactive App Screens Tabs & Phone Bottom Navbar ──
  const screenTabs = document.querySelectorAll('.screen-tab');
  const screenDescs = document.querySelectorAll('.screen-desc');
  const bigScreens = document.querySelectorAll('.big-screen');
  const screenTriggers = document.querySelectorAll('[data-screen-btn]');

  function switchAppScreen(index) {
    screenTabs.forEach((tab, i) => {
      const active = i === index;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    screenDescs.forEach((desc, i) => desc.classList.toggle('active', i === index));
    bigScreens.forEach((scr, i) => scr.classList.toggle('active', i === index));
    document.querySelectorAll('.sfeat-card').forEach(card => {
      const targetIdx = parseInt(card.dataset.screenBtn, 10);
      card.classList.toggle('active', targetIdx === index);
    });
  }

  screenTabs.forEach((tab, i) => {
    tab.addEventListener('click', () => switchAppScreen(i));
  });

  screenTriggers.forEach(trigger => {
    trigger.addEventListener('click', () => {
      const idx = parseInt(trigger.dataset.screenBtn, 10);
      if (!Number.isNaN(idx)) switchAppScreen(idx);
    });
  });

  // ── Interactive Pro Phone Mockup ──
  const proStatusToggle = document.getElementById('proStatusToggle');
  const proStatusText = document.getElementById('proStatusText');
  if (proStatusToggle && proStatusText) {
    proStatusToggle.addEventListener('click', () => {
      const isOffline = proStatusToggle.classList.toggle('offline');
      proStatusToggle.setAttribute('aria-pressed', String(!isOffline));
      proStatusText.textContent = isOffline
        ? 'Indisponível no momento'
        : 'Disponível para novos pedidos';
      const icon = proStatusToggle.querySelector('.pro-toggle-icon');
      if (icon) icon.textContent = isOffline ? 'toggle_off' : 'toggle_on';
    });
  }

  document.querySelectorAll('[data-pro-action]').forEach(btn => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.proAction;
      if (action === 'accept' || action === 'decline') {
        const badge = document.getElementById('proPendingBadge');
        const actions = document.getElementById('proPendingActions');
        if (badge && actions) {
          badge.className = `pro-order-status ${action === 'accept' ? 'progress' : 'declined'}`;
          badge.textContent = action === 'accept' ? 'Em andamento' : 'Recusado';
          actions.innerHTML = action === 'accept'
            ? '<button type="button" class="pro-btn complete" disabled>Atendimento iniciado</button>'
            : '';
        }
      } else if (action === 'complete') {
        const badge = document.getElementById('proProgressBadge');
        const actions = document.getElementById('proProgressActions');
        if (badge && actions) {
          badge.className = 'pro-order-status done';
          badge.textContent = 'Concluído';
          actions.innerHTML = '<div class="pro-stars">★★★★★</div>';
        }
      }
    });
  });

  // ── FAQ Accordion ──
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');
    if (!question || !answer) return;

    question.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      faqItems.forEach(other => {
        other.classList.remove('open');
        other.querySelector('.faq-question')?.setAttribute('aria-expanded', 'false');
        const otherAns = other.querySelector('.faq-answer');
        if (otherAns) otherAns.style.maxHeight = null;
      });

      if (!isOpen) {
        item.classList.add('open');
        question.setAttribute('aria-expanded', 'true');
        answer.style.maxHeight = `${answer.scrollHeight}px`;
      }
    });
  });

  // ── Support & Legal Modal ──
  const modalBackdrop = document.getElementById('infoModal');
  const modalTitle = document.getElementById('infoModalTitle');
  const modalBody = document.getElementById('infoModalBody');
  const modalClose = document.getElementById('infoModalClose');

  const modalContent = {
    terms: {
      title: 'Termos de Uso',
      body: '<p>O AtendeJá atua como plataforma de conexão entre clientes e prestadores de serviços independentes.</p><p>Ao utilizar o aplicativo, clientes e profissionais comprometem-se a fornecer informações verdadeiras, manter comunicação respeitosa pelo chat integrado e cumprir os acordos combinados para cada atendimento.</p>'
    },
    privacy: {
      title: 'Política de Privacidade',
      body: '<p>Seus dados cadastrais, localização e histórico de atendimentos são utilizados exclusivamente para viabilizar a busca de profissionais próximos, notificações em tempo real e segurança da conta.</p><p>Contamos com autenticação segura, suporte a login com Google e verificação em dois fatores (2FA).</p>'
    },
    contact: {
      title: 'Contato e Suporte',
      body: '<p>Precisa de ajuda com sua conta, instalação do aplicativo ou algum pedido?</p><p>Abra o menu <strong>Perfil &gt; Suporte</strong> diretamente dentro do aplicativo AtendeJá ou consulte a seção de Dúvidas Frequentes nesta página.</p>'
    }
  };

  function closeModal() {
    if (modalBackdrop) modalBackdrop.hidden = true;
  }

  document.querySelectorAll('[data-modal]').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.modal;
      const data = modalContent[key];
      if (!data || !modalBackdrop || !modalTitle || !modalBody) return;
      modalTitle.textContent = data.title;
      modalBody.innerHTML = data.body;
      modalBackdrop.hidden = false;
    });
  });

  modalClose?.addEventListener('click', closeModal);
  modalBackdrop?.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalBackdrop && !modalBackdrop.hidden) closeModal();
  });

  // ── APK Download Click Feedback ──
  document.querySelectorAll('a[href*="atendeja.apk"]').forEach(link => {
    link.addEventListener('click', () => {
      const notification = document.createElement('div');
      notification.className = 'download-toast';
      notification.innerHTML = `
        <span class="material-icons-round" style="color:#20A66A;">check_circle</span>
        <span><strong>Download iniciado!</strong> O arquivo <em>AtendeJa.apk</em> está sendo baixado.</span>
      `;
      document.body.appendChild(notification);
      setTimeout(() => notification.classList.add('show'), 50);
      setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 350);
      }, 4500);
    });
  });
});
