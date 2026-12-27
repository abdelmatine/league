import { MeshTransmissionMaterial } from '@react-three/drei'

/** The crystal's real refracting glass. Its own chunk: only the HIGH tier downloads it (HomeScene). */
export default function TransmissionGlass() {
  return (
    <MeshTransmissionMaterial
      samples={6}
      resolution={512}
      thickness={0.22}
      ior={1.25}
      chromaticAberration={0.06}
      anisotropicBlur={0.1}
      distortion={0.06}
      distortionScale={0.4}
      temporalDistortion={0.1}
      roughness={0.05}
      color="#d3faf6"
      attenuationColor="#2fd0c4"
      attenuationDistance={2.6}
      flatShading
      transparent
    />
  )
}
