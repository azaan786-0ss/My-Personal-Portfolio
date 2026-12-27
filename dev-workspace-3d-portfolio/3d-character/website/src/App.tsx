import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { useProgress } from '@react-three/drei'
import { MathUtils, Vector3, type PerspectiveCamera } from 'three'
import { CharacterScene } from './CharacterScene'
import { EXPRESSIONS, type Expression, type Pose } from './Character'

const POSES: { pose: Pose; label: string; expression: Expression }[] = [
  { pose: 'Idle', label: 'Idle', expression: 'neutral' },
  { pose: 'Wave', label: 'Wave', expression: 'smile' },
  { pose: 'Presenting', label: 'Presenting', expression: 'smile' },
  { pose: 'Coding', label: 'Coding', expression: 'focused' },
  { pose: 'Thinking', label: 'Thinking', expression: 'thinking' },
  { pose: 'Walking', label: 'Walking', expression: 'neutral' },
  { pose: 'Pointing', label: 'Pointing', expression: 'curious' },
]
const look = new Vector3(0, 0.95, 0)

function CameraRig({ close }: { close: boolean }) {
  useFrame(({ camera, size }, dt) => {
    const cam = camera as PerspectiveCamera
    const half = Math.tan(MathUtils.degToRad(cam.fov / 2))
    const [h, w, y] = close ? [0.62, 0.52, 1.56] : [2.15, 1.55, 0.93]
    const d = Math.max(h, w / (size.width / size.height)) / 2 / half
    const k = Math.min(dt, 0.1)
    look.y = MathUtils.damp(look.y, y, 5, k)
    cam.position.set(0, MathUtils.damp(cam.position.y, y + (close ? 0 : 0.08), 5, k), MathUtils.damp(cam.position.z, d, 5, k))
    cam.lookAt(look)
  })
  return null
}

export default function App() {
  const [pose, setPose] = useState<Pose>('Wave')
  const [expression, setExpression] = useState<Expression>('smile')
  const [turn, setTurn] = useState(0)
  const [close, setClose] = useState(false)
  const [follow, setFollow] = useState(true)
  const drag = useRef<{ x: number; turn: number } | null>(null)
  const { progress, active, errors } = useProgress()
  const wrap = (deg: number) => MathUtils.euclideanModulo(deg + 180, 360) - 180

  return (
    <main>
      <div
        className="stage"
        onPointerDown={(e) => { drag.current = { x: e.clientX, turn }; e.currentTarget.setPointerCapture(e.pointerId) }}
        onPointerMove={(e) => { if (drag.current) setTurn(Math.round(wrap(drag.current.turn + (e.clientX - drag.current.x) * 0.5))) }}
        onPointerUp={() => { drag.current = null }}
        onPointerCancel={() => { drag.current = null }}
      >
        <CharacterScene url="./character.glb" pose={pose} expression={expression} followPointer={follow} rotation={MathUtils.degToRad(turn)}>
          <CameraRig close={close} />
        </CharacterScene>
      </div>
      <header>
        <h1>3D character</h1>
        <p className={errors.length || active ? 'busy' : ''}>{errors.length ? 'The model could not be loaded. Reload the page to try again.' : active ? `Loading ${Math.round(progress)}%` : 'Drag to turn the character. The eyes follow your pointer.'}</p>
      </header>
      <section className="panel">
        <div className="row" role="group" aria-label="Pose">
          <span>Pose</span>
          <div className="chips">
            {POSES.map((p) => (
              <button key={p.pose} aria-pressed={pose === p.pose} onClick={() => { setPose(p.pose); setExpression(p.expression) }}>{p.label}</button>
            ))}
          </div>
        </div>
        <div className="row" role="group" aria-label="Expression">
          <span>Face</span>
          <div className="chips">
            {(Object.keys(EXPRESSIONS) as Expression[]).map((e) => (
              <button key={e} aria-pressed={expression === e} onClick={() => setExpression(e)}>{e[0].toUpperCase() + e.slice(1)}</button>
            ))}
          </div>
        </div>
        <div className="row tools">
          <label htmlFor="turn">Turn</label>
          <input id="turn" type="range" min={-180} max={180} value={turn} onChange={(e) => setTurn(+e.target.value)} />
          <button aria-pressed={close} onClick={() => setClose(!close)}>Close-up</button>
          <button aria-pressed={follow} onClick={() => setFollow(!follow)}>Follow pointer</button>
        </div>
      </section>
    </main>
  )
}
