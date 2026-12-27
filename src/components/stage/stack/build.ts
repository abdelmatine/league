import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CircleGeometry,
  Color,
  CylinderGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  OctahedronGeometry,
  PlaneGeometry,
  PMREMGenerator,
  Points,
  RingGeometry,
  ShaderMaterial,
  Sphere,
  SRGBColorSpace,
  TorusGeometry,
  Vector3,
  type Material,
  type Object3D,
  type Texture,
  type WebGLRenderer,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import type { Tech } from '../../../content/tech'
import { techById } from '../../../lib/content'
import { DUR, gsap } from '../../../lib/motion'
import { monogram } from '../../../sections/stack/data'
import { LOGOS3D, type Logo3D } from '../../../sections/stack/logos3d'
import { frame } from '../quality'
import { PLANE_VERT, RUNE_FRAG } from '../shaders'
import { logoGeometry } from './logoGeometry'

/** World units spanned by the anchor's height (placeOnAnchor). */
export const WORLD_H = 3.4
const HOLDER_Y = 0.3
const PED_Y = -0.98
const TOKEN_R = 0.8
const BEAM_H = 2.1
const BEAM = 0.22 // peak opacity of the light cone at rest
const RUNE = 1.5
const GEM = 2.4 // over the bloom threshold
const MOTES = 40
const LOGO_W = 1.62

const css = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim()

// ---------- dissolve: object-space noise discard with a hot edge (3d-logos §4.3) ----------
interface Fx {
  uProgress: { value: number }
  uEdge: { value: number }
  uEdgeColor: { value: Color }
  uScale: { value: number }
}
const NOISE = /* glsl */ `
float h31(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vnoise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }`

function withFx<M extends Material>(m: M, u: Fx): M {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u)
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vObj;\nuniform float uScale;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj = position * uScale;')
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vObj;\nuniform float uProgress, uEdge, uFlash;\nuniform vec3 uEdgeColor;\n${NOISE}`)
      .replace(
        '#include <clipping_planes_fragment>',
        `#include <clipping_planes_fragment>
  float dn = 0.75 * vnoise(vObj * 3.5) + 0.25 * vnoise(vObj * 9.0) + 0.12 * vObj.y;
  float cut = uProgress * 1.5 - 0.2;
  if (dn < cut) discard;`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
  totalEmissiveRadiance += uEdgeColor * (1.0 - smoothstep(cut, cut + uEdge, dn)) * step(0.001, uProgress) * 4.0;`,
      )
  }
  m.customProgramCacheKey = () => 'cs-fx'
  return m
}

// ---------- shared, cheap geometry ----------
const OUT = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'
const glow = (color: Color, intensity: number, radius: number, power: number) =>
  new ShaderMaterial({
    uniforms: { uColor: { value: color }, uI: { value: intensity } },
    vertexShader: PLANE_VERT,
    fragmentShader: `uniform vec3 uColor; uniform float uI; varying vec2 vP; void main(){ vec3 c = uColor * uI * pow(max(1.0 - length(vP) / ${radius.toFixed(3)}, 0.0), ${power.toFixed(2)}); gl_FragColor = vec4(c, max(c.r, max(c.g, c.b)));${OUT}`,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  })

/** The light cone from the plinth to the mark. Only the far wall is drawn (BackSide), so it never tints a logo. */
const BEAM_VERT = /* glsl */ `
  varying float vH;
  varying float vFacing;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vH = uv.y;
    vFacing = abs(dot(normalize(normalMatrix * normal), normalize(mv.xyz)));
    gl_Position = projectionMatrix * mv;
  }`
