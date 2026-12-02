(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const bar = document.querySelector('.reading-progress span');
  const sections = document.querySelectorAll('#riscos, #servicos, #feira, #explore-fairs, #como, #contato, #services, #how, #about, #faq, #contact, .audit-section');
  if ('IntersectionObserver' in window && !reduced.matches) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-arriving'); observer.unobserve(entry.target); }
    }), {threshold: .08});
    sections.forEach(section => observer.observe(section));
  }
  let pending = false;
  function update() {
    const remaining = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = `scaleX(${remaining > 0 ? window.scrollY / remaining : 0})`;
    if (!reduced.matches) {
      const tower = document.querySelector('.fair-tower');
      if (tower) {
        const rect = tower.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < window.innerHeight) {
          const shift = Math.max(-18, Math.min(18, (window.innerHeight / 2 - (rect.top + rect.height / 2)) * .045));
          tower.style.setProperty('--tower-shift', `${shift}px`);
        }
      }
    }
    pending = false;
  }
  window.addEventListener('scroll', () => { if (!pending) { pending = true; requestAnimationFrame(update); } }, {passive:true});
  update();
})();
