// Navbar scroll effect
const navbar = document.querySelector('.navbar');
if (navbar) {
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  });
}

// Hamburger menu
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
const mobileClose = document.getElementById('mobileClose');
if (hamburger && mobileMenu) {
  hamburger.addEventListener('click', () => mobileMenu.classList.add('open'));
  mobileClose?.addEventListener('click', () => mobileMenu.classList.remove('open'));
  mobileMenu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => mobileMenu.classList.remove('open'));
  });
}

// Set active nav link
document.querySelectorAll('.nav-links a, .mobile-menu a').forEach(link => {
  if (link.href === window.location.href) link.classList.add('active');
});

// Scroll reveal animation
const revealEls = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('visible'), i * 80);
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });
revealEls.forEach(el => revealObserver.observe(el));

// Pricing toggle
const pricingToggle = document.getElementById('pricingToggle');
if (pricingToggle) {
  const prices = {
    basic:    { monthly: 9,   yearly: 7   },
    standard: { monthly: 29,  yearly: 23  },
    premium:  { monthly: 79,  yearly: 63  },
    elite:    { monthly: 149, yearly: 119 }
  };
  let isYearly = false;

  pricingToggle.addEventListener('click', () => {
    isYearly = !isYearly;
    pricingToggle.classList.toggle('active', isYearly);
    document.querySelectorAll('[data-plan]').forEach(el => {
      const plan = el.dataset.plan;
      const period = isYearly ? 'yearly' : 'monthly';
      if (prices[plan]) el.textContent = prices[plan][period];
    });
    document.querySelectorAll('.price-period').forEach(el => {
      el.textContent = isYearly ? '/mo billed annually' : '/month';
    });
  });
}

// FAQ accordion
document.querySelectorAll('.faq-question').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = btn.closest('.faq-item');
    const wasOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
    if (!wasOpen) item.classList.add('open');
  });
});

// Toast notification
function showToast(msg, type = 'success') {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.querySelector('.toast-msg').textContent = msg;
  toast.querySelector('.toast-icon').textContent = type === 'success' ? '✨' : '⚠️';
  toast.classList.add('show', type);
  setTimeout(() => toast.classList.remove('show', type), 4000);
}

// Contact form
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', e => {
    e.preventDefault();
    showToast('Message sent! We\'ll contact you within 24 hours.');
    contactForm.reset();
  });
}

// Newsletter
const newsletterForm = document.getElementById('newsletterForm');
if (newsletterForm) {
  newsletterForm.addEventListener('submit', e => {
    e.preventDefault();
    showToast('You\'re in! Welcome to the inner circle. 🥂');
    newsletterForm.reset();
  });
}

// Auth system (localStorage based)
const AUTH_KEY = 'nexus_user';

function getUser() {
  const u = localStorage.getItem(AUTH_KEY);
  return u ? JSON.parse(u) : null;
}

function saveUser(user) {
  localStorage.setItem(AUTH_KEY, JSON.stringify(user));
}

function logout() {
  localStorage.removeItem(AUTH_KEY);
  window.location.href = 'login.html';
}

// Auth page logic
const loginForm  = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const authTabs   = document.querySelectorAll('.auth-tab');

if (authTabs.length) {
  authTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      authTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
      document.getElementById(tab.dataset.target)?.classList.add('active');
    });
  });
}

if (loginForm) {
  loginForm.addEventListener('submit', e => {
    e.preventDefault();
    const email = loginForm.querySelector('[name=email]').value;
    const pwd   = loginForm.querySelector('[name=password]').value;
    const users = JSON.parse(localStorage.getItem('nexus_users') || '[]');
    const user  = users.find(u => u.email === email && u.password === pwd);
    if (user) {
      saveUser(user);
      showToast('Welcome back, ' + user.name + '! ✨');
      setTimeout(() => window.location.href = 'dashboard.html', 1200);
    } else {
      showToast('Invalid credentials. Please try again.', 'error');
    }
  });
}

if (signupForm) {
  signupForm.addEventListener('submit', e => {
    e.preventDefault();
    const name  = signupForm.querySelector('[name=name]').value;
    const email = signupForm.querySelector('[name=email]').value;
    const pwd   = signupForm.querySelector('[name=password]').value;
    const plan  = signupForm.querySelector('[name=plan]')?.value || 'basic';
    const users = JSON.parse(localStorage.getItem('nexus_users') || '[]');
    if (users.find(u => u.email === email)) {
      showToast('Account already exists. Please log in.', 'error');
      return;
    }
    const user = { name, email, password: pwd, plan, joined: new Date().toISOString() };
    users.push(user);
    localStorage.setItem('nexus_users', JSON.stringify(users));
    saveUser(user);
    showToast('Account created! Welcome to Nexus, ' + name + '! 🎉');
    setTimeout(() => window.location.href = 'dashboard.html', 1200);
  });
}

// Dashboard logic
if (window.location.pathname.includes('dashboard')) {
  const user = getUser();
  if (!user) { window.location.href = 'login.html'; }
  else {
    // Populate user info
    document.querySelectorAll('.dash-user-name').forEach(el => el.textContent = user.name);
    document.querySelectorAll('.dash-user-email').forEach(el => el.textContent = user.email);
    document.querySelectorAll('.dash-user-plan').forEach(el => {
      el.textContent = user.plan.charAt(0).toUpperCase() + user.plan.slice(1);
    });
    document.querySelectorAll('.dash-joined').forEach(el => {
      el.textContent = new Date(user.joined).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    });

    // Sidebar navigation
    document.querySelectorAll('.sidebar-item').forEach(item => {
      item.addEventListener('click', () => {
        document.querySelectorAll('.sidebar-item').forEach(i => i.classList.remove('active'));
        item.classList.add('active');
        const panel = item.dataset.panel;
        document.querySelectorAll('.dash-panel').forEach(p => p.classList.remove('active'));
        document.getElementById(panel)?.classList.add('active');
      });
    });

    // Logout
    document.getElementById('logoutBtn')?.addEventListener('click', logout);

    // Plan upgrade form
    const upgradeForm = document.getElementById('upgradeForm');
    if (upgradeForm) {
      // Also pre-select current plan
      const select = upgradeForm.querySelector('[name=newPlan]');
      if (select) select.value = user.plan;
      upgradeForm.addEventListener('submit', e => {
        e.preventDefault();
        const newPlan = upgradeForm.querySelector('[name=newPlan]').value;
        const users   = JSON.parse(localStorage.getItem('nexus_users') || '[]');
        const idx     = users.findIndex(u => u.email === user.email);
        if (idx > -1) {
          users[idx].plan = newPlan;
          localStorage.setItem('nexus_users', JSON.stringify(users));
        }
        user.plan = newPlan;
        saveUser(user);
        document.querySelectorAll('.dash-user-plan').forEach(el => {
          el.textContent = newPlan.charAt(0).toUpperCase() + newPlan.slice(1);
        });
        showToast('Plan updated to ' + newPlan.charAt(0).toUpperCase() + newPlan.slice(1) + '! 🥂');
      });
    }
  }
}
