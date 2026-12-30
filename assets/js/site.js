// Accueil et pages des applications. Lit APPS, API et UI (content.*.js) et le moteur du ciel (sky.js).
const $ = (s) => document.querySelector(s), root = document.documentElement
// Forme de la galaxie de chaque application. Une nouvelle application : une entrée dans content.fr.js et content.en.js,
// un logo dans sky.js, une couleur dans site.css, une forme ici, et le nombre d'applications dans le titre des deux pages.
const SHAPE = { lifeline: 'spirale', finsight: 'barree', mindform: 'amas', operator: 'anneau' }
const N = APPS.length, app = (id) => APPS.find((a) => a.id === id)
const IMG = new URL('../img/captures/', document.currentScript.src).href // même script pour / et pour /en/
root.style.setProperty('--n', N)

document.querySelectorAll('[data-logo]').forEach((e) => (e.innerHTML = LOGO[e.dataset.logo]))
$('#apps').innerHTML = APPS.map((a) => `<a href="#${a.id}" class="${a.id}">${LOGO[a.id]}<div><b>${a.name}</b><span>${a.job}</span></div></a>`).join('')
menu($('#b'), $('#apps'))
$('.who').innerHTML = APPS.map((a) => `<a href="#${a.id}" class="${a.id}" data-id="${a.id}">${LOGO[a.id]}${a.name}<i aria-hidden="true"><span>${UI.discover}</span><svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 1.5 8.5 6 4 10.5"/></svg></i></a>`).join('')
$('.shelf').innerHTML = APPS.map((a) => `<a href="#${a.id}" class="${a.id}"><div class="lg">${LOGO[a.id]}</div><span class="nm">${a.name}</span><div class="in"><b aria-hidden="true">${a.name}</b><div class="say"><strong>${a.title}</strong><p>${a.lead}</p><ul>${a.features.map(([, h]) => `<li>${h}</li>`).join('')}</ul><i>${UI.discover} ${a.name}</i></div></div></a>`).join('')
// API : une application à la fois, la nébuleuse se tourne vers elle
let apiApp = APPS[0].id
const tabs = $('.tabs'), listed = APPS.filter((a) => API[a.id])
tabs.innerHTML = listed.map((a) => `<button role="tab" class="${a.id}" data-id="${a.id}">${LOGO[a.id]}${a.name}<span>${API[a.id].length}</span></button>`).join('')
const showApi = (id) => { apiApp = id; [...tabs.children].forEach((b) => { b.setAttribute('aria-selected', b.dataset.id === id); b.tabIndex = b.dataset.id === id ? 0 : -1 }); $('.list').innerHTML = API[id].map(([n, use, sent, opt]) => `<li><h3>${n}${opt ? `<small>${UI.optional}</small>` : ''}</h3><p>${use}</p><p>${sent ? `${UI.gets} ${sent}` : UI.getsNothing}</p></li>`).join('') }
tabs.onclick = (e) => { const b = e.target.closest('button'); if (b) showApi(b.dataset.id) }
tabs.onkeydown = (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const i = (listed.findIndex((a) => a.id === apiApp) + d + listed.length) % listed.length; showApi(listed[i].id); tabs.children[i].focus() }
showApi(apiApp)
const PAGE = (a, n) => `<section class="top ${a.id}" data-cam="top" data-app="${a.id}"><p data-f>${a.lead}</p><h1>${a.name}</h1></section>
${a.features.map(([s, h, p], k) => `<section class="f ${a.id}" data-cam="shot" data-app="${a.id}"><div data-f><h2>${h}</h2><p>${p}</p></div><img data-f src="${IMG}${a.id}-${s}.jpg" width="2160" height="1350" loading="lazy" decoding="async" alt="${a.name}, ${h}"></section>`).join('')}
<section class="tie" data-cam="pair" data-app="${a.id} ${a.link[0]}"><div data-f><p>${a.link[1]}</p><a href="#${a.link[0]}">${LOGO[a.link[0]]}${UI.discover} ${app(a.link[0]).name}</a><small class="law">${UI.personal} <a href="${UI.legalUrl}">${UI.legal}</a></small></div></section>
<a class="top nx ${n.id}" href="#${n.id}" data-cam="top" data-app="${n.id}"><p data-f>${n.lead}</p><span class="go">${UI.next} ${n.name}</span><span class="h1">${n.name}</span></a>`

