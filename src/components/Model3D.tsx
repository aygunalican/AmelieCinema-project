import { Component, Suspense } from 'react'
import type { ReactNode } from 'react'
import { Canvas } from '@react-three/fiber'
import { Bounds, Center, Environment, Float, OrbitControls, useGLTF } from '@react-three/drei'

// fayl yoxdursa və ya xətalıdırsa səhifə sınmasın. Dev rejimində hansı faylın olmadığı yazılır
class Guard extends Component<{ children: ReactNode; url: string }, { failed: boolean }> {
  state: { failed: boolean } = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(err: unknown) {
    console.warn('3D model yüklənmədi:', this.props.url, err)
  }
  render() {
    if (!this.state.failed) return this.props.children
    if (!import.meta.env.DEV) return null
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'grid',
          placeItems: 'center',
          textAlign: 'center',
          color: '#ff6b57',
          font: '12px monospace',
          pointerEvents: 'none',
        }}
      >
        {this.props.url} yüklənmədi
      </div>
    )
  }
}

function Model({ url, rotY, lean, tilt }: { url: string; rotY: number; lean: number; tilt: number }) {
  const { scene } = useGLTF(url)
  return (
    <group rotation={[lean, 0, tilt]}>
      <primitive object={scene} rotation={[0, rotY, 0]} />
    </group>
  )
}

interface Props {
  url: string
  className?: string
  speed?: number // yalnız spin açıqdırsa
  spin?: boolean // true = özü yavaş fırlanır, false = sabit durur (mausla sürüklənir)
  rotY?: number // hansı tərəfə baxır (radian)
  tilt?: number // yana əyilmə (radian)
  lean?: number // irəli-geri əyilmə (radian)
}

// Fon şəffafdır
export default function Model3D({ url, className, speed = 1.2, spin = true, rotY = 0, tilt = 0, lean = 0 }: Props) {
  return (
    <div className={className}>
      <Guard url={url}>
        <Canvas camera={{ position: [0, 1, 5], fov: 35 }} dpr={[1, 1.75]} gl={{ alpha: true }}>
          <ambientLight intensity={1.1} />
          <directionalLight position={[3, 5, 4]} intensity={3} color="#ffe2b0" />
          <directionalLight position={[-4, 3, -3]} intensity={2.2} color="#ff8a4c" />
          <directionalLight position={[0, -2, 4]} intensity={0.8} color="#ffffff" />
          <Suspense fallback={null}>
            <Float speed={1.2} rotationIntensity={0} floatIntensity={0.25}>
              <Bounds fit clip observe margin={1.1}>
                <Center>
                  <Model url={url} rotY={rotY} lean={lean} tilt={tilt} />
                </Center>
              </Bounds>
            </Float>
            <Environment preset="city" />
          </Suspense>
          <OrbitControls enableZoom={false} enablePan={false} autoRotate={spin} autoRotateSpeed={speed} />
        </Canvas>
      </Guard>
    </div>
  )
}