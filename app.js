/* ═══════════════════════════════════════════════════
   APP.JS — Trouvaille Marketplace
   Contenu :
     1. Gestion du thème (dark/light)
     2. Utilitaires UI
     3. Prévisualisation image (create-product)
     4. Toggle mot de passe
     5. Validation formulaire login
     6. Validation formulaire register
═══════════════════════════════════════════════════ */

/* ─────────────────────────────────────────────────
   1. GESTION DU THÈME
───────────────────────────────────────────────── */

(function initTheme() {
  const saved = localStorage.getItem('trouvaille-theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = saved || (prefersDark ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', theme);
  updateThemeIcon(theme);
})();

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('trouvaille-theme', next);
  updateThemeIcon(next);
}

function updateThemeIcon(theme) {
  const btn = document.getElementById('themeToggle');
  if (btn) btn.textContent = theme === 'dark' ? '☀️' : '🌙';
}

/* ─────────────────────────────────────────────────
   2. UTILITAIRES UI
───────────────────────────────────────────────── */

/**
 * Formate un nombre en prix lisible : 1500000 → "1 500 000"
 * @param {number} n
 * @returns {string}
 */
function formatPrice(n) {
  return Number(n).toLocaleString('fr-FR');
}

/**
 * Affiche un toast de notification.
 * @param {string} message
 * @param {'success'|'error'|'info'} type
 */
function showToast(message, type = 'success') {
  // Supprimer toast existant
  const old = document.querySelector('.toast-notification');
  if (old) old.remove();

  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  const colors = {
    success: 'rgba(16,185,129,0.95)',
    error:   'rgba(239,68,68,0.95)',
    info:    'rgba(99,102,241,0.95)',
  };

  const toast = document.createElement('div');
  toast.className = 'toast-notification';
  toast.innerHTML = `<span>${icons[type]}</span> ${message}`;
  Object.assign(toast.style, {
    position:     'fixed',
    bottom:       '28px',
    right:        '28px',
    zIndex:       '9999',
    background:   colors[type],
    color:        '#fff',
    padding:      '14px 22px',
    borderRadius: '50px',
    fontSize:     '14px',
    fontWeight:   '600',
    fontFamily:   'var(--font-body)',
    boxShadow:    '0 8px 32px rgba(0,0,0,0.25)',
    display:      'flex',
    alignItems:   'center',
    gap:          '8px',
    transform:    'translateY(60px)',
    opacity:      '0',
    transition:   'all 0.35s cubic-bezier(0.4,0,0.2,1)',
    maxWidth:     '360px',
  });

  document.body.appendChild(toast);
  requestAnimationFrame(() => {
    toast.style.transform = 'translateY(0)';
    toast.style.opacity   = '1';
  });

  setTimeout(() => {
    toast.style.transform = 'translateY(60px)';
    toast.style.opacity   = '0';
    setTimeout(() => toast.remove(), 400);
  }, 3200);
}

/* ─────────────────────────────────────────────────
   3. PRÉVISUALISATION IMAGE (create-product)
───────────────────────────────────────────────── */

function initImagePreview() {
  const input   = document.getElementById('productImage');
  const preview = document.getElementById('imagePreview');
  if (!input || !preview) return;

  input.addEventListener('change', function () {
    const file = this.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Veuillez sélectionner une image valide.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = e => {
      preview.style.backgroundImage = `url(${e.target.result})`;
      preview.style.backgroundSize  = 'cover';
      preview.style.backgroundPosition = 'center';
      preview.querySelector('.upload-placeholder').style.opacity = '0';
    };
    reader.readAsDataURL(file);
  });

  // Drag & Drop
  preview.addEventListener('dragover', e => {
    e.preventDefault();
    preview.style.borderColor = 'var(--accent)';
  });
  preview.addEventListener('dragleave', () => {
    preview.style.borderColor = '';
  });
  preview.addEventListener('drop', e => {
    e.preventDefault();
    preview.style.borderColor = '';
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      input.files = e.dataTransfer.files;
      input.dispatchEvent(new Event('change'));
    }
  });
}

/* ─────────────────────────────────────────────────
   4. TOGGLE MOT DE PASSE
───────────────────────────────────────────────── */

function initPasswordToggles() {
  document.querySelectorAll('.password-toggle').forEach(btn => {
    btn.addEventListener('click', function () {
      const input = this.previousElementSibling;
      if (!input) return;
      if (input.type === 'password') {
        input.type = 'text';
        this.textContent = '🙈';
      } else {
        input.type = 'password';
        this.textContent = '👁';
      }
    });
  });
}

/* ─────────────────────────────────────────────────
   5. VALIDATION FORMULAIRE LOGIN
───────────────────────────────────────────────── */

function initLoginForm() {
  const form = document.getElementById('loginForm');
  if (!form) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    const email = form.querySelector('#email').value.trim();
    const pass  = form.querySelector('#password').value;

    if (!email || !pass) {
      showToast('Veuillez remplir tous les champs.', 'error');
      return;
    }
    if (!isValidEmail(email)) {
      showToast('Adresse e-mail invalide.', 'error');
      return;
    }

    const btn = form.querySelector('[type="submit"]');
    setLoading(btn, true);

    // Simulation appel API
    setTimeout(() => {
      setLoading(btn, false);
      showToast('Connexion réussie ! Bienvenue 👋', 'success');
      setTimeout(() => { window.location.href = 'index.html'; }, 1400);
    }, 1800);
  });
}

