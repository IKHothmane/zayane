'use client'
import { useEffect, useRef, type RefObject } from 'react'

const vertex = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`

const fragment = `#version 300 es
precision mediump float;
uniform vec2 size;
uniform vec2 pointer;
uniform float time;
out vec4 color;
void main() {
  vec2 uv = gl_FragCoord.xy / size;
  vec2 light = vec2(0.5 + pointer.x * 0.8, 0.65 - pointer.y * 0.8);
  float glow = smoothstep(0.75, 0.0, distance(uv, light));
  float band = uv.x + uv.y * 0.45 - fract(time * 0.06) * 2.4 + 0.4;
  float sheen = exp(-band * band * 90.0);
  float a = glow * 0.22 + sheen * 0.07;
  color = vec4(vec3(0.773, 0.639, 0.416) * a, a);
}`

export default function ZayaneHeroLight({
  pointer,
}: {
  pointer: RefObject<{ x: number; y: number }>
}) {
  const canvas = useRef<HTMLCanvasElement>(null)

  // Monté seulement quand le hero est visible : le démontage arrête la boucle de rendu.
  useEffect(() => {
    const el = canvas.current
    const gl = el?.getContext('webgl2')
    if (!el || !gl) return
    const program = gl.createProgram()
    const shaders = (
      [
        [gl.VERTEX_SHADER, vertex],
        [gl.FRAGMENT_SHADER, fragment],
      ] as const
    ).map(([type, source]) => {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
      return shader
    })
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
    gl.useProgram(program)
    const [size, position, time] = ['size', 'pointer', 'time'].map((n) =>
      gl.getUniformLocation(program, n),
    )
    let frame = 0
    let delay = 0
    const draw = (now: number) => {
      const w = el.clientWidth
      const h = el.clientHeight
      if (el.width !== w || el.height !== h) {
        el.width = w
        el.height = h
        gl.viewport(0, 0, w, h)
      }
      gl.uniform2f(size, w, h)
      gl.uniform2f(position, pointer.current.x, pointer.current.y)
      gl.uniform1f(time, now / 1000)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      frame = requestAnimationFrame(draw)
    }
    // Démarre après le chargement de la page pour ne pas concurrencer l'affichage.
    delay = window.setTimeout(() => (frame = requestAnimationFrame(draw)), 2500)
    return () => {
      clearTimeout(delay)
      cancelAnimationFrame(frame)
      shaders.forEach((s) => gl.deleteShader(s))
      gl.deleteProgram(program)
    }
  }, [pointer])

  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full [mask-image:radial-gradient(closest-side,#000_35%,transparent)] mix-blend-screen"
    />
  )
}
