import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth'
import { app } from '../firebase.js'
import { useData } from '../store.jsx'
import { LOGO } from '../lib.js'
import { btnGold, btnSm, btnDanger, field, panel } from '../components/ui.jsx'
import { ProductsTab, CategoriesTab, ReviewsTab, RatesTab, SettingsTab, MessagesTab, useMessages } from './tabs.jsx'

const auth = getAuth(app)
const ADMIN_EMAIL = 'sabir@gmail.com'

function Login() {
  const [err, setErr] = useState('')
  const go = async (e) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    try { await signInWithEmailAndPassword(auth, f.get('email'), f.get('password')) } catch { setErr('Wrong email or password.') }
  }
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <form onSubmit={go} className={`${panel} w-full max-w-sm`}>
        <img src={LOGO} alt="" width="64" height="64" className="mb-3 h-16 w-16" />
        <h1 className="gold-text text-3xl">Admin login</h1>
        <input className={`${field} mt-4`} type="email" name="email" placeholder="Email" aria-label="Email" required autoComplete="username" />
        <input className={`${field} mt-3`} type="password" name="password" placeholder="Password" aria-label="Password" required autoComplete="current-password" />
        {err && <p role="alert" className="mt-2 text-[#e07a7a]">{err}</p>}
        <button className={`${btnGold} mt-4 w-full`}>Sign in</button>
      </form>
    </div>
  )
}

const tabs = [['products', 'Products'], ['categories', 'Categories'], ['rates', 'Gold rates'], ['reviews', 'Reviews'], ['settings', 'Settings'], ['inbox', 'Inbox']]

function Dashboard({ user }) {
  const [tab, setTab] = useState('products')
  const { offline } = useData()
  const messages = useMessages()
  const unread = messages.filter((m) => !m.read).length

  if (ADMIN_EMAIL && user.email !== ADMIN_EMAIL) {
    return (
      <div className="p-10 text-center">
        <p className="mb-4">This account is not allowed to manage the site.</p>
        <button className={btnSm} onClick={() => signOut(auth)}>Sign out</button>
      </div>
    )
  }
  return (
    <div className="mx-auto max-w-6xl px-4 py-5">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <img src={LOGO} alt="" width="44" height="44" className="h-11 w-11" />
          <h1 className="gold-text text-2xl sm:text-3xl">Ayesha Gold Smith admin</h1>
        </div>
        <div className="flex gap-2">
          <Link to="/" className={`${btnSm} no-underline`}>View site</Link>
          <button className={btnDanger} onClick={() => signOut(auth)}>Sign out</button>
        </div>
      </header>
      {offline && <p role="alert" className={`${panel} mb-4 text-[#e07a7a]`}>Cannot reach Firebase. Check the values in your .env file and the Firestore rules.</p>}
      <nav aria-label="Admin sections" className="no-scrollbar mb-5 flex overflow-x-auto border-b border-gold/25">
        {tabs.map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} aria-current={tab === k ? 'page' : undefined}
            className={`shrink-0 cursor-pointer border-b-2 px-4 py-2.5 ${tab === k ? 'border-gold text-gold' : 'border-transparent text-muted'}`}>
            {l}{k === 'inbox' && unread > 0 && <span className="ml-2 bg-gold px-2 text-xs text-black">{unread}</span>}
          </button>
        ))}
      </nav>
      {tab === 'products' && <ProductsTab />}
      {tab === 'categories' && <CategoriesTab />}
      {tab === 'rates' && <RatesTab />}
      {tab === 'reviews' && <ReviewsTab />}
      {tab === 'settings' && <SettingsTab />}
      {tab === 'inbox' && <MessagesTab items={messages} />}
    </div>
  )
}

export default function Admin() {
  const [user, setUser] = useState(undefined)
  useEffect(() => {
    const prevTitle = document.title
    document.title = 'Admin | Ayesha Gold Smith'
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex,nofollow'
    document.head.appendChild(meta)
    const off = onAuthStateChanged(auth, setUser)
    return () => { off(); meta.remove(); document.title = prevTitle }
  }, [])
  if (user === undefined) return <p className="p-10 text-center">Loading...</p>
  return user ? <Dashboard user={user} /> : <Login />
}