/* ─────────────────────────────────────────────────
   6. VALIDATION FORMULAIRE REGISTER
───────────────────────────────────────────────── */

function initRegisterForm() {
  const form = document.getElementById('registerForm');
  if (!form) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    const name   = form.querySelector('#name').value.trim();
    const email  = form.querySelector('#email').value.trim();
    const pass   = form.querySelector('#password').value;
    const pass2  = form.querySelector('#passwordConfirm').value;
    const terms  = form.querySelector('#terms');

    if (!name || !email || !pass || !pass2) {
      showToast('Veuillez remplir tous les champs.', 'error');
      return;
    }
    if (!isValidEmail(email)) {
      showToast('Adresse e-mail invalide.', 'error');
      return;
    }
    if (pass.length < 8) {
      showToast('Le mot de passe doit contenir au moins 8 caractères.', 'error');
      return;
    }
    if (pass !== pass2) {
      showToast('Les mots de passe ne correspondent pas.', 'error');
      return;
    }
    if (terms && !terms.checked) {
      showToast('Veuillez accepter les conditions d\'utilisation.', 'error');
      return;
    }

    const btn = form.querySelector('[type="submit"]');
    setLoading(btn, true);

    setTimeout(() => {
      setLoading(btn, false);
      showToast('Compte créé avec succès ! 🎉', 'success');
      setTimeout(() => { window.location.href = 'login.html'; }, 1600);
    }, 2000);
  });

  // Indicateur force du mot de passe
  const passInput = form.querySelector('#password');
  if (passInput) {
    passInput.addEventListener('input', function () {
      updatePasswordStrength(this.value);
    });
  }
}

function updatePasswordStrength(value) {
  const indicator = document.getElementById('passwordStrength');
  if (!indicator) return;
  let score = 0;
  if (value.length >= 8)  score++;
  if (/[A-Z]/.test(value)) score++;
  if (/[0-9]/.test(value)) score++;
  if (/[^a-zA-Z0-9]/.test(value)) score++;

  const levels = [
    { label: '', color: 'var(--border)', width: '0%' },
    { label: 'Faible',  color: 'var(--danger)',  width: '25%' },
    { label: 'Moyen',   color: 'var(--warn)',     width: '60%' },
    { label: 'Fort',    color: 'var(--success)',  width: '85%' },
    { label: 'Parfait', color: 'var(--success)',  width: '100%' },
  ];

  const lvl = levels[score] || levels[0];
  indicator.querySelector('.strength-bar-fill').style.width       = lvl.width;
  indicator.querySelector('.strength-bar-fill').style.background  = lvl.color;
  indicator.querySelector('.strength-label').textContent          = lvl.label;
  indicator.querySelector('.strength-label').style.color          = lvl.color;
}

/* ─────────────────────────────────────────────────
   7. FORMULAIRE CREATE PRODUCT
───────────────────────────────────────────────── */

function initCreateProductForm() {
  const form = document.getElementById('createProductForm');
  if (!form) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    const title = form.querySelector('#productTitle').value.trim();
    const price = form.querySelector('#productPrice').value;
    const desc  = form.querySelector('#productDesc').value.trim();
    const cat   = form.querySelector('#productCategory').value;

    if (!title || !price || !desc || !cat) {
      showToast('Veuillez remplir tous les champs obligatoires.', 'error');
      return;
    }
    if (parseFloat(price) <= 0) {
      showToast('Le prix doit être supérieur à 0.', 'error');
      return;
    }

    const btn = form.querySelector('[type="submit"]');
    setLoading(btn, true);

    setTimeout(() => {
      setLoading(btn, false);
      showToast('Annonce publiée avec succès ! 🎉', 'success');
      setTimeout(() => { window.location.href = 'index.html'; }, 1600);
    }, 2000);
  });
}

/* ─────────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────────── */

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function setLoading(btn, loading) {
  if (!btn) return;
  if (loading) {
    btn.dataset.originalText = btn.innerHTML;
    btn.innerHTML = '<span style="display:inline-block;width:16px;height:16px;border:2.5px solid rgba(255,255,255,0.4);border-top-color:#fff;border-radius:50%;animation:spin 0.7s linear infinite;"></span> Chargement…';
    btn.disabled = true;
  } else {
    btn.innerHTML = btn.dataset.originalText || 'Envoyer';
    btn.disabled = false;
  }
}

/* ─────────────────────────────────────────────────
   INIT AU CHARGEMENT
───────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', function () {
  // Theme toggle button
  const themeBtn = document.getElementById('themeToggle');
  if (themeBtn) themeBtn.addEventListener('click', toggleTheme);

  // Formulaires
  initLoginForm();
  initRegisterForm();
  initCreateProductForm();
  initPasswordToggles();
  initImagePreview();

  // Boutons favori (page detail + cards)
  document.querySelectorAll('.fav-btn, .card-fav').forEach(btn => {
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      const isFav = this.classList.toggle('active');
      this.textContent = isFav ? '❤️' : '🤍';
      showToast(isFav ? 'Ajouté aux favoris !' : 'Retiré des favoris.', isFav ? 'success' : 'info');
    });
  });

  // Bouton WhatsApp (page detail)
  const waBtn = document.querySelector('.btn-whatsapp');
  if (waBtn) {
    waBtn.addEventListener('click', function () {
      showToast('Redirection vers WhatsApp…', 'info');
    });
  }

  // Filtre catégories (home)
  document.querySelectorAll('.filter-pill').forEach(pill => {
    pill.addEventListener('click', function () {
      document.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
      this.classList.add('active');
    });
  });
});
