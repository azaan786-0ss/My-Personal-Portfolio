import { CAMERA_PRESETS, LIGHTING_MOODS } from '../config/constants.js';
import { COMPANION_POSES, COMPANION_EXPRESSION_NAMES } from '../components/StylizedCharacter.js';

export function mountControlsPanel(root, callbacks) {
  const toggleBtn = document.createElement('button');
  toggleBtn.type = 'button';
  toggleBtn.className = 'hud-toggle-btn';
  toggleBtn.textContent = 'Controls';

  const panel = document.createElement('aside');
  panel.className = 'hud-panel is-hidden';

  toggleBtn.addEventListener('click', () => {
    panel.classList.toggle('is-hidden');
  });

  // 0. Experience Mode Switch
  const modeSection = document.createElement('div');
  modeSection.className = 'hud-section';
  modeSection.innerHTML = `<div class="hud-section-title">Experience Mode</div>`;
  const modeBtn = document.createElement('button');
  modeBtn.type = 'button';
  modeBtn.className = 'hud-btn active full-width';
  modeBtn.textContent = 'Exit to Free Orbit';
  modeBtn.addEventListener('click', () => callbacks.onToggleCinematic());
  modeSection.appendChild(modeBtn);

  const openMacBtn = document.createElement('button');
  openMacBtn.type = 'button';
  openMacBtn.className = 'hud-btn full-width';
  openMacBtn.textContent = 'Open macOS Monitor';
  openMacBtn.addEventListener('click', () => {
    if (callbacks.onOpenMacMonitor) callbacks.onOpenMacMonitor();
  });
  modeSection.appendChild(openMacBtn);

  // 1. Camera Views
  const camSection = document.createElement('div');
  camSection.className = 'hud-section';
  camSection.innerHTML = `<div class="hud-section-title">Camera Views</div>`;
  const camGrid = document.createElement('div');
  camGrid.className = 'btn-grid';
  const camButtons = [];

  Object.entries(CAMERA_PRESETS).forEach(([key, preset], idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `hud-btn${idx === 0 ? ' active' : ''}`;
    btn.textContent = preset.label;
    btn.addEventListener('click', () => {
      camButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      callbacks.onCameraSelect(key);
    });
    camButtons.push(btn);
    camGrid.appendChild(btn);
  });
  camSection.appendChild(camGrid);

  // 2. Lighting Moods
  const moodSection = document.createElement('div');
  moodSection.className = 'hud-section';
  moodSection.innerHTML = `<div class="hud-section-title">Lighting Mood</div>`;
  const moodGrid = document.createElement('div');
  moodGrid.className = 'btn-grid three-col';
  const moodButtons = [];

  Object.entries(LIGHTING_MOODS).forEach(([key, mood], idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `hud-btn${idx === 0 ? ' active' : ''}`;
    btn.textContent = mood.label;
    btn.addEventListener('click', () => {
      moodButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      callbacks.onMoodSelect(key);
    });
    moodButtons.push(btn);
    moodGrid.appendChild(btn);
  });
  moodSection.appendChild(moodGrid);

  // 3. Studio Sliders
  const sliderSection = document.createElement('div');
  sliderSection.className = 'hud-section';
  sliderSection.innerHTML = `<div class="hud-section-title">Studio Tuning</div>`;

  function createSlider(label, min, max, value, step, unit, onChange) {
    const row = document.createElement('div');
    row.className = 'slider-row';
    const header = document.createElement('div');
    header.className = 'slider-header';
    const valSpan = document.createElement('span');
    valSpan.textContent = `${value}${unit}`;
    header.innerHTML = `<span>${label}</span>`;
    header.appendChild(valSpan);

    const input = document.createElement('input');
    input.type = 'range';
    input.min = min;
    input.max = max;
    input.step = step;
    input.value = value;
    input.addEventListener('input', (e) => {
      const num = parseFloat(e.target.value);
      valSpan.textContent = `${num}${unit}`;
      onChange(num);
    });
    row.append(header, input);
    return row;
  }

  sliderSection.append(
    createSlider('Venetian Blinds Tilt', 0, 75, 22, 1, '°', callbacks.onBlindsTilt),
    createSlider('Warm LED Strips', 0, 150, 100, 5, '%', (v) => callbacks.onLedStrength(v / 100)),
    createSlider('Chair Swivel', -180, 180, 0, 5, '°', callbacks.onChairSwivel),
    createSlider('Character Turn', -180, 180, 0, 5, '°', callbacks.onCharacterTurn),
    createSlider('Walk Pace', 0.5, 1.8, 1.0, 0.1, 'x', callbacks.onWalkPace)
  );

  // 4. Character Locomotion & 360° Chair Sit
  const charSection = document.createElement('div');
  charSection.className = 'hud-section';
  charSection.innerHTML = `<div class="hud-section-title">Character Locomotion</div>`;

  const walkGrid = document.createElement('div');
  walkGrid.className = 'btn-grid three-col';
  const walkModes = [
    { id: 'patrol', label: 'Patrol' },
    { id: 'manual', label: 'Manual' },
    { id: 'idle', label: 'Idle' }
  ];
  const walkButtons = [];
  walkModes.forEach((m) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `hud-btn${m.id === 'idle' ? ' active' : ''}`;
    btn.textContent = m.label;
    btn.addEventListener('click', () => {
      walkButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      callbacks.onWalkMode(m.id);
    });
    walkButtons.push(btn);
    walkGrid.appendChild(btn);
  });

  const sitBtn = document.createElement('button');
  sitBtn.type = 'button';
  sitBtn.className = 'hud-btn full-width';
  sitBtn.textContent = 'Sit on Chair';
  sitBtn.addEventListener('click', () => callbacks.onToggleSit());

  charSection.append(walkGrid, sitBtn);

  // 5. Stylized 3D Character (GLB) Poses & Expressions
  const companionSection = document.createElement('div');
  companionSection.className = 'hud-section';
  companionSection.innerHTML = `<div class="hud-section-title">3D Character Pose</div>`;

  const poseGrid = document.createElement('div');
  poseGrid.className = 'btn-grid three-col';
  const poseButtons = [];
  COMPANION_POSES.forEach((pose) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `hud-btn${pose === 'Wave' ? ' active' : ''}`;
    btn.textContent = pose;
    btn.addEventListener('click', () => {
      poseButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      if (callbacks.onCompanionPose) callbacks.onCompanionPose(pose);
    });
    poseButtons.push(btn);
    poseGrid.appendChild(btn);
  });

  const exprTitle = document.createElement('div');
  exprTitle.className = 'hud-section-title';
  exprTitle.style.marginTop = '4px';
  exprTitle.textContent = '3D Character Expression';

  const exprGrid = document.createElement('div');
  exprGrid.className = 'btn-grid';
  const exprButtons = [];
  COMPANION_EXPRESSION_NAMES.forEach((expr) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `hud-btn${expr === 'smile' ? ' active' : ''}`;
    btn.textContent = expr.charAt(0).toUpperCase() + expr.slice(1);
    btn.addEventListener('click', () => {
      exprButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      if (callbacks.onCompanionExpression) callbacks.onCompanionExpression(expr);
    });
    exprButtons.push(btn);
    exprGrid.appendChild(btn);
  });

  companionSection.append(poseGrid, exprTitle, exprGrid);

  // 6. Device & Wall Toggles
  const toggleSection = document.createElement('div');
  toggleSection.className = 'hud-section';
  toggleSection.innerHTML = `<div class="hud-section-title">Devices & Accents</div>`;

  function createToggle(label, checked, onChange) {
    const row = document.createElement('label');
    row.className = 'toggle-row';
    const text = document.createElement('span');
    text.textContent = label;
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.className = 'toggle-switch';
    input.checked = checked;
    input.addEventListener('change', (e) => onChange(e.target.checked));
    row.append(text, input);
    return row;
  }

  toggleSection.append(
    createToggle('Show Character', true, callbacks.onShowCharacter),
    createToggle('Show 3D Character', true, (v) => {
      if (callbacks.onShowCompanion) callbacks.onShowCompanion(v);
    }),
    createToggle('PC Tower & Ultrawide', true, callbacks.onPCPower),
    createToggle('Architect Desk Lamp', true, callbacks.onDeskLamp),
    createToggle('Skill Display Wall', true, callbacks.onSkillWallPower)
  );

  panel.append(modeSection, camSection, moodSection, sliderSection, charSection, companionSection, toggleSection);

  const orbitHint = document.createElement('div');
  orbitHint.className = 'hud-hint is-hidden';
  orbitHint.textContent = 'Drag to orbit · Click floor to walk · Click chair to sit · WASD to steer';

  root.append(toggleBtn, panel, orbitHint);

  return {
    setCinematicActive(isCinematic) {
      modeBtn.textContent = isCinematic ? 'Exit to Free Orbit' : 'Replay Cinematic Sequence';
      modeBtn.classList.toggle('active', isCinematic);
      orbitHint.classList.toggle('is-hidden', isCinematic);
    },
    setSitButtonState(isSeated) {
      sitBtn.textContent = isSeated ? 'Stand Up from Chair' : 'Sit on Chair';
      sitBtn.classList.toggle('active', isSeated);
    }
  };
}
