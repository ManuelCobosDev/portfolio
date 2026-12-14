const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');

/** Tema efectivo: un `data-theme` explícito manda; si no hay elección del usuario,
 *  se usa la preferencia del sistema. Debe coincidir con la cascada de tokens en
 *  global.css (`:root[data-theme='dark']` + `prefers-color-scheme`). */
const currentTheme = (): 'light' | 'dark' => {
  const attr = document.documentElement.dataset.theme;
  if (attr === 'dark') return 'dark';
  if (attr === 'light') return 'light';
  return systemTheme.matches ? 'dark' : 'light';
};

const syncLabel = (btn: HTMLButtonElement) => {
  btn.setAttribute(
    'aria-label',
    currentTheme() === 'dark' ? (btn.dataset.labelDark ?? '') : (btn.dataset.labelLight ?? ''),
  );
};

export function initTheme() {
  const buttons = document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]');
  const browserColors = document.querySelectorAll<HTMLMetaElement>('[data-theme-color]');
  const darkSources = document.querySelectorAll<HTMLSourceElement>('[data-project-dark]');
  const syncTheme = () => {
    buttons.forEach(syncLabel);
    const explicit = document.documentElement.dataset.theme;
    const mediaFor = (theme: string) =>
      explicit ? (explicit === theme ? 'all' : 'not all') : `(prefers-color-scheme: ${theme})`;
    darkSources.forEach((source) => {
      source.media = mediaFor('dark');
    });
    browserColors.forEach((meta) => {
      meta.media = mediaFor(meta.dataset.themeColor ?? 'light');
    });
  };
  syncTheme();
  systemTheme.addEventListener('change', syncTheme);

  document.addEventListener('click', (event) => {
    const target = event.target as HTMLElement | null;
    const btn = target?.closest<HTMLButtonElement>('[data-theme-toggle]');
    if (!btn) return;
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch {
      /* storage unavailable */
    }
    syncTheme();
  });
}