// --- Le ciel : une galaxie par application, des filaments entre elles, une fine poussière autour
const small = innerWidth < 820, TAU = 6.2831853
const lon = (i) => -38 + (i * 360) / N, lat = (i) => (i % 2 ? -21 : 25), SIZE = Math.min(1, Math.sqrt(4.6 / N))
const S = APPS.map((_, i) => dir(lon(i), lat(i)).map((x) => x * 0.6))
const NODES = [[0, 0, 0, 0.05], ...Array.from({ length: 13 }, (_, i) => { const a = i * 2.4 + 0.5, r = 0.15 + 0.31 * Math.sqrt((i + 1) / 13); return [Math.cos(a) * r, Math.sin(a) * r, gauss() * 0.05, 0.012 + rnd() * 0.02] })]
const EDGES = NODES.slice(1).flatMap((n, i) => { const near = NODES.slice(0, i + 1).map((m, j) => [Math.hypot(n[0] - m[0], n[1] - m[1]), j]).sort((a, b) => a[0] - b[0]); return near.slice(0, 2).map(([, j]) => [i + 1, j]) })
// Chaque forme tire un point : [x, y, épaisseur, chaleur du cœur]
const arms = (n, twist, wide) => () => { const r = rnd() ** 1.25 * 0.5 + 0.004, a = Math.floor(rnd() * n) * (TAU / n) + r * twist + gauss() * wide * (0.8 + rnd()); return [Math.cos(a) * r, Math.sin(a) * r, gauss() * 0.02 * (1 + r), Math.exp(-r * 13)] }
const SHAPES = {
  spirale: arms(3, 11, 0.2),
  flocon: arms(7, 5, 0.09),
  barree: () => {
    const u = rnd()
    if (u < 0.2) { const x = clamp(gauss() * 0.11, -0.2, 0.2); return [x, gauss() * 0.024, gauss() * 0.02, Math.exp(-Math.abs(x) * 16) * 0.7] }
    if (u < 0.3) { const a = rnd() * TAU, r = 0.2 + gauss() * 0.012; return [Math.cos(a) * r, Math.sin(a) * r, gauss() * 0.01, 0] }
    const t = rnd() ** 0.8, r = 0.19 + t * 0.32, a = (rnd() < 0.5 ? 0 : Math.PI) + t * 3.3 + gauss() * (0.07 + 0.13 * t); return [Math.cos(a) * r, Math.sin(a) * r, gauss() * 0.016, 0]
  },
  amas: () => {
    if (rnd() < 0.55) { const n = NODES[Math.floor(rnd() ** 1.5 * NODES.length)], d = [gauss(), gauss(), gauss()], s = n[3] * rnd() ** 0.5; return [n[0] + d[0] * s, n[1] + d[1] * s, n[2] + d[2] * s, Math.exp(-Math.hypot(...d) * 1.3)] }
    const [i, j] = EDGES[Math.floor(rnd() * EDGES.length)], t = rnd(), w = 0.003 + 0.012 * Math.sin(t * Math.PI) * rnd(); return [0, 1, 2].map((q) => lerp(NODES[i][q], NODES[j][q], t) + gauss() * w).concat(0)
  },
  anneau: () => {
    const u = rnd(), a = rnd() * TAU
    if (u < 0.2) { const r = Math.abs(gauss()) * 0.05; return [Math.cos(a) * r, Math.sin(a) * r, gauss() * 0.022, Math.exp(-r * 16)] }
    if (u < 0.7) { const r = 0.31 + gauss() * 0.026; return [Math.cos(a) * r, Math.sin(a) * r, gauss() * 0.012, 0] }
    if (u < 0.86) { const r = 0.46 + gauss() * 0.004; return [Math.cos(a) * r, Math.sin(a) * r, gauss() * 0.003, 0] }
    const b = Math.floor(rnd() * 5) * (TAU / 5) + 0.4, d = rnd() ** 0.7 * 0.022; return [Math.cos(b) * 0.46 + gauss() * d, Math.sin(b) * 0.46 + gauss() * d, gauss() * d, 0.5]
  },
  ellipse: () => { const r = rnd() ** 1.8 * 0.42, a = rnd() * TAU, z = rnd() * 2 - 1, s = Math.sqrt(1 - z * z); return [Math.cos(a) * s * r * 1.2, Math.sin(a) * s * r * 0.75, z * r * 0.6, Math.exp(-r * 11)] },
}
const pos = [], col = [], meta = [], AXIS = new Float32Array(36), ORIG = new Float32Array(36)
const put = (p, c, i, s, spin) => { pos.push(...p); col.push(...c); meta.push(i, s, spin) } // i = application (-1 : poussière)
const cols = [...$('.who').children].map((e) => rgb(getComputedStyle(e).getPropertyValue('--c').trim()).map((x) => x / 255)) // couleurs lues dans site.css
const per = Math.round((small ? 34000 : 72000) / N), thread = Math.round((small ? 3600 : 7000) / N), dust = small ? 6000 : 13000
S.forEach((o, i) => {
  const n = o.map((x, j) => x / 0.6 + [0.25, -0.5, 0.3][j] * (i % 2 ? 1 : -1)), L = Math.hypot(...n), A = n.map((x) => x / L), ul = Math.hypot(A[1], A[0]), U = [A[1] / ul, -A[0] / ul, 0], V = [A[1] * U[2] - A[2] * U[1], A[2] * U[0] - A[0] * U[2], A[0] * U[1] - A[1] * U[0]]
  AXIS.set(A, i * 3); ORIG.set(o, i * 3)
  const make = SHAPES[SHAPE[APPS[i].id]] ?? SHAPES.ellipse
  for (let k = 0; k < per; k++) { const [x, y, h, heat] = make(), r = Math.hypot(x, y), c = cols[i].map((v) => lerp(v * lerp(1.15, 0.85, r / 0.5), 1, heat * 0.3)); put([0, 1, 2].map((j) => o[j] + (U[j] * x + V[j] * y + A[j] * h) * SIZE), c, i, 0.6 + rnd() * rnd() * 1.9, 1) }
})
for (let i = 0; i < N; i++) { const j = (i + 1) % N, m = S[i].map((x, k) => (x + S[j][k]) * 0.82); for (let k = 0; k < thread; k++) { const t = rnd(), w = 0.01 + 0.045 * Math.sin(t * 3.14); put([0, 1, 2].map((q) => (1 - t) ** 2 * S[i][q] + 2 * t * (1 - t) * m[q] + t * t * S[j][q] + gauss() * w), cols[i].map((v, q) => lerp(v, cols[j][q], t) * 0.62), rnd() < 0.5 ? i : j, 0.5 + rnd() * 0.5, 0) } }
for (let k = 0; k < dust; k++) { const d = [gauss(), gauss(), gauss()], l = Math.hypot(...d), r = 0.98 + gauss() * 0.02; put(d.map((x) => (x / l) * r), [0.5, 0.54, 0.62], -1, 0.6 + rnd() * 0.5, 0) }

