const loader = document.getElementById('loader');
const progressBar = document.getElementById('progressBar');
const scrollTopButton = document.getElementById('scrollTop');
const navLinks = document.querySelectorAll('.nav__links a');
const sections = [...document.querySelectorAll('main section[id]')];
const revealElems = document.querySelectorAll('.reveal');
const counters = document.querySelectorAll('.counter');
const bars = document.querySelectorAll('.bar__fill');
const filters = document.querySelectorAll('.filter');
const projects = document.querySelectorAll('.project');
const magneticElems = document.querySelectorAll('.magnetic');
const contactForm = document.getElementById('contactForm');
const hero = document.querySelector('.hero');
const canvas = document.getElementById('particle-canvas');
const ctx = canvas.getContext('2d');

window.addEventListener('load', () => {
  loader.classList.add('is-hidden');
  setTimeout(() => loader.remove(), 650);
});

function updateScrollProgress() {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = docHeight > 0 ? scrollTop / docHeight : 0;
  progressBar.style.transform = `scaleX(${progress})`;
  scrollTopButton.classList.toggle('visible', scrollTop > 520);
}

window.addEventListener('scroll', updateScrollProgress, { passive: true });
window.addEventListener('scroll', setActiveSection, { passive: true });
window.addEventListener('resize', resizeCanvas);

function setActiveSection() {
  const offset = 160;
  let current = sections[0]?.id;
  sections.forEach((section) => {
    const top = section.offsetTop - offset;
    if (window.scrollY >= top) current = section.id;
  });
  navLinks.forEach((link) => {
    const isActive = link.getAttribute('href') === `#${current}`;
    link.classList.toggle('active', isActive);
  });
}

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        if (entry.target.classList.contains('bar__fill')) {
          entry.target.style.width = entry.target.dataset.width + '%';
        }
        if (entry.target.classList.contains('counter')) {
          animateCounter(entry.target);
        }
      }
    });
  },
  { threshold: 0.25 }
);

revealElems.forEach((elem) => observer.observe(elem));
bars.forEach((bar) => observer.observe(bar));
counters.forEach((counter) => observer.observe(counter));

function animateCounter(counter) {
  const target = Number(counter.dataset.target || 0);
  const duration = 1200;
  const startTime = performance.now();
  function tick(now) {
    const progress = Math.min(1, (now - startTime) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = Math.round(target * eased);
    counter.textContent = value.toString();
    if (progress < 1) requestAnimationFrame(tick);
    else counter.textContent = target.toString();
  }
  requestAnimationFrame(tick);
}

filters.forEach((filter) => {
  filter.addEventListener('click', () => {
    filters.forEach((btn) => btn.classList.remove('is-active'));
    filter.classList.add('is-active');
    const selected = filter.dataset.filter;
    projects.forEach((project) => {
      const show = selected === 'all' || project.dataset.category === selected;
      project.classList.toggle('is-hidden', !show);
    });
  });
});

magneticElems.forEach((elem) => {
  elem.addEventListener('mousemove', (event) => {
    const rect = elem.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const offsetX = (x / rect.width - 0.5) * 10;
    const offsetY = (y / rect.height - 0.5) * 8;
    elem.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(1.03)`;
  });

  elem.addEventListener('mouseleave', () => {
    elem.style.transform = '';
  });

  elem.addEventListener('click', (event) => {
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    const rect = elem.getBoundingClientRect();
    ripple.style.left = `${event.clientX - rect.left}px`;
    ripple.style.top = `${event.clientY - rect.top}px`;
    elem.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  });
});

contactForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  const status = contactForm.querySelector('.form__status');
  const name = contactForm.name.value.trim();
  const email = contactForm.email.value.trim();
  const message = contactForm.message.value.trim();
  if (!name || !email || !message) {
    status.textContent = 'Please fill in every field before sending.';
    return;
  }
  status.textContent = 'Message sent — thank you for reaching out.';
  contactForm.reset();
});

scrollTopButton.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

function resizeCanvas() {
  canvas.width = window.innerWidth * devicePixelRatio;
  canvas.height = window.innerHeight * devicePixelRatio;
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
}

function initParticles() {
  resizeCanvas();
  const particles = Array.from({ length: 80 }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    vx: (Math.random() - 0.5) * 0.35,
    vy: (Math.random() - 0.5) * 0.35,
    radius: Math.random() * 1.8 + 0.6,
  }));

  let mouse = { x: 0, y: 0 };
  window.addEventListener('mousemove', (event) => {
    mouse.x = event.clientX;
    mouse.y = event.clientY;
    hero.style.setProperty('--mx', `${event.clientX}px`);
    hero.style.setProperty('--my', `${event.clientY}px`);
  });

  function animate() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    particles.forEach((particle) => {
      particle.x += particle.vx;
      particle.y += particle.vy;
      if (particle.x < 0 || particle.x > window.innerWidth) particle.vx *= -1;
      if (particle.y < 0 || particle.y > window.innerHeight) particle.vy *= -1;
      const dx = mouse.x - particle.x;
      const dy = mouse.y - particle.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 120) {
        ctx.strokeStyle = `rgba(66, 212, 255, ${0.15 - dist / 800})`;
        ctx.beginPath();
        ctx.moveTo(particle.x, particle.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(244,247,255,0.7)';
      ctx.fill();
    });
    requestAnimationFrame(animate);
  }

  animate();
}

initParticles();
setActiveSection();
updateScrollProgress();
