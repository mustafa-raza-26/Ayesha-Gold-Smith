import { useState } from 'react'
import { collection, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, writeBatch } from 'firebase/firestore'
import { db } from '../firebase.js'
import { btnGold, btnOutline, btnSm, btnDanger, field, panel } from '../components/ui.jsx'

async function uploadImage(file) {
  const cloud = 'hwbc9nam'
  const preset = 'userImage'
  if (!cloud || !preset) throw new Error('Photo upload is not set up yet. Paste an image link instead.')
  const fd = new FormData()
  fd.append('file', file)
  fd.append('upload_preset', preset)
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: 'POST', body: fd })
  const json = await res.json()
  if (!json.secure_url) throw new Error('Upload failed. Try a smaller photo.')
  return json.secure_url.replace('/upload/', '/upload/f_auto,q_auto,w_900/')
}

const label = 'mb-1 block text-sm text-muted'

/** Generic add / edit / delete screen. `items` come live from the store, so there is no reloading. */
export default function Manager({ col, items, fields, noun, seed, prepare, meta }) {
  const [form, setForm] = useState({})
  const [editId, setEditId] = useState(null)
  const [msg, setMsg] = useState('')
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))
  const reset = () => { setForm({}); setEditId(null) }

  const save = async (e) => {
    e.preventDefault()
    setMsg('Saving...')
    try {
      const data = prepare ? prepare(form, !editId) : form
      if (editId) await updateDoc(doc(db, col, editId), data)
      else await addDoc(collection(db, col), { ...data, createdAt: serverTimestamp() })
      reset()
      setMsg('Saved. It is live on the website now.')
    } catch (err) { setMsg('Could not save: ' + err.message) }
  }
  const remove = async (it) => {
    if (window.confirm(`Delete "${it[fields[0].key]}"?`)) await deleteDoc(doc(db, col, it.id))
  }
  const upload = async (key, file) => {
    if (!file) return
    setMsg('Uploading photo...')
    try { set(key, await uploadImage(file)); setMsg('Photo ready. Press Save.') } catch (err) { setMsg(err.message) }
  }
  const importSamples = async () => {
    const batch = writeBatch(db)
    seed.forEach(({ id, ...rest }, i) => batch.set(doc(collection(db, col)), { ...rest, createdAt: new Date(Date.now() - i * 1000) }))
    await batch.commit()
  }

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <form onSubmit={save} className={`${panel} lg:col-span-2 lg:self-start`}>
        <h2 className="text-2xl">{editId ? `Edit ${noun}` : `Add ${noun}`}</h2>
        {fields.map((f) => (
          <div className="mt-4" key={f.key}>
            {f.type === 'check' ? (
              <label className="flex items-center gap-2">
                <input type="checkbox" className="h-4 w-4 accent-[#d4af37]" checked={!!form[f.key]} onChange={(e) => set(f.key, e.target.checked)} /> {f.label}
              </label>
            ) : (
              <>
                <label htmlFor={`f-${f.key}`} className={label}>{f.label}</label>
                {f.type === 'textarea' ? (
                  <textarea id={`f-${f.key}`} className={field} rows="3" required value={form[f.key] || ''} onChange={(e) => set(f.key, e.target.value)} />
                ) : f.type === 'select' ? (
                  <select id={`f-${f.key}`} className={field} required value={form[f.key] || ''} onChange={(e) => set(f.key, e.target.value)}>
                    <option value="">Choose...</option>
                    {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                ) : (
                  <input id={`f-${f.key}`} className={field} required={f.type !== 'image'} value={form[f.key] || ''} onChange={(e) => set(f.key, e.target.value)} />
                )}
                {f.type === 'image' && (
                  <>
                    <input type="file" accept="image/*" aria-label="Upload a photo" className="mt-2 block w-full text-sm" onChange={(e) => upload(f.key, e.target.files[0])} />
                    <p className="mt-1 text-xs text-[#8d8672]">Upload a photo, or paste an image link in the box above.</p>
                    {form[f.key] && <img src={form[f.key]} alt="Preview" width="110" height="110" className="mt-2 h-28 w-auto object-cover" />}
                  </>
                )}
              </>
            )}
          </div>
        ))}
        <div className="mt-5 flex gap-2">
          <button className={btnGold}>Save</button>
          {editId && <button type="button" className={btnOutline} onClick={reset}>Cancel</button>}
        </div>
        <p role="status" className="mt-3 min-h-6 text-gold">{msg}</p>
      </form>

      <div className="lg:col-span-3">
        {items.length === 0 && (
          <div className={`${panel} text-center`}>
            <p className="mb-3">No {noun}s yet.</p>
            {seed && <button className={btnOutline} onClick={importSamples}>Import sample {noun}s</button>}
          </div>
        )}
        {items.map((it) => (
          <div key={it.id} className={`${panel} mb-3 flex items-start gap-4`}>
            {it.image && <img src={it.image} alt="" width="72" height="72" className="h-[72px] w-[72px] object-cover" />}
            <div className="min-w-0 flex-1">
              <h3 className="text-xl">{it[fields[0].key]} {it.bestSeller && <span className="ml-1 border border-gold px-2 text-xs text-gold">Best seller</span>}</h3>
              {meta && <p className="text-sm text-[#8d8672]">{meta(it)}</p>}
              {fields[1] && fields[1].type === 'textarea' && <p className="mb-2 text-muted">{it[fields[1].key]}</p>}
              <div className="mt-2 flex gap-2">
                <button className={btnSm} onClick={() => { const { id, createdAt, ...rest } = it; setEditId(id); setForm(rest); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Edit</button>
                <button className={btnDanger} onClick={() => remove(it)}>Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
