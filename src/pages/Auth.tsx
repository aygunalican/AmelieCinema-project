// import { lazy, Suspense, useState } from 'react'
// import type { FormEvent } from 'react'
// import { Link, useNavigate } from 'react-router'
// import { supabase } from '../utils/supabase'
// import '../assets/sass/_auth.scss'

// // three.js əsas bundle-ı şişirməsin deyə lazy yüklənir
// const Model3D = lazy(() => import('../components/Model3D'))

// export default function Auth({ mode }: { mode: 'login' | 'register' }) {
//   const isLogin = mode === 'login'
//   const navigate = useNavigate()

//   const [username, setUsername] = useState('')
//   const [email, setEmail] = useState('')
//   const [password, setPassword] = useState('')
//   const [error, setError] = useState('')
//   const [busy, setBusy] = useState(false)
//   const [credit, setCredit] = useState('') // "Directed by" ekranı

//   const submit = async (e: FormEvent) => {
//     e.preventDefault()
//     setError('')

//     if (!isLogin && username.trim().length < 2) return setError('Write your name (min 2 letters)')
//     if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Check your email')
//     if (password.length < 6) return setError('Password: min 6 characters')

//     setBusy(true)
//     const res = isLogin
//       ? await supabase.auth.signInWithPassword({ email: email.trim(), password })
//       : await supabase.auth.signUp({
//           email: email.trim(),
//           password,
//           options: { data: { username: username.trim() } },
//         })
//     setBusy(false)

//     if (res.error) return setError(res.error.message)

//     const user = res.data.user
//     const name = (user?.user_metadata?.username as string) || username.trim() || email.split('@')[0]

//     // Supabase-də "Confirm email" açıqdırsa qeydiyyatdan sonra session olmur
//     if (!isLogin && !res.data.session) {
//       return setError('Check your inbox and confirm your email, then log in.')
//     }

//     setCredit(name)
//     setTimeout(() => navigate('/'), 2600)
//   }

//   return (
//     <section className="auth">
//       <Suspense fallback={null}>
//         <Model3D
//           className="auth__model auth__model--l"
//           url={isLogin ? '/models/director-chair.glb' : '/models/camera.glb'}
//         />
//         <Model3D
//           className="auth__model auth__model--r"
//           url={isLogin ? '/models/light.glb' : '/models/director-chair.glb'}
//           speed={-1.2}
//         />
//       </Suspense>

//       <div className="clap">
//         <img src="/clapperboard.png" alt="" />

//         <form className="clap__form" onSubmit={submit} noValidate>
//           <p className="clap__title">{isLogin ? 'Scene 01 · Take your seat' : 'Scene 02 · Join the cast'}</p>

//           {!isLogin && (
//             <label className="clap__row">
//               <span>Director</span>
//               <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="your name" />
//             </label>
//           )}
//           <label className="clap__row">
//             <span>Email</span>
//             <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@gmail.com" />
//           </label>
//           <label className="clap__row">
//             <span>Pass</span>
//             <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••" />
//           </label>

//           {error && <p className="clap__err">{error}</p>}

//           <div className="clap__foot">
//             <button type="submit" disabled={busy}>
//               {busy ? '...' : isLogin ? 'Action!' : 'Roll camera'}
//             </button>
//             <Link to={isLogin ? '/register' : '/login'}>{isLogin ? 'New here? Register' : 'Have an account? Login'}</Link>
//           </div>
//         </form>
//       </div>

//       {credit && (
//         <div className="credit" role="status">
//           <p>Directed by</p>
//           <h2>{credit}</h2>
//         </div>
//       )}
//     </section>
//   )
// }