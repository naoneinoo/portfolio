import { profile } from '../../data/profile';
import { githubProfile, contactEmail } from '../../data/socialLinks';
import { t } from '../../i18n';

export function renderFooter(_currentPage: string = 'home'): string {
  const tr = t();
  const year = new Date().getFullYear();
  const nav = [
    { label: tr.nav.home, href: './index.html' },
    { label: tr.nav.about, href: './about.html' },
    { label: tr.nav.skills, href: './skills.html' },
    { label: tr.nav.projects, href: './projects.html' },
    { label: tr.nav.journey, href: './journey.html' },
    { label: tr.nav.workbench, href: './workbench.html' },
    { label: tr.nav.contact, href: './contact.html' },
  ].map((item) => `<li><a class="footer-link" href="${item.href}" data-page-link><span class="footer-link-label">${item.label}</span></a></li>`).join('');

  const emailHref = contactEmail ? `mailto:${contactEmail}` : './contact.html';

  return `
  <footer class="footer" aria-label="Footer">
    <div class="footer-signature" aria-hidden="true">
      <span class="footer-signature__stroke">ALVINO</span>
      <span class="footer-signature__solid">HAVIZ ABQORI</span>
    </div>
    <div class="container footer-inner">
      <div class="footer-top">
        <div class="footer-brand">
          <div class="footer-mark" aria-hidden="true">
            <span class="footer-mark__ah">AH</span>
            <span class="footer-mark__line"></span>
          </div>
          <p class="footer-name">${profile.name}</p>
          <p class="footer-role"><em>Aspiring Cybersecurity Specialist</em></p>
          <p class="footer-tagline"><em>Building, learning, and exploring beyond the ordinary.</em></p>
        </div>

        <div class="footer-nav-wrap">
          <p class="label footer-label">Navigation</p>
          <ul class="footer-nav">${nav}</ul>
        </div>

        <div class="footer-nav-wrap footer-nav-wrap--connect">
          <p class="label footer-label">Connect</p>
          <ul class="footer-nav">
            <li><a class="footer-link" href="${githubProfile}" target="_blank" rel="noopener noreferrer"><span class="footer-link-label">GitHub</span> <span class="footer-link-arrow" aria-hidden="true">&#8599;</span></a></li>
            <li><a class="footer-link" href="${emailHref}" ${contactEmail ? '' : ''}><span class="footer-link-label">Email</span> <span class="footer-link-arrow" aria-hidden="true">&#8599;</span></a></li>
          </ul>
          <p class="footer-handle-block"><span class="meta">@${profile.handle}</span></p>
        </div>
      </div>

      <div class="footer-bottom">
        <p class="meta">&copy; ${year} ${profile.name}. <span class="footer-built">Built with intent.</span></p>
        <button type="button" id="backToTop" class="footer-backtop" aria-label="${tr.footer.backToTop}">
          <span class="footer-backtop__text">${tr.footer.backToTop}</span>
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg>
        </button>
      </div>
    </div>
  </footer>`;
}
