import { profile } from '../../data/profile';
import { githubProfile } from '../../data/socialLinks';
import { t } from '../../i18n';

export function renderContact(): string {
  const tr = t();
  const emailLine = profile.email
    ? `<a class="contact-link" href="mailto:${profile.email}">${profile.email}</a>`
    : `<span class="contact-link contact-link--muted">${tr.contact.emailEmpty}</span>`;

  return `
  <section class="section contact" id="contact" aria-labelledby="contact-heading">
    <div class="container">
      <div class="section-header section-header--split" data-reveal>
        <div>
          <span class="section-index">${tr.contact.index}</span>
          <p class="label label-line" style="margin-top:1rem;">${tr.contact.label}</p>
          <h1 class="h2" id="contact-heading" style="margin-top:1rem;">${tr.contact.headingA}<br><span class="contact-heading-muted">${tr.contact.headingB}</span></h1>
        </div>
        <p class="section-desc section-desc--right">${tr.contact.lead}</p>
      </div>

      <div class="contact-layout">
        <div class="contact-left" data-reveal>
          <p class="contact-body">${tr.contact.body}</p>
          <div class="contact-actions">
            <a class="btn" href="${githubProfile}" target="_blank" rel="noopener noreferrer" data-magnetic>
              <span>${tr.contact.cta}</span>
              <span class="btn-arrow" aria-hidden="true">&#8599;</span>
            </a>
          </div>
        </div>

        <div class="contact-right" data-reveal style="--reveal-delay:100ms">
          <div class="contact-row">
            <span class="meta">${tr.contact.name}</span>
            <span class="contact-value">${profile.name}</span>
          </div>
          <div class="contact-row">
            <span class="meta">${tr.contact.handle}</span>
            <span class="contact-value">${profile.handle}</span>
          </div>
          <div class="contact-row">
            <span class="meta">${tr.contact.github}</span>
            <a class="contact-value contact-value-link" href="${githubProfile}" target="_blank" rel="noopener noreferrer">github.com/naoneinoo <span aria-hidden="true">&#8599;</span></a>
          </div>
          <div class="contact-row">
            <span class="meta">${tr.contact.email}</span>
            ${emailLine}
          </div>
          <div class="contact-row">
            <span class="meta">${tr.contact.location}</span>
            <span class="contact-value">${tr.contact.locationValue}</span>
          </div>
        </div>
      </div>
    </div>
  </section>`;
}
