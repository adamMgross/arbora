import { onScroll } from './scroll';

function initMenu(nav: HTMLElement) {
  const toggle = nav.querySelector<HTMLButtonElement>('.nav-toggle')!;
  const links = nav.querySelector<HTMLElement>('.nav-links')!;

  const setOpen = (open: boolean) => {
    links.classList.toggle('open', open);
    toggle.textContent = open ? '✕' : '☰';
    toggle.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  };

  toggle.addEventListener('click', () => setOpen(!links.classList.contains('open')));
  links.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setOpen(false)));
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) setOpen(false);
  });
}

function markActiveLink(nav: HTMLElement) {
  const currentPage = location.pathname.split('/').pop() || 'index.html';
  nav.querySelectorAll<HTMLAnchorElement>('.nav-links a').forEach((link) => {
    const href = link.getAttribute('href') ?? '';
    if (href === currentPage || currentPage.startsWith(href.replace('.html', '-')))
      link.setAttribute('aria-current', 'page');
  });
}

function hideOnTheWayDown(nav: HTMLElement) {
  let lastScroll = 0;
  onScroll((scrollY) => {
    if (scrollY <= 400 || scrollY < lastScroll - 8) nav.classList.remove('nav-hidden');
    else if (scrollY > lastScroll + 8) nav.classList.add('nav-hidden');
    lastScroll = scrollY;
  });
}

export function initNav(): void {
  const nav = document.querySelector<HTMLElement>('.site-nav')!;
  initMenu(nav);
  markActiveLink(nav);
  hideOnTheWayDown(nav);
}
