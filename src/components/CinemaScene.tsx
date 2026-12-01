import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Sparkles, useGLTF } from '@react-three/drei'
import * as THREE from 'three'

export const CINEMA_URL = '/models/scene-v1.glb'

const CAM_Y = 7.2       // kameranın hündürlüyü
const LOOK_Y = 2.4 
const SIZE = 11        // binanın ən böyük ölçüsü
const FACE_Y = 0.2 // bina arxası ilə görünürsə 0 yaz
       // kameranın hündürlüyü
const CAM_Z = 18          // kameranın binadan məsafəsi (böyütsən uzaqlaşır, kiçiltsən yaxınlaşır)
     // kiçiltsən bina yuxarı qalxır, böyütsən aşağı düşür
const GLOW_BOOST = 3.5    // girişdə parıltının artımı
const DOLLY_SECONDS = 3.2
const RECOLOR = false     // false: Sketchfab modelinin öz rəngləri qalır. true: aşağıdakı TINT ilə boyanır
const DEBUG_MATERIALS = false // true: konsolda materialların adı və rəngi çıxır

// Rənglər (yalnız RECOLOR = true olanda işləyir)
const TINT = {
  wall: '#a3211a',   // solğun divarlar -> tünd qırmızı
  light: '#f7d27a',  // ağ hissələr -> sarı
  glow: '#ffb02e',   // sarının parıltısı
  rest: '#ffd9a0',   // qalanlara isti ton
}

// Konkret materialı əl ilə rəngləmək üçün: { 'MaterialAdı': '#hex' }
const MATERIAL_COLORS: Record<string, string> = {}

