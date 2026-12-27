'use client'

import { useEffect, useMemo, useRef } from 'react'
import { useFrame, type ThreeElements } from '@react-three/fiber'
import { useAnimations, useGLTF } from '@react-three/drei'
import { Bone, Euler, MathUtils, Mesh, Quaternion, type Group } from 'three'
import { clone } from 'three/addons/utils/SkeletonUtils.js'

export type Pose = 'Idle' | 'Wave' | 'Presenting' | 'Coding' | 'Thinking' | 'Walking' | 'Pointing'

/** Blendshape weights from 0 to 1 */
type Weights = Record<string, number>
const both = (name: string, w: number): Weights => ({ [`${name}Left`]: w, [`${name}Right`]: w })

export const EXPRESSIONS = {
  neutral: {},
  smile: { ...both('mouthSmile', 0.75), ...both('browOuterUp', 0.2), ...both('eyeSquint', 0.2), jawOpen: 0.4 },
  thinking: { browOuterUpLeft: 0.5, browDownRight: 0.45, mouthPucker: 0.3, mouthSmileLeft: 0.25, eyeSquintRight: 0.25 },
  surprised: { ...both('browOuterUp', 0.8), ...both('eyeWide', 1), browInnerUp: 0.8, jawOpen: 0.45, mouthFunnel: 0.75 },
  focused: { ...both('browDown', 0.9), ...both('eyeSquint', 0.55), ...both('mouthFrown', 0.2), mouthPucker: 0.15 },
  confident: { ...both('eyeBlink', 1), ...both('mouthSmile', 0.5), ...both('browOuterUp', 0.35) },
  curious: { browOuterUpLeft: 0.8, browOuterUpRight: 0.35, browInnerUp: 0.4, mouthSmileLeft: 0.55, mouthSmileRight: 0.2, eyeWideLeft: 0.4, eyeWideRight: 0.3 },
  excited: { ...both('mouthSmile', 0.9), ...both('browOuterUp', 0.65), ...both('eyeWide', 0.4), browInnerUp: 0.5, jawOpen: 1 },
} satisfies Record<string, Weights>
export type Expression = keyof typeof EXPRESSIONS

type Props = ThreeElements['group'] & {
  url?: string
  pose?: Pose
  /** A preset name, or your own blendshape weights */
  expression?: Expression | Weights
  /** Head and eyes follow the mouse */
  followPointer?: boolean
  /** The laptop and desk only ever appear in the Coding pose. Set false to hide the desk. */
  showDesk?: boolean
}

const euler = new Euler()
const turn = new Quaternion()
const parentQ = new Quaternion()
const rootQ = new Quaternion()

type LookBone = { bone: Bone; animated: Quaternion; applied: Quaternion }

/** Rotate a bone by yaw/pitch measured in the character's own space, on top of its animation */
function addLook({ bone, animated, applied }: LookBone, root: Group, yaw: number, pitch: number) {
  if (!bone.parent) return
  // three.js does not rewrite values that stay the same between frames. If the bone still holds
  // last frame's result, go back to the animated pose first, or the offset would add up.
  if (bone.quaternion.equals(applied)) bone.quaternion.copy(animated)
  animated.copy(bone.quaternion)
  root.getWorldQuaternion(rootQ).invert()
  bone.parent.getWorldQuaternion(parentQ).premultiply(rootQ)
  turn.setFromEuler(euler.set(pitch, yaw, 0, 'YXZ'))
  bone.quaternion.premultiply(turn.multiply(parentQ).premultiply(parentQ.invert()))
  applied.copy(bone.quaternion)
}

export function Character({
  url = '/character.glb',
  pose = 'Idle',
  expression = 'neutral',
  followPointer = true,
  showDesk = true,
  ...props
}: Props) {
  const group = useRef<Group>(null)
  const gltf = useGLTF(url)
  const { actions } = useAnimations(gltf.animations, group)

  // Clone so the character can be used more than once on a page
  const { scene, faces, lookBones } = useMemo(() => {
    const scene = clone(gltf.scene)
    const faces: Mesh[] = []
    const lookBones: LookBone[] = []
    scene.traverse((o) => {
      if (o instanceof Bone && /^(Head|LeftEye|RightEye)$/.test(o.name)) {
        lookBones.push({ bone: o, animated: o.quaternion.clone(), applied: new Quaternion(0, 0, 0, 0) })
      }
      if (!(o instanceof Mesh)) return
      const isGlass = o.name === 'GlassesLenses'
      o.castShadow = !isGlass
      o.receiveShadow = !isGlass && o.name !== 'Eyes'
      o.frustumCulled = false // animated limbs leave the original bounding box
      if (o.morphTargetDictionary) {
        o.morphTargetInfluences = o.morphTargetInfluences!.slice()
        faces.push(o)
      }
    })
    return { scene, faces, lookBones }
  }, [gltf.scene])

  useEffect(() => {
    const laptop = scene.getObjectByName('Laptop')
    const desk = scene.getObjectByName('Desk')
    if (laptop) laptop.visible = pose === 'Coding'
    if (desk) desk.visible = pose === 'Coding' && showDesk
  }, [scene, pose, showDesk])

  // Crossfade between poses
  useEffect(() => {
    const action = actions[pose]
    if (!action) {
      console.warn(`No clip "${pose}". Available: ${Object.keys(actions).join(', ')}`)
      return
    }
    action.reset().fadeIn(0.35).play()
    return () => {
      action.fadeOut(0.35)
    }
  }, [actions, pose])

  const look = useRef({ x: 0, y: 0 })
  const blink = useRef({ next: 2, t: 1 })
  const eased = useRef<Weights>({})

  useFrame(({ pointer, clock }, delta) => {
    const dt = Math.min(delta, 0.1)

    // Expression, plus a natural blink every few seconds
    const target: Weights = typeof expression === 'string' ? EXPRESSIONS[expression] : expression
    const b = blink.current
    if (clock.elapsedTime > b.next) {
      b.t = 0
      b.next = clock.elapsedTime + 2 + Math.random() * 3.5
    }
    b.t = Math.min(1, b.t + dt / 0.18)
    const lid = Math.sin(Math.PI * b.t)
    for (const mesh of faces) {
      const weights = mesh.morphTargetInfluences!
      for (const [name, i] of Object.entries(mesh.morphTargetDictionary!)) {
        const key = `${mesh.uuid}${name}`
        const base = MathUtils.damp(eased.current[key] ?? 0, target[name] ?? 0, 9, dt)
        eased.current[key] = base
        weights[i] = name.startsWith('eyeBlink') ? Math.max(base, lid) : base * (name.startsWith('eye') ? 1 - lid : 1)
      }
    }

    // Look at the pointer. Runs after the animation has posed the bones for this frame.
    if (!group.current) return
    const amount = followPointer ? (pose === 'Coding' ? 0.25 : 1) : 0
    look.current.x = MathUtils.damp(look.current.x, pointer.x * amount, 5, dt)
    look.current.y = MathUtils.damp(look.current.y, pointer.y * amount, 5, dt)
    const { x, y } = look.current
    for (const b of lookBones) {
      const isHead = b.bone.name === 'Head' // comes before its children, the eyes
      addLook(b, group.current, x * (isHead ? 0.42 : 0.26), -y * (isHead ? 0.22 : 0.16))
    }
  })

  return (
    <group ref={group} {...props}>
      <primitive object={scene} />
    </group>
  )
}

useGLTF.preload('/character.glb')
