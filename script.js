(() => {
  const html = document.documentElement;
  const header = document.getElementById('header');
  const themeToggle = document.getElementById('theme-toggle');
  const menuToggle = document.getElementById('menu-toggle');
  const navLinks = document.getElementById('nav-links');
  const navItems = Array.from(document.querySelectorAll('.nav-link'));
  const toastEl = document.getElementById('toast');

  // Set current year in footer
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Hero profile photo fallback if profile.jpg is missing
  const heroPhoto = document.getElementById('hero-photo');
  const heroPhotoFallback = document.getElementById('hero-photo-fallback');
  const LOCAL_PHOTO_FALLBACK = 'file:///C:/Users/Prakash/.gemini/antigravity/brain/89f69f0c-9fcb-4f38-a814-27c798923784/.user_uploaded/media_1798539968491_39f8e459.jpg';
  let triedLocalFallback = false;

  function showPhotoFallback() {
    if (heroPhoto) heroPhoto.style.display = 'none';
    if (heroPhotoFallback) heroPhotoFallback.hidden = false;
  }

  function handlePhotoError() {
    if (heroPhoto && !triedLocalFallback && window.location.protocol === 'file:') {
      triedLocalFallback = true;
      heroPhoto.src = LOCAL_PHOTO_FALLBACK;
      return;
    }
    showPhotoFallback();
  }

  if (heroPhoto) {
    heroPhoto.addEventListener('error', handlePhotoError);
    if (heroPhoto.complete && heroPhoto.naturalWidth === 0) {
      handlePhotoError();
    }
  }

  // Toast helper
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2400);
  }

  // Theme management (persisted in localStorage)
  const storedTheme = localStorage.getItem('portfolio-theme');
  if (storedTheme === 'light' || storedTheme === 'dark') {
    html.setAttribute('data-theme', storedTheme);
  }

  themeToggle?.addEventListener('click', () => {
    const next = html.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    html.setAttribute('data-theme', next);
    localStorage.setItem('portfolio-theme', next);
  });

  // Mobile menu toggle
  function setMenuOpen(open) {
    navLinks?.classList.toggle('open', open);
    menuToggle?.setAttribute('aria-expanded', String(open));
  }

  menuToggle?.addEventListener('click', () => {
    const isOpen = navLinks?.classList.contains('open');
    setMenuOpen(!isOpen);
  });

  navItems.forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  document.addEventListener('click', (event) => {
    if (!navLinks?.classList.contains('open')) return;
    if (!navLinks.contains(event.target) && !menuToggle?.contains(event.target)) {
      setMenuOpen(false);
    }
  });

  // Header border on scroll + active nav link scroll-spy
  const sections = navItems
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  function updateOnScroll() {
    header?.classList.toggle('scrolled', window.scrollY > 12);

    const scrollPos = window.scrollY + 120;
    let activeId = '';
    for (const sec of sections) {
      if (sec.offsetTop <= scrollPos) {
        activeId = sec.id;
      }
    }

    navItems.forEach((link) => {
      const target = link.getAttribute('href')?.slice(1);
      link.classList.toggle('active', target === activeId);
    });
  }

  window.addEventListener('scroll', updateOnScroll, { passive: true });
  updateOnScroll();

  // Scroll reveal animations
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  // Project filter tabs
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
  const projectCards = Array.from(document.querySelectorAll('.project-card'));

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });

      projectCards.forEach((card) => {
        const matches = filter === 'all' || card.dataset.category === filter;
        card.hidden = !matches;
        if (matches) {
          card.classList.add('visible');
        }
      });
    });
  });

  // Project detail modal data (extracted strictly from resume)
  const PROJECTS = {
    webshield: {
      category: 'Cybersecurity · Threat Detection',
      title: 'WebShield',
      subtitle: 'Automated URL Behavior Analysis & Threat Detection System',
      bullets: [
        'Built an automated system to analyze URL behavior and detect malicious websites within an isolated sandbox environment.',
        'Implemented detection logic to identify phishing, malware, ransomware, and suspicious web activity.'
      ],
      tags: ['Python', 'Flask', 'Selenium', 'Requests', 'Scapy', 'VirusTotal API', 'MySQL', 'Kali Linux']
    },
    'vuln-scanner': {
      category: 'Cybersecurity · Personal Project',
      title: 'Web Vulnerability Scanner',
      subtitle: 'Automated Web Application Security Scanner',
      bullets: [
        'Developed a Python-based automated scanner to detect XSS, SQL Injection, CSRF, SSRF, and CORS misconfigurations.',
        'Applied systematic testing and validation using Burp Suite and Nmap to ensure accurate, reliable results.'
      ],
      tags: ['Python', 'XSS', 'SQL Injection', 'CSRF', 'SSRF', 'CORS', 'Burp Suite', 'Nmap']
    },
    'customer-grouping': {
      category: 'Big Data · Machine Learning',
      title: 'Customer Grouping',
      subtitle: 'Behavior-Based Segmentation Using Apache Spark (Big Data)',
      bullets: [
        'Implemented customer segmentation on large datasets using distributed computing with Apache Spark.',
        'Applied clustering techniques to generate insights for targeted marketing.'
      ],
      tags: ['Apache Spark', 'Distributed Computing', 'Clustering', 'Big Data']
    },
    'smart-agriculture': {
      category: 'IoT · Data Analysis',
      title: 'Smart Agriculture',
      subtitle: 'Crop Monitoring System',
      bullets: [
        'Built a smart agriculture solution using sensor data analysis to improve irrigation decisions.',
        'Focused on efficient resource utilization and productivity.'
      ],
      tags: ['Sensor Data Analysis', 'Irrigation Decisions', 'Resource Optimization', 'IoT']
    }
  };

  const modal = document.getElementById('project-modal');
  const modalClose = document.getElementById('modal-close');
  const modalCategory = document.getElementById('modal-category');
  const modalTitle = document.getElementById('modal-title');
  const modalSubtitle = document.getElementById('modal-subtitle');
  const modalBullets = document.getElementById('modal-bullets');
  const modalTags = document.getElementById('modal-tags');
  let lastFocusedEl = null;

  function openProjectModal(projectId) {
    const data = PROJECTS[projectId];
    if (!data || !modal) return;

    lastFocusedEl = document.activeElement;
    modalCategory.textContent = data.category;
    modalTitle.textContent = data.title;
    modalSubtitle.textContent = data.subtitle;

    modalBullets.innerHTML = '';
    data.bullets.forEach((text) => {
      const li = document.createElement('li');
      li.textContent = text;
      modalBullets.appendChild(li);
    });

    modalTags.innerHTML = '';
    data.tags.forEach((tag) => {
      const span = document.createElement('span');
      span.className = 'tag tag-accent';
      span.textContent = tag;
      modalTags.appendChild(span);
    });

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    modalClose?.focus();
  }

  function closeProjectModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    lastFocusedEl?.focus();
  }

  projectCards.forEach((card) => {
    card.addEventListener('click', () => openProjectModal(card.dataset.projectId));
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openProjectModal(card.dataset.projectId);
      }
    });
  });

  modalClose?.addEventListener('click', closeProjectModal);
  modal?.addEventListener('click', (event) => {
    if (event.target === modal) closeProjectModal();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeProjectModal();
      setMenuOpen(false);
    }
  });

  // Copy-to-clipboard buttons
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy;
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        showToast(`Copied: ${value}`);
      } catch {
        // Fallback for file:// or older browsers
        const temp = document.createElement('textarea');
        temp.value = value;
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
        showToast(`Copied: ${value}`);
      }
    });
  });

  // Contact form -> opens pre-filled mailto link
  const contactForm = document.getElementById('contact-form');
  contactForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = document.getElementById('sender-name').value.trim();
    const email = document.getElementById('sender-email').value.trim();
    const message = document.getElementById('sender-message').value.trim();

    if (!name || !email || !message) return;

    const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
    const body = encodeURIComponent(`${message}\n\n—\n${name}\n${email}`);
    window.location.href = `mailto:lavadyaprakash2@gmail.com?subject=${subject}&body=${body}`;
    showToast('Opening your email client…');
  });
})();
