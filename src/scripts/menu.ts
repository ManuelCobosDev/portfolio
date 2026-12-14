export function initMenu() {
  const menus = document.querySelectorAll<HTMLDetailsElement>('[data-menu]');
  const desktop = window.matchMedia('(min-width: 64rem)');

  for (const details of menus) {
    const summary = details.querySelector('summary');

    details.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && details.open) {
        details.open = false;
        summary?.focus();
      }
    });

    details.addEventListener('click', (event) => {
      const link = event.target instanceof Element ? event.target.closest('a') : null;
      if (
        !link ||
        !(link instanceof HTMLAnchorElement) ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;

      details.open = false;
      if (link.pathname === location.pathname && link.hash) {
        const target = document.getElementById(link.hash.slice(1));
        if (target) {
          if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
          target.focus({ preventScroll: true });
        }
      }
    });

    desktop.addEventListener('change', ({ matches }) => {
      if (matches) details.open = false;
    });
  }
}
