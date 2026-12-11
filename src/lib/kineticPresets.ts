import type { KineticFrameTransform } from '@/lib/studioCompositor';
import type { KineticStyle } from '@/types/absurd';

export interface KineticPresetInfo {
  id: KineticStyle;
  label: string;
  description: string;
}

export const KINETIC_PRESETS: KineticPresetInfo[] = [
  {
    id: 'levitation',
    label: 'Anti-Gravity Levitation',
    description: 'Slow vertical buoyant oscillation with dynamic floor shadow scaling.',
  },
  {
    id: 'drift',
    label: 'Minimalist Drift',
    description: 'Museum-grade figure-8 suspension drift with subtle micro-tilt.',
  },
  {
    id: 'parallax',
    label: '3D Studio Parallax',
    description: 'Gentle orbital studio breath shifting key-light highlight and scale.',
  },
];

/**
 * Pure sinusoidal phase transform for seamless 0..1 periodic loops.
 */
export function computeKineticFrame(
  t: number,
  style: KineticStyle,
  amplitude = 1,
  antiGravityEnabled = true
): KineticFrameTransform {
  const phase = t * Math.PI * 2;
  const amp = amplitude * (antiGravityEnabled ? 1.15 : 0.72);

  if (style === 'levitation') {
    const bob = Math.sin(phase);
    return {
      dx: 0,
      dy: -0.022 * amp * bob,
      rotationDeg: Math.sin(phase - 0.6) * 0.65 * amp,
      scale: 1 + 0.008 * amp * bob,
      shadowScale: 1 - 0.1 * amp * bob,
      shadowOpacity: 1 - 0.14 * amp * bob,
      lightShiftX: Math.sin(phase) * 0.2,
    };
  }

  if (style === 'drift') {
    const xWave = Math.sin(phase);
    const yWave = Math.sin(phase * 2) * 0.55;
    return {
      dx: 0.014 * amp * xWave,
      dy: -0.012 * amp * yWave,
      rotationDeg: 1.05 * amp * xWave,
      scale: 1 + 0.006 * amp * Math.cos(phase),
      shadowScale: 1 - 0.06 * amp * yWave,
      shadowOpacity: 1 - 0.08 * amp * yWave,
      lightShiftX: xWave * 0.45,
    };
  }

  // 'parallax'
  const cos = Math.cos(phase);
  const sin = Math.sin(phase);
  return {
    dx: 0.011 * amp * sin,
    dy: -0.01 * amp * cos,
    rotationDeg: 0.85 * amp * sin,
    scale: 1 + 0.018 * amp * ((cos + 1) * 0.5 - 0.5),
    shadowScale: 1 + 0.08 * amp * sin,
    shadowOpacity: 1 - 0.08 * amp * cos,
    lightShiftX: sin * 0.85,
  };
}