const BEAM_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uI;
  varying float vH;
  varying float vFacing;
  void main() {
    gl_FragColor = vec4(uColor, pow(1.0 - vH, 2.0) * smoothstep(0.0, 0.5, vFacing) * uI);${OUT}`
/** Sparks rising in the cone in a six-second loop. position holds angle, radius and phase. */
const SPARK_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uBuffer; // drawing buffer height in pixels
  varying float vA;
  void main() {
    float life = fract(uTime / 6.0 + position.z);
    float r = mix(0.62, 0.95, life) * position.y;
    vec4 mv = modelViewMatrix * vec4(cos(position.x) * r, life * ${BEAM_H.toFixed(1)}, sin(position.x) * r, 1.0);
    vA = sin(life * 3.14159);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = 0.05 * length(modelViewMatrix[0].xyz) * uBuffer * projectionMatrix[1][1] * 0.5 / -mv.z;
  }`
const SPARK_FRAG = /* glsl */ `
  uniform vec3 uColor;
  varying float vA;
  void main() {
    float a = smoothstep(0.5, 0.0, length(gl_PointCoord - 0.5));
    gl_FragColor = vec4(uColor * 1.8, a * a * vA);${OUT}`

function sparkGeometry() {
  const p = new Float32Array(MOTES * 3)
  const g = (i: number) => (i * 0.618034) % 1 // golden-ratio steps: even spread, the same on every load
  for (let i = 0; i < MOTES; i++) p.set([Math.PI * (1 + g(i)), 0.2 + 0.75 * g(i * 7 + 3), g(i * 3 + 1)], i * 3) // the far half only
  const geo = new BufferGeometry()
  geo.setAttribute('position', new BufferAttribute(p, 3))
  geo.boundingSphere = new Sphere(new Vector3(0, BEAM_H / 2, 0), 1.5)
  return geo
}

const tokenBody = new CylinderGeometry(TOKEN_R, TOKEN_R, 0.16, 96, 1).rotateX(Math.PI / 2)
const tokenRim = new TorusGeometry(TOKEN_R - 0.035, 0.042, 12, 128).translate(0, 0, 0.08)
const tokenFace = new CircleGeometry(TOKEN_R - 0.075, 96).translate(0, 0, 0.0815)

/** Our token's face: dark enamel, a fine gold ring, then the official logo file untouched (flat) or our
 *  monogram (name). Also returns a glow colour taken from the logo itself. */
async function faceTexture(t: Tech) {
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const g = c.getContext('2d', { willReadFrequently: true })!
  const bg = g.createRadialGradient(256, 190, 24, 256, 256, 260)
  bg.addColorStop(0, css('--color-ink-700'))
  bg.addColorStop(1, css('--color-ink-950'))
  g.fillStyle = bg
  g.fillRect(0, 0, 512, 512)
  g.strokeStyle = 'rgb(209 180 124 / 0.5)'
  g.lineWidth = 3
  g.beginPath()
  g.arc(256, 256, 232, 0, Math.PI * 2)
  g.stroke()
  let tint = new Color(css('--color-gold-200'))
  const img = new Image()
  if (t.policy === 'flat' && t.logo) img.src = t.logo
  if (img.src && (await img.decode().then(() => true, () => false))) {
    const ar = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1
    const w = ar >= 1 ? 280 : 280 * ar
    const h = ar >= 1 ? 280 / ar : 280
    g.drawImage(img, 256 - w / 2, 256 - h / 2, w, h)
    tint = averageColour(g, tint)
  } else {
    // 'name' marks, or a logo file that failed to load: our monogram
    const text = monogram(t).toUpperCase()
    const size = text.length > 2 ? 150 : 196
    await document.fonts.load(`700 ${size}px "Literata Caps"`).catch(() => [])
    g.font = `700 ${size}px "Literata Caps", Georgia, serif`
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    const fill = g.createLinearGradient(0, 256 - size / 2, 0, 256 + size / 2)
    fill.addColorStop(0.1, css('--color-gold-50'))
    fill.addColorStop(0.55, css('--color-gold-200'))
    fill.addColorStop(1, css('--color-gold-500'))
    g.fillStyle = fill
    g.fillText(text, 256, 268)
  }
  const tex = new CanvasTexture(c)
  tex.colorSpace = SRGBColorSpace
  tex.anisotropy = 4
  return { tex, tint }
}

/** Mean of the logo's saturated pixels (white or black marks keep the fallback). */
function averageColour(g: CanvasRenderingContext2D, fallback: Color) {
  const d = g.getImageData(116, 116, 280, 280).data
  let r = 0
  let gr = 0
  let b = 0
  let n = 0
  for (let i = 0; i < d.length; i += 16) {
    const hi = Math.max(d[i], d[i + 1], d[i + 2])
    if (hi - Math.min(d[i], d[i + 1], d[i + 2]) < 48) continue
    r += d[i]
    gr += d[i + 1]
    b += d[i + 2]
    n++
  }
  return n > 40 ? new Color().setRGB(r / n / 255, gr / n / 255, b / n / 255, SRGBColorSpace) : fallback
}

function gradientMap(gr: NonNullable<Logo3D['gradient']>) {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')!
  const lg = g.createLinearGradient(gr.x1 * 256, gr.y1 * 256, gr.x2 * 256, gr.y2 * 256)
  for (const [o, col] of gr.stops) lg.addColorStop(o, col)
  g.fillStyle = lg
  g.fillRect(0, 0, 256, 256)
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  t.flipY = false
  t.repeat.set(1 / 24, 1 / 24) // extruded caps carry raw SVG units as UVs
  return t
}

interface Model {
  swap: Group
  u: Fx
  tint: Color
  dispose: () => void
}

/** The stack splash: a pedestal and the selected tech, built imperatively and placed on the anchor by
 *  the scene. Lit by RoomEnvironment through PMREM on these materials only: no scene lights, so nothing
 *  here touches other scenes on the shared canvas. */
export function buildStage(gl: WebGLRenderer, warm: (obj: Object3D) => Promise<void>) {
  const pm = new PMREMGenerator(gl)
  const env = pm.fromScene(new RoomEnvironment(), 0.04).texture
  pm.dispose()
  const own: { dispose: () => void }[] = [env]
  const keep = <T extends { dispose: () => void }>(x: T) => (own.push(x), x)

  const goldHex = css('--color-gold-300')
  const teal = new Color(css('--color-teal-300'))
  const gold = keep(new MeshStandardMaterial({ color: goldHex, metalness: 1, roughness: 0.3, envMap: env }))

  const root = new Group()
  root.rotation.x = 0.17 // a little top-down, so the pedestal reads as a plinth

  // aura (takes the tech's colour) and a slow tick dial behind the mark
  const auraMat = keep(glow(teal.clone(), 0.32, 2.3, 2.6))
  const aura = new Mesh(keep(new PlaneGeometry(4.8, 4.8)), auraMat)
  aura.position.set(0, HOLDER_Y, -1.4)
  const dialMat = keep(
    new ShaderMaterial({
      uniforms: { uColor: { value: new Color(css('--color-gold-200')) }, uI: { value: 0.55 } },
      vertexShader: PLANE_VERT,
      fragmentShader: `uniform vec3 uColor; uniform float uI; varying vec2 vP; void main(){
        float a = atan(vP.y, vP.x) / 6.2831853 * 144.0;
        float w = fwidth(a) * 1.2;
        float tick = smoothstep(0.62 - w, 0.62 + w, abs(fract(a) - 0.5) * 2.0);
        float major = step(0.5, fract(a / 12.0 + 0.04) * 12.0 - 11.0) * 0.6 + 0.4;
        vec3 c = uColor * uI * tick * major;
        gl_FragColor = vec4(c, max(c.r, max(c.g, c.b)));${OUT}`,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    }),
  )
  const dial = new Group()
  dial.add(new Mesh(keep(new RingGeometry(1.3, 1.4, 144, 1)), dialMat))
  const line = new Mesh(keep(new RingGeometry(1.255, 1.263, 144, 1)), keep(new MeshBasicMaterial({ color: css('--color-gold-500'), transparent: true, opacity: 0.6 })))
  dial.add(line)
  dial.position.set(0, HOLDER_Y, -0.9)

  // pedestal: our own plinth, three twelve-sided steps with gold rims, gems on alternate corners and a rune ring
  const ped = new Group()
  ped.position.y = PED_Y
  const dark = keep(new MeshStandardMaterial({ color: css('--color-ink-800'), metalness: 0.75, roughness: 0.42, envMap: env, envMapIntensity: 0.9, flatShading: true }))
  const plate = keep(new MeshStandardMaterial({ color: goldHex, metalness: 1, roughness: 0.55, envMap: env, flatShading: true }))
  const step = (top: number, bottom: number, h: number, y: number, m: Material) => {
    const body = new Mesh(keep(new CylinderGeometry(top, bottom, h, 12)), m)
    body.position.y = y
    const rim = new Mesh(keep(new TorusGeometry(top, 0.016, 6, 12)), plate) // 12 segments: the rim follows the facets
    rim.rotation.x = Math.PI / 2
    rim.position.y = y + h / 2
    ped.add(body, rim)
  }
  step(1.02, 1.1, 0.14, -0.07, dark)
  step(1.24, 1.34, 0.12, -0.2, plate)
  step(1.46, 1.52, 0.06, -0.29, dark)

  const gemMat = keep(new MeshBasicMaterial())
  const gemGeo = keep(new OctahedronGeometry(0.05))
  for (let i = 0; i < 6; i++) {
    const gem = new Mesh(gemGeo, gemMat)
    gem.position.setFromCylindricalCoords(1.1, (i / 6) * Math.PI * 2, -0.09)
    ped.add(gem)
  }

  const flat = { transparent: true, depthWrite: false, blending: AdditiveBlending }
  const runeMat = keep(
    new ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uProgress: { value: 1 }, uColor: { value: teal }, uIntensity: { value: RUNE } },
      vertexShader: PLANE_VERT,
      fragmentShader: RUNE_FRAG,
      ...flat,
    }),
  )
  const poolMat = keep(glow(teal.clone(), 0.5, 0.78, 1.6))
  for (const [m, y] of [
    [new Mesh(keep(new RingGeometry(0.78, 0.99, 96, 1)), runeMat), 0.004],
    [new Mesh(keep(new CircleGeometry(0.78, 64)), poolMat), 0.003],
  ] as const) {
    m.rotation.x = -Math.PI / 2
    m.position.y = y
    ped.add(m)
  }

  const beamTint = teal.clone()
  const strikeGold = new Color(css('--color-gold-200'))
  const beamMat = keep(new ShaderMaterial({ uniforms: { uColor: { value: beamTint }, uI: { value: BEAM } }, vertexShader: BEAM_VERT, fragmentShader: BEAM_FRAG, side: BackSide, ...flat }))
  const beam = new Mesh(keep(new CylinderGeometry(0.95, 0.62, BEAM_H, 48, 1, true).translate(0, BEAM_H / 2, 0)), beamMat)
  const sparkMat = keep(new ShaderMaterial({ uniforms: { uTime: { value: 0 }, uBuffer: { value: 1 }, uColor: { value: beamTint } }, vertexShader: SPARK_VERT, fragmentShader: SPARK_FRAG, ...flat }))
  const sparks = new Points(keep(sparkGeometry()), sparkMat)
  // the lock-in's ring of light, running outward just over the top step: a hard teal front with a gold trail
  const waveMat = keep(
    new ShaderMaterial({
      uniforms: { uColor: { value: teal }, uTrail: { value: strikeGold }, uR: { value: 0 }, uI: { value: 0 } },
      vertexShader: PLANE_VERT,
      fragmentShader: `uniform vec3 uColor; uniform vec3 uTrail; uniform float uR; uniform float uI; varying vec2 vP; void main(){
        float d = length(vP) - uR;
        float front = 1.0 - smoothstep(0.02, 0.05, abs(d));
        float trail = d < 0.0 ? exp(d * 5.0) * 0.45 : 0.0;
        gl_FragColor = vec4(mix(uTrail, uColor * 2.5, front), max(front, trail) * uI);${OUT}`,
      ...flat,
    }),
  )
  const wave = new Mesh(keep(new CircleGeometry(2.1, 64)), waveMat)
  wave.rotation.x = -Math.PI / 2
  wave.position.y = 0.03
  wave.visible = false
  ped.add(beam, sparks, wave)

  const holder = new Group()
  holder.position.y = HOLDER_Y
  root.add(aura, dial, ped, holder)
  root.visible = false // until its programs are compiled and the first mark is in: the poster covers meanwhile
  const plinth = warm(root)

  // ---------- models: one per tech, built on first show and cached ----------
  const fx = (scale: number): Fx => ({ uProgress: { value: 1 }, uEdge: { value: 0.08 }, uEdgeColor: { value: teal.clone() }, uScale: { value: scale } })
  const enamel = (color: string, map?: Texture) =>
    new MeshPhysicalMaterial({ ...(map ? { map } : { color }), flatShading: true, roughness: 0.38, metalness: 0.05, clearcoat: 0.6, clearcoatRoughness: 0.12, envMap: env, envMapIntensity: 0.7 })

  function extruded(id: string, l: Logo3D): Model {
    const g = logoGeometry(id, l)
    const u = fx(1 / 12)
    const map = l.gradient ? gradientMap(l.gradient) : undefined
    const mats = [withFx(enamel(l.face, map), u), withFx(gold.clone(), u)]
    const k = (LOGO_W / 24) * l.optical
    const c = g.body.boundingBox!.getCenter(new Vector3())
    const place = (m: Mesh) => {
      m.scale.set(k, -k, k) // SVG y runs down; a mirrored mesh keeps culling right (3d-logos §3.6)
      m.position.set(-c.x * k, c.y * k, -c.z * k)
      return m
    }
    const swap = new Group()
    swap.add(place(new Mesh(g.body, mats)))
    let inlayMat: Material | undefined
    if (g.inlay && l.inlay) {
      inlayMat = withFx(enamel(l.inlay), u)
      swap.add(place(new Mesh(g.inlay, inlayMat)))
    }
    return { swap, u, tint: new Color(l.face), dispose: () => [...mats, inlayMat, map].forEach((x) => x?.dispose()) }
  }

  async function token(t: Tech): Promise<Model> {
    const { tex, tint } = await faceTexture(t)
    const u = fx(1.2)
    const metal = withFx(gold.clone(), u)
    // exact logo colours: the face is emissive, untouched by lights or tone mapping; the env adds only a sheen
    const face = withFx(new MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: tex, roughness: 0.4, metalness: 0, envMap: env, envMapIntensity: 0.35, toneMapped: false }), u)
    const swap = new Group()
    swap.add(new Mesh(tokenBody, metal), new Mesh(tokenRim, metal), new Mesh(tokenFace, face))
    return { swap, u, tint, dispose: () => [metal, face, tex].forEach((x) => x.dispose()) }
  }

  const models = new Map<string, Promise<Model>>()
  const model = (id: string) => {
    let m = models.get(id)
    if (!m) {
      const t = techById(id)!
      const l = t.policy === 'extrude' ? LOGOS3D[t.id] : undefined // never extrude a mark whose policy is not 'extrude'
      m = (async () => {
        const built = l ? extruded(t.id, l) : await token(t)
        await Promise.all([plinth, warm(built.swap)])
        return built
      })()
      models.set(id, m)
    }
    return m
  }

  let current: Model | null = null
  let wanted = ''
  let shown = false
  const settle = (m: Model) => {
    m.u.uProgress.value = 0
    m.swap.rotation.y = 0
    m.swap.scale.setScalar(1)
  }

  /** The clock stands still under reduced motion and while paused: a finished change asks for one frame. */
  const redraw = () => void (frame.dirty = true)

  async function show(id: string) {
    wanted = id
    const m = await model(id)
    if (wanted !== id || m === current) return
    const prev = current
    current = m
    root.visible = shown = true
    gsap.killTweensOf([m.u.uProgress, m.swap.rotation, m.swap.scale])
    const tint = (m.tint.getHSL({ h: 0, s: 0, l: 0 }).l < 0.12 ? new Color(css('--color-gold-200')) : m.tint).clone()
    if (frame.calm) {
      gsap.killTweensOf([auraMat.uniforms.uColor.value, runeMat.uniforms.uProgress])
      settle(m)
      holder.clear() // also a mark still on its way out
      holder.add(m.swap)
      auraMat.uniforms.uColor.value.copy(tint)
      runeMat.uniforms.uProgress.value = 1
      redraw()
      return
    }
    holder.add(m.swap)
    gsap.to(auraMat.uniforms.uColor.value, { r: tint.r, g: tint.g, b: tint.b, duration: DUR.glow, ease: 'glow' })
    gsap.fromTo(runeMat.uniforms.uProgress, { value: 0 }, { value: 1, duration: DUR.glow, ease: 'glow' })
    const delay = prev ? DUR.fast : 0
    gsap.fromTo(m.u.uProgress, { value: 1 }, { value: 0, duration: DUR.glow, ease: 'show', delay })
    gsap.fromTo(m.swap.rotation, { y: -0.7 }, { y: 0, duration: DUR.glow * 1.5, ease: 'settle', delay, onComplete: redraw })
    gsap.fromTo(m.swap.scale, { x: 0.9, y: 0.9, z: 0.9 }, { x: 1, y: 1, z: 1, duration: DUR.glow, ease: 'settle', delay })
    if (prev) {
      gsap.killTweensOf([prev.u.uProgress, prev.swap.rotation])
      gsap.to(prev.swap.rotation, { y: '+=0.5', duration: DUR.slow, ease: 'in' })
      gsap.to(prev.u.uProgress, { value: 1, duration: DUR.slow, ease: 'in', onComplete: () => void (prev !== current && holder.remove(prev.swap)) })
    }
  }

  /** Lock-in energy: beam width, strike 1..0 and how far the wave has run 0..1. */
  const pulse = { width: 1, v: 0, wave: 1 }
  /** LOCK IN pressed: the cone gathers until the strike. */
  function charge() {
    if (!frame.calm) gsap.to(pulse, { width: 0.4, duration: 0.28, ease: 'in' })
  }
  function lockIn() {
    const m = current
    if (!m || frame.calm) return
    gsap.fromTo(m.swap.scale, { x: 1.14, y: 1.14, z: 1.14 }, { x: 1, y: 1, z: 1, duration: DUR.slower, ease: 'settle' })
    gsap.killTweensOf(pulse)
    gsap.to(pulse, { width: 1, duration: DUR.glow, ease: 'settle' })
    gsap.fromTo(pulse, { v: 1 }, { v: 0, duration: DUR.glow, ease: 'glow', onComplete: redraw })
    gsap.fromTo(pulse, { wave: 0 }, { wave: 1, duration: DUR.glow, ease: 'show' })
  }

  /** Builds what the visitor is likely to pick next while the main thread is idle. */
  function prebuild(ids: string[]) {
    const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 60))
    const q = [...ids]
    const pump = () => {
      const id = q.shift()
      if (!id) return
      void model(id).then(() => ric(pump))
    }
    ric(pump)
  }

  function tick(t: number) {
    const sway = frame.still ? 0 : 1 // the still faces the visitor
    sparks.visible = !frame.still
    holder.position.y = HOLDER_Y + Math.sin(t * 1.1) * 0.05 * sway
    holder.rotation.y = Math.sin(t * 0.5) * 0.45 * sway // a swing, never edge-on
    dial.rotation.z = -t * 0.031 // one turn every ~200 s
    runeMat.uniforms.uTime.value = sparkMat.uniforms.uTime.value = t
    sparkMat.uniforms.uBuffer.value = gl.domElement.height
    beamTint.copy(auraMat.uniforms.uColor.value).lerp(teal, 0.85) // a hint of the mark's colour; half and half went grey on red marks
    beam.scale.set(pulse.width, 1, pulse.width)
    sparks.scale.copy(beam.scale)
    beamMat.uniforms.uI.value = BEAM * (1 + 2 * pulse.v)
    wave.visible = pulse.wave < 1
    waveMat.uniforms.uR.value = 0.3 + 1.6 * pulse.wave
    waveMat.uniforms.uI.value = 1 - pulse.wave ** 4 // full strength until it leaves the plinth
    gemMat.color.copy(teal).multiplyScalar(GEM + pulse.v * 3)
    poolMat.uniforms.uI.value = 0.5 + pulse.v * 0.9
  }

  function dispose() {
    for (const m of models.values()) void m.then((x) => x.dispose())
    own.forEach((x) => x.dispose())
  }

  return { root, show, charge, lockIn, prebuild, tick, dispose, ready: () => shown }
}

export type StackStage = ReturnType<typeof buildStage>
