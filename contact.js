/* Local contact disclosure. No external service is contacted until a link is followed. */
(() => {
  'use strict';
  const widget = document.querySelector('.fep-contact');
  if (!widget) return;
  const trigger = widget.querySelector('summary');
  const panel = widget.querySelector('.fep-contact-panel');
  const setOpen = () => trigger.setAttribute('aria-expanded', String(widget.open));
  function close(restoreFocus) {
    if (!widget.open) return;
    widget.open = false;
    setOpen();
    if (restoreFocus) trigger.focus({preventScroll:true});
  }
  widget.addEventListener('toggle', () => {
    setOpen();
    if (widget.open && !widget.contains(document.activeElement)) trigger.focus({preventScroll:true});
  });
  panel.querySelector('button').addEventListener('click', () => close(true));
  document.addEventListener('pointerdown', event => {
    if (!widget.contains(event.target)) close(false);
  });
  document.addEventListener('focusin', event => {
    if (!widget.contains(event.target)) close(false);
  });
  document.addEventListener('keydown', event => {
    // WebKit can skip fixed, expanded details controls in the default tab order.
    if (event.key === 'Tab' && widget.open && widget.contains(event.target) &&
        !event.altKey && !event.ctrlKey && !event.metaKey) {
      const stops = [trigger, ...panel.querySelectorAll('button,a[href]')];
      const next = stops[stops.indexOf(event.target) + (event.shiftKey ? -1 : 1)];
      if (next && stops.includes(event.target)) {
        event.preventDefault();
        next.focus({preventScroll:true});
        return;
      }
    }
    if (event.key === 'Escape' && widget.open) {
      event.preventDefault();
      close(true);
    }
  });
})();