function recolor(m: THREE.Material) {
  if (!RECOLOR) return

  const s = m as THREE.MeshStandardMaterial
  if (!s.color) return

  if (DEBUG_MATERIALS) console.log('material:', s.name, '#' + s.color.getHexString())

  const override = MATERIAL_COLORS[s.name]
  if (override) {
    s.color.set(override)
    return
  }

  const hsl = { h: 0, s: 0, l: 0 }
  s.color.getHSL(hsl, THREE.SRGBColorSpace)

  if (hsl.l > 0.8) {
    // ağ: parlayan sarı lövhə / sütunlar
    s.color.set(TINT.light)
    if (s.emissive && s.emissive.r + s.emissive.g + s.emissive.b < 0.01) {
      s.emissive.set(TINT.glow)
      s.emissiveIntensity = 0.55
    }
  } else if (hsl.l > 0.4) {
    s.color.set(TINT.wall)
  } else {
    s.color.multiply(new THREE.Color(TINT.rest))
  }
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

interface Glow {
  mat: THREE.MeshStandardMaterial
  base: number
}

function Stage({ entering }: { entering: boolean }) {
  const { scene } = useGLTF(CINEMA_URL)
  const camera = useThree((s) => s.camera)

  const { root, front, glows } = useMemo(() => {
    const obj = scene.clone(true)
    obj.rotation.y = FACE_Y
    obj.updateMatrixWorld(true)

    const box = new THREE.Box3().setFromObject(obj)
    const size = box.getSize(new THREE.Vector3())
    obj.scale.setScalar(SIZE / Math.max(size.x, size.y, size.z, 0.0001))
    obj.updateMatrixWorld(true)

    const b2 = new THREE.Box3().setFromObject(obj)
    const c = b2.getCenter(new THREE.Vector3())
    obj.position.set(-c.x, -b2.min.y, -c.z)
    obj.updateMatrixWorld(true)

    const list: Glow[] = []
    obj.traverse((o) => {
      const mesh = o as THREE.Mesh
      if (!mesh.isMesh) return
      const isArr = Array.isArray(mesh.material)
      const cloned = (isArr ? (mesh.material as THREE.Material[]) : [mesh.material as THREE.Material]).map((m) =>
        m.clone()
      )
      mesh.material = isArr ? cloned : cloned[0]
      cloned.forEach((m) => {
        recolor(m)
        const s = m as THREE.MeshStandardMaterial
        if (s.emissive && s.emissive.r + s.emissive.g + s.emissive.b > 0.01) {
          list.push({ mat: s, base: s.emissiveIntensity })
        }
      })
    })

    const b3 = new THREE.Box3().setFromObject(obj)
    return { root: obj, front: b3.max.z, glows: list }
  }, [scene])

  const prog = useRef(0)
  const from = useRef<THREE.Vector3 | null>(null)
  const fromLook = useRef(new THREE.Vector3())
  const lamps = useRef<(THREE.PointLight | null)[]>([])
  const doorLight = useRef<THREE.PointLight>(null)

  const v = useMemo(
    () => ({
      end: new THREE.Vector3(),
      lookB: new THREE.Vector3(),
      look: new THREE.Vector3(),
      dir: new THREE.Vector3(),
      center: new THREE.Vector3(0, LOOK_Y, 0),
    }),
    []
  )

  // başlanğıc kamera yeri
  useEffect(() => {
    camera.position.set(0, CAM_Y, front + CAM_Z)
  }, [camera, front])

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime

    if (entering) {
      // fırlatdığın yerdən qapıya doğru getmək
      if (!from.current) {
        from.current = camera.position.clone()
        camera.getWorldDirection(v.dir)
        fromLook.current.copy(camera.position).addScaledVector(v.dir, camera.position.distanceTo(v.center))
      }
      prog.current = Math.min(1, prog.current + dt / DOLLY_SECONDS)
      const e = ease(prog.current)
      v.end.set(0, 1.5, front + 2.4)
      v.lookB.set(0, 1.8, front - 1)
      camera.position.lerpVectors(from.current, v.end, e)
      v.look.lerpVectors(fromLook.current, v.lookB, e)
      camera.lookAt(v.look)
    }

    const e = ease(prog.current)

    const glow = 1 + e * GLOW_BOOST
    glows.forEach((g, i) => {
      g.mat.emissiveIntensity = g.base * glow * (1 + 0.06 * Math.sin(t * 5 + i))
    })

    lamps.current.forEach((l, i) => {
      if (l) l.intensity = (30 + e * 25) * (1 + 0.1 * Math.sin(t * 7 + i * 2) + 0.05 * Math.sin(t * 17 + i))
    })

    if (doorLight.current) doorLight.current.intensity = 6 + e * 140
  })

  return (
    <>
      <ambientLight intensity={0.9} color="#c9d2f0" />
      <hemisphereLight args={['#6b72a0', '#2a1408', 0.8]} />
      <directionalLight position={[-6, 12, 10]} intensity={1.1} color="#ffe2bd" />
      <directionalLight position={[8, 6, -8]} intensity={0.6} color="#8fa3e0" />

      {[-1, 1].map((s, i) => (
        <pointLight
          key={s}
          ref={(l) => {
            lamps.current[i] = l
          }}
          position={[s * SIZE * 0.32, 2.4, front + 0.8]}
          color="#ff9a3c"
          intensity={30}
          distance={14}
          decay={2}
        />
      ))}
      <pointLight ref={doorLight} position={[0, 1.6, front + 1.2]} color="#ffd9a0" intensity={6} distance={16} decay={2} />

      <primitive object={root} />

      <Sparkles count={50} scale={[18, 8, 10]} position={[0, 4, 0]} size={2} speed={0.3} color="#ffd9a0" opacity={0.5} />

      {/* sürüklə: bina fırlanır. Girişdə söndürülür */}
      {!entering && (
        <OrbitControls
          target={[0, LOOK_Y, 0]}
          enableZoom={false}
          enablePan={false}
          enableDamping
          dampingFactor={0.08}
          rotateSpeed={0.7}
          minPolarAngle={Math.PI / 3.4}
          maxPolarAngle={Math.PI / 2.05}
        />
      )}
    </>
  )
}

export default function CinemaScene({ entering }: { entering: boolean }) {
  return (
    <Canvas
      camera={{ position: [0, CAM_Y, 20], fov: 35 }}
      dpr={[1, 1.75]}
      gl={{ alpha: true }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0) // şəffaf: backdrop arxadan görünür
        gl.toneMappingExposure = 0.95
      }}
    >
      <Suspense fallback={null}>
        <Stage entering={entering} />
      </Suspense>
    </Canvas>
  )
}

useGLTF.preload(CINEMA_URL)