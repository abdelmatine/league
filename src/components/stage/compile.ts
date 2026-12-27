import { HalfFloatType, NoToneMapping, WebGLRenderTarget, type Camera, type Object3D, type Scene, type WebGLRenderer } from 'three'

/** Compiles every program of `obj` on the GPU's worker threads (KHR_parallel_shader_compile), for the variant the
 *  frame will use: with the composer on (Post turned the renderer's tone mapping off) that is a linear half-float target. */
export async function compile(gl: WebGLRenderer, obj: Object3D, camera: Camera, scene: Scene, first?: (target: WebGLRenderTarget) => void) {
  const target = gl.toneMapping === NoToneMapping ? new WebGLRenderTarget(1, 1, { type: HalfFloatType }) : null
  gl.setRenderTarget(target)
  const compiled = gl.compileAsync(obj, camera, scene)
  gl.setRenderTarget(null)
  await compiled.catch(() => undefined) // a failed compile falls back to compiling on first draw
  if (target && first && !gl.getContext().isContextLost()) first(target)
  target?.dispose()
}

/** Compiles `obj`, then draws it once out of sight: programs, geometry and textures are also slow on their first use.
 *  Only with the composer: without it the frame's variant can draw to nothing but the visible canvas. */
export const warm = (gl: WebGLRenderer, obj: Object3D, camera: Camera, scene: Scene) =>
  compile(gl, obj, camera, scene, (target) => {
    const { visible } = obj
    const at = obj.position.clone()
    obj.visible = true
    obj.position.set(0, 0, 0) // in view, or it would be culled
    gl.setRenderTarget(target)
    gl.render(obj, camera)
    gl.setRenderTarget(null)
    obj.visible = visible
    obj.position.copy(at)
  })
