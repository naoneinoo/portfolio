import { profile } from '../../data/profile';
import { githubProfile } from '../../data/socialLinks';

export function renderContact(): string {
  const emailLine = profile.email
    ? `<a class="contact-link" href="mailto:${profile.email}">${profile.email}</a>`
    : `<span class="contact-link contact-link--muted">Public email not listed yet</span>`;

  return `
  <section class="section contact" id="contact" aria-labelledby="contact-heading">
    <div class="container">
      <div class="section-header" data-reveal>
        <span class="section-index">06 / CONTACT</span>
        <div>
          <p class="label label-line">Get in touch</p>
          <h2 class="h2" id="contact-heading" style="margin-top:1rem;">A small conversation<br><span class="contact-heading-muted">is a good start.</span></h2>
        </div>
      </div>

      <div class="contact-layout">
        <div class="contact-left" data-reveal>
          <p class="contact-lead">${profile.availability}</p>
          <p class="contact-body">The best place to find my work and reach me right now is GitHub. If you want to talk about a project, a learning collaboration, or something I built, start there.</p>
          <div class="contact-actions">
            <a class="btn" href="${githubProfile}" target="_blank" rel="noopener noreferrer" data-magnetic>
              <span>Open GitHub</span>
              <span class="btn-arrow" aria-hidden="true">&#8599;</span>
            </a>
          </div>
        </div>

        <div class="contact-right" data-reveal style="--reveal-delay:100ms">
          <div class="contact-row">
            <span class="meta">Name</span>
            <span class="contact-value">${profile.name}</span>
          </div>
          <div class="contact-row">
            <span class="meta">Handle</span>
            <span class="contact-value">${profile.handle}</span>
          </div>
          <div class="contact-row">
            <span class="meta">GitHub</span>
            <a class="contact-value contact-value-link" href="${githubProfile}" target="_blank" rel="noopener noreferrer">github.com/naoneinoo <span aria-hidden="true">&#8599;</span></a>
          </div>
          <div class="contact-row">
            <span class="meta">Email</span>
            ${emailLine}
          </div>
          <div class="contact-row">
            <span class="meta">Location</span>
            <span class="contact-value">${profile.location}</span>
          </div>
        </div>
      </div>
    </div>
  </section>`;
}
