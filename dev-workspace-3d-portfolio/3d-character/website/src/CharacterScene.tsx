      'use client'

import { Suspense, type ReactNode } from 'react'
import { Canvas } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer } from '@react-three/drei'
import { Character, type Expression, type Pose } from './Character'

type Props = {
  url?: string
  pose?: Pose
  expression?: Expression
  followPointer?: boolean
  /** Turn the character, in radians */
  rotation?: number
  camera?: { position: [number, number, number]; fov: number }
  children?: ReactNode
}

/** The purple studio look from the character sheet. The canvas is transparent, so your page shows through. */
export function CharacterScene({ url, pose, expression, followPointer, rotation = 0, camera, children }: Props) {
  return (
    <Canvas shadows dpr={[1, 2]} camera={camera ?? { position: [0, 1.05, 4.6], fov: 26 }} onCreated={(s) => s.camera.lookAt(0, 0.95, 0)}>
      <hemisphereLight args={['#cfc4ff', '#5a4a7a', 1.5]} />
      <directionalLight
        position={[-1.6, 3, 4.2]} intensity={3.1} color="#ffeadb" castShadow
        shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.02}
        shadow-camera-left={-1.4} shadow-camera-right={1.4} shadow-camera-top={2.2} shadow-camera-bottom={-1.4}
      />
      <directionalLight position={[3, 1.4, 3.5]} intensity={1.1} color="#e6d8ff" />
      {/* purple rim lights, always behind the character */}
      <directionalLight position={[-2.6, 2.6, -3.8]} intensity={2.4} color="#8a5cff" />
      <directionalLight position={[2.6, 2.4, -3.8]} intensity={2.4} color="#9a62ff" />
      <Environment resolution={128} frames={1} environmentIntensity={0.9}>
        <Lightformer intensity={2.5} position={[-2, 3, 4]} scale={[4, 2, 1]} color="#fff1e6" />
        <Lightformer intensity={1.2} position={[4, 1, 1]} scale={[2, 4, 1]} color="#b9a5ff" />
        <Lightformer intensity={1.2} position={[-4, 1, -1]} scale={[2, 4, 1]} color="#8a6bff" />
      </Environment>
      <Suspense fallback={null}>
        <Character url={url} pose={pose} expression={expression} followPointer={followPointer} rotation-y={rotation} />
        <ContactShadows position={[0, 0.001, 0]} opacity={0.55} scale={3.2} blur={2.4} far={0.9} color="#0a0618" />
      </Suspense>
      {children}
    </Canvas>
  )
}
