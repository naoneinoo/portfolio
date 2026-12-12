import { t } from '../../i18n';

export function renderWorkbench(): string {
  const tr = t();
  return `
  <section class="section workbench" id="workbench" aria-labelledby="workbench-heading">
    <div class="container">
      <div class="section-header section-header--editorial" data-reveal>
        <span class="section-index">${tr.workbench.index}</span>
        <div>
          <p class="label label-line">${tr.workbench.label}</p>
          <h1 class="h2 section-display" id="workbench-heading" style="margin-top:1rem;">${tr.workbench.headingA}<br><span class="heading-muted serif-italic">${tr.workbench.headingB}</span></h1>
          <p class="section-desc">${tr.workbench.desc}</p>
        </div>
      </div>

      <div class="terminal-frame" data-reveal data-terminal-animate>
        <div class="terminal-bar">
          <div class="terminal-dots" aria-hidden="true">
            <span></span><span></span><span></span>
          </div>
          <p class="terminal-bar-title">${tr.workbench.barTitle}</p>
          <p class="terminal-bar-meta meta">${tr.workbench.simulated}</p>
        </div>
        <div class="terminal-body" id="terminalBody">
          <div class="terminal-output" id="terminalOutput" aria-live="polite" aria-label="${tr.workbench.outputAria}">
            <div class="term-line"><span class="term-dim" data-term-type data-term-speed="28">${tr.workbench.welcome1}</span></div>
            <div class="term-line term-line--delayed" data-term-reveal><span class="term-dim">${tr.workbench.welcome2} </span><span class="term-accent">help</span><span class="term-dim"> ${tr.workbench.welcome3}</span></div>
            <div class="term-line term-line--spacer"></div>
          </div>
          <div class="terminal-input-row">
            <label class="term-prompt" for="terminalInput">
              <span class="term-prompt-user">alvino</span><span class="term-prompt-at">@</span><span class="term-prompt-host">portfolio</span><span class="term-prompt-colon">:</span><span class="term-prompt-path">~</span><span class="term-prompt-sign">$</span>
            </label>
            <input id="terminalInput" class="terminal-input" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${tr.workbench.inputAria}" placeholder="${tr.workbench.placeholder}" maxlength="120">
          </div>
        </div>
        <div class="terminal-foot meta">
          <span>${tr.workbench.foot}</span>
        </div>
      </div>
    </div>
  </section>`;
}
