import React, { useEffect, useRef, useState } from 'react';
import { CLOCK_MODES } from './constants/sceneConfig.js';
import { createAudioFoley } from './utils/audioFoley.js';
import { createWebGLEngine } from './engines/createWebGLEngine.js';
import { createCanvas3DFallbackEngine } from './engines/createCanvas3DFallbackEngine.js';
import SceneHUD from './components/SceneHUD.jsx';

export default function ArchitecturalClockScene({
  className = 'relative h-screen w-full overflow-hidden bg-[#181512]',
  showHUD = true,
}) {
  const containerRef = useRef(null);
  const engineRef = useRef(null);
  const audioRef = useRef(null);

  const [clockMode, setClockMode] = useState(CLOCK_MODES.LIVE);
  const [lighting, setLighting] = useState('gallery');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [cleanView, setCleanView] = useState(!showHUD);
  const [detachedCount, setDetachedCount] = useState(0);
  const [timeString, setTimeString] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const audio = createAudioFoley();
    audio.setEnabled(soundEnabled);
    audioRef.current = audio;

    const commonOpts = {
      container,
      audio,
      initialMode: CLOCK_MODES.LIVE,
      initialLighting: 'gallery',
      onDetachedCountChange: setDetachedCount,
      onTimeStringChange: setTimeString,
    };

    let engine = createWebGLEngine(commonOpts);
    if (!engine) {
      engine = createCanvas3DFallbackEngine(commonOpts);
    }
    engineRef.current = engine;

    return () => {
      if (engineRef.current) {
        engineRef.current.dispose();
        engineRef.current = null;
      }
      if (audioRef.current) {
        audioRef.current.dispose();
        audioRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setClockMode(clockMode);
    }
  }, [clockMode]);

  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setLighting(lighting);
    }
  }, [lighting]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.setEnabled(soundEnabled);
    }
  }, [soundEnabled]);

  return (
    <div className={className}>
      <div ref={containerRef} className="h-full w-full select-none touch-none" />
      <SceneHUD
        cleanView={cleanView}
        onToggleCleanView={() => setCleanView((prev) => !prev)}
        timeString={timeString}
        clockMode={clockMode}
        onChangeClockMode={setClockMode}
        lighting={lighting}
        onChangeLighting={setLighting}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
        detachedCount={detachedCount}
        onThrowSphere={() => engineRef.current && engineRef.current.throwSphere()}
        onDropAll={() => engineRef.current && engineRef.current.dropAll()}
        onReassemble={() => engineRef.current && engineRef.current.reassemble()}
        onResetCamera={() => engineRef.current && engineRef.current.resetCamera()}
      />
    </div>
  );
}
