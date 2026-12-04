import { useEffect, useRef, type RefObject } from 'react';
import { Camera, Geometry, Mesh, Program, Renderer, Transform } from 'ogl';
import { buildShapes } from './shapes';

const vertex = /* glsl */ `
attribute vec3 position, aSphere, aRings, aPath;
attribute float aSeed;
uniform mat4 modelViewMatrix, projectionMatrix;
uniform float uTime, uStage, uSize;
varying float vSeed;
void main() {
  vec3 p = mix(position, aSphere, smoothstep(0.0, 1.0, uStage));
  p = mix(p, aRings, smoothstep(1.0, 2.0, uStage));
  p = mix(p, aPath, smoothstep(2.0, 3.0, uStage));
  p += 0.035 * sin(uTime * 0.8 + aSeed * 40.0 + p.yzx * 3.0);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * (0.5 + aSeed) / -mv.z;
  vSeed = aSeed;
}`;

const fragment = /* glsl */ `
precision highp float;
uniform float uStage;
varying float vSeed;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float glow = smoothstep(0.5, 0.0, d);
  vec3 cool = vec3(0.45, 0.65, 1.0);
  vec3 warm = vec3(0.75, 0.45, 1.0);
  vec3 color = mix(cool, warm, clamp(uStage / 3.0 + vSeed * 0.3, 0.0, 1.0));
  gl_FragColor = vec4(color, glow * 0.75);
}`;

interface Props {
  track: RefObject<HTMLElement>;
  count: number;
  maxDpr: number;
  onFail: () => void;
}

export default function SceneCanvas({ track, count, maxDpr, onFail }: Props) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;

    let renderer: Renderer;
    try {
      renderer = new Renderer({ alpha: true, dpr: Math.min(window.devicePixelRatio, maxDpr) });
      if (!renderer.gl) throw new Error('WebGL unavailable');
    } catch {
      onFail();
      return;
    }
    const gl = renderer.gl;
    el.appendChild(gl.canvas);

    const camera = new Camera(gl, { fov: 40 });
    camera.position.z = 5;
    const scene = new Transform();
    const shapes = buildShapes(count);
    const geometry = new Geometry(gl, {
      position: { size: 3, data: shapes.core },
      aSphere: { size: 3, data: shapes.sphere },
      aRings: { size: 3, data: shapes.rings },
      aPath: { size: 3, data: shapes.path },
      aSeed: { size: 1, data: shapes.seed },
    });
    const program = new Program(gl, {
      vertex,
      fragment,
      transparent: true,
      depthTest: false,
      uniforms: { uTime: { value: 0 }, uStage: { value: 0 }, uSize: { value: 20 } },
    });
    program.setBlendFunc(gl.SRC_ALPHA, gl.ONE);
    const points = new Mesh(gl, { mode: gl.POINTS, geometry, program });
    points.setParent(scene);

    const resize = () => {
      renderer.setSize(el.clientWidth, el.clientHeight);
      camera.perspective({ aspect: el.clientWidth / el.clientHeight });
      program.uniforms.uSize.value = el.clientHeight * 0.028 * renderer.dpr;
      // Pull the camera back on narrow screens so the form stays in frame.
      camera.position.z = el.clientWidth < el.clientHeight ? 7.5 : 5;
    };
    resize();
    window.addEventListener('resize', resize);

    const mouse = { x: 0, y: 0 };
    const move = (e: PointerEvent) => {
      mouse.x = e.clientX / window.innerWidth - 0.5;
      mouse.y = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener('pointermove', move, { passive: true });

    let frame = 0;
    let last = 0;
    let stage = 0;
    let spin = 0;
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const section = track.current;
      if (section) {
        const rect = section.getBoundingClientRect();
        const range = rect.height - window.innerHeight;
        const progress = range > 0 ? Math.min(Math.max(-rect.top / range, 0), 1) : 0;
        const ease = 1 - Math.exp(-dt * 5);
        stage += (progress * 3 - stage) * ease;
        spin += dt * 0.12;
        points.rotation.y += (spin * Math.max(0, 1 - stage / 3) + mouse.x * 0.7 - points.rotation.y) * ease;
        points.rotation.x += (mouse.y * 0.5 + 0.35 * Math.max(0, 1 - Math.abs(stage - 2)) - points.rotation.x) * ease;
      }
      program.uniforms.uStage.value = stage;
      program.uniforms.uTime.value = now / 1000;
      renderer.render({ scene, camera });
    };

    // Render only while the story is on screen.
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) {
        last = performance.now();
        frame = requestAnimationFrame(loop);
      }
    });
    observer.observe(el);

    const lost = (e: Event) => {
      e.preventDefault();
      onFail();
    };
    gl.canvas.addEventListener('webglcontextlost', lost);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', move);
      gl.canvas.removeEventListener('webglcontextlost', lost);
      // The context is left to the garbage collector so StrictMode remounts stay safe.
      gl.canvas.remove();
    };
  }, [track, count, maxDpr, onFail]);

  return <div ref={host} className="absolute inset-0" aria-hidden="true" />;
}
