import { useFrame, useThree } from '@react-three/fiber'
import { BloomEffect, EffectComposer, EffectPass, FXAAEffect, RenderPass, ToneMappingEffect, ToneMappingMode, VignetteEffect } from 'postprocessing'
import { useEffect, useMemo } from 'react'
import { HalfFloatType, NoToneMapping } from 'three'
import { useQuality } from './quality'

/** Post chain (spec §7): selective bloom (only HDR > 1 glows), vignette, NEUTRAL tone mapping, then FXAA on the
 *  tone-mapped picture (before it, HDR edges are misread). Half-float targets, no MSAA (on integrated GPUs it costs
 *  more than the whole bloom, webgl-magic §5.3).
 *  postprocessing is used directly: the r3f wrapper bundles n8ao's model data even when AO is unused. */
export function Post({ levels }: { levels: number }) {
  const get = useThree((s) => s.get)
  const size = useThree((s) => s.size)
  const dpr = useThree((s) => s.viewport.dpr)
  const half = useQuality().tier !== 'high'
  const composer = useMemo(() => {
    const { gl, scene, camera } = get()
    const c = new EffectComposer(gl, { frameBufferType: HalfFloatType, multisampling: 0 })
    c.addPass(new RenderPass(scene, camera))
    const bloom = new BloomEffect({ mipmapBlur: true, luminanceThreshold: 1, luminanceSmoothing: 0.2, intensity: 1.1, radius: 0.75, levels: half ? levels - 1 : levels })
    if (half) {
      // Its first passes at full size were a fifth of the frame on integrated GPUs; one level less keeps the glow's reach.
      const setSize = bloom.setSize.bind(bloom)
      bloom.setSize = (w, h) => setSize(w >> 1, h >> 1)
    }
    c.addPass(
      new EffectPass(
        camera,
        bloom,
        new VignetteEffect({ offset: 0.3, darkness: 0.5 }),
        new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
      ),
    )
    const smooth = new EffectPass(camera, new FXAAEffect())
    smooth.dithering = true // the haze is a long dark gradient: 8 bits alone would band
    c.addPass(smooth)
    return c
  }, [get, levels, half])

  useEffect(() => {
    const gl = get().gl
    const own = gl.toneMapping
    gl.toneMapping = NoToneMapping // the effect tone maps; the renderer must not do it twice
    return () => {
      gl.toneMapping = own
      composer.dispose()
    }
  }, [get, composer])
  useEffect(() => composer.setSize(size.width, size.height), [composer, size, dpr]) // targets follow the drawing buffer (size x pixel ratio)

  useFrame((_, delta) => composer.render(delta), 1) // priority 1: the composer takes over rendering
  return null
}
