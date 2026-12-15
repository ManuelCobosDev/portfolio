export function initActiveSection() {
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-nav-link]'));
  const sections = new Map<HTMLElement, HTMLAnchorElement[]>();
  for (const link of links) {
    if (link.pathname !== location.pathname || !link.hash) continue;
    const target = document.getElementById(link.hash.slice(1));
    if (!target) continue;
    sections.set(target, [...(sections.get(target) ?? []), link]);
  }
  if (!sections.size) return;

  const ordered = [...sections.keys()].sort((a, b) =>
    a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
  );
  const header = document.querySelector('header');
  let current: HTMLElement | undefined;
  let scheduled = false;
  const update = () => {
    scheduled = false;
    const activationLine = Math.max((header?.getBoundingClientRect().height ?? 0) + 32, window.innerHeight * 0.35);
    let next: HTMLElement | undefined;
    for (const section of ordered) {
      if (section.getBoundingClientRect().top <= activationLine) next = section;
      else break;
    }
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    if (window.scrollY === 0) next = undefined;
    else if (atBottom) next = ordered.at(-1);
    if (next === current) return;
    for (const section of [current, next]) {
      if (!section) continue;
      for (const link of sections.get(section) ?? []) {
        const active = section === next;
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
        link.classList.toggle('is-current', active);
      }
    }
    current = next;
  };
  const schedule = () => {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(update);
    }
  };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  window.addEventListener('hashchange', schedule);
  window.addEventListener('load', schedule);
  update();
}
