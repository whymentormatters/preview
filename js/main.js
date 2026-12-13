/* ==========================================================================
   WHY MENTOR MATTERS? — Interactive Landing Page Controller
   Features: 3D Book Physics, Touch Swipe, Particle Canvas, Countdown, Modals
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initMobileDrawer();
  initParticleCanvas();
  initInteractive3DBook();
  initCountdownTimer();
  initNotificationForm();
  initExcerptModal();
  initMentorshipPathway();
  initCorporateEstimator();
  initSurveyDiagnostic();
  initInsightsPage();
});

/* --------------------------------------------------------------------------
   1. Interactive 3D Book with Mouse Drag & Mobile Touch Swipe
   -------------------------------------------------------------------------- */
function initInteractive3DBook() {
  const scene = document.getElementById('book3dScene');
  const book = document.getElementById('bookObject');
  const buttons = document.querySelectorAll('.book-control-btn');
  if (!scene || !book) return;

  let currentRotY = -25;
  let currentRotX = 8;
  let isDragging = false;
  let startX = 0;
  let startY = 0;
  let isAutoRotating = false;
  let autoRotateInterval = null;

  // Set preset view
  window.setBookView = function(view, btnElem) {
    if (isAutoRotating) stopAutoRotate();
    buttons.forEach(b => b.classList.remove('active'));
    if (btnElem) btnElem.classList.add('active');

    book.style.transition = 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
    if (view === 'front') {
      currentRotY = -22;
      currentRotX = 6;
    } else if (view === 'back') {
      currentRotY = 180;
      currentRotX = 0;
    } else if (view === 'spine') {
      currentRotY = -90;
      currentRotX = 0;
    }
    updateBookTransform();
  };

  window.toggleAutoRotate = function(btnElem) {
    if (isAutoRotating) {
      stopAutoRotate();
      if (btnElem) btnElem.classList.remove('active');
    } else {
      isAutoRotating = true;
      buttons.forEach(b => b.classList.remove('active'));
      if (btnElem) btnElem.classList.add('active');
      book.style.transition = 'transform 0.1s linear';
      autoRotateInterval = setInterval(() => {
        currentRotY = (currentRotY + 1.2) % 360;
        updateBookTransform();
      }, 25);
    }
  };

  function stopAutoRotate() {
    isAutoRotating = false;
    clearInterval(autoRotateInterval);
    book.style.transition = 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
  }

  function updateBookTransform() {
    book.style.transform = `rotateY(${currentRotY}deg) rotateX(${currentRotX}deg)`;
  }

  // Mouse Drag Events
  scene.addEventListener('mousedown', (e) => {
    isDragging = true;
    startX = e.clientX;
    startY = e.clientY;
    stopAutoRotate();
    book.style.transition = 'none';
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const deltaX = e.clientX - startX;
    const deltaY = e.clientY - startY;
    startX = e.clientX;
    startY = e.clientY;

    currentRotY += deltaX * 0.6;
    currentRotX -= deltaY * 0.4;
    // Bound X rotation to prevent flipping upside down
    currentRotX = Math.max(-30, Math.min(30, currentRotX));
    updateBookTransform();
  });

  window.addEventListener('mouseup', () => {
    if (isDragging) {
      isDragging = false;
      book.style.transition = 'transform 0.4s ease-out';
    }
  });

  // Mobile Touch Swipe Events (Smooth Mobile Interaction)
  scene.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) {
      isDragging = true;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      stopAutoRotate();
      book.style.transition = 'none';
    }
  }, { passive: true });

  scene.addEventListener('touchmove', (e) => {
    if (!isDragging || e.touches.length !== 1) return;
    const deltaX = e.touches[0].clientX - startX;
    const deltaY = e.touches[0].clientY - startY;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;

    currentRotY += deltaX * 0.8;
    currentRotX -= deltaY * 0.4;
    currentRotX = Math.max(-25, Math.min(25, currentRotX));
    updateBookTransform();
  }, { passive: true });

  scene.addEventListener('touchend', () => {
    if (isDragging) {
      isDragging = false;
      book.style.transition = 'transform 0.4s ease-out';
    }
  });

  // Tap on book toggles between Front and Back on mobile
  scene.addEventListener('click', () => {
    if (Math.abs(currentRotY - (-22)) < 15) {
      window.setBookView('back');
    } else {
      window.setBookView('front');
    }
  });
}

