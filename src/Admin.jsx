import { useEffect, useState } from 'react'
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth'
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, getDoc, setDoc, serverTimestamp, writeBatch } from 'firebase/firestore'
import { app, db } from './firebase.js'
import { sampleProducts, sampleReviews, sampleCategories } from './data.js'
import { slugify } from './lib.js'

const auth = getAuth(app)
const ADMIN_EMAIL = import.meta.env.VITE_ADMIN_EMAIL
const newestFirst = (a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)
const readAll = async (col) => (await getDocs(collection(db, col))).docs.map((d) => ({ id: d.id, ...d.data() })).sort(newestFirst)
const label = 'mb-1 block text-sm text-[#b9b29c]'

async function uploadImage(file) {
  const cloud = import.meta.env.VITE_CLOUDINARY_CLOUD
  const preset = import.meta.env.VITE_CLOUDINARY_PRESET
  if (!cloud || !preset) throw new Error('Image upload is not set up yet. Paste an image link instead.')
  const fd = new FormData()
  fd.append('file', file)
  fd.append('upload_preset', preset)
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: 'POST', body: fd })
  const json = await res.json()
  if (!json.secure_url) throw new Error('Upload failed. Try a smaller image.')
  return json.secure_url.replace('/upload/', '/upload/f_auto,q_auto,w_900/')
}

function Login() {
  const [err, setErr] = useState('')
  const go = async (e) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    try { await signInWithEmailAndPassword(auth, f.get('email'), f.get('password')) }
    catch { setErr('Wrong email or password.') }
  }
  return (
    <div className="grid min-h-screen place-items-center px-4">
      <form onSubmit={go} className="panel w-full max-w-sm">
        <img src="/logo.svg" alt="" width="64" height="64" className="mb-3 size-16" />
        <h1 className="gold-text text-3xl">Admin login</h1>
        <input className="field mt-4" type="email" name="email" placeholder="Email" required autoComplete="username" aria-label="Email" />
        <input className="field mt-3" type="password" name="password" placeholder="Password" required autoComplete="current-password" aria-label="Password" />
        {err && <p className="mt-2 text-[#e07a7a]">{err}</p>}
        <button className="btn-gold mt-4 w-full">Sign in</button>
      </form>
    </div>
  )
}

