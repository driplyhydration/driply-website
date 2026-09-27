(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const menuToggle = document.querySelector('[data-menu-toggle]');
  const navPanel = document.querySelector('[data-nav-panel]');

  const closeMenu = () => {
    if (!menuToggle || !navPanel) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open menu');
    document.body.classList.remove('menu-open');
  };

  menuToggle?.addEventListener('click', () => {
    const opening = menuToggle.getAttribute('aria-expanded') !== 'true';
    menuToggle.setAttribute('aria-expanded', String(opening));
    menuToggle.setAttribute('aria-label', opening ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('menu-open', opening);
  });

  navPanel?.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
  window.addEventListener('resize', () => {
    if (window.innerWidth > 980) closeMenu();
  });

  document.querySelectorAll('[data-year]').forEach((node) => {
    node.textContent = new Date().getFullYear();
  });

  const revealItems = document.querySelectorAll('.reveal');
  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach((item) => revealObserver.observe(item));
  }

  const waterButtons = document.querySelectorAll('[data-water]');
  const demoTotal = document.querySelector('[data-demo-total]');
  const demoPercent = document.querySelector('[data-demo-percent]');
  const demoMessage = document.querySelector('[data-demo-message]');
  const progressRing = document.querySelector('[data-progress-ring]');
  const waterFill = document.querySelector('[data-water-fill]');
  const waterReset = document.querySelector('[data-water-reset]');
  const target = 2900;
  let consumed = 900;
  const messages = ['Tiny sip. Big progress.', 'Nice.', 'Your kidneys liked that.', 'Closer. Keep it gentle.', 'Very aquatic of you.'];

  const renderWater = (message = 'Ready when you are.') => {
    const percentage = Math.min(Math.round((consumed / target) * 100), 100);
    if (demoTotal) demoTotal.textContent = consumed >= 1000 ? `${(consumed / 1000).toFixed(2).replace(/0$/, '')} L` : `${consumed} ml`;
    if (demoPercent) demoPercent.textContent = `${percentage}%`;
    if (demoMessage) demoMessage.textContent = message;
    progressRing?.style.setProperty('--progress', `${percentage * 3.6}deg`);
    waterFill?.style.setProperty('--fill', `${percentage}%`);
  };

  waterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const amount = Number(button.dataset.water || 0);
      consumed = Math.min(consumed + amount, target);
      const message = consumed >= target ? 'Goal complete. Very aquatic of you.' : messages[Math.floor(Math.random() * (messages.length - 1))];
      renderWater(message);
      if (!reducedMotion) {
        button.classList.remove('just-tapped');
        requestAnimationFrame(() => button.classList.add('just-tapped'));
      }
    });
  });

  waterReset?.addEventListener('click', () => {
    consumed = 900;
    renderWater('Back to 900 ml. No water was harmed.');
  });
  renderWater();

  const activityButtons = document.querySelectorAll('[data-activity]');
  const activityTotal = document.querySelector('[data-activity-total]');
  const activityLines = document.querySelector('[data-activity-lines]');
  const activityMessage = document.querySelector('[data-activity-message]');
  const activityWater = document.querySelector('[data-activity-water]');
  const activityWaterLabel = document.querySelector('[data-activity-water-label]');
  const activeActivities = new Map();
  const baseGoal = 2900;

  const formatAmount = (amount) => amount >= 1000 ? `${(amount / 1000).toFixed(amount % 1000 ? 2 : 1).replace(/0$/, '')} L` : `${amount} ml`;
  const renderActivities = () => {
    const boost = [...activeActivities.values()].reduce((sum, item) => sum + item.boost, 0);
    const total = baseGoal + boost;
    if (activityTotal) activityTotal.textContent = formatAmount(total);
    if (activityWaterLabel) activityWaterLabel.textContent = formatAmount(total);
    if (activityWater) activityWater.style.setProperty('--activity-fill', `${Math.min(36 + boost / 45, 88)}%`);
    if (activityLines) {
      if (!activeActivities.size) {
        activityLines.innerHTML = '<span>No movement added</span><strong>+0 ml</strong>';
      } else {
        const labels = [...activeActivities.values()].map((item) => item.label).join(' + ');
        activityLines.innerHTML = `<span>${labels}</span><strong>+${formatAmount(boost)}</strong>`;
      }
    }
    if (activityMessage) activityMessage.textContent = activeActivities.size ? (activeActivities.size > 1 ? 'Movement mix. Your water goal is taking notes.' : 'More movement. More water.') : 'Pick what your day looks like.';
  };

  activityButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const id = button.dataset.activity;
      const selected = button.getAttribute('aria-pressed') === 'true';
      button.setAttribute('aria-pressed', String(!selected));
      if (selected) activeActivities.delete(id);
      else activeActivities.set(id, { label: button.textContent.trim().split('+')[0].trim(), boost: Number(button.dataset.boost) });
      renderActivities();
    });
  });
})();