/* --------------------------------------------------------------------------
   2. Canvas Particle Node Network (Lightweight & 60fps)
   -------------------------------------------------------------------------- */
function initParticleCanvas() {
  const canvas = document.getElementById('particleCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let width, height;
  let particles = [];

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  const count = Math.min(Math.floor(window.innerWidth / 28), 45);
  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.6,
      vy: (Math.random() - 0.5) * 0.6,
      radius: Math.random() * 2 + 1,
      color: Math.random() > 0.4 ? '#D4AF37' : '#10B981'
    });
  }

  function render() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const dx = p.x - p2.x;
        const dy = p.y - p2.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 110) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = `rgba(212, 175, 55, ${0.18 - dist / 650})`;
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(render);
  }
  render();
}

/* --------------------------------------------------------------------------
   3. Coming Soon Countdown Timer
   -------------------------------------------------------------------------- */
function initCountdownTimer() {
  const daysElem = document.getElementById('cdDays');
  const hoursElem = document.getElementById('cdHours');
  const minsElem = document.getElementById('cdMins');
  const secsElem = document.getElementById('cdSecs');
  if (!daysElem || !hoursElem || !minsElem || !secsElem) return;

  // Fixed launch timestamp (10 days from Dec 4, 2026 -> Dec 14, 2026 8:00 PM IST)
  // Using a fixed ISO date ensures the timer genuinely counts down in real time across page reloads.
  const targetTimestamp = new Date('2026-12-14T20:00:00+05:30').getTime();
  let timerInterval = null;

  function update() {
    const now = Date.now();
    const diff = targetTimestamp - now;

    if (diff <= 0) {
      daysElem.innerText = '00';
      hoursElem.innerText = '00';
      minsElem.innerText = '00';
      secsElem.innerText = '00';
      if (timerInterval) clearInterval(timerInterval);
      return;
    }

    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const s = Math.floor((diff % (1000 * 60)) / 1000);

    daysElem.innerText = String(d).padStart(2, '0');
    hoursElem.innerText = String(h).padStart(2, '0');
    minsElem.innerText = String(m).padStart(2, '0');
    secsElem.innerText = String(s).padStart(2, '0');
  }

  update();
  timerInterval = setInterval(update, 1000);
}

/* --------------------------------------------------------------------------
   4. Email Notification Form with Toast
   -------------------------------------------------------------------------- */
function initNotificationForm() {
  const form = document.getElementById('notifyForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('notifyEmail');
    if (!input || !input.value) return;

    const email = input.value;
    try {
      localStorage.setItem('subscribed_email', email);
    } catch (err) {}

    // Elegant Toast Alert
    showToast(`✓ Thank you! We will notify ${email} the moment the full platform launches.`);
    input.value = '';
  });
}

function showToast(msg) {
  let toast = document.getElementById('liveToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'liveToast';
    toast.style.position = 'fixed';
    toast.style.bottom = '90px';
    toast.style.left = '50%';
    toast.style.transform = 'translateX(-50%)';
    toast.style.background = 'linear-gradient(135deg, #10B981 0%, #059669 100%)';
    toast.style.color = '#FFFFFF';
    toast.style.padding = '14px 24px';
    toast.style.borderRadius = '50px';
    toast.style.fontWeight = '700';
    toast.style.fontSize = '0.9rem';
    toast.style.boxShadow = '0 10px 30px rgba(0,0,0,0.5)';
    toast.style.zIndex = '3000';
    toast.style.transition = 'all 0.3s ease';
    toast.style.maxWidth = '90vw';
    toast.style.textAlign = 'center';
    document.body.appendChild(toast);
  }

  toast.innerText = msg;
  toast.style.display = 'block';
  toast.style.opacity = '1';

  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => { toast.style.display = 'none'; }, 300);
  }, 4000);
}

/* --------------------------------------------------------------------------
   5. Look Inside / Excerpt Modal
   -------------------------------------------------------------------------- */