function Manager({ col, fields, seed, noun, prepare }) {
  const [items, setItems] = useState(null)
  const [form, setForm] = useState({})
  const [editId, setEditId] = useState(null)
  const [msg, setMsg] = useState('')
  const load = async () => setItems(await readAll(col))
  useEffect(() => { load() }, [])

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))
  const reset = () => { setForm({}); setEditId(null) }

  const save = async (e) => {
    e.preventDefault()
    setMsg('Saving...')
    try {
      const data = prepare ? prepare(form, !editId) : form
      if (editId) await updateDoc(doc(db, col, editId), data)
      else await addDoc(collection(db, col), { ...data, createdAt: serverTimestamp() })
      reset(); setMsg('Saved.'); load()
    } catch (err) { setMsg('Could not save: ' + err.message) }
  }
  const remove = async (it) => {
    if (!window.confirm(`Delete "${it[fields[0].key]}"?`)) return
    await deleteDoc(doc(db, col, it.id)); load()
  }
  const upload = async (key, file) => {
    if (!file) return
    setMsg('Uploading image...')
    try { set(key, await uploadImage(file)); setMsg('Image ready. Press Save.') } catch (err) { setMsg(err.message) }
  }
  const importSamples = async () => {
    const batch = writeBatch(db)
    seed.forEach(({ id, ...rest }, i) => batch.set(doc(collection(db, col)), { ...rest, createdAt: new Date(Date.now() - i * 1000) }))
    await batch.commit(); load()
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[5fr_7fr]">
      <form onSubmit={save} className="panel h-fit">
        <h2 className="text-2xl">{editId ? `Edit ${noun}` : `Add ${noun}`}</h2>
        {fields.map((f) => (
          <div className="mt-4" key={f.key}>
            {f.type === 'check' ? (
              <label className="flex items-center gap-2">
                <input type="checkbox" className="accent-gold" checked={!!form[f.key]} onChange={(e) => set(f.key, e.target.checked)} /> {f.label}
              </label>
            ) : (
              <>
                <label className={label}>{f.label}</label>
                {f.type === 'textarea' ? (
                  <textarea className="field" rows="3" required value={form[f.key] || ''} onChange={(e) => set(f.key, e.target.value)} />
                ) : f.type === 'select' ? (
                  <select className="field" required value={form[f.key] || ''} onChange={(e) => set(f.key, e.target.value)}>
                    <option value="">Choose...</option>
                    {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                ) : (
                  <input className="field" required={f.type !== 'image'} value={form[f.key] || ''} onChange={(e) => set(f.key, e.target.value)} />
                )}
                {f.type === 'image' && (
                  <>
                    <input type="file" accept="image/*" className="mt-2 block w-full text-sm" onChange={(e) => upload(f.key, e.target.files[0])} />
                    {form[f.key] && <img src={form[f.key]} alt="Preview" className="mt-2 block max-h-28" />}
                  </>
                )}
              </>
            )}
          </div>
        ))}
        <div className="mt-4 flex gap-2">
          <button className="btn-gold">Save</button>
          {editId && <button type="button" className="btn-outline" onClick={reset}>Cancel</button>}
        </div>
        <p className="mt-2 text-gold" role="status">{msg}</p>
      </form>

      <div>
        {items === null && <p>Loading...</p>}
        {items?.length === 0 && (
          <div className="panel text-center">
            <p className="mb-3">No {noun}s yet.</p>
            <button className="btn-outline" onClick={importSamples}>Import sample {noun}s</button>
          </div>
        )}
        {items?.map((it) => (
          <div className="panel mb-4 flex items-start gap-4" key={it.id}>
            {it.image && <img src={it.image} alt="" width="72" height="72" className="size-[72px] object-cover" />}
            <div className="min-w-0 flex-1">
              <h3 className="mb-1 text-xl">{it[fields[0].key]} {it.bestSeller && <span className="karat ml-1">Best seller</span>}</h3>
              <p className="mb-3 text-[#b9b29c]">{fields[1] ? it[fields[1].key] : ''}</p>
              <div className="flex gap-2">
                <button className="btn-sm" onClick={() => { setEditId(it.id); const { id, createdAt, ...rest } = it; setForm(rest); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Edit</button>
                <button className="btn-sm-red" onClick={() => remove(it)}>Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function Messages() {
  const [items, setItems] = useState(null)
  const load = async () => setItems(await readAll('messages'))
  useEffect(() => { load() }, [])
  const toggle = async (m) => { await updateDoc(doc(db, 'messages', m.id), { read: !m.read }); load() }
  const remove = async (m) => { if (window.confirm('Delete this message?')) { await deleteDoc(doc(db, 'messages', m.id)); load() } }
  if (items === null) return <p>Loading...</p>
  if (!items.length) return <div className="panel text-center">No messages yet.</div>
  return items.map((m) => (
    <div className="panel mb-4" key={m.id}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xl">{m.name} {!m.read && <span className="ml-2 bg-gold px-2 py-0.5 text-xs text-[#111]">New</span>}</h3>
        <small className="text-[#8d8672]">{m.createdAt?.toDate().toLocaleString()}</small>
      </div>
      <p className="my-2"><a href={`tel:${m.phone}`} className="text-gold">{m.phone}</a></p>
      <p className="mb-3 whitespace-pre-wrap">{m.message}</p>
      <div className="flex gap-2">
        <button className="btn-sm" onClick={() => toggle(m)}>{m.read ? 'Mark as new' : 'Mark as read'}</button>
        <button className="btn-sm-red" onClick={() => remove(m)}>Delete</button>
      </div>
    </div>
  ))
}

const productFields = [
  { key: 'name', label: 'Name' },
  { key: 'desc', label: 'Short description', type: 'textarea' },
  { key: 'image', label: 'Photo', type: 'image' },
  { key: 'bestSeller', label: 'Show in Best selling', type: 'check' },
]
const reviewFields = [
  { key: 'name', label: 'Customer name' },
  { key: 'text', label: 'Review', type: 'textarea' },
]

function ProductsTab() {
  const [cats, setCats] = useState(null)
  useEffect(() => { readAll('categories').then(setCats) }, [])
  if (!cats) return <p>Loading...</p>
  const fields = [
    productFields[0], productFields[1],
    { key: 'category', label: 'Category', type: 'select', options: cats.map((c) => ({ value: c.slug, label: c.name })) },
    productFields[2], productFields[3],
  ]
  return (
    <>
      {!cats.length && <p className="panel mb-4 text-gold">Add your categories in the Categories tab first, then add products.</p>}
      <Manager col="products" fields={fields} seed={sampleProducts} noun="product" />
    </>
  )
}

function RatesTab() {
  const [f, setF] = useState(null)
  const [msg, setMsg] = useState('')
  useEffect(() => { getDoc(doc(db, 'settings', 'rates')).then((s) => setF(s.exists() ? s.data() : {})) }, [])
  if (!f) return <p>Loading...</p>
  const rows = [['k21', '21K gold, price per tola (main rate)'], ['k24', '24K gold, price per tola'], ['k22', '22K gold, price per tola'], ['k18', '18K gold, price per tola']]
  const save = async (e) => {
    e.preventDefault()
    setMsg('Saving...')
    try {
      const { updatedAt, ...rest } = f
      await setDoc(doc(db, 'settings', 'rates'), { ...rest, updatedAt: serverTimestamp() })
      setMsg('Rates updated. The website shows them now.')
    } catch (err) { setMsg('Could not save: ' + err.message) }
  }
  return (
    <form onSubmit={save} className="panel max-w-lg">
      <h2 className="text-2xl">Today&rsquo;s gold rates</h2>
      <p className="mt-1 text-[#b9b29c]">Enter the price per tola. The site works out per gram and per 10 grams. Leave a karat empty to hide it.</p>
      {rows.map(([k, text]) => (
        <div className="mt-4" key={k}>
          <label className={label}>{text}</label>
          <input className="field" type="number" min="0" step="any" value={f[k] ?? ''} onChange={(e) => setF({ ...f, [k]: e.target.value === '' ? '' : Number(e.target.value) })} />
        </div>
      ))}
      <div className="mt-4">
        <label className={label}>Note shown under the table (optional)</label>
        <input className="field" value={f.note || ''} onChange={(e) => setF({ ...f, note: e.target.value })} />
      </div>
      <button className="btn-gold mt-4">Update rates</button>
      <p className="mt-2 text-gold" role="status">{msg}</p>
    </form>
  )
}

const tabs = [['products', 'Products'], ['categories', 'Categories'], ['rates', 'Gold rates'], ['reviews', 'Reviews'], ['messages', 'Inbox']]

function Dashboard({ user }) {
  const [tab, setTab] = useState('products')
  if (ADMIN_EMAIL && user.email !== ADMIN_EMAIL) {
    return <div className="p-10 text-center"><p className="mb-4">This account is not allowed to manage the site.</p><button className="btn-outline" onClick={() => signOut(auth)}>Sign out</button></div>
  }
  return (
    <div className="wrap py-6">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2"><img src="/logo.svg" alt="" width="44" height="44" className="size-11" /><h1 className="gold-text text-2xl sm:text-3xl">Ayesha Gold Smith admin</h1></div>
        <div className="flex gap-2"><a className="btn-sm" href="/">View site</a><button className="btn-sm-red" onClick={() => signOut(auth)}>Sign out</button></div>
      </header>
      <nav className="mb-6 flex flex-wrap border-b border-gold/25">
        {tabs.map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} className={`-mb-px border-b-2 px-4 py-2 sm:px-5 ${tab === k ? 'border-gold text-gold' : 'border-transparent text-[#b9b29c]'}`}>{l}</button>
        ))}
      </nav>
      {tab === 'products' && <ProductsTab />}
      {tab === 'categories' && (
        <Manager col="categories" fields={[{ key: 'name', label: 'Category name' }]} seed={[...sampleCategories].reverse()} noun="category"
          prepare={(f, isNew) => (isNew ? { ...f, slug: slugify(f.name) } : f)} />
      )}
      {tab === 'rates' && <RatesTab />}
      {tab === 'reviews' && <Manager col="reviews" fields={reviewFields} seed={sampleReviews} noun="review" />}
      {tab === 'messages' && <Messages />}
    </div>
  )
}

export default function Admin() {
  const [user, setUser] = useState(undefined)
  useEffect(() => {
    const prevTitle = document.title
    document.title = 'Admin | Ayesha Gold Smith'
    const meta = document.createElement('meta')
    meta.name = 'robots'; meta.content = 'noindex,nofollow'
    document.head.appendChild(meta)
    const off = onAuthStateChanged(auth, setUser)
    return () => { off(); meta.remove(); document.title = prevTitle }
  }, [])
  if (user === undefined) return <p className="p-10 text-center">Loading...</p>
  return user ? <Dashboard user={user} /> : <Login />
}
