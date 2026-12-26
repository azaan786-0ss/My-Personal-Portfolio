import { CAMERA_PRESETS, LIGHTING_MOODS } from '../config/constants.js';

export function mountControlsPanel(root, callbacks) {
  const toggleBtn = document.createElement('button');
  toggleBtn.className = 'hud-toggle-btn';
  toggleBtn.textContent = 'Controls';

  const panel = document.createElement('aside');
  panel.className = 'hud-panel';

  toggleBtn.addEventListener('click', () => {
    panel.classList.toggle('is-hidden');
  });

  // 1. Camera Presets
  const camSection = document.createElement('div');
  camSection.className = 'hud-section';
  camSection.innerHTML = `<div class="hud-section-title">Camera Views</div>`;
  const camGrid = document.createElement('div');
  camGrid.className = 'btn-grid';
  const camButtons = [];

  Object.entries(CAMERA_PRESETS).forEach(([key, preset], idx) => {
    const btn = document.createElement('button');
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

  // 3. Sliders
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
    createSlider('Venetian Blinds Tilt', 0, 75, 26, 1, '°', callbacks.onBlindsTilt),
    createSlider('Warm LED Strips', 0, 150, 100, 5, '%', (v) => callbacks.onLedStrength(v / 100)),
    createSlider('Chair Swivel', -180, 180, 0, 5, '°', callbacks.onChairSwivel)
  );

  // 4. Power & Light Toggles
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
    createToggle('PC Tower & Ultrawide', true, callbacks.onPCPower),
    createToggle('Architect Desk Lamp', true, callbacks.onDeskLamp),
    createToggle('Neon </> Wall Sign', true, callbacks.onNeonSign)
  );

  panel.append(camSection, moodSection, sliderSection, toggleSection);

  const hint = document.createElement('div');
  hint.className = 'hud-hint';
  hint.textContent = 'Drag to orbit · Scroll to zoom · Right-drag to pan';

  root.append(toggleBtn, panel, hint);
}