// le fond : des étoiles fixes, pâles, qui scintillent à peine (i = -2 : placées sur l'écran, pas sur la nébuleuse)
for (let k = 0, n = clamp(innerWidth * innerHeight / 2600, 170, 1100); k < n; k++) { const far = rnd() ** 2.4, tone = rnd(); put([rnd() * 2 - 1, rnd(), far], tone < 0.15 ? [1, 0.86, 0.7] : tone < 0.4 ? [0.72, 0.84, 1] : [1, 1, 1], -2, 0.9 + far * 1.3, rnd()) }

const cv = $('#sky'), orb = new Orb({ yaw: 0.1, pitch: 0.22, speed: 0.1 }); orb.grab(document.body)
// un glisser n'est pas un clic
let from = null
addEventListener('pointerdown', (e) => (from = [e.clientX, e.clientY]), true)
addEventListener('click', (e) => { if (from && e.detail && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 8) { e.preventDefault(); e.stopPropagation() } }, true)
addEventListener('dragstart', (e) => e.preventDefault())
const D = 3, draw = points(cv, { count: meta.length / 3, additive: true, attrs: { p: [3, new Float32Array(pos)], c: [3, new Float32Array(col)], m: [3, new Float32Array(meta)] },
  vs: `attribute vec3 p,c,m;uniform mat3 uR;uniform vec2 uRes;uniform vec3 uFrom,uTo;uniform float uQ,uDust,uDpr,uY,uT,uOn,uA,uLink,uW[12];uniform vec3 uAxis[12],uOrig[12];varying vec4 v;
  void main(){
  if(m.x<-1.5){float b=.5+.5*sin(uT*(.35+m.z*.9)+m.z*60.);gl_Position=vec4(p.x,fract(p.y+uY*(.012+.05*p.z))*2.-1.,0.,1.);v=vec4(c,(.42+.5*p.z)*(.55+.45*b));gl_PointSize=m.y*uDpr*2.;return;}
  vec3 q=p;float mine=0.;
  if(m.x>-.5){int i=int(m.x+.5);mine=uW[i];if(m.z>.5){vec3 o=uOrig[i],n=uAxis[i],d=p-o;float a=uT*.05,s=sin(a),k=cos(a);q=o+d*k+cross(n,d)*s+n*dot(n,d)*(1.-k);}}
  q+=.008*sin(p.yzx*9.+uT*.5);q=uR*q;float k=${D}./(${D}.-q.z);
  // d'un endroit à l'autre, chaque point part à son heure et suit un courant : la galaxie s'effile en poudre puis se reforme
  float h=fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5),g=fract(h*57.31),st=.9*uDust,t=clamp(uQ*(1.+st)-h*st,0.,1.);t=t*t*(3.-2.*t);
  vec2 way=uTo.xy-uFrom.xy;float air=sin(t*3.1416)*uDust*min(1.,length(way)/(.5*(uFrom.z+uTo.z)));
  float rad=mix(uFrom.z,uTo.z,t);vec2 flow=vec2(sin(p.y*5.+t*4.+g),cos(p.x*5.-t*3.+g*2.)),side=vec2(-way.y,way.x);
  vec2 at=mix(uFrom.xy,uTo.xy,t)+side*air*.16*sin(p.z*4.+1.)+flow*rad*air*(.12+.3*g*g);
  gl_Position=vec4((at+q.xy*rad*k*(1.-.5*air))/uRes*2.-1.,0.,1.);
  float f=mix(1.,mix(.07,1.25,mine),uOn);if(m.x>-.5&&m.z<.5)f*=1.+uLink*2.2;v=vec4(c,uA*f*smoothstep(-1.5,.9,q.z)*.72*(1.+.9*air));gl_PointSize=max(1.4+uDpr*.5*air,m.y*rad*.0052*k);}`,
  fs: 'varying vec4 v;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(v.rgb,v.a*smoothstep(.5,.12,d));}' })
