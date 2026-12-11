import { profile } from '../../data/profile';
import { githubProfile } from '../../data/socialLinks';
import { t } from '../../i18n';

export function renderFooter(_currentPage: string = 'home'): string {
  const tr = t();
  const year = new Date().getFullYear();
  const nav = [
    { label: tr.nav.home, href: './index.html' },
    { label: tr.nav.about, href: './about.html' },
    { label: tr.nav.projects, href: './projects.html' },
    { label: tr.nav.skills, href: './skills.html' },
    { label: tr.nav.journey, href: './journey.html' },
    { label: tr.nav.workbench, href: './workbench.html' },
    { label: tr.nav.contact, href: './contact.html' },
  ].map((item) => `<li><a class="footer-link" href="${item.href}">${item.label}</a></li>`).join('');

  return `
  <footer class="footer" aria-label="Footer">
    <div class="container">
      <div class="footer-top">
        <div class="footer-brand">
          <p class="footer-name">${profile.name}</p>
          <p class="footer-tagline">${tr.footer.tagline}</p>
        </div>
        <div class="footer-nav-wrap">
          <p class="label">${tr.footer.navLabel}</p>
          <ul class="footer-nav">${nav}</ul>
        </div>
        <div class="footer-nav-wrap">
          <p class="label">${tr.footer.elsewhere}</p>
          <ul class="footer-nav">
            <li><a class="footer-link" href="${githubProfile}" target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">&#8599;</span></a></li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <p class="meta">&copy; ${year} ${profile.name}. ${tr.footer.built}</p>
        <p class="meta footer-bottom-right"><span class="footer-handle">${profile.handle}</span></p>
      </div>
    </div>
    <button type="button" id="backToTop" class="back-to-top" aria-label="${tr.footer.backToTop}">
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg>
    </button>
  </footer>`;
}
