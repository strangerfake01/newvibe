/* Equalise visible catalogue cards across every category on the current viewport. */
(() => {
  const catalog = document.querySelector('.fep-catalog');
  if (!catalog) return;
  const cards = [...catalog.querySelectorAll('.fep-catalog-grid > .fep-card')];
  const grid = catalog.querySelector('.fep-catalog-grid');
  if (!cards.length || !grid) return;
  let frame = 0, lastWidth = -1;
  function fit() {
    frame = 0;
    catalog.style.removeProperty('--fep-card-shared-height');
    const height = Math.ceil(Math.max(...cards.map(card => card.getBoundingClientRect().height)));
    if (height > 0) catalog.style.setProperty('--fep-card-shared-height', height + 'px');
  }
  function queue() { if (!frame) frame = requestAnimationFrame(fit); }
  if ('ResizeObserver' in window) {
    new ResizeObserver(([entry]) => {
      const current = entry.contentRect.width;
      if (current !== lastWidth) { lastWidth = current; queue(); }
    }).observe(grid);
  } else window.addEventListener('resize', queue, {passive:true});
  const actions = catalog.querySelectorAll('.fep-state');
  if ('MutationObserver' in window) {
    const prices = new MutationObserver(queue);
    actions.forEach(action => prices.observe(action, {childList:true, characterData:true, subtree:true}));
  }
  if (document.fonts) document.fonts.ready.then(queue);
  queue();
})();
