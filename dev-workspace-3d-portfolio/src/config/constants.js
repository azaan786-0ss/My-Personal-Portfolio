export const ROOM = {
  width: 6.4,
  depth: 4.8,
  height: 3.15,
  backWallZ: -2.4,
  leftWallX: -3.2,
  rightWallX: 3.2
};

export const DESK = {
  width: 2.75,
  depth: 0.78,
  height: 0.75,
  topThickness: 0.045,
  z: -1.96
};

export const CAMERA_PRESETS = {
  studio: {
    label: 'Full Studio',
    position: [0.0, 1.48, 2.35],
    target: [0.0, 1.05, -1.75]
  },
  desktop: {
    label: 'Desktop Setup',
    position: [0.0, 1.32, -0.45],
    target: [0.0, 1.08, -2.02]
  },
  chair: {
    label: 'Office Chair',
    position: [1.15, 1.08, -0.05],
    target: [0.0, 0.72, -1.18]
  },
  pc: {
    label: 'PC Tower',
    position: [0.32, 0.52, -0.78],
    target: [0.98, 0.34, -1.95]
  },
  wall: {
    label: 'Wall Decor',
    position: [0.15, 1.72, 0.45],
    target: [0.15, 1.65, -2.35]
  },
  bookshelf: {
    label: 'Bookshelf',
    position: [1.1, 1.35, 0.35],
    target: [2.75, 1.25, -1.65]
  }
};

export const LIGHTING_MOODS = {
  golden: {
    label: 'Golden',
    background: 0x101114,
    sunColor: 0xffc88a,
    sunIntensity: 3.2,
    hemiSky: 0xffe4c4,
    hemiGround: 0x26211e,
    hemiIntensity: 0.62,
    fillIntensity: 0.45,
    beamOpacity: 0.14,
    exposure: 1.08
  },
  day: {
    label: 'Daylight',
    background: 0x181c22,
    sunColor: 0xfff6ea,
    sunIntensity: 3.6,
    hemiSky: 0xdbeafe,
    hemiGround: 0x2f2b27,
    hemiIntensity: 0.95,
    fillIntensity: 0.72,
    beamOpacity: 0.11,
    exposure: 1.15
  },
  night: {
    label: 'Night',
    background: 0x07080b,
    sunColor: 0x6b8cff,
    sunIntensity: 0.35,
    hemiSky: 0x2a3552,
    hemiGround: 0x111014,
    hemiIntensity: 0.25,
    fillIntensity: 0.18,
    beamOpacity: 0.02,
    exposure: 0.96
  }
};
