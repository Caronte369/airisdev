// Enlace de Formspree para recibir consultas directo en tu correo
const FORM_URL = 'https://formspree.io/f/xyejkpvp';

// Año dinámico en el footer
document.getElementById('y').textContent = new Date().getFullYear();

// ==================== NAVEGACIÓN ENTRE VISTAS ====================
const views = document.querySelectorAll('.view');
const navLinks = document.querySelectorAll('.nav-link');
const navMenu = document.getElementById('navLinks');
const menuToggle = document.getElementById('menuToggle');

function switchView(viewName, updateHash = true) {
  const targetId = 'view-' + viewName;
  const targetView = document.getElementById(targetId);
  if (!targetView) return;

  views.forEach(v => {
    v.hidden = (v.id !== targetId);
  });

  navLinks.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.view === viewName);
  });

  if (navMenu.classList.contains('open')) {
    navMenu.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }

  if (updateHash) {
    history.replaceState(null, '', '#' + viewName);
  }

  triggerReveal(targetView);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.addEventListener('click', e => {
  const trigger = e.target.closest('[data-view]');
  if (!trigger) return;
  e.preventDefault();
  switchView(trigger.dataset.view);
});

menuToggle.addEventListener('click', () => {
  const isOpen = navMenu.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
});

window.addEventListener('DOMContentLoaded', () => {
  const hash = window.location.hash.replace('#', '');
  if (hash && document.getElementById('view-' + hash)) {
    switchView(hash, false);
  }
});

// ==================== CHATBOT DE DEMOSTRACIÓN ====================
const QA = {
  precio: [
    '¿Cuánto cuesta una web?',
    'Mis precios son accesibles y por debajo del promedio del mercado. Se ajustan a lo que realmente necesitas y la cotización inicial es gratis.'
  ],
  tiempo: [
    '¿Cuánto tardas?',
    'Una página web o chatbot suele estar lista en 3 a 5 días. Proyectos más grandes o scripts en Python toman entre 5 y 7 días.'
  ],
  hosting: [
    'Dominio y hosting',
    'Tu web es 100% tuya. Te ayudo paso a paso a registrar el dominio y alojamiento a tu nombre sin cobros mensuales ocultos.'
  ],
  bot: [
    '¿Cómo ayuda un chatbot?',
    'Responde preguntas frecuentes de tus clientes las 24 horas y los guía para que te contacten o compren más rápido.'
  ]
};

const chatBody = document.getElementById('chatBody');

function appendMessage(text, sender) {
  const wrapper = document.createElement('div');
  wrapper.className = 'msg ' + sender;

  const p = document.createElement('p');
  p.textContent = text;
  wrapper.appendChild(p);

  chatBody.appendChild(wrapper);
  chatBody.scrollTop = chatBody.scrollHeight;
}

document.getElementById('chips').addEventListener('click', e => {
  const btn = e.target.closest('button');
  if (!btn || btn.disabled) return;

  const entry = QA[btn.dataset.q];
  if (!entry) return;

  const [question, answer] = entry;
  appendMessage(question, 'me');
  btn.disabled = true;

  const typing = document.createElement('div');
  typing.className = 'msg bot';
  typing.innerHTML = '<div class="typing-dots"><span></span><span></span><span></span></div>';
  chatBody.appendChild(typing);
  chatBody.scrollTop = chatBody.scrollHeight;

  setTimeout(() => {
    typing.remove();
    appendMessage(answer, 'bot');
  }, 550);
});

// ==================== PESTAÑAS DE SERVICIOS ====================
const serviceTabs = document.querySelectorAll('.tabs-bar button');
serviceTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    serviceTabs.forEach(t => t.setAttribute('aria-selected', String(t === tab)));
    document.querySelectorAll('.panel').forEach(panel => {
      const isMatch = (panel.id === 'p-' + tab.dataset.t);
      panel.hidden = !isMatch;
      if (isMatch) triggerReveal(panel);
    });
  });
});

// ==================== FORMULARIO DE CONTACTO ====================
const form = document.getElementById('form');
const statusEl = document.getElementById('status');

form.addEventListener('submit', e => {
  e.preventDefault();
  let isValid = true;

  form.querySelectorAll('[required]').forEach(field => {
    const invalid = !field.value.trim() || (field.type === 'email' && !/^\S+@\S+\.\S+$/.test(field.value));
    field.classList.toggle('err', invalid);
    if (invalid) isValid = false;
  });

  if (!isValid) {
    statusEl.textContent = 'Por favor, completa los campos marcados para enviarlo.';
    statusEl.style.color = '#0F172A';
    return;
  }

  const formData = new FormData(form);

  if (FORM_URL) {
    statusEl.textContent = 'Enviando tu consulta...';
    statusEl.style.color = '#0D9488';

    fetch(FORM_URL, {
      method: 'POST',
      body: formData,
      headers: { Accept: 'application/json' }
    })
      .then(res => {
        if (!res.ok) throw new Error('Error en envío');
        form.reset();
        statusEl.textContent = '¡Listo! Tu mensaje fue enviado. Te responderé pronto.';
        statusEl.style.color = '#0D9488';
      })
      .catch(() => {
        statusEl.textContent = 'No se pudo enviar ahora. Escríbeme directo a fio.linares69@gmail.com';
        statusEl.style.color = '#0F172A';
      });
    return;
  }

  const body = encodeURIComponent(
    `Nombre: ${formData.get('nombre')}\nCorreo: ${formData.get('email')}\n\n${formData.get('mensaje')}`
  );
  location.href = `mailto:fio.linares69@gmail.com?subject=${encodeURIComponent('Consulta: ' + formData.get('servicio'))}&body=${body}`;
  statusEl.textContent = 'Abriendo tu correo...';
  statusEl.style.color = '#0D9488';
});

/* Zoom de imágenes de ejemplo */
document.querySelectorAll('.preview-image img, .showcase-feature img').forEach((img) => {
  img.classList.add('zoomable');
  img.tabIndex = 0;
  img.setAttribute('role', 'button');
  const open = () => {
    const box = document.createElement('div');
    box.className = 'lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Imagen ampliada');
    const big = document.createElement('img');
    big.src = img.src;
    big.alt = img.alt;
    const close = document.createElement('button');
    close.type = 'button';
    close.setAttribute('aria-label', 'Cerrar');
    close.textContent = '×';
    box.append(big, close);
    const end = () => { box.remove(); document.removeEventListener('keydown', onKey); img.focus(); };
    const onKey = (e) => { if (e.key === 'Escape') end(); };
    box.addEventListener('click', end);
    document.addEventListener('keydown', onKey);
    document.body.appendChild(box);
    close.focus();
  };
  img.addEventListener('click', open);
  img.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
});

// ==================== ANIMACIONES DE APARICIÓN ESCALONADA ====================
const revealSelector = '.hero-content > *, .chat-card, .preview-card, .section-head, .clean-card, .cta-banner, .showcase-feature, .project-card, .step-card, .plan-card, .hosting-box, .about-photo-wrap, .about-content > *, .faq-list details, .contact-info > *, .c-item, .clean-form';

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.08 });

function triggerReveal(container = document) {
  const items = container.querySelectorAll(revealSelector);
  items.forEach((el, idx) => {
    el.classList.remove('is-visible');
    el.classList.add('reveal-item');
    el.style.setProperty('--stagger', `${Math.min(idx % 6, 5) * 75}ms`);
    revealObserver.observe(el);
  });
}

window.addEventListener('DOMContentLoaded', () => {
  const activeView = document.querySelector('.view:not([hidden])') || document;
  triggerReveal(activeView);
});