let front = 0

// --- Étagère : un clic ouvre un panneau, un clic sur le panneau ouvert mène à l'application
const shelf = $('.shelf'), cards = [...shelf.children], sec = $('#applications')
let open = 0, picked = null
const show = (i) => { open = i; cards.forEach((c, j) => { c.classList.toggle('on', j === i); c.setAttribute('aria-expanded', j === i) }) }
shelf.addEventListener('click', (e) => { const i = cards.indexOf(e.target.closest('a')); if (i >= 0 && i !== open) { e.preventDefault(); show(i) } })
const size = () => { if (innerWidth > 820) shelf.style.setProperty('--w', shelf.clientWidth - (N - 1) * (clamp((innerWidth * 0.36) / (N - 1), innerWidth < 1800 ? 74 : 90, innerWidth < 1800 ? 158 : 210) + 10) + 'px'); else shelf.style.removeProperty('--w') }
size(); addEventListener('resize', size); show(0)
// Accueil, même règle : un clic tourne la nébuleuse vers l'application, un second l'ouvre, un clic à côté relâche
const pick = (id) => { picked = id; [...$('.who').children].forEach((a) => { const on = a.dataset.id === id; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current') }) }
$('.hero').addEventListener('click', (e) => { const id = e.target.closest('.who a')?.dataset.id ?? null; if (id && id === picked) return; if (id) e.preventDefault(); pick(id) })

// --- Caméra : chaque section dit où placer la nébuleuse (x, y, rayon), sa force et ses filaments
const CAM = {
  hero: (e, W, H, m) => ({ x: W * (m ? 0.5 : 0.53), y: H * (m ? 0.34 : 0.45), r: m ? W * 0.46 : H * 0.43, a: 0.95, link: 0 }),
  shelf: (e, W, H, m) => { const b = cards[open].getBoundingClientRect(); return { x: b.left + b.width * (m ? 0.56 : 0.73), y: b.top + b.height * (m ? 0.3 : 0.42), r: m ? Math.min(W * 0.62, b.height * 0.52) : Math.min(b.height * 0.94, b.width * 0.74), a: 0.8, link: 0 } },
  links: (e, W, H, m) => ({ x: W * (m ? 0.5 : 0.62), y: H * (m ? 0.5 : 0.39), r: m ? W * 0.44 : H * 0.34, a: 0.9, link: 1 }),
  calm: (e, W, H, m) => ({ ...CAM.links(e, W, H, m), ...(m && { a: 0.1 }) }),
  house: (e, W, H, m) => { const b = $('.box').getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, r: b.width * 0.44, a: 0.7, link: 0.3 } },
  api: (e, W, H, m) => ({ x: W * (m ? 0.5 : 0.17), y: H * (m ? 1 : 1.06), r: H * (m ? 0.4 : 0.6), a: m ? 0.12 : 0.6, link: 0 }),
  // à droite, au-dessus du pied de page : le texte légal reste sur fond noir
  end: (e, W, H, m) => { const t = e.querySelector('.go').getBoundingClientRect().bottom, d = e.querySelector('footer div').getBoundingClientRect().top - t; return { x: W * (m ? 0.5 : 0.8), y: m ? t + d / 2 : H * 0.45, r: m ? d * 0.46 : H * 0.3, a: 0.8, link: 0.3 } },
  top: (e, W, H, m) => ({ x: W * (m ? 0.5 : 0.68), y: H * (m ? 0.3 : 0.38), r: m ? W * 0.72 : H * 0.84, a: 0.85, link: 0 }),
  // sous le texte, entière, dans la place laissée à côté de la capture (au téléphone : sous la capture)
  shot: (e, W, H, m) => { const t = e.querySelector('div').getBoundingClientRect(), i = e.querySelector('img').getBoundingClientRect(), top = m ? i.bottom + 14 : t.bottom + H * 0.035, d = m ? Math.min(W * 0.72, 260) : Math.min(t.width, i.bottom + H * 0.1 - top); return { x: t.left + t.width / 2, y: top + d / 2, r: d / 1.24, a: 0.85, link: 0 } },
  pair: (e, W, H, m) => ({ x: W * (m ? 0.5 : 0.62), y: e.getBoundingClientRect().bottom - H * (m ? 0.72 : 0.68), r: m ? W * 0.44 : H * 0.36, a: 0.95, link: 0.6 }),
}
const mix = (a, b, t) => Object.fromEntries(Object.keys(a).map((k) => [k, lerp(a[k], b[k], t)]))
let scenes = [], cam = null, fly = null, P = 0, dustOn = 1, prev = 0, veiled = 0
const w = new Float32Array(12); let on = 0
const setScenes = () => { const M = $('main:not([hidden])'); scenes = [...M.querySelectorAll('[data-cam]')]; fades = [...M.querySelectorAll('[data-f]')] }
let fades = []
const frame = (t) => {
  requestAnimationFrame(frame)
  const dt = Math.min(0.05, (t - prev) / 1000); prev = t
  const W = innerWidth, H = innerHeight, m = W <= 820, k = 1 - Math.exp(-dt * 3.2)
  if (!home.hidden) { const b = sec.getBoundingClientRect(); $('.stick').style.opacity = ease(clamp((H - b.top) / (H * 0.6))) * clamp((b.bottom - H * 0.1) / (H * 0.35)) }
  // d'une section à la suivante, la vue glisse au rythme du défilement
  let now = scenes[0], aim = 0
  scenes.forEach((s, i) => { if (!i) return; const q = ease(clamp((H * 0.98 - s.getBoundingClientRect().top) / (H * 0.8))); aim += q; if (q > 0.45) now = s })
  if (cam && (fly === 'new' || Math.abs(aim - P) > 1.4)) { fly = { from: cam, t: 0 }; P = aim } // grand saut : tout droit, sans repasser par les sections sautées
  P = cam && !CALM ? P + (aim - P) * (1 - Math.exp(-dt * 5)) : aim; if (Math.abs(aim - P) < 0.0005) P = aim
  const i0 = Math.min(Math.floor(P), scenes.length - 1), see = (i) => CAM[scenes[i].dataset.cam](scenes[i], W, H, m)
  let from = see(i0), to = i0 + 1 < scenes.length ? see(i0 + 1) : from, q = P - i0
  if (fly) { to = mix(from, to, q); from = fly.from; fly.t += dt / (CALM ? 0.01 : 1.5); q = ease(clamp(fly.t)); dustOn = CALM ? 0 : 1; if (fly.t >= 1) { fly = null; dustOn = 0 } }
  else dustOn = CALM ? 0 : Math.min(1, dustOn + dt * 2)
  cam = mix(from, to, q)
  // quelle galaxie regarder : l'autre s'éteint, on recule un peu pendant le passage
  const ids = now.dataset.cam === 'shelf' ? [APPS[open].id] : now.dataset.cam === 'api' ? [apiApp] : now.dataset.app?.split(' ') ?? (picked && now.dataset.cam === 'hero' ? [picked] : [])
  const who = ids.length === 1 ? APPS.findIndex((a) => a.id === ids[0]) : -1
  if (ids.length === 2) { const [i, j] = ids.map((x) => APPS.findIndex((a) => a.id === x)), gap = ((lon(j) - lon(i) + 540) % 360) - 180; orb.focus(dir(lon(i) + gap / 2, 12)) }
  else orb.focus(who >= 0 ? dir(lon(who), lat(who)) : null); orb.step(dt)
  let peak = 0; APPS.forEach((a, i) => { w[i] += ((ids.includes(a.id) ? 1 : 0) - w[i]) * k; peak = Math.max(peak, w[i]) })
  // accueil, rien de choisi : la galaxie de devant s'éclaire. Il lui faut une vraie avance pour prendre la place, sinon la liste hésiterait
  const auto = now.dataset.cam === 'hero' && !picked, z = S.map((v) => orb.rot(v)[2]), best = z.indexOf(Math.max(...z)); if (z[best] > z[front] + 0.08) front = best
  if (auto) w[front] += k * 1.3
  ;[...$('.who').children].forEach((a, i) => a.classList.toggle('near', auto && i === front))
  on += ((ids.length ? 1 : auto ? 0.6 : 0) - on) * k
  const back = auto ? 1 : 1 - 0.3 * on * (1 - peak), R = cam.r * back, r = DPR(), H2 = cv.clientHeight, spot = (c) => [c.x * r, (H2 - c.y) * r, c.r * back * r]
  const air = Math.sin(q * Math.PI) * dustOn * Math.min(1, Math.hypot(to.x - from.x, to.y - from.y) / R)
  draw({ uR: orb.mat(), uFrom: spot(from), uTo: spot(to), uQ: q, uDust: dustOn, uDpr: r, uY: scrollY / H, uT: CALM ? 0 : t / 1000, uOn: on, uW: w, uA: cam.a, uLink: cam.link, uAxis: AXIS, uOrig: ORIG })
  root.style.setProperty('--sky', `rgb(${[0, 1, 2].map((q) => Math.round(APPS.reduce((s, a, i) => s + cols[i][q] * Math.min(1, w[i]), 0) * 21))})`)
  // l'en-tête est transparent ; un voile n'apparaît que dans une section plus haute que l'écran, quand du texte passe dessous
  let veil = 0; for (const s of $('main:not([hidden])').children) { const b = s.getBoundingClientRect(); if (b.top < 0 && b.bottom > 90 && b.height > H * 1.02) veil = clamp(-b.top / 60) * clamp((b.bottom - 90) / 60) }
  if (veil !== veiled) $('header').style.setProperty('--veil', veiled = veil)
  // les textes s'effacent en approchant des bords au lieu d'être coupés
  const y = fades.map((e) => e.getBoundingClientRect()); fades.forEach((e, i) => (e.style.opacity = scrollY < 4 && y[i].top < H ? 1 : clamp((H - y[i].top) / (H * 0.2)) * clamp((y[i].bottom - 70) / (H * 0.16))))
}

// --- Paliers : le CSS (scroll-snap) fait tout dans Safari. Ailleurs, un petit cran de molette reviendrait en arrière : on termine le geste dans son sens
if (!('GestureEvent' in window)) {
  let push = 0, start = 0, idle
  addEventListener('scrollend', () => (start = scrollY)) // au signal de la molette, la page a déjà bougé : on retient le dernier repos
  addEventListener('wheel', (e) => {
    if (e.ctrlKey) return
    push += e.deltaY; clearTimeout(idle)
    idle = setTimeout(() => {
      const H = innerHeight, all = [...$('main:not([hidden])').children], i = all.findIndex((x) => Math.abs(x.offsetTop - start) < 3), next = all[i + Math.sign(push)]
      const tall = i >= 0 && push > 0 && all[i].offsetHeight > H * 1.02
      if (i >= 0 && next && !tall && Math.abs(push) > 20 && Math.abs(scrollY - start) < H * 0.55) scrollTo({ top: push < 0 ? next.offsetTop + Math.max(0, next.offsetHeight - H) : next.offsetTop, behavior: 'smooth' })
      push = 0
    }, 90)
  }, { passive: true })
}

// --- Navigation : le contenu change, la nébuleuse, elle, continue son mouvement
history.scrollRestoration = 'manual'
const home = $('#home'), page = $('#page'); let current
const TITLE = document.title, lang = $('.lang'), langUrl = lang.getAttribute('href')
const go = () => {
  lang.href = langUrl + location.hash // changer de langue garde l'endroit où l'on est
  const id = location.hash.slice(1), a = app(id), same = !a && current === null
  const target = !a && id ? document.getElementById(id) : null
  if (same) return target ? target.scrollIntoView({ behavior: 'smooth' }) : scrollTo({ top: 0, behavior: 'smooth' })
  // depuis « Continuer avec… », l'écran d'arrivée est déjà celui qu'on voit : aucun fondu
  const nx = page.querySelector('.nx'), seamless = !page.hidden && a && nx?.hash === '#' + id && Math.abs(nx.getBoundingClientRect().top) < 40
  const swap = () => {
    current = a ? id : null; pick(null)
    if (a) page.innerHTML = PAGE(a, APPS[(APPS.indexOf(a) + 1) % N])
    home.hidden = !!a; page.hidden = !a; document.title = a ? `${a.name}, ${UI.by}` : TITLE
    size(); if (target) target.scrollIntoView(); else scrollTo(0, 0)
    setScenes(); if (cam) fly = 'new'
    requestAnimationFrame(() => [home, page].forEach((e) => e.classList.remove('out')))
  }
  if (!cam || seamless) return swap()
  home.classList.add('out'); page.classList.add('out'); setTimeout(swap, 260)
}
addEventListener('hashchange', go); go()
$('.brand').addEventListener('click', (e) => { if (current === null) { e.preventDefault(); history.replaceState(null, '', location.pathname + location.search); scrollTo({ top: 0, behavior: 'smooth' }) } })
$('.skip').addEventListener('click', (e) => { e.preventDefault(); $('main:not([hidden])').focus() })
requestAnimationFrame(frame)
