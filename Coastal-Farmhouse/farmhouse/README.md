# Tech Farmhouse Village

Open Coastal-Farmhouse.html in a WebGL 2 browser for the standalone interactive scene. No internet connection is needed. Drag to orbit and scroll or pinch to zoom. The sky button cycles through Golden Morning, Warm Sunset and Clear Noon. The pause button stops waves, palm fronds, cloud and grass motion.

The beach is the starting view. Click the wooden sign or **Take village road** to follow the gravel lane to the house. **Farmhouse** jumps directly there and **Beach** returns to the shore. The guided trip respects reduced-motion preferences.

Change the name under **Layers → Village sign**. The browser remembers edits locally when storage is available. Change VILLAGE_NAME in coast.js to set the default for everyone. **Layers → Water & waves** offers three water palettes, wave height, frequency, speed and foam.

Use **Layers → Sky & terrain settings** for sun height, direction, haze, wind, cloud scale, grass, soil moisture, road wetness, grid and wireframe. Garden frames the simulator's four raised beds. Front and Gable use isolated elevations. Plan shows the road network and property from above.

## Local development

From the farmhouse directory, use Node 22 and run

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 5173
```

Open the URL printed by Vite. Run `npm test` for the house, GLB round trip, graded pad, coast elevations and road mask checks. Run `npm run build` for the production web bundle.

## Scene integration

The environment code comes from the provided tech_farmhouse_simulator_codebase.md. Its Three.js scene functions and shaders were extracted from the React component so the existing viewer can share one renderer and camera. No React or Tailwind dependency is required.

- beach.js adapts the curved wave mesh, surf and sand shaders, pier, rocks, umbrella and palms from beach_wave_simulator.tsx. The ocean and sand share the farmhouse sky, fog and sun. The original separate React viewer and post-processing pipeline are omitted. Reflections and sand coloration are adjusted for the shared renderer.
- coast.js stores the local beach origin at world (47, 0, 6), the road control points and the shoreline equations. sign.js generates the timber sign with a dynamic canvas texture.
- environment.js contains the supplied atmospheric dome, moving clouds, themed lighting, grass, hills, fences, roads and four raised beds. HOUSE_PLACEMENT uses x = −1.5 m, z = −0.5 m and yaw = 0.35 radians. The terrain is flattened locally beneath the foundation, deck and carport. Two short gravel links join the new entrance and bay to the supplied driveway.
- demo.js places the house and its study together at grade. It contains camera presets and binds the environment controls. lighting.js adds the house fixtures and contact shading. The previous sky and site are removed from this version.
- phase4.js builds the editable farmhouse with its attached planting beds, paving, rainwater collection and porch lighting fixtures. The simulator supplies the wider landscape and vegetable garden. Units are metres, Y is up and the local front is +Z.

## Reuse inside a Three.js application

Use Three.js 0.182.0 with the sibling source modules. The environment requires a browser with Canvas 2D and WebGL 2.

```js
import {createBeach} from './beach.js';
import {createFarmhouse} from './phase4.js';
import {createEnvironment, HOUSE_PLACEMENT, getTerrainHeight} from './environment.js';
import {disposeFoundation} from './foundation.js';

renderer.shadowMap.enabled = true;
const env = createEnvironment(scene, renderer);
const beach = createBeach(env, scene.fog);
const house = createFarmhouse();
const {x, z, rotY} = HOUSE_PLACEMENT;
house.position.set(x, getTerrainHeight(x, z), z);
house.rotation.y = rotY;
scene.add(house);
env.setTheme('morning'); // 'sunset' and 'noon' are also available
// In your render loop call env.update(deltaSeconds) and beach.update(deltaSeconds) before rendering.
// When moving objects, set renderer.shadowMap.needsUpdate = true.
// On teardown call beach.dispose(), env.dispose() and disposeFoundation(house).
```

Keep the camera far plane above the 260 m sky radius. The supplied viewer uses 420 m. Changes to the building footprint may require adjusting padDistance and the gravel link points in environment.js. The source uses visual estimates from a single image.

The optional command `npm test -- ../House-only.glb` exports the local house geometry. The animated sky, terrain, roads, controls and lighting depend on the live Three.js scene. Use the complete HTML or the source project to keep them.
