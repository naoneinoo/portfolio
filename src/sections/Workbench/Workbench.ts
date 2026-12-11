export function renderWorkbench(): string {
  return `
  <section class="section workbench" id="workbench" aria-labelledby="workbench-heading">
    <div class="container">
      <div class="section-header" data-reveal>
        <span class="section-index">05 / WORKBENCH</span>
        <div>
          <p class="label label-line">Interactive</p>
          <h2 class="h2" id="workbench-heading" style="margin-top:1rem;">A small terminal,<br><span class="workbench-heading-muted">running on curiosity.</span></h2>
          <p class="section-desc">A simulated command line with a fixed set of safe commands. No real shell, no remote execution — just a playful way to explore the portfolio.</p>
        </div>
      </div>

      <div class="terminal-frame" data-reveal>
        <div class="terminal-bar">
          <div class="terminal-dots" aria-hidden="true">
            <span></span><span></span><span></span>
          </div>
          <p class="terminal-bar-title">daniel@portfolio — workbench</p>
          <p class="terminal-bar-meta meta">simulated</p>
        </div>
        <div class="terminal-body" id="terminalBody">
          <div class="terminal-output" id="terminalOutput" aria-live="polite" aria-label="Terminal output">
            <div class="term-line"><span class="term-dim">Portfolio terminal v1.0.0</span></div>
            <div class="term-line"><span class="term-dim">Type </span><span class="term-accent">help</span><span class="term-dim"> to see available commands.</span></div>
            <div class="term-line term-line--spacer"></div>
          </div>
          <div class="terminal-input-row">
            <label class="term-prompt" for="terminalInput">
              <span class="term-prompt-user">daniel</span><span class="term-prompt-at">@</span><span class="term-prompt-host">portfolio</span><span class="term-prompt-colon">:</span><span class="term-prompt-path">~</span><span class="term-prompt-sign">$</span>
            </label>
            <input id="terminalInput" class="terminal-input" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Terminal command input" placeholder="type a command..." maxlength="120">
          </div>
        </div>
        <div class="terminal-foot meta">
          <span>Commands: help, about, projects, skills, journey, contact, github, neofetch, clear</span>
        </div>
      </div>
    </div>
  </section>`;
}
