import * as THREE from 'three';
import { CINEMATIC_STATES, TIMELINE } from '../config/constants.js';

function smoothstep(edge0, edge1, x) {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function easeInOutCubic(t) {
  const x = THREE.MathUtils.clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

const MONITOR_WAIT_DURATION = 2.0;  // 2s pause while centered on the 3D monitor
const MONITOR_GLIDE_DURATION = 1.5; // Slow cinematic 1.5s glide into the website
const MONITOR_EXIT_DURATION = 0.45;

export class CinematicController {
  constructor({ sceneManager, character, companion, hardware, skillWall, furniture, overlays }) {
    this.sceneManager = sceneManager;
    this.camera = sceneManager.camera;
    this.controls = sceneManager.controls;
    this.character = character;
    this.companion = companion;
    this.hardware = hardware;
    this.skillWall = skillWall;
    this.furniture = furniture;
    this.overlays = overlays;

    this.active = true;
    this.interactionLocked = false;
    this.targetProgress = 0;
    this.currentProgress = 0;

    // 4-State Interactive Skill Wall Exhibition Machine
    this.skillWallState = CINEMATIC_STATES.APPROACH_SKILL_WALL;
    this.savedProgress = TIMELINE.SKILL_WALL_PAUSE_PROGRESS;
    this.pauseEnteredAt = 0;
    this.continueScrollAccum = 0;
    this.continueTriggered = false;

    // Act II Automatic Monitor Entry Shot (2s hold -> 1.5s slow glide -> full-screen website)
    this.monitorEntryState = 'idle'; // 'idle' | 'waiting' | 'gliding' | 'inside' | 'exiting' | 'dismissed'
    this.monitorWaitEnteredAt = 0;
    this.monitorWaitElapsed = 0;
    this.monitorGlideElapsed = 0;
    this.monitorExitElapsed = 0;
    this.monitorExitToSkills = false;
    this.monitorEntryAlpha = 0;
    this.glideStartPos = new THREE.Vector3();
    this.glideStartLook = new THREE.Vector3();
    this.glideStartFov = 37.5;

    this._buildCurves();
    this._bindScrollInputs();
    this._onResize = () => this._buildCurves();
    window.addEventListener('resize', this._onResize);
  }

  _getMonitorFitZ() {
    const aspect = Math.max(0.6, (window.innerWidth || 1280) / (window.innerHeight || 720));
    const fovRad = THREE.MathUtils.degToRad(37.5);
    const halfTanV = Math.tan(fovRad / 2);
    // Curved ultrawide bezel outer bounds (1.15m x 0.47m) + slight breathing margin
    const targetW = 1.22;
    const targetH = 0.52;
    const distV = (targetH / 2) / halfTanV;
    const distH = (targetW / 2) / (halfTanV * aspect);
    const frontEdgeZ = -2.06;
    return frontEdgeZ + THREE.MathUtils.clamp(Math.max(distV, distH), 0.78, 2.2);
  }

  _buildCurves() {
    const fitZ = this._getMonitorFitZ();
    const sweepZ = Math.min(-0.52, fitZ + 0.18);

    // Act 1 (0 -> 0.44) & Act 2 (0.44 -> 0.64): Rear Establishing -> Centered Full Monitor View (2s hold before glide)
    this.act12PosCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0.0, 1.82, 1.62),         // Wide symmetrical rear view above desk
        new THREE.Vector3(0.0, 1.48, 0.62),         // Lowering smoothly to eye level while dollying in
        new THREE.Vector3(-0.34, 1.32, -0.34),      // Subtle diagonal shift behind left shoulder (Act 1 end)
        new THREE.Vector3(-0.42, 1.24, sweepZ),     // Gentle three-quarter left sweep facing the monitor
        new THREE.Vector3(-0.14, 1.21, fitZ + 0.08), // Gliding horizontally to center of display
        new THREE.Vector3(0.0, 1.2, fitZ)           // Exact centered monitor framing for the 2s pause
      ],
      false,
      'centripetal'
    );

    this.act12LookCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0.0, 1.18, -1.78),
        new THREE.Vector3(0.0, 1.22, -1.96),
        new THREE.Vector3(-0.08, 1.21, -2.08),
        new THREE.Vector3(-0.04, 1.2, -2.12),
        new THREE.Vector3(0.0, 1.2, -2.12),
        new THREE.Vector3(0.0, 1.2, -2.12)
      ],
      false,
      'centripetal'
    );

    // Act 3 (0.72 -> 1.0): Pull back from Monitor Fit -> Rightward Dolly -> Interactive Skill Wall -> Wide 3/4 Finale
    this.act3PosCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0.0, 1.2, fitZ),          // Starts cleanly from exact full-monitor fit view
        new THREE.Vector3(0.24, 1.28, fitZ + 0.24), // Smooth pull back around right side of monitor
        new THREE.Vector3(0.45, 1.42, -0.42),       // Rightward orbit revealing Skill Wall
        new THREE.Vector3(0.62, 1.44, -0.35),       // Exact SKILL_WALL_INTERACTIVE_PAUSE sweet spot (~0.86)
        new THREE.Vector3(-0.55, 1.56, 1.38)        // Stable 3/4 wide finale framing monitor & Skill Wall
      ],
      false,
      'centripetal'
    );

    this.act3LookCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0.0, 1.2, -2.12),
        new THREE.Vector3(0.85, 1.28, -1.65),
        new THREE.Vector3(2.45, 1.4, -0.68),
        new THREE.Vector3(3.16, 1.44, -0.35),       // Centered squarely on the interactive Skill Wall
        new THREE.Vector3(1.18, 1.28, -1.12)        // Balanced wide composition of workstation & Skill Wall
      ],
      false,
      'centripetal'
    );
  }

  _isMobile() {
    return window.innerWidth < 768;
  }

  setInteractionLocked(locked) {
    this.interactionLocked = locked;
  }

  _bindScrollInputs() {
    this._onWheel = (e) => {
      if (!this.active || this.interactionLocked) return;
      e.preventDefault();
      this._handleScrollDelta(e.deltaY);
    };

    let touchY = null;
    this._onTouchStart = (e) => {
      if (!this.active || this.interactionLocked || e.touches.length !== 1) return;
      touchY = e.touches[0].clientY;
    };
    this._onTouchMove = (e) => {
      if (!this.active || this.interactionLocked || touchY === null || e.touches.length !== 1) return;
      const dy = (touchY - e.touches[0].clientY) * 2.2;
      touchY = e.touches[0].clientY;
      this._handleScrollDelta(dy);
    };

    this._onKeyDown = (e) => {
      if (!this.active || this.interactionLocked) return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        this._handleScrollDelta(110);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        this._handleScrollDelta(-110);
      }
    };

    window.addEventListener('wheel', this._onWheel, { passive: false });
    window.addEventListener('touchstart', this._onTouchStart, { passive: true });
    window.addEventListener('touchmove', this._onTouchMove, { passive: true });
    window.addEventListener('keydown', this._onKeyDown);
  }

  isInsideMonitorWebsite() {
    return this.monitorEntryState === 'inside' || this.monitorEntryState === 'gliding' || this.monitorEntryState === 'exiting';
  }

  triggerMonitorEntryNow() {
    if (!this.active) return;
    if (this.monitorEntryState === 'gliding' || this.monitorEntryState === 'inside') return;
    this.targetProgress = Math.max(TIMELINE.MONITOR_ENTRY_END, Math.min(0.68, this.currentProgress));
    this.glideStartPos.copy(this.camera.position);
    this.glideStartLook.set(0.0, 1.2, -2.12);
    this.glideStartFov = this.camera.fov;
    this.monitorEntryState = 'gliding';
    this.monitorGlideElapsed = 0;
    if (this.overlays.updateMonitorEntryCue) this.overlays.updateMonitorEntryCue(false, 0);
  }

  exitMonitorWebsite(continueToSkills = false) {
    if (this.monitorEntryState !== 'inside' && this.monitorEntryState !== 'gliding') return;
    this.monitorEntryState = 'exiting';
    this.monitorExitElapsed = 0;
    this.monitorExitToSkills = Boolean(continueToSkills);
  }

  _resetMonitorEntryState() {
    this.monitorEntryState = 'idle';
    this.monitorWaitElapsed = 0;
    this.monitorGlideElapsed = 0;
    this.monitorExitElapsed = 0;
    this.monitorEntryAlpha = 0;
    if (this.overlays.updateMonitorScreen) this.overlays.updateMonitorScreen(0, false);
    if (this.overlays.updateMonitorEntryCue) this.overlays.updateMonitorEntryCue(false, 0);
  }

  _handleScrollDelta(deltaY) {
    // Once inside the full-screen website (or gliding into/out of it), lock 3D timeline scrolling
    if (
      this.monitorEntryState === 'inside' ||
      this.monitorEntryState === 'gliding' ||
      this.monitorEntryState === 'exiting'
    ) {
      return;
    }

    // Ignore downward scroll inertia while waiting on the centered monitor so trackpad momentum never cancels entry.
    // A deliberate upward scroll after 450ms smoothly backs out toward Act I.
    if (this.monitorEntryState === 'waiting') {
      if (deltaY < -35 && performance.now() - this.monitorWaitEnteredAt > 450) {
        this.monitorWaitElapsed = 0;
        this.monitorEntryState = 'idle';
        if (this.overlays.updateMonitorEntryCue) this.overlays.updateMonitorEntryCue(false, 0);
        this.targetProgress = Math.max(0, TIMELINE.MONITOR_ENTRY_END - 0.06);
      }
      return;
    }

    // When Skill Wall interactive pause is active, lock the timeline and prevent scroll conflicts
    if (
      this.skillWallState === CINEMATIC_STATES.SKILL_WALL_INTERACTIVE_PAUSE ||
      this.skillWallState === CINEMATIC_STATES.CONTINUE_INVITATION
    ) {
      // Allow scrolling UP to gently return back toward Act 2 if desired
      if (deltaY < -30 && performance.now() - this.pauseEnteredAt > 450) {
        this._exitSkillWallPauseToPrevious();
        return;
      }

      // Guard against leftover scroll inertia immediately after entering pause
      if (performance.now() - this.pauseEnteredAt < 650) return;

      // Require deliberate downward scroll past continuation threshold
      if (deltaY > 0 && this.skillWallState === CINEMATIC_STATES.CONTINUE_INVITATION) {
        this.continueScrollAccum = Math.min(1, this.continueScrollAccum + deltaY / 520);
        this.overlays.setContinueThresholdProgress(this.continueScrollAccum);
        if (this.continueScrollAccum >= 1) {
          this.resumeJourney();
        }
      }
      return;
    }

    const next = THREE.MathUtils.clamp(this.targetProgress + deltaY * 0.00032, 0, TIMELINE.END);

    // Catch the user cleanly at dead-center on the monitor (just like the Skill Wall pause)
    if (
      this.monitorEntryState === 'idle' &&
      this.targetProgress < TIMELINE.MONITOR_ENTRY_END &&
      next >= TIMELINE.MONITOR_ENTRY_END
    ) {
      this.targetProgress = TIMELINE.MONITOR_ENTRY_END;
      this.monitorEntryState = 'waiting';
      this.monitorWaitEnteredAt = performance.now();
      this.monitorWaitElapsed = 0;
      if (this.overlays.updateMonitorEntryCue) this.overlays.updateMonitorEntryCue(true, 0);
      return;
    }

    // Detect crossing into the Skill Wall interactive exhibition pause point
    if (
      this.skillWallState === CINEMATIC_STATES.APPROACH_SKILL_WALL &&
      this.targetProgress < TIMELINE.SKILL_WALL_PAUSE_PROGRESS &&
      next >= TIMELINE.SKILL_WALL_PAUSE_PROGRESS
    ) {
      this.enterSkillWallPause();
      return;
    }

    this.targetProgress = next;
  }

  enterSkillWallPause() {
    this.savedProgress = TIMELINE.SKILL_WALL_PAUSE_PROGRESS;
    this.targetProgress = this.savedProgress;
    this.skillWallState = CINEMATIC_STATES.SKILL_WALL_INTERACTIVE_PAUSE;
    this.pauseEnteredAt = performance.now();
    this.continueScrollAccum = 0;
    this.continueTriggered = false;

    this.overlays.setContinueThresholdProgress(0);
    if (this._isMobile()) {
      this.overlays.showMobileSkillsSheet(true);
    } else {
      if (this.skillWall) {
        this.overlays.showSkillInspector(true, this.skillWall.getActiveCategory(), null);
      }
    }

    // Reveal the minimal continuation invitation calmly after pause settles
    clearTimeout(this._inviteTimer);
    this._inviteTimer = setTimeout(() => {
      if (this.active && this.skillWallState === CINEMATIC_STATES.SKILL_WALL_INTERACTIVE_PAUSE) {
        this.skillWallState = CINEMATIC_STATES.CONTINUE_INVITATION;
        this.overlays.showContinueInvitation(true);
      }
    }, 650);
  }

  _exitSkillWallPauseToPrevious() {
    clearTimeout(this._inviteTimer);
    this.skillWallState = CINEMATIC_STATES.APPROACH_SKILL_WALL;
    this.continueScrollAccum = 0;
    this.overlays.showContinueInvitation(false);
    this.overlays.showSkillInspector(false);
    this.overlays.showMobileSkillsSheet(false);
    this.targetProgress = TIMELINE.SKILL_WALL_PAUSE_PROGRESS - 0.05;
  }

  resumeJourney() {
    if (this.continueTriggered) return;
    this.continueTriggered = true;
    clearTimeout(this._inviteTimer);

    this.skillWallState = CINEMATIC_STATES.RESUME_JOURNEY;
    this.overlays.showContinueInvitation(false);
    this.overlays.showSkillInspector(false);
    this.overlays.showMobileSkillsSheet(false);

    // Resume from the exact saved progress without restarting or jumping
    this.currentProgress = this.savedProgress;
    this.targetProgress = Math.min(TIMELINE.END, this.savedProgress + 0.075);
  }

  isSkillWallInteractive() {
    return (
      !this.active ||
      this.skillWallState === CINEMATIC_STATES.SKILL_WALL_INTERACTIVE_PAUSE ||
      this.skillWallState === CINEMATIC_STATES.CONTINUE_INVITATION
    );
  }

  enterCinematic(resetToStart = true) {
    this.active = true;
    this.controls.enabled = false;
    this.furniture.setChairSwivel(0);

    if (resetToStart) {
      this.targetProgress = 0;
      this.currentProgress = 0;
      this.skillWallState = CINEMATIC_STATES.APPROACH_SKILL_WALL;
      this.continueScrollAccum = 0;
      this.continueTriggered = false;
    }

    this.overlays.setCinematicMode(true);
    this.overlays.showContinueInvitation(false);
    this.overlays.showSkillInspector(false);
    this.overlays.showMobileSkillsSheet(false);
    this._resetMonitorEntryState();
  }

  exitToFreeOrbit() {
    this.active = false;
    clearTimeout(this._inviteTimer);
    this.controls.enabled = true;
    this.camera.fov = 45;
    this.camera.updateProjectionMatrix();
    this.sceneManager.setDepthOfField(2.2, 0.0);
    this.hardware.setPortalOpacity(0);
    if (this.skillWall) this.skillWall.setRevealProgress(1);
    if (this.character) this.character.releaseFromCinematic();
    if (this.companion) this.companion.setCinematicHidden(false);
    if (this.furniture?.chairRoot) this.furniture.chairRoot.visible = true;

    this.overlays.setCinematicMode(false);
    this.overlays.updateHeroReveal(0);
    this._resetMonitorEntryState();
    this.overlays.showContinueInvitation(false);
    this.overlays.showSkillInspector(false);
    this.overlays.showMobileSkillsSheet(false);
  }

  dispose() {
    clearTimeout(this._inviteTimer);
    window.removeEventListener('wheel', this._onWheel);
    window.removeEventListener('touchstart', this._onTouchStart);
    window.removeEventListener('touchmove', this._onTouchMove);
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('resize', this._onResize);
  }

  update(delta) {
    if (!this.active) return;

    const dt = Math.min(delta, 0.05);

    // Handle active Act II Monitor Entry / Hold / Exit transition before normal scroll update
    if (this.monitorEntryState === 'gliding') {
      this.monitorGlideElapsed += dt;
      const rawT = THREE.MathUtils.clamp(this.monitorGlideElapsed / MONITOR_GLIDE_DURATION, 0, 1);
      const eased = easeInOutCubic(rawT);

      const endZ = this.glideStartPos.z - 0.56;
      this.camera.position.set(
        THREE.MathUtils.lerp(this.glideStartPos.x, 0.0, eased),
        THREE.MathUtils.lerp(this.glideStartPos.y, 1.2, eased),
        THREE.MathUtils.lerp(this.glideStartPos.z, endZ, eased)
      );
      this.camera.lookAt(0.0, 1.2, -2.12);
      const nextFov = THREE.MathUtils.lerp(this.glideStartFov, 33.0, eased);
      if (Math.abs(this.camera.fov - nextFov) > 0.02) {
        this.camera.fov = nextFov;
        this.camera.updateProjectionMatrix();
      }
      this.sceneManager.setDepthOfField(1.0, 0.0);

      const screenAlpha = smoothstep(0.32, 0.94, eased);
      this.monitorEntryAlpha = screenAlpha;
      if (this.overlays.updateMonitorScreen) {
        this.overlays.updateMonitorScreen(screenAlpha, rawT >= 1);
      }
      if (this.overlays.updateMonitorEntryCue) this.overlays.updateMonitorEntryCue(false, 0);
      this.overlays.updateScrollProgress(this.currentProgress, 'Act II · Entering Portfolio');

      if (rawT >= 1) {
        this.monitorEntryState = 'inside';
        this.overlays.updateScrollProgress(this.currentProgress, 'Act II · Interactive Portfolio');
      }
      return;
    }

    if (this.monitorEntryState === 'inside') {
      if (this.overlays.updateMonitorScreen) this.overlays.updateMonitorScreen(1, true);
      return;
    }

    if (this.monitorEntryState === 'exiting') {
      this.monitorExitElapsed += dt;
      const rawT = THREE.MathUtils.clamp(this.monitorExitElapsed / MONITOR_EXIT_DURATION, 0, 1);
      const eased = easeInOutCubic(rawT);
      const fitZ = this._getMonitorFitZ();

      this.camera.position.set(0.0, 1.2, THREE.MathUtils.lerp(fitZ - 0.56, fitZ, eased));
      this.camera.lookAt(0.0, 1.2, -2.12);
      const nextFov = THREE.MathUtils.lerp(33.0, 37.5, eased);
      if (Math.abs(this.camera.fov - nextFov) > 0.02) {
        this.camera.fov = nextFov;
        this.camera.updateProjectionMatrix();
      }

      const screenAlpha = 1 - eased;
      this.monitorEntryAlpha = screenAlpha;
      if (this.overlays.updateMonitorScreen) this.overlays.updateMonitorScreen(screenAlpha, false);

      if (rawT >= 1) {
        this.monitorEntryState = 'dismissed';
        this.monitorEntryAlpha = 0;
        if (this.monitorExitToSkills) {
          this.monitorExitToSkills = false;
          this.currentProgress = TIMELINE.HERO_HOLD_END;
          this.targetProgress = TIMELINE.SKILL_WALL_PAUSE_PROGRESS;
        }
      }
      return;
    }

    const damp = 1 - Math.exp(-5.2 * dt);
    this.currentProgress = THREE.MathUtils.lerp(this.currentProgress, this.targetProgress, damp);
    const p = this.currentProgress;

    // Reset monitor auto-entry if user scrolls away from the monitor view
    if (p < 0.54 || p > 0.74) {
      if (this.monitorEntryState !== 'idle') {
        this.monitorEntryState = 'idle';
        this.monitorWaitElapsed = 0;
        if (this.overlays.updateMonitorEntryCue) this.overlays.updateMonitorEntryCue(false, 0);
      }
    }

    // 1. Camera Path, Lens & Depth of Field
    const pos = new THREE.Vector3();
    const look = new THREE.Vector3();
    let fov = 46;
    let dofFocus = 2.4;
    let dofAperture = 0.0;

    if (p <= TIMELINE.HERO_HOLD_END) {
      const t12 = THREE.MathUtils.clamp(p / TIMELINE.MONITOR_ENTRY_END, 0, 1);
      this.act12PosCurve.getPoint(t12, pos);
      this.act12LookCurve.getPoint(t12, look);

      // Act 1: 35mm wide (46°) -> 50mm close over-the-shoulder (37.5°), then gently opens into monitor
      const act1Blend = smoothstep(0.0, TIMELINE.ACT1_END, p);
      fov = THREE.MathUtils.lerp(46, 37.5, act1Blend);

      // Disable Bokeh DOF when approaching/zooming into the monitor so screen text stays razor sharp
      const dofIn = smoothstep(0.08, 0.22, p);
      const dofOut = 1 - smoothstep(0.24, 0.34, p);
      dofFocus = THREE.MathUtils.lerp(2.6, 1.35, act1Blend);
      dofAperture = 0.00018 * dofIn * dofOut;
    } else {
      const t3 = THREE.MathUtils.clamp((p - TIMELINE.HERO_HOLD_END) / (TIMELINE.END - TIMELINE.HERO_HOLD_END), 0, 1);
      this.act3PosCurve.getPoint(t3, pos);
      this.act3LookCurve.getPoint(t3, look);

      // Gradually widen to 50° for the 3/4 wide finale while keeping monitor & Skill Wall razor sharp
      const widen = smoothstep(0.86, 1.0, p);
      fov = THREE.MathUtils.lerp(39.5, 49.5, widen);
      dofFocus = pos.distanceTo(look);
      dofAperture = 0.0;
    }

    this.camera.position.copy(pos);
    this.camera.lookAt(look);
    if (Math.abs(this.camera.fov - fov) > 0.02) {
      this.camera.fov = fov;
      this.camera.updateProjectionMatrix();
    }
    this.sceneManager.setDepthOfField(dofFocus, dofAperture);

    // 2. Act II Monitor Pause (2.0s) -> Automatic Slow Cinematic Glide (1.5s) -> Full-Screen Website
    this.hardware.setPortalOpacity(0);
    this.overlays.updateHeroReveal(0, p);

    const inMonitorZone = p >= 0.60 && p <= 0.72;
    const settledAtTarget = Math.abs(this.targetProgress - p) < 0.018;

    if (this.monitorEntryState === 'waiting') {
      // Only begin counting the 2.0s hold once the camera actually settles squarely on the monitor
      if (settledAtTarget && p >= 0.60 && !this.interactionLocked) {
        this.monitorWaitElapsed += dt;
        const cueProgress = Math.min(1, this.monitorWaitElapsed / MONITOR_WAIT_DURATION);
        if (this.overlays.updateMonitorEntryCue) this.overlays.updateMonitorEntryCue(true, cueProgress);
        if (this.monitorWaitElapsed >= MONITOR_WAIT_DURATION) {
          this.triggerMonitorEntryNow();
        }
      } else {
        if (this.overlays.updateMonitorEntryCue) this.overlays.updateMonitorEntryCue(true, 0);
      }
    } else if (inMonitorZone && settledAtTarget && this.monitorEntryState === 'idle' && !this.interactionLocked) {
      // Also trigger cleanly if the user eases gently into the centered monitor zone without crossing 0.64
      this.monitorEntryState = 'waiting';
      this.monitorWaitEnteredAt = performance.now();
      this.monitorWaitElapsed = 0;
      if (this.overlays.updateMonitorEntryCue) this.overlays.updateMonitorEntryCue(true, 0);
    }

    // Hide the seated character and chair backrest while the camera sits directly behind the chair during the monitor view
    const hideForMonitorView = p >= 0.48 && p <= 0.74;
    if (this.companion) {
      this.companion.setCinematicHidden(hideForMonitorView);
    }
    if (this.furniture?.chairRoot) {
      this.furniture.chairRoot.visible = !hideForMonitorView;
    }

    // 3. Developer Typing, Posture Settle & Natural Head Turn toward Skill Wall
    const typingWeight = 1 - smoothstep(0.3, 0.44, p);
    const headTurnWeight = smoothstep(0.74, 0.86, p);
    const headTurnRad = -0.46 * headTurnWeight; // Subtle ~26° rightward glance toward right wall
    if (this.character) this.character.snapSeatedForCinematic(typingWeight, headTurnRad);

    // 4. Progressive Skill Wall Architectural Reveal
    const skillReveal = smoothstep(0.73, 0.85, p);
    if (this.skillWall) this.skillWall.setRevealProgress(skillReveal);

    // 5. Update Scroll Progress HUD Label
    let chapterLabel = 'Act I · The Studio';
    if (p >= TIMELINE.ACT1_END && p < TIMELINE.HERO_HOLD_END) {
      chapterLabel = 'Act II · The Monitor';
    } else if (
      this.skillWallState === CINEMATIC_STATES.SKILL_WALL_INTERACTIVE_PAUSE ||
      this.skillWallState === CINEMATIC_STATES.CONTINUE_INVITATION
    ) {
      chapterLabel = 'Act III · Skill Wall Exhibition';
    } else if (p >= TIMELINE.HERO_HOLD_END) {
      chapterLabel = 'Act III · Technical Architecture';
    }
    this.overlays.updateScrollProgress(p, chapterLabel);
  }
}
