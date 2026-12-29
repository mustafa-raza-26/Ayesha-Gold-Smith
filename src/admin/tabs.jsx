import { useEffect, useState } from 'react'
import { collection, doc, onSnapshot, updateDoc, deleteDoc, setDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase.js'
import { useData, withData, newestFirst } from '../store.jsx'
import { sampleProducts, sampleReviews, sampleCategories } from '../data.js'
import { slugify } from '../lib.js'
import { btnGold, btnSm, btnDanger, field, panel } from '../components/ui.jsx'
import Manager from './Manager.jsx'

/* Every tab reads the same live store, so a category added in one tab shows up in the product form at once. */

export function ProductsTab() {
  const { products, categories } = useData()
  const fields = [
    { key: 'name', label: 'Name' },
    { key: 'desc', label: 'Short description', type: 'textarea' },
    { key: 'weight', label: 'Weight (for example 12.5 g)' },
    { key: 'category', label: 'Category', type: 'select', options: categories.map((c) => ({ value: c.slug, label: c.name })) },
    { key: 'image', label: 'Photo', type: 'image' },
    { key: 'bestSeller', label: 'Show in Best selling', type: 'check' },
  ]
  const catName = (slug) => categories.find((c) => c.slug === slug)?.name
  return (
    <>
      {!categories.length && <p className={`${panel} mb-4 text-gold`}>Add your categories in the Categories tab first, then add products.</p>}
      <Manager col="products" items={products} fields={fields} noun="product" seed={sampleProducts}
        meta={(p) => [catName(p.category), p.weight].filter(Boolean).join('  •  ')} />
    </>
  )
}

export function CategoriesTab() {
  const { categories } = useData()
  return (
    <Manager col="categories" items={categories} fields={[{ key: 'name', label: 'Category name' }]} noun="category"
      seed={[...sampleCategories].reverse()} prepare={(f, isNew) => (isNew ? { ...f, slug: slugify(f.name) } : f)} />
  )
}

export function ReviewsTab() {
  const { reviews } = useData()
  return (
    <Manager col="reviews" items={reviews}
      fields={[{ key: 'name', label: 'Customer name' }, { key: 'text', label: 'Review', type: 'textarea' }]}
      noun="review" seed={sampleReviews} />
  )
}

/* A form for one settings document (rates or shop settings) */
function DocForm({ docId, title, intro, fields, initial, ready }) {
  const [f, setF] = useState(null)
  const [msg, setMsg] = useState('')
  useEffect(() => { if (ready && f === null) setF({ ...(initial || {}) }) }, [ready, f, initial])
  if (!f) return <p>Loading...</p>
  const save = async (e) => {
    e.preventDefault()
    setMsg('Saving...')
    try {
      const { updatedAt, ...rest } = f
      await setDoc(doc(db, 'settings', docId), { ...rest, updatedAt: serverTimestamp() })
      setMsg('Saved. The website shows it now.')
    } catch (err) { setMsg('Could not save: ' + err.message) }
  }
  return (
    <form onSubmit={save} className={`${panel} max-w-xl`}>
      <h2 className="text-2xl">{title}</h2>
      <p className="mt-1 text-muted">{intro}</p>
      {fields.map(({ key, label, type = 'text', hint }) => (
        <div className="mt-4" key={key}>
          <label htmlFor={`d-${key}`} className="mb-1 block text-sm text-muted">{label}</label>
          <input id={`d-${key}`} className={field} type={type} min={type === 'number' ? 0 : undefined} step={type === 'number' ? 'any' : undefined}
            value={f[key] ?? ''} onChange={(e) => setF({ ...f, [key]: type === 'number' && e.target.value !== '' ? Number(e.target.value) : e.target.value })} />
          {hint && <p className="mt-1 text-xs text-[#8d8672]">{hint}</p>}
        </div>
      ))}
      <button className={`${btnGold} mt-5`}>Save</button>
      <p role="status" className="mt-3 min-h-6 text-gold">{msg}</p>
    </form>
  )
}

export function RatesTab() {
  const { rates, loaded } = useData()
  return (
    <DocForm docId="rates" ready={loaded} initial={rates} title="Today's gold rates"
      intro="Enter the price per tola. The website works out the price per gram and per 10 grams. Leave a karat empty to hide it."
      fields={[
        { key: 'k21', label: '21K gold, price per tola (our main rate)', type: 'number' },
        { key: 'k24', label: '24K gold, price per tola', type: 'number' },
        { key: 'k22', label: '22K gold, price per tola', type: 'number' },
        { key: 'k18', label: '18K gold, price per tola', type: 'number' },
        { key: 'note', label: 'Extra note under the table (optional)' },
      ]} />
  )
}

export function SettingsTab() {
  const { shop, loaded } = useData()
  return (
    <DocForm docId="shop" ready={loaded} initial={shop} title="Shop settings"
      intro="These details appear on the Contact page, footer, WhatsApp button and Instagram icon."
      fields={[
        { key: 'phone', label: 'Phone number', type: 'tel' },
        { key: 'whatsapp', label: 'WhatsApp number', type: 'tel', hint: 'Country code first, for example 923001234567. A number starting with 0 gets 92 added.' },
        { key: 'email', label: 'Email', type: 'email' },
        { key: 'address', label: 'Shop address' },
        { key: 'hours', label: 'Opening hours' },
        { key: 'mapLocation', label: 'Map location', hint: 'Type the shop name or address. Or paste the embed link from Google Maps (Share, then Embed a map). Leave empty to use the address.' },
        { key: 'instagram', label: 'Instagram username', hint: 'For example ayeshagoldsmith, without the @. The Instagram icon shows only after you add this.' },
      ]} />
  )
}

export function useMessages() {
  const [items, setItems] = useState([])
  useEffect(() => {
    if (!db) return undefined
    return onSnapshot(collection(db, 'messages'), (s) => setItems(s.docs.map(withData).sort(newestFirst)), () => {})
  }, [])
  return items
}

export function MessagesTab({ items }) {
  if (!items.length) return <div className={`${panel} text-center`}>No messages yet.</div>
  return items.map((m) => (
    <div className={`${panel} mb-3`} key={m.id}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xl">{m.name} {!m.read && <span className="ml-2 bg-gold px-2 text-sm text-black">New</span>}</h3>
        <small className="text-[#8d8672]">{m.createdAt?.toDate().toLocaleString()}</small>
      </div>
      <p className="my-2"><a href={`tel:${m.phone}`} className="text-gold underline">{m.phone}</a></p>
      <p className="mb-3 whitespace-pre-wrap">{m.message}</p>
      <div className="flex gap-2">
        <button className={btnSm} onClick={() => updateDoc(doc(db, 'messages', m.id), { read: !m.read })}>{m.read ? 'Mark as new' : 'Mark as read'}</button>
        <button className={btnDanger} onClick={() => window.confirm('Delete this message?') && deleteDoc(doc(db, 'messages', m.id))}>Delete</button>
      </div>
    </div>
  ))
}
