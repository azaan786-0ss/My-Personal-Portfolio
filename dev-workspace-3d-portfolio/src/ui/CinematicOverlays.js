import { SKILL_CATEGORIES } from '../config/skillsData.js';

export function mountCinematicOverlays(root, callbacks) {
  // 1. Full-Screen Seamless Portfolio Hero Layer
  const hero = document.createElement('section');
  hero.className = 'portfolio-hero';
  hero.innerHTML = `
    <div class="hero-inner">
      <p class="hero-eyebrow" data-hero-step="0">HELLO, I'M SANAULLA</p>
      <h1 class="hero-title">
        <span class="hero-line" data-hero-step="1">Building Digital Experiences</span>
        <span class="hero-line accent" data-hero-step="2">That Make an Impact</span>
      </h1>
      <p class="hero-subtitle" data-hero-step="3">
        Front-End Developer specializing in React, TypeScript and modern web technologies.
      </p>
    </div>
  `;

  // 2. Scroll Progress & Mode Bar (Top-Left + Bottom)
  const cinematicHud = document.createElement('div');
  cinematicHud.className = 'cinematic-hud';
  cinematicHud.innerHTML = `
    <div class="cinematic-badge">
      <span class="badge-dot"></span>
      <span class="badge-chapter">Act I · The Studio</span>
    </div>
    <div class="cinematic-actions">
      <div class="timeline-track" aria-hidden="true">
        <div class="timeline-fill"></div>
        <span class="timeline-notch" style="left: 44%"></span>
        <span class="timeline-notch" style="left: 72%"></span>
        <span class="timeline-notch" style="left: 86%"></span>
      </div>
      <button type="button" class="skip-orbit-btn">Free Orbit &rarr;</button>
    </div>
  `;

  // 3. Desktop Skill Exhibition Inspector Card (Left side, clear of right-wall Skill Display)
  const inspector = document.createElement('aside');
  inspector.className = 'skill-inspector is-hidden';
  inspector.innerHTML = `
    <div class="inspector-eyebrow">Skill Wall Exhibition</div>
    <h2 class="inspector-title">Frontend Development</h2>
    <p class="inspector-desc"></p>
    <div class="inspector-meta"></div>
    <div class="inspector-hint">Hover or click categories &amp; cards directly on the 3D wall</div>
  `;

  // 4. Minimal Bottom-Center Continuation Invitation
  const invite = document.createElement('div');
  invite.className = 'continue-invitation is-hidden';
  invite.innerHTML = `
    <div class="invite-copy">
      <div class="invite-heading">Skills are just the beginning.</div>
      <div class="invite-sub">Let's explore what I've built.</div>
    </div>
    <div class="invite-action">
      <button type="button" class="continue-btn">
        <span>Continue the journey</span>
        <span aria-hidden="true">&rarr;</span>
      </button>
      <div class="invite-hint-row">
        <span class="invite-hint">Scroll or click to continue</span>
        <div class="invite-threshold-track"><div class="invite-threshold-fill"></div></div>
      </div>
    </div>
  `;

  // 5. Touch-Friendly Mobile Skills Fallback Sheet (< 768px)
  const mobileSheet = document.createElement('div');
  mobileSheet.className = 'mobile-skills-sheet is-hidden';
  mobileSheet.innerHTML = `
    <div class="mobile-sheet-header">
      <span class="inspector-eyebrow">Technical Toolkit</span>
      <button type="button" class="continue-btn compact">Continue &rarr;</button>
    </div>
    <div class="mobile-tabs"></div>
    <div class="mobile-skill-list"></div>
  `;

  root.append(hero, cinematicHud, inspector, invite, mobileSheet);

  const heroSteps = hero.querySelectorAll('[data-hero-step]');
  const chapterEl = cinematicHud.querySelector('.badge-chapter');
  const fillEl = cinematicHud.querySelector('.timeline-fill');
  const skipBtn = cinematicHud.querySelector('.skip-orbit-btn');
  const continueBtn = invite.querySelector('.continue-btn');
  const thresholdFill = invite.querySelector('.invite-threshold-fill');
  const mobileContinueBtn = mobileSheet.querySelector('.continue-btn');
  const mobileTabs = mobileSheet.querySelector('.mobile-tabs');
  const mobileList = mobileSheet.querySelector('.mobile-skill-list');

  skipBtn.addEventListener('click', () => callbacks.onExitToFreeOrbit());
  continueBtn.addEventListener('click', () => callbacks.onContinueJourney());
  mobileContinueBtn.addEventListener('click', () => callbacks.onContinueJourney());

  // Populate Mobile Fallback Tabs
  function renderMobileCategory(catIndex) {
    const cat = SKILL_CATEGORIES[catIndex];
    mobileTabs.querySelectorAll('button').forEach((b, i) => {
      b.classList.toggle('active', i === catIndex);
    });
    mobileList.innerHTML = cat.items
      .map(
        (item) => `
        <div class="mobile-skill-card">
          <div class="mobile-skill-top">
            <strong>${item.name}</strong>
            <span>${item.level}%</span>
          </div>
          <p>${item.desc}</p>
        </div>
      `
      )
      .join('');
    callbacks.onSelectSkillCategory(catIndex);
  }

  SKILL_CATEGORIES.forEach((cat, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `mobile-tab-btn${idx === 0 ? ' active' : ''}`;
    btn.textContent = cat.shortLabel;
    btn.addEventListener('click', () => renderMobileCategory(idx));
    mobileTabs.appendChild(btn);
  });
  renderMobileCategory(0);

  return {
    setCinematicMode(isCinematic) {
      cinematicHud.classList.toggle('is-hidden', !isCinematic);
      if (!isCinematic) {
        hero.style.opacity = '0';
        hero.style.pointerEvents = 'none';
      }
    },
    updateScrollProgress(progress, label) {
      fillEl.style.width = `${Math.round(progress * 100)}%`;
      chapterEl.textContent = label;
    },
    updateHeroReveal(visibility, progress = 0.65) {
      hero.style.opacity = visibility.toFixed(3);
      hero.style.pointerEvents = visibility > 0.5 ? 'auto' : 'none';

      // Natural staggered upward reveal between p = 0.615 and p = 0.70
      const base = Math.max(0, Math.min(1, (progress - 0.61) / 0.085));
      heroSteps.forEach((el, idx) => {
        const stepProgress = Math.max(0, Math.min(1, (base - idx * 0.16) / 0.42));
        const eased = stepProgress * stepProgress * (3 - 2 * stepProgress);
        const finalOpacity = eased * visibility;
        el.style.opacity = finalOpacity.toFixed(3);
        el.style.transform = `translateY(${((1 - eased) * 18).toFixed(1)}px)`;
      });
    },
    showSkillInspector(show, category = null, item = null) {
      inspector.classList.toggle('is-hidden', !show);
      if (!show || !category) return;
      const titleEl = inspector.querySelector('.inspector-title');
      const descEl = inspector.querySelector('.inspector-desc');
      const metaEl = inspector.querySelector('.inspector-meta');

      if (item) {
        titleEl.textContent = item.name;
        descEl.textContent = item.desc;
        metaEl.innerHTML = `<span class="meta-pill">${category.label}</span><span class="meta-score">${item.level}% Proficiency</span>`;
      } else {
        titleEl.textContent = category.label;
        descEl.textContent = category.summary;
        metaEl.innerHTML = `<span class="meta-pill">${category.items.length} Core Technologies</span>`;
      }
    },
    showContinueInvitation(show) {
      invite.classList.toggle('is-hidden', !show);
    },
    setContinueThresholdProgress(val) {
      thresholdFill.style.width = `${Math.round(Math.max(0, Math.min(1, val)) * 100)}%`;
    },
    showMobileSkillsSheet(show) {
      mobileSheet.classList.toggle('is-hidden', !show);
    }
  };
}
