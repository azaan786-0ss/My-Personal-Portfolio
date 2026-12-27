# 3D character

- `website/` - a small React Three Fiber project you can run now
- `character.blend` - the editable Blender file
- `model-source/` - the Python code that generates the model, rig and animations

## Run it

```bash
cd website
npm install
npm run dev
```

## Put it in your own site

Copy `website/public/character.glb` to your `public` folder, and `Character.tsx` and `CharacterScene.tsx` from `website/src` to your components folder. Then:

```bash
npm install three @react-three/fiber @react-three/drei
```

```tsx
<div style={{ height: 600 }}>
  <CharacterScene pose="Wave" expression="smile" />
</div>
```

React 19 is required.

- **Poses:** Idle, Wave, Presenting, Coding, Thinking, Walking, Pointing
- **Expressions:** neutral, smile, thinking, surprised, focused, confident, curious, excited
- **Walking** plays on the spot. Move the character with the `position` prop on `Character`.

## Change the model with code (optional)

| File | What it makes |
| --- | --- |
| `head.py`, `run_head.py` | face, eyes, brows, mouth, glasses, expressions |
| `hair.py` | hair |
| `body.py` | clothes, shoes, hands, watch |
| `rig.py` | skeleton |
| `pose.py` | the seven animations |
| `build.py` | puts it together, bakes shading, exports |

On Mac or Linux, with Python 3.13 and Node:

```bash
cd model-source
pip install -r requirements.txt
bash build.sh
```

Copy the new `character.glb` over `website/public/character.glb`.
