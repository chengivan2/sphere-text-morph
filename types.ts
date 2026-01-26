export interface Point3D {
  x: number;
  y: number;
  z: number;
}

export interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  targetX: number;
  targetY: number;
  targetZ: number;
  color: string;
  size: number;
}

export type VisualMode = 'sphere' | 'text';
