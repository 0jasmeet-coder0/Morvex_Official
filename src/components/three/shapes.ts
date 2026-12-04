// Four point-cloud forms, one per chapter: core, sphere, rings, path.
export function buildShapes(count: number) {
  const core = new Float32Array(count * 3);
  const sphere = new Float32Array(count * 3);
  const rings = new Float32Array(count * 3);
  const path = new Float32Array(count * 3);
  const seed = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const t = i / count;
    const y = 1 - 2 * t;
    const r = Math.sqrt(1 - y * y);
    const a = i * 2.399963; // golden angle
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;

    const spike = 0.75 + 0.45 * Math.pow(Math.abs(x * y * z) * 5, 0.5);
    core.set([x * spike, y * spike, z * spike], i * 3);
    sphere.set([x * 1.35, y * 1.35, z * 1.35], i * 3);

    const radius = 0.7 + (i % 3) * 0.45 + (Math.random() - 0.5) * 0.08;
    const angle = Math.random() * Math.PI * 2;
    rings.set([Math.cos(angle) * radius, (Math.random() - 0.5) * 0.08, Math.sin(angle) * radius], i * 3);

    const px = t * 5 - 2.5;
    path.set([px, Math.sin(px * 1.8) * 0.5 + (Math.random() - 0.5) * 0.18, (Math.random() - 0.5) * 0.5], i * 3);

    seed[i] = Math.random();
  }
  return { core, sphere, rings, path, seed };
}
