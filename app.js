(() => {
  const layers = new Map([...document.querySelectorAll('.service-layer')].map(layer => [layer.id, layer]));
  let active = null;
  let returnFocus = null;
  const getLayer = () => layers.get(location.hash.slice(1));
  const syncLayer = () => {
    const next = getLayer();
    if (active === next) return;
    if (active) {
      active.close();
      active = null;
    }
    document.body.classList.toggle('layer-open', !!next);
    if (next) {
      active = next;
      next.showModal();
      next.querySelector('.layer-scroll').scrollTop = 0;
    } else if (returnFocus) {
      returnFocus.focus({ preventScroll: true });
      returnFocus = null;
    }
  };
  const closeLayer = () => {
    if (!active) return;
    if (history.state?.almerilexLayer) history.back();
    else {
      history.replaceState(null, '', '#servicios');
      syncLayer();
    }
  };
  document.querySelectorAll('[data-open]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      returnFocus = link;
      history.pushState({ almerilexLayer: true }, '', link.getAttribute('href'));
      syncLayer();
    });
  });
  layers.forEach(layer => {
    layer.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', event => {
      event.preventDefault(); closeLayer();
    }));
    layer.addEventListener('cancel', event => { event.preventDefault(); closeLayer(); });
    let outsideStart = false;
    const isOutside = event => {
      const rect = layer.getBoundingClientRect();
      return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
    };
    layer.addEventListener('pointerdown', event => { outsideStart = isOutside(event); });
    layer.addEventListener('click', event => { if (event.target === layer && outsideStart && isOutside(event)) closeLayer(); });
  });
  window.addEventListener('popstate', syncLayer);
  window.addEventListener('hashchange', syncLayer);
  syncLayer();
  const sectionLinks = [...document.querySelectorAll('.nav-dock a')];
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      sectionLinks.forEach(link => {
        const selected = link.hash === '#' + visible.target.id;
        link.classList.toggle('active', selected);
        if (selected) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }, { rootMargin: '-10% 0px -45% 0px', threshold: [0, .1, .5] });
    document.querySelectorAll('main section[id]').forEach(section => observer.observe(section));
  }
})();
