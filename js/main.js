// ─── Navbar scroll state ─────────────────────────────────────
const navbar = document.querySelector('.navbar');
if (navbar) {
  const onScroll = () => navbar.classList.toggle('scrolled', window.scrollY > 10);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

// ─── Mobile menu toggle ──────────────────────────────────────
const navToggle = document.querySelector('.nav-toggle');
const mobileMenu = document.querySelector('.mobile-menu');
if (navToggle && mobileMenu) {
  navToggle.addEventListener('click', () => {
    const open = mobileMenu.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  mobileMenu.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => mobileMenu.classList.remove('open'));
  });
}

// ─── Nav dropdown (touch fallback — hover handles desktop) ──
document.querySelectorAll('.nav-item').forEach((item) => {
  const trigger = item.querySelector('.nav-link-btn');
  if (!trigger) return;
  trigger.addEventListener('click', (e) => {
    e.preventDefault();
    document.querySelectorAll('.nav-item.dropdown-open').forEach((other) => {
      if (other !== item) other.classList.remove('dropdown-open');
    });
    item.classList.toggle('dropdown-open');
  });
});
document.addEventListener('click', (e) => {
  if (!e.target.closest('.nav-item')) {
    document.querySelectorAll('.nav-item.dropdown-open').forEach((i) => i.classList.remove('dropdown-open'));
  }
});

// ─── Scroll reveal ───────────────────────────────────────────
const revealEls = document.querySelectorAll('.reveal');
if (revealEls.length) {
  const observer = new IntersectionObserver(
    (entries) => entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add('visible')),
    { threshold: 0.1 }
  );
  revealEls.forEach((el) => observer.observe(el));
}

// ─── Contact form ────────────────────────────────────────────
const contactForm = document.getElementById('contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const statusEl = document.getElementById('form-status');
    const btn = contactForm.querySelector('button[type="submit"]');
    const originalText = btn.textContent;

    const payload = {
      name: contactForm.name.value.trim(),
      email: contactForm.email.value.trim(),
      company: contactForm.company.value.trim(),
      serviceInterest: contactForm.serviceInterest.value,
      message: contactForm.message.value.trim(),
    };

    btn.disabled = true;
    btn.textContent = 'Sending...';
    statusEl.textContent = '';
    statusEl.className = 'form-status';

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again.');

      statusEl.textContent = data.message || "Message sent — we'll be in touch within 24 hours.";
      statusEl.className = 'form-status success';
      contactForm.reset();
    } catch (err) {
      statusEl.textContent = err.message;
      statusEl.className = 'form-status error';
    } finally {
      btn.disabled = false;
      btn.textContent = originalText;
    }
  });
}
