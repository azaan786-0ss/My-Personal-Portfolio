// The shoreline functions in beach_wave_simulator.tsx use coordinates relative to the bay.
export const BEACH_X=47, BEACH_Z=6;
export const COAST_ROAD=[[18.95,-5.6],[22,-4.85],[26,-3],[30,1],[34,3.85],[38,8.45],[41,11.2],[43.4,12.4],[46.1,12.7]];
export const VILLAGE_NAME='Tech Farmhouse Village';

/**
 * Computes the X coordinate of the shoreline for a given Z coordinate.
 * Sweeps gracefully from the bottom-center foreground around a curved bay toward the pier.
 */
export function getShorelineX(z) {
  return (
    -0.8 +
    Math.sin(z * 0.09 + 0.55) * 3.1 +
    Math.cos(z * 0.045) * 1.4 -
    z * 0.17
  );
}

/**
 * Computes stylized beach terrain elevation at (x, z).
 * Gently sloping golden beach with subtle dunes on the far left.
 */
export function getBeachHeight(x, z) {
  const shoreX = getShorelineX(z);
  const distFromShore = shoreX - x; // Positive = inland (left), Negative = ocean (right)

  if (distFromShore < 0) {
    return Math.max(-4.5, distFromShore * 0.15);
  }

  const baseSlope = Math.pow(distFromShore, 1.06) * 0.085;
  const duneUndulation =
    Math.max(0, distFromShore - 7.5) *
    0.045 *
    (Math.sin(z * 0.13 + x * 0.08) * 0.5 + 0.6);
  return baseSlope + duneUndulation;
}
