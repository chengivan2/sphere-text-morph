import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Particle, Point3D, VisualMode } from '../types';
import { generateSpherePoints, generateTextPoints } from '../utils/geometry';

interface ParticleCanvasProps {
  text: string;
  mode: VisualMode;
}

const PARTICLE_COUNT = 2500;
const SPHERE_RADIUS = 250;
const REPULSION_RADIUS = 100;
const REPULSION_FORCE = 5;
const RETURN_SPEED = 0.08; // Spring strength
const DAMPING = 0.85; // Friction
const ROTATION_SPEED = 0.002;

export const ParticleCanvas: React.FC<ParticleCanvasProps> = ({ text, mode }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animationRef = useRef<number>();
  const mouseRef = useRef<{ x: number; y: number; isHovering: boolean }>({ x: 0, y: 0, isHovering: false });
  const rotationRef = useRef(0);
  
  const [dimensions, setDimensions] = useState({ 
    width: typeof window !== 'undefined' ? window.innerWidth : 800, 
    height: typeof window !== 'undefined' ? window.innerHeight : 600 
  });

  // Initialize particles once
  useEffect(() => {
    const initialPoints = generateSpherePoints(PARTICLE_COUNT, SPHERE_RADIUS);
    particlesRef.current = initialPoints.map((p) => ({
      x: Math.random() * 800 - 400, // Start random
      y: Math.random() * 800 - 400,
      z: Math.random() * 800 - 400,
      vx: 0,
      vy: 0,
      vz: 0,
      targetX: p.x,
      targetY: p.y,
      targetZ: p.z,
      color: `hsl(${Math.random() * 60 + 180}, 100%, 70%)`, // Cyan/Blue range
      size: Math.random() * 2 + 1,
    }));
  }, []);

  // Handle Mode & Target Updates - Re-runs when dimensions change
  useEffect(() => {
    if (dimensions.width === 0 || dimensions.height === 0) return;

    let targets: Point3D[] = [];

    if (mode === 'sphere') {
      targets = generateSpherePoints(PARTICLE_COUNT, SPHERE_RADIUS);
    } else {
      // Generate text targets
      // Reverted to fixed density
      const density = 4;
      targets = generateTextPoints(text, dimensions.width, dimensions.height, density);
    }

    const particles = particlesRef.current;
    
    // Assign targets to particles
    particles.forEach((p, i) => {
      if (mode === 'sphere') {
        const target = targets[i % targets.length];
        p.targetX = target.x;
        p.targetY = target.y;
        p.targetZ = target.z;
        p.color = `hsl(${Math.random() * 60 + 180}, 100%, 70%)`;
      } else {
         if (i < targets.length) {
             const target = targets[i];
             p.targetX = target.x;
             p.targetY = target.y;
             p.targetZ = 0;
             p.color = '#ffffff'; // White for text
         } else {
             // Excess particles float in background
             p.targetX = (Math.random() - 0.5) * dimensions.width * 1.5;
             p.targetY = (Math.random() - 0.5) * dimensions.height * 1.5;
             p.targetZ = (Math.random() - 0.5) * 500;
             p.color = 'rgba(255,255,255,0.05)'; // Very faint
         }
      }
    });

  }, [mode, text, dimensions]);

  // Main Animation Loop
  const animate = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Create trail effect
    ctx.fillStyle = 'rgba(15, 23, 42, 0.2)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const mouse = mouseRef.current;

    if (mode === 'sphere') {
      rotationRef.current += ROTATION_SPEED;
    } else {
      rotationRef.current *= 0.95;
    }

    const cosRot = Math.cos(rotationRef.current);
    const sinRot = Math.sin(rotationRef.current);

    particlesRef.current.forEach((p) => {
      // 1. Calculate Actual Target
      let tx = p.targetX;
      let ty = p.targetY;
      let tz = p.targetZ;

      if (mode === 'sphere') {
        const rx = tx * cosRot - tz * sinRot;
        const rz = tx * sinRot + tz * cosRot;
        tx = rx;
        tz = rz;
      }

      // 2. Physics
      const ax = (tx - p.x) * RETURN_SPEED;
      const ay = (ty - p.y) * RETURN_SPEED;
      const az = (tz - p.z) * RETURN_SPEED;

      p.vx = (p.vx + ax) * DAMPING;
      p.vy = (p.vy + ay) * DAMPING;
      p.vz = (p.vz + az) * DAMPING;

      // 3. Mouse Interaction
      // Simple fov scale
      const scale = 1000 / (1000 - p.z);
      const screenX = centerX + p.x * scale;
      const screenY = centerY + p.y * scale;

      const dx = screenX - mouse.x;
      const dy = screenY - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < REPULSION_RADIUS && mouse.isHovering) {
        const force = (REPULSION_RADIUS - dist) / REPULSION_RADIUS;
        const angle = Math.atan2(dy, dx);
        
        const repulsionX = Math.cos(angle) * force * REPULSION_FORCE * 20;
        const repulsionY = Math.sin(angle) * force * REPULSION_FORCE * 20;

        p.vx += repulsionX;
        p.vy += repulsionY;
      }

      // Update
      p.x += p.vx;
      p.y += p.vy;
      p.z += p.vz;

      // 4. Draw
      const fov = 1000;
      const safeZ = Math.min(p.z, fov - 10);
      const pScale = fov / (fov - safeZ);
      
      const px = centerX + p.x * pScale;
      const py = centerY + p.y * pScale;
      
      const alpha = Math.max(0.1, Math.min(1, (pScale - 0.5) * 1.5));
      
      ctx.beginPath();
      ctx.arc(px, py, p.size * pScale, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      if (mode === 'sphere') {
         ctx.globalAlpha = alpha;
      } else {
         ctx.globalAlpha = 1; 
      }
      ctx.fill();
      ctx.globalAlpha = 1;
    });

    animationRef.current = requestAnimationFrame(animate);
  }, [mode]);

  useEffect(() => {
    const handleResize = () => {
      setDimensions({
        width: window.innerWidth,
        height: window.innerHeight
      });
    };
    
    window.addEventListener('resize', handleResize);
    
    const handleMouseMove = (e: MouseEvent) => {
        mouseRef.current.x = e.clientX;
        mouseRef.current.y = e.clientY;
        mouseRef.current.isHovering = true;
    };
    window.addEventListener('mousemove', handleMouseMove);

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [animate]);

  return (
    <canvas
      ref={canvasRef}
      width={dimensions.width}
      height={dimensions.height}
      className="absolute top-0 left-0 cursor-none block"
    />
  );
};
