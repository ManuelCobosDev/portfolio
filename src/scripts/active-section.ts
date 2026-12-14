export function initActiveSection() {
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-nav-link]'));
  const bySection = new Map<HTMLElement, HTMLAnchorElement[]>();

  for (const link of links) {
    if (link.pathname !== location.pathname || !link.hash) continue;
    const target = document.getElementById(link.hash.slice(1));
    if (!target) continue;
    const group = bySection.get(target) ?? [];
    group.push(link);
    bySection.set(target, group);
  }
  if (!bySection.size) return;

  const setCurrent = (current?: HTMLElement) => {
    for (const [section, group] of bySection) {
      for (const link of group) {
        const active = section === current;
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
        link.classList.toggle('is-current', active);
      }
    }
  };

  const visible = new Set<Element>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      setCurrent([...bySection.keys()].find((section) => visible.has(section)));
    },
    { rootMargin: '-35% 0px -60% 0px', threshold: 0 },
  );

  for (const section of bySection.keys()) observer.observe(section);
}