function initExcerptModal() {
  const modal = document.getElementById('excerptModal');
  const openBtns = document.querySelectorAll('.open-excerpt-btn');
  const closeBtn = document.getElementById('closeExcerptModal');
  if (!modal) return;

  openBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      modal.style.display = 'flex';
      document.body.style.overflow = 'hidden';
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      modal.style.display = 'none';
      document.body.style.overflow = 'auto';
    });
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.style.display = 'none';
      document.body.style.overflow = 'auto';
    }
  });
}

/* --------------------------------------------------------------------------
   6. Author Hand-Signed Copy WhatsApp Order Handler
   -------------------------------------------------------------------------- */
window.handleSignedOrder = function(e) {
  if (e) e.preventDefault();
  const nameInput = document.getElementById('signedName');
  const addressInput = document.getElementById('signedAddress');
  const phoneInput = document.getElementById('signedPhone');
  const noteInput = document.getElementById('signedNote');

  const name = (nameInput?.value || '').trim();
  const address = (addressInput?.value || '').trim();
  const phone = (phoneInput?.value || '').trim();
  const note = (noteInput?.value || '').trim();

  let text = `Hello Dr. George V Antony,\n\nI would like to order the Author Hand-Signed Copy of *Why Mentor Matters* (₹999).\n\n*DELIVERY DETAILS:*\n• *Full Name:* ${name || '[Please Enter Name]'}\n• *Delivery Address:* ${address || '[Please Enter Full Address & Pincode]'}\n• *Phone Number:* ${phone || '[Please Enter Phone Number]'}`;
  if (note) {
    text += `\n• *Dedication Note:* ${note}`;
  }

  const url = `https://wa.me/919072004596?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank');
};

/* --------------------------------------------------------------------------
   7. Mobile Navigation Drawer
   -------------------------------------------------------------------------- */
function initMobileDrawer() {
  const openBtn = document.getElementById('mobileMenuOpenBtn');
  const closeBtn = document.getElementById('mobileMenuCloseBtn');
  const drawer = document.getElementById('mobileNavDrawer');
  if (!openBtn || !drawer) return;

  const openDrawer = () => {
    drawer.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  const closeDrawer = () => {
    drawer.classList.remove('open');
    document.body.style.overflow = 'auto';
  };

  openBtn.addEventListener('click', openDrawer);
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  drawer.addEventListener('click', (e) => {
    if (e.target === drawer) closeDrawer();
  });

  drawer.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeDrawer);
  });
}

/* --------------------------------------------------------------------------
   8. Signature Mentorship Advantage Pathway (Homepage)
   -------------------------------------------------------------------------- */
function initMentorshipPathway() {
  const nodes = document.querySelectorAll('.pathway-node');
  const titleEl = document.getElementById('pathwayInsightTitle');
  const textEl = document.getElementById('pathwayInsightText');
  if (!nodes.length || !titleEl || !textEl) return;

  nodes.forEach(node => {
    node.addEventListener('click', () => {
      nodes.forEach(n => n.classList.remove('active'));
      node.classList.add('active');
      titleEl.innerText = node.getAttribute('data-title') || '';
      textEl.innerText = node.getAttribute('data-desc') || '';
    });
  });
}

/* --------------------------------------------------------------------------
   9. Corporate Bulk Volume & Impact Estimator (corporate-csr.html)
   -------------------------------------------------------------------------- */
function initCorporateEstimator() {
  const slider = document.getElementById('copiesSlider');
  const copiesVal = document.getElementById('copiesVal');
  const impactVal = document.getElementById('impactVal');
  if (!slider || !copiesVal || !impactVal) return;

  const updateEstimator = () => {
    const copies = parseInt(slider.value, 10) || 1000;
    const leadersReached = copies * 3;
    copiesVal.innerText = `${copies.toLocaleString('en-IN')} Copies`;
    impactVal.innerText = `${leadersReached.toLocaleString('en-IN')} Potential Readers & Teams Reached`;
  };

  slider.addEventListener('input', updateEstimator);
  updateEstimator();
}

/* --------------------------------------------------------------------------
   10. India Mentorship Index Diagnostic (survey.html)
   -------------------------------------------------------------------------- */
function initSurveyDiagnostic() {
  const form = document.getElementById('mentorshipSurveyForm');
  const resultBox = document.getElementById('surveyResult');
  const scoreVal = document.getElementById('scoreVal');
  const scoreTitle = document.getElementById('scoreTitle');
  const scoreAdvice = document.getElementById('scoreAdvice');
  if (!form || !resultBox) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    let total = 0;
    ['q1', 'q2', 'q3', 'q4', 'q5'].forEach(key => {
      total += parseInt(data.get(key) || '0', 10);
    });

    let title = '';
    let advice = '';
    if (total >= 80) {
      title = 'Custodian-Ready Mentorship Ecosystem';
      advice = 'Your organization already practices structured advisory alignment. Why Mentor Matters? will help you formalize KPIs, mentor accountability, and institutional knowledge transfer.';
    } else if (total >= 50) {
      title = 'Emerging Advisory Foundation';
      advice = 'You value guidance, but critical decisions still rely on informal advice or internal trial-and-error. Chapter frameworks in Why Mentor Matters? can bridge this clarity gap.';
    } else {
      title = 'High-Risk Solitary Leadership Stage';
      advice = 'Building without seasoned external perspective exposes your enterprise to avoidable missteps. Start with Chapters 1–5 of Why Mentor Matters? to align with the right mentor.';
    }

    scoreVal.innerText = `${total}/100`;
    scoreTitle.innerText = title;
    scoreAdvice.innerText = advice;
    resultBox.style.display = 'block';
    resultBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
}

/* --------------------------------------------------------------------------
   11. Insights Filter & Article Modal Reader (insights.html)
   -------------------------------------------------------------------------- */
function initInsightsPage() {
  const tabs = document.querySelectorAll('.filter-tab');
  const cards = document.querySelectorAll('.article-card');
  const modal = document.getElementById('articleModal');
  const modalTag = document.getElementById('articleModalTag');
  const modalTitle = document.getElementById('articleModalTitle');
  const modalBody = document.getElementById('articleModalBody');
  const closeBtn = document.getElementById('closeArticleModal');

  if (tabs.length && cards.length) {
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const filter = tab.getAttribute('data-filter');

        cards.forEach(card => {
          const cat = card.getAttribute('data-category');
          card.style.display = (filter === 'all' || cat === filter) ? 'flex' : 'none';
        });
      });
    });
  }

  if (modal && modalTitle && modalBody) {
    document.querySelectorAll('.open-article-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        if (modalTag) modalTag.innerText = btn.getAttribute('data-tag') || 'INSIGHTS';
        modalTitle.innerText = btn.getAttribute('data-title') || '';
        modalBody.innerText = btn.getAttribute('data-body') || '';
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
      });
    });

    const closeModal = () => {
      modal.style.display = 'none';
      document.body.style.overflow = 'auto';
    };

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }
}

/* --------------------------------------------------------------------------
   12. Shared Institutional / Inquiry Form Handler (WhatsApp + Toast)
   -------------------------------------------------------------------------- */
window.handleInquiryForm = function(e, inquiryType) {
  if (e) e.preventDefault();
  const form = e.target;
  const fields = Array.from(form.querySelectorAll('input, select, textarea'));
  const summary = fields
    .map(el => {
      const label = el.closest('.form-group')?.querySelector('label')?.innerText || el.name || 'Detail';
      return `• *${label}:* ${el.value.trim()}`;
    })
    .filter(line => !line.endsWith(': '))
    .join('\n');

  showToast(`✓ ${inquiryType} details prepared! Opening WhatsApp to connect directly.`);
  const text = `Hello Dr. George V Antony Team,\n\n*${inquiryType.toUpperCase()}*\n${summary}`;
  window.open(`https://wa.me/919072004596?text=${encodeURIComponent(text)}`, '_blank');
  form.reset();
};

window.handleNewsletterSignup = function(e) {
  if (e) e.preventDefault();
  const form = e.target;
  const emailInput = form.querySelector('input[type="email"]');
  if (!emailInput || !emailInput.value) return;
  showToast(`✓ Subscribed ${emailInput.value.trim()} to Why Mentor Matters? updates!`);
  emailInput.value = '';
};
