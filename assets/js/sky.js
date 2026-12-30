// Logos et moteur du ciel : rotation de la nébuleuse et nuage de points WebGL. Aucune dépendance.
const LOGO = {
  lifeline: '<svg viewBox="0 0 36 36" aria-hidden="true"><rect width="36" height="36" rx="12" fill="#34D399"/><g fill="#06170F"><rect x="8.4" y="8" width="4.8" height="20" rx="2.4"/><rect x="8.4" y="23.2" width="12.4" height="4.8" rx="2.4"/><rect x="23.4" y="15.4" width="4.8" height="12.6" rx="2.4"/><circle cx="25.8" cy="10.4" r="2.8"/></g></svg>',
  finsight: '<svg viewBox="0 0 36 36" aria-hidden="true"><rect width="36" height="36" rx="12" fill="#A48BFA"/><g fill="#13101E"><rect x="8" y="8" width="4.8" height="20" rx="2.4"/><rect x="8" y="8" width="12.4" height="4.8" rx="2.4"/><rect x="8" y="16" width="10.4" height="4.6" rx="2.3"/><rect x="23.4" y="15.4" width="4.8" height="12.6" rx="2.4"/><circle cx="25.8" cy="10.4" r="2.8"/></g></svg>',
  mindform: '<svg viewBox="0 0 36 36" aria-hidden="true"><rect width="36" height="36" rx="12" fill="#FB923C"/><path fill="none" stroke="#1C0F06" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round" d="M8.2 25.6V10.4L14 17 19.8 10.4V25.6"/><g fill="#1C0F06"><rect x="25" y="15.4" width="4.8" height="12.6" rx="2.4"/><circle cx="27.4" cy="10.4" r="2.8"/></g></svg>',
  operator: '<svg viewBox="0 0 36 36" aria-hidden="true"><rect width="36" height="36" rx="12" fill="#409CFF"/><g fill="none" stroke="#09131F" stroke-linecap="round"><ellipse stroke-width="4" cx="11.9" cy="16.4" rx="5.5" ry="6.6"/><path stroke-width="3.8" d="M22.6 16.9V28.4"/><circle stroke-width="3.8" cx="26" cy="20.2" r="3.3"/></g></svg>',
}
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const lerp = (a, b, t) => a + (b - a) * t
const ease = (t) => t * t * (3 - 2 * t)
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const dir = (lon, lat) => { const a = (lon * Math.PI) / 180, b = (lat * Math.PI) / 180; return [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)] }
let seed = 7
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(6.2831853 * rnd())

/** Rotation d'une sphère : tourne seule, se laisse attraper, ou se place face à une direction. */
class Orb {
  constructor({ yaw = 0, pitch = 0.2, speed = 0.14 } = {}) { Object.assign(this, { yaw, pitch, p0: pitch, speed: CALM ? 0 : speed, v: 0, vp: 0, held: false, to: null }) }
  focus(d) { this.to = d && { yaw: -Math.atan2(d[0], d[2]), pitch: Math.asin(d[1]) } }
  grab(el) {
    let x, y, moved = 0
    el.style.touchAction = 'pan-y'
    el.addEventListener('pointerdown', (e) => { if (e.target.closest?.('p,h3,header')) return; this.held = true; moved = 0; x = e.clientX; y = e.clientY })
    addEventListener('pointermove', (e) => { if (!this.held) return; const k = 0.0052, dx = e.clientX - x, dy = e.clientY - y; moved += Math.abs(dx) + Math.abs(dy); this.yaw += dx * k; this.pitch = clamp(this.pitch + dy * k, -1.2, 1.2); this.v = dx * k * 60; x = e.clientX; y = e.clientY; if (moved > 6) this.to = null })
    for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => (this.held = false))
  }
  step(dt) {
    if (!this.held) {
      if (this.to) { const w = Math.atan2(Math.sin(this.to.yaw - this.yaw), Math.cos(this.to.yaw - this.yaw)), k = 1 - Math.exp(-dt * 3); this.yaw += w * k; this.pitch += (this.to.pitch - this.pitch) * k; this.v = 0 }
      else { this.v += (this.speed - this.v) * Math.min(1, dt * 1.4); this.yaw += this.v * dt; this.pitch += (this.p0 - this.pitch) * Math.min(1, dt * 0.5) }
    }
    this.cy = Math.cos(this.yaw); this.sy = Math.sin(this.yaw); this.cp = Math.cos(this.pitch); this.sp = Math.sin(this.pitch)
  }
  rot([x, y, z]) { const X = x * this.cy + z * this.sy, Z = z * this.cy - x * this.sy; return [X, y * this.cp - Z * this.sp, y * this.sp + Z * this.cp] }
  mat() { return new Float32Array([...this.rot([1, 0, 0]), ...this.rot([0, 1, 0]), ...this.rot([0, 0, 1])]) }
}

/** Nuage de points WebGL. `attrs` : { nom: [taille, Float32Array] }. */
function points(canvas, { count, attrs, vs, fs, additive }) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: !additive })
  if (!gl) return () => {} // pas de WebGL : la page reste lisible, sans le ciel
  let prog, loc
  const setup = () => {
    prog = gl.createProgram(); loc = {}
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, 'precision mediump float;' + fs]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s))
      gl.attachShader(prog, s)
    }
    gl.linkProgram(prog); gl.useProgram(prog)
    for (const [n, [size, data]] of Object.entries(attrs)) { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); const l = gl.getAttribLocation(prog, n); if (l < 0) continue; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0) }
    gl.enable(gl.BLEND)
    if (additive) gl.blendFunc(gl.SRC_ALPHA, gl.ONE); else { gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.DEPTH_TEST) }
  }
  setup()
  // un téléphone peut retirer la carte graphique à une page en arrière-plan : au retour, on reconstruit
  canvas.addEventListener('webglcontextlost', (e) => e.preventDefault())
  canvas.addEventListener('webglcontextrestored', setup)
  return (uni) => {
    const [w, h] = fit(canvas); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    for (const [n, v] of Object.entries({ uRes: [w, h], ...uni })) { const l = (loc[n] ??= gl.getUniformLocation(prog, n)); if (v.length === 9) gl.uniformMatrix3fv(l, false, v); else if (v.length === 12) gl.uniform1fv(l, v); else if (v.length === 36) gl.uniform3fv(l, v); else if (Array.isArray(v)) gl['uniform' + v.length + 'fv'](l, v); else gl.uniform1f(l, v) }
    gl.drawArrays(gl.POINTS, 0, count)
  }
}
const DPR = () => Math.min(devicePixelRatio || 1, 2)
function fit(c) { const w = Math.round(c.clientWidth * DPR()), h = Math.round(c.clientHeight * DPR()); if (c.width !== w || c.height !== h) { c.width = w; c.height = h } return [w, h] }
/** Menu « Applications » : ouvert au clic, fermé avec Échap, au clic à côté ou après un choix. */
function menu(button, panel) {
  const set = (o) => { button.setAttribute('aria-expanded', o); panel.hidden = !o }
  set(false); button.onclick = () => set(panel.hidden)
  addEventListener('keydown', (e) => e.key === 'Escape' && set(false))
  addEventListener('pointerdown', (e) => !panel.contains(e.target) && !button.contains(e.target) && set(false))
  panel.addEventListener('click', (e) => e.target.closest('a') && set(false))
}
