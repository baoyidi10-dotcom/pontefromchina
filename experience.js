(() => {
  'use strict';
  const filters = document.querySelectorAll('.filter');
  filters.forEach(button => button.addEventListener('click', () => {
    filters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    document.querySelectorAll('.product-card').forEach(card => {card.hidden = button.dataset.filter !== 'all' && card.dataset.group !== button.dataset.filter;});
  }));
  document.querySelectorAll('[data-enquiry-product], [data-enquiry-event]').forEach(button => button.addEventListener('click', () => {
    document.dispatchEvent(new CustomEvent('ponte:enquiry', {detail:{product:button.dataset.enquiryProduct, eventName:button.dataset.enquiryEvent}}));
  }));
  document.querySelectorAll('.mobile-explore a').forEach(link => link.addEventListener('click', () => link.closest('details').open = false));
  const mobile = document.querySelector('.mobile-explore');
  document.addEventListener('keydown', e => {if(e.key === 'Escape' && mobile && mobile.open){mobile.open=false;mobile.querySelector('summary').focus();}});
  document.querySelectorAll('.journey-section .grid4 .cell, .journey-section .grid3 .cell').forEach((cell, index) => {
    const heading=cell.querySelector('h3'), description=cell.querySelector('p'); if(!heading || !description) return;
    const toggle=document.createElement('button'); toggle.type='button'; toggle.className='journey-toggle'; toggle.textContent=heading.textContent; toggle.setAttribute('aria-expanded',String(index===0));
    description.id='journey-detail-'+index; toggle.setAttribute('aria-controls',description.id); description.hidden=index!==0;
    heading.replaceWith(toggle); toggle.addEventListener('click',()=>{const opened=toggle.getAttribute('aria-expanded')==='true';toggle.setAttribute('aria-expanded',String(!opened));description.hidden=opened;});
  });
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const targets=document.querySelectorAll('.explore-intro, .fair-heading, .fair-card');
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}}),{threshold:0.08});
    targets.forEach(el=>{el.classList.add('experience-reveal');observer.observe(el);});
  }
})();
