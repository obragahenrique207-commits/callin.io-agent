(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const rise = (node, delay = 0) => {
    if (reduced.matches || !node.animate) return;
    node.animate([{ opacity: 0, transform: 'translateY(14px)' },
      { opacity: 1, transform: 'translateY(0)' }],
      { duration: 460, delay, easing: 'cubic-bezier(.2,.75,.25,1)', fill: 'backwards' });
  };
  function titles() {
    if (reduced.matches) return;
    document.querySelectorAll('h1, #hero-heading').forEach(title => {
      const words = title.textContent.trim().split(/ +/);
      title.replaceChildren();
      words.forEach((word, i) => {
        const span = document.createElement('span');
        span.className = 'word';
        span.textContent = word;
        if (i) title.append(' ');
        title.append(span);
        rise(span, 48 * i);
      });
    });
  }
  titles();
  document.querySelector('#lang-switch')?.addEventListener('click', titles);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        if (entry.target.matches('.home-grid, .cards')) {
          Array.from(entry.target.children).forEach((node, i) => rise(node, i * 55));
        } else rise(entry.target);
      }
    });
    document.querySelectorAll('.access, .home-grid, .panel, .cards').forEach(node => observer.observe(node));
  }
  const art = document.querySelector('.hero-art');
  if (!art) return;
  const waves = document.createElementNS(art.namespaceURI, 'g');
  waves.setAttribute('class', 'waves');
  for (let i = 0; i < 22; i++) {
    const line = document.createElementNS(art.namespaceURI, 'path');
    const y = 155;
    line.setAttribute('d', 'M0 ' + y + ' C90 ' + (240-i*8) + ' 110 ' + (i*10) + ' 210 155 S330 ' + (310-i*11) + ' 420 ' + y);
    line.setAttribute('stroke', i < 11 ? '#59e8ff' : '#438bff');
    waves.append(line);
  }
  art.querySelector('path').remove();
  art.insertBefore(waves, art.querySelector('circle:nth-child(3)'));
  const fine = matchMedia('(hover:hover) and (pointer:fine)');
  const hero = art.closest('.hero');
  hero.addEventListener('pointermove', e => {
    if (reduced.matches || !fine.matches) return;
    const rect = hero.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - .5;
    const y = (e.clientY - rect.top) / rect.height - .5;
    art.style.transform = 'translate(' + x * 15 + 'px,' + y * 12 + 'px)';
  });
  hero.addEventListener('pointerleave', () => art.style.removeProperty('transform'));
})();
