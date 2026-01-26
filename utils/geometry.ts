import { Point3D } from '../types';

export const generateSpherePoints = (count: number, radius: number): Point3D[] => {
  const points: Point3D[] = [];
  const phi = Math.PI * (3 - Math.sqrt(5)); // Golden angle

  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2; // y goes from 1 to -1
    const radiusAtY = Math.sqrt(1 - y * y); // radius at y

    const theta = phi * i; // golden angle increment

    const x = Math.cos(theta) * radiusAtY;
    const z = Math.sin(theta) * radiusAtY;

    points.push({
      x: x * radius,
      y: y * radius,
      z: z * radius,
    });
  }
  return points;
};

export const generateTextPoints = (
  text: string,
  width: number,
  height: number,
  density: number = 4
): Point3D[] => {
  const offscreen = document.createElement('canvas');
  offscreen.width = width;
  offscreen.height = height;
  const ctx = offscreen.getContext('2d');
  
  if (!ctx) return [];

  // Simpler font sizing logic
  // Estimate font size based on width and character count, constrained by height
  const fontSize = Math.min(width / (text.length * 0.8), height * 0.6);
  
  ctx.font = `bold ${Math.floor(fontSize)}px sans-serif`;
  ctx.fillStyle = 'white';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Draw text
  ctx.fillText(text, width / 2, height / 2);

  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  const points: Point3D[] = [];

  // Scan pixels
  for (let y = 0; y < height; y += density) {
    for (let x = 0; x < width; x += density) {
      const index = (y * width + x) * 4;
      const alpha = data[index + 3];

      if (alpha > 128) {
        // Center the coordinate system relative to canvas center
        points.push({
          x: x - width / 2,
          y: y - height / 2,
          z: 0, // Text is flat
        });
      }
    }
  }

  return points;
};
