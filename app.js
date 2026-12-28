const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Cinematic SSH handshake shown while the portfolio finishes rendering underneath.
const bootScreen = document.querySelector('[data-boot-screen]');
const bootCommand = document.querySelector('[data-boot-command]');
const bootLog = document.querySelector('[data-boot-log]');
const bootIdentity = document.querySelector('[data-boot-identity]');
const bootProgress = document.querySelector('[data-boot-progress]');
const bootPercent = document.querySelector('[data-boot-percent]');
const bootStatus = document.querySelector('[data-boot-status]');
const bootSkip = document.querySelector('[data-boot-skip]');
const bootInertTargets = [...document.querySelectorAll('.nav, main, .footer')];
let bootFinished = false;

bootInertTargets.forEach((element) => { element.inert = true; });

const bootWait = (duration) => new Promise((resolve) => window.setTimeout(resolve, duration));

function setBootProgress(percent, status) {
  bootProgress.style.transform = `scaleX(${percent / 100})`;
  bootPercent.textContent = `${percent}%`;
  bootStatus.textContent = status;
}

function addBootLogLine(content, modifier = '') {
  const line = document.createElement('p');
  if (modifier) line.className = modifier;
  line.innerHTML = content;
  bootLog.append(line);
}

function finishBoot() {
  if (bootFinished) return;
  bootFinished = true;
  document.documentElement.classList.remove('is-booting');
  document.documentElement.classList.add('is-booted');
  bootInertTargets.forEach((element) => { element.inert = false; });
  bootScreen.classList.add('is-leaving');
  document.removeEventListener('keydown', handleBootKeydown);
  window.setTimeout(() => { bootScreen.hidden = true; }, reduceMotion ? 30 : 1080);
}

function handleBootKeydown(event) {
  if (event.key === 'Escape') finishBoot();
}

async function typeBootCommand(command) {
  for (let index = 0; index < command.length; index += 1) {
    if (bootFinished) return;
    bootCommand.textContent += command[index];
    await bootWait(48 + ((index * 17) % 34));
  }
}

async function runBootSequence() {
  if (!bootScreen) {
    document.documentElement.classList.remove('is-booting');
    return;
  }

  if (document.documentElement.classList.contains('skip-boot')) {
    finishBoot();
    return;
  }

  if (reduceMotion) {
    bootCommand.textContent = 'ssh amir.dev';
    setBootProgress(100, 'SECURE SESSION READY');
    await bootWait(120);
    finishBoot();
    return;
  }

  await bootWait(340);
  await typeBootCommand('ssh amir.dev');
  if (bootFinished) return;
  setBootProgress(14, 'RESOLVING HOST');
  await bootWait(190);

  const handshake = [
    ['Resolving host <code>amir.dev</code>', '', 26, 'RESOLVING HOST'],
    ['Connection established on port <strong>22</strong>', 'is-success', 43, 'NEGOTIATING PROTOCOL'],
    ['<code>ED25519</code> host fingerprint verified', 'is-secure', 61, 'VERIFYING IDENTITY'],
    ['Public key authentication accepted', 'is-success', 78, 'AUTHENTICATING']
  ];

  for (const [message, modifier, progress, status] of handshake) {
    if (bootFinished) return;
    addBootLogLine(message, modifier);
    setBootProgress(progress, status);
    await bootWait(210);
  }

  if (bootFinished) return;
  bootIdentity.classList.add('is-visible');
  bootIdentity.setAttribute('aria-hidden', 'false');
  setBootProgress(91, 'LOADING ENGINEER PROFILE');
  await bootWait(360);

  if (bootFinished) return;
  addBootLogLine('Encrypted channel ready · <strong>ACCESS GRANTED</strong>', 'is-secure');
  setBootProgress(100, 'SECURE SESSION READY');
  await bootWait(680);
  finishBoot();
}

bootSkip?.addEventListener('click', finishBoot);
document.addEventListener('keydown', handleBootKeydown);
runBootSequence();

// English lives at / and Persian at /fa/, so search engines can index both.
// The toggle is a plain link; play the wipe before following it.
const isPersian = document.documentElement.lang === 'fa';
const languageToggle = document.querySelector('[data-language-toggle]');
const languageTransition = document.querySelector('[data-language-transition]');

languageToggle?.addEventListener('click', (event) => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  // Tells the next page to skip the boot intro.
  try { sessionStorage.setItem('locale-switch', '1'); } catch { /* storage unavailable */ }
  if (reduceMotion) return;
  event.preventDefault();
  languageTransition.classList.add('is-active');
  window.setTimeout(() => { window.location.href = languageToggle.href; }, 560);
});

// Clear the overlay when the browser restores this page from its back/forward cache.
window.addEventListener('pageshow', (event) => {
  if (!event.persisted) return;
  languageTransition.classList.remove('is-active');
  try { sessionStorage.removeItem('locale-switch'); } catch { /* storage unavailable */ }
});

function updateMenuLabel() {
  const menuButton = document.querySelector('.menu-button');
  if (!menuButton) return;
  const open = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-label', isPersian
    ? (open ? 'بستن منو' : 'باز کردن منو')
    : (open ? 'Close menu' : 'Open menu'));
}

// Scroll reveal with per-element timing.
const revealElements = document.querySelectorAll('.reveal');
revealElements.forEach((element) => {
  element.style.setProperty('--delay', `${element.dataset.delay || 0}ms`);
});

if ('IntersectionObserver' in window && !reduceMotion) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -45px' });
  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add('is-visible'));
}

// Deep links should never land on content that is still waiting to reveal.
if (window.location.hash) {
  const hashTarget = document.querySelector(window.location.hash);
  hashTarget?.classList.add('is-visible');
  hashTarget?.querySelectorAll('.reveal').forEach((element) => element.classList.add('is-visible'));
}

// Compact mobile navigation.
const nav = document.querySelector('.nav');
const menuButton = document.querySelector('.menu-button');
menuButton?.addEventListener('click', () => {
  const open = nav.classList.toggle('is-open');
  menuButton.setAttribute('aria-expanded', String(open));
  updateMenuLabel();
});
document.querySelectorAll('.nav a').forEach((link) => link.addEventListener('click', () => {
  nav.classList.remove('is-open');
  menuButton?.setAttribute('aria-expanded', 'false');
  updateMenuLabel();
}));
window.addEventListener('scroll', () => nav.classList.toggle('is-scrolled', scrollY > 30), { passive: true });

// Interactive terminal commands.
const commandElement = document.querySelector('.typed-command');
const outputElement = document.querySelector('[data-terminal-output]');
const commandButtons = document.querySelectorAll('[data-command]');
let typingTimer;
let settleTimer;
const terminalContent = {
  whoami: `
    <p class="output-name">Amir Hossein Shahedi</p>
    <p>Backend Engineer <span class="muted">// Geospatial Systems</span></p>
    <div class="output-rule"></div>
    <p><span class="output-key">experience</span> 5+ years in backend</p>
    <p><span class="output-key">languages</span>  Python, Go, SQL</p>
    <p><span class="output-key">shipping</span>   APIs, GIS, Infrastructure</p>
    <p><span class="output-key">uptime</span>     <span class="terminal-ok">● ready to build</span></p>`,
  stack: `
    <p class="output-name">./stack --production</p>
    <p class="muted">Loading trusted tools...</p>
    <div class="output-rule"></div>
    <p><span class="output-key">backend</span>    Python · Django · FastAPI · Go</p>
    <p><span class="output-key">data</span>       PostgreSQL · PostGIS · Redis</p>
    <p><span class="output-key">infra</span>      Docker · Nginx · Linux</p>
    <p class="terminal-ok">✓ all systems operational</p>`,
  contact: `
    <p class="output-name">Open a new connection</p>
    <p class="muted">Secure channel available.</p>
    <div class="output-rule"></div>
    <p><span class="output-key">email</span> <a class="terminal-link" href="mailto:amirh3347@gmail.com">amirh3347@gmail.com</a></p>
    <p><span class="output-key">linkedin</span> <a class="terminal-link" href="https://www.linkedin.com/in/amir-hossein-shahedi/" target="_blank" rel="noopener noreferrer">connect ↗</a></p>
    <p><span class="output-key">response</span> <span class="terminal-ok">● channel open</span></p>`
};

function typeCommand(command) {
  if (!commandElement || !outputElement) return;
  window.clearInterval(typingTimer);
  window.clearTimeout(settleTimer);
  commandButtons.forEach((button) => {
    const active = button.dataset.command === command;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  outputElement.classList.add('is-changing');
  commandElement.textContent = '';

  if (reduceMotion) {
    commandElement.textContent = command;
    outputElement.innerHTML = terminalContent[command];
    outputElement.classList.remove('is-changing');
    return;
  }

  let index = 0;
  typingTimer = window.setInterval(() => {
    commandElement.textContent += command[index];
    index += 1;
    if (index < command.length) return;
    window.clearInterval(typingTimer);
    settleTimer = window.setTimeout(() => {
      outputElement.innerHTML = terminalContent[command];
      outputElement.classList.remove('is-changing');
    }, 130);
  }, 48);
}

commandButtons.forEach((button) => button.addEventListener('click', () => typeCommand(button.dataset.command)));

// Fine-pointer glow and card-local lighting.
const cursorGlow = document.querySelector('.cursor-glow');
if (window.matchMedia('(pointer: fine)').matches && cursorGlow) {
  window.addEventListener('pointermove', (event) => {
    cursorGlow.style.left = `${event.clientX}px`;
    cursorGlow.style.top = `${event.clientY}px`;
    cursorGlow.style.opacity = '1';
  }, { passive: true });
  document.documentElement.addEventListener('mouseleave', () => { cursorGlow.style.opacity = '0'; });
}

document.querySelectorAll('.project').forEach((card) => {
  card.addEventListener('pointermove', (event) => {
    const bounds = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${event.clientX - bounds.left}px`);
    card.style.setProperty('--my', `${event.clientY - bounds.top}px`);
  });
});

document.querySelector('[data-year]').textContent = new Date().getFullYear();
